import {manualRepeatStatus,reviewVerbIds} from './verb-repeat-pin.js';
import {scoreParts,validVerbScore,verbScore} from './verb-eleven-score.js';

export function blank() {
  return { urlVersion: 1, cursor: null, done: {}, status: {}, count: 0, review: [], reviewBlock: 0, extras: {}, feedback: null };
}
const modes = new Set(['card','task','feedback','review','reviewFeedback','contrast','contrastFeedback','dialogue','dialogueFeedback','complete']);
const owns=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
export function normalizeState(raw, legacy, verbs) {
  const out=blank();
  if(!raw || raw.urlVersion!==1) raw={};
  const ids=new Set(verbs.map(v=>v.id));
  for(const id of ids) {
    const flags=raw.status?.[id], result=raw.done?.[id];
    if(flags?.passed||legacy?.[id]===true||flags?.attempted||flags?.seen) out.status[id]={passed:flags?.passed===true||legacy?.[id]===true, attempted:flags?.attempted===true,seen:flags?.seen===true};
    if(owns(raw.performance??{},id)&&validVerbScore(raw.performance[id])){out.performance??={};Object.defineProperty(out.performance,id,{value:raw.performance[id],enumerable:true,writable:true,configurable:true});}
    if(result==='skipped'||result==='attempted') out.done[id]=result;
  }
  out.count=Object.values(out.done).length;
  out.reviewBlock=Number.isInteger(raw.reviewBlock)?Math.max(0,Math.min(raw.reviewBlock,Math.floor(verbs.length/3))):0;
  out.review=Array.isArray(raw.review)?[...new Set(raw.review.filter(id=>ids.has(id)))]:[];
  if(ids.has(raw.reviewAfter))out.reviewAfter=raw.reviewAfter;
  if(raw.extras&&typeof raw.extras==='object') for(const [k,v] of Object.entries(raw.extras)) if(/^[a-z0-9-]{1,80}$/.test(k)&&(v===true||v==='done'||v==='deferred'))out.extras[k]=v===true?'done':v;
  const c=raw.cursor;
  if(c&&ids.has(c.id)&&modes.has(c.kind)) {
    out.cursor={kind:c.kind,id:c.id};
    if(typeof c.extra==='string'&&/^[a-z0-9-]{1,80}$/.test(c.extra))out.cursor.extra=c.extra;
    if(typeof c.next==='string'&&ids.has(c.next))out.cursor.next=c.next;
    if(raw.feedback&&Number.isInteger(raw.feedback.which))out.feedback={which:raw.feedback.which,ok:raw.feedback.ok===true,show:raw.feedback.show===true};
  }
  return out;
}
export function verbPerformance(state,id,olderScores={}){
  const primary=state.performance??{};
  const newest=owns(primary,id)?scoreParts(primary[id]):null;
  const archive=owns(olderScores,id)?scoreParts(olderScores[id]):null;
  const score=(newest?.total===11?newest:archive?.total===11?archive:newest)??archive;
  return score?{...score,stars:Math.round(5*score.correct/score.total)}:{correct:null,total:6,stars:0};
}
export function recordVerbPerformance(state,id,main){
  const value=verbScore(main);
  if(value===null)return false;
  state.performance??={};
  // Resuming an old six-item round must not eclipse an already known 11-item result.
  if(scoreParts(state.performance[id])?.total===11&&typeof value==='number')return false;
  Object.defineProperty(state.performance,id,{value,enumerable:true,writable:true,configurable:true});
  return true;
}
export function status(state,id) {
  const manual=manualRepeatStatus(state,id);
  if(manual)return manual;
  const f=state.status[id];
  if(state.review.includes(id))return 'review';
  if(f?.passed)return 'learned';
  if(f?.attempted||f?.seen)return 'working';
  return 'new';
}
export function markSeen(s,id){s.status[id]={...s.status[id],seen:true};}
export function record(s,id,ok){
  s.status[id]={...s.status[id],seen:true,attempted:true,passed:s.status[id]?.passed===true||ok};
  if(ok)s.review=s.review.filter(x=>x!==id); else if(!s.review.includes(id))s.review.push(id);
}
export function queueSkip(s,id){markSeen(s,id);if(!s.review.includes(id))s.review.push(id);}
export function availableExtras(s,groups,includeDeferred=false) {
  const results=[];
  for(const g of groups) {
    if(!(g.verbIds||[]).length||!g.verbIds.every(id=>s.status[id]?.attempted||s.status[id]?.passed))continue;
    for(const [i,x] of (g.contrast||[]).entries()) {
      const key=g.id+'-c'+i;
      if((!owns(s.extras,key)||(includeDeferred&&s.extras[key]==='deferred'))&&x.options.every(id=>s.status[id]?.attempted||s.status[id]?.passed))results.push({kind:'contrast',key,g,x});
    }
    if(g.dialogueTask&&(g.verbIds||[]).length&&g.verbIds.every(id=>s.status[id]?.attempted||s.status[id]?.passed)) {
      const key=g.id+'-dialogue';
      if((!owns(s.extras,key)||(includeDeferred&&s.extras[key]==='deferred')))results.push({kind:'dialogue',key,g,x:g.dialogueTask});
    }
  }
  return results;
}
export function advance(s,verbs,groups,id,skipped=false) {
  if(!owns(s.done,id)) {s.done[id]=skipped?'skipped':'attempted';s.count++;}
  if(skipped)queueSkip(s,id);
  const i=verbs.findIndex(v=>v.id===id);
  const next=verbs[i+1]?.id||null;
  const extra=availableExtras(s,groups)[0];
  const cursor=extra?{kind:extra.kind,id,extra:extra.key,next}:afterExtras(s,id,next);
  s.cursor=cursor;s.feedback=null;
  return cursor;
}
export function afterExtras(s,id,next) {
  const block=Math.floor(s.count/3);
  if(block>s.reviewBlock) {
    s.reviewBlock=block;
    const eligible=reviewVerbIds(s).filter(r=>r!==id&&(s.status[r]?.seen||manualRepeatStatus(s,r)==='review'));
    // Remember the last selection across reloads. A stable order also works
    // when queues change (for example, a correct answer clears auto-review).
    const hasPin=eligible.some(r=>manualRepeatStatus(s,r)==='review');
    const ring=hasPin?eligible.sort():eligible;
    const review=(hasPin?ring.find(r=>!s.reviewAfter||r>s.reviewAfter):null)??ring[0];
    if(review){
      if(hasPin)s.reviewAfter=review;
      return {kind:'review',id:review,next};
    }
  }
  return next?{kind:'card',id:next}:{kind:'complete',id};
}
export function finishExtra(s,groups,skipped=false) {
  const {id,next,extra}=s.cursor;
  if(extra)s.extras[extra]=skipped?'deferred':'done';
  const nextExtra=availableExtras(s,groups)[0];
  s.feedback=null;
  s.cursor=nextExtra?{kind:nextExtra.kind,id,next,extra:nextExtra.key}:afterExtras(s,id,next);
}
export const norm=s=>String(s??'').trim().normalize('NFC').toLocaleLowerCase('de-DE');
const fold=s=>norm(s).replace(/[äöüß]/g,c=>({ä:'ae',ö:'oe',ü:'ue',ß:'ss'})[c]);
export function search(verbs,s,{query='',group='',progress='',grammar=''}={}){
  const q=fold(query);
  return verbs.filter(v=>(!group||group===v.group)&&(!progress||progress===status(s,v.id))&&(!grammar||grammar===v.grammar)&&(!q||
    [v.de,v.zh,v.disambiguationZh,...(v.aliases||[]),...v.forms].some(x=>fold(x).includes(q))))
    .sort((a,b)=>a.de.localeCompare(b.de,'de',{sensitivity:'base'}));
}
export function solution(t){return typeof t.solution==='object'?t.solution.de:(t.solution||t.de.replace(/_{2,}/,t.options[t.correct]));}
export function explain(t,which,verb){
  if(which===t.correct)return {de:t.hintDe,zh:t.hintZh};
  const f=t.feedback?.[which];
  if(f?.de&&f?.zh)return f;
  const picked=t.options[which],people=['ich','du','er/sie/es','wir','ihr','sie/Sie'];
  const matches=verb.forms.flatMap((x,i)=>norm(x)===norm(picked)?[people[i]]:[]);
  if(norm(picked)===norm(verb.de))return {de:'„'+picked+'“ ist hier die Grundform. '+t.hintDe,zh:'“'+picked+'”在这里是动词原形。'+t.hintZh};
  if(matches.length)return {de:'„'+picked+'“ passt zu '+matches.join(', ')+'. '+t.hintDe,zh:'“'+picked+'”与 '+matches.join('、')+' 搭配。'+t.hintZh};
  return {de:t.hintDe,zh:t.hintZh};
}
