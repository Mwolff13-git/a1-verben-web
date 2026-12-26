import {isBankRound} from './verb-level-model.js?v=qa-content-p4-20261226';
import {createLevelStore,levelsNotEmpty,LEVELS_KEY} from './verb-level-store.js?v=qa-content-p4-20261226';
import {createVerbInsights,INSIGHTS_KEY} from './verb-insights-store.js?v=qa-content-p4-20261226';
import {blank,normalizeState,status} from './learning-model.js?v=24-eleven';
import {readRepeatPins,repeatPinWrites,useRepeatPins,validRepeatPin} from './verb-repeat-pin.js';
import {phase,prompt} from './v16-round-model.js?v=qa-content-p4-20261226';
import {matchesPracticeSnapshot,sanitizePracticeRound} from './verb-eleven-round.js?v=qa-content-p4-20261226';
import {validVerbScore} from './verb-eleven-score.js';
import {MIXED_KEY,validateMixed} from './v18-mixed.js?v=qa-content-p4-20261226';
const keys=Object.freeze({guided:'a1-verben-guided-v15',round:'a1-verben-round-v16',mixed:MIXED_KEY,
  mastered:'a1-verben-v2',mistakes:'a1-verben-errors-v3',successes:'a1-verben-success-v1',grammar:'a1-grammar-history-v1'});
const epochKey='a1-verben-navigation-epoch-v16';
const optional=['attempts','best'];
const record=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const count=(x,max=1e7)=>Number.isSafeInteger(x)&&x>=0&&x<=max;
const has=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const roundKinds=new Set(['task','feedback','review','reviewFeedback']);
const viewKinds=new Set([...roundKinds,'card','complete','contrast','contrastFeedback','dialogue','dialogueFeedback']);
function insist(ok){if(!ok)throw new Error('Ungültiger Lernstand');}
function safeShape(x,depth=0){
 if(depth>16)return false;
 if(x==null||typeof x==='boolean')return true;
 if(typeof x==='string')return x.length<=1024;
 if(typeof x==='number')return Number.isSafeInteger(x);
 if(Array.isArray(x))return x.length<=512&&x.every(v=>safeShape(v,depth+1));
 const p=Object.keys(x);
 return p.length<=512&&p.every(k=>k.length<=180&&!['__proto__','prototype','constructor'].includes(k)&&safeShape(x[k],depth+1));
}
function table(src,allowed,check){
 insist(record(src)); const out=Object.create(null);
 for(const [k,v] of Object.entries(src)){insist(allowed.has(k)&&check(v));out[k]=v;}
 return out;
}
// Ordinary progress has historically accepted sparse v1 guided records.
// Validate supplied fields (not normalize unsupported/corrupt bytes to blank).
// A missing storage slot alone means absent; null JSON and foreign schemas fail.
const only=(o,fields)=>record(o)&&Object.keys(o).every(k=>fields.includes(k));
function checkGuided(g,ids,extra,{sparse=false}={}){
  insist(record(g)&&g.urlVersion===1&&safeShape(g));
  if(sparse)insist(only(g,['urlVersion','cursor','done','status','count','review','reviewBlock','reviewAfter','extras','feedback','performance']));
  else insist(record(g.done)&&record(g.status)&&Array.isArray(g.review)&&record(g.extras));
  if(has(g,'done'))table(g.done,ids,v=>v==='attempted'||v==='skipped');
  if(has(g,'status'))table(g.status,ids,v=>only(v,['passed','attempted','seen'])&&Object.values(v).every(x=>typeof x==='boolean'));
  if(has(g,'review'))insist(Array.isArray(g.review)&&g.review.every(id=>ids.has(id)));
  if(has(g,'reviewAfter'))insist(ids.has(g.reviewAfter));
  if(has(g,'extras'))table(g.extras,extra,v=>v===true||v==='done'||v==='deferred');
  if(has(g,'performance'))table(g.performance,ids,validVerbScore);
  if(has(g,'count'))insist(count(g.count,ids.size));
  if(has(g,'reviewBlock'))insist(count(g.reviewBlock,Math.floor(ids.size/3)));
  if(g.cursor!==null&&(!sparse||has(g,'cursor'))){
    const c=g.cursor;
    insist(only(c,['id','kind','next','extra'])&&ids.has(c.id)&&viewKinds.has(c.kind)&&
      (c.next==null||ids.has(c.next))&&(c.extra==null||extra.has(c.extra)));
  }
  if(has(g,'feedback')&&g.feedback!==null){
    const a=g.feedback;insist(only(a,['which','ok','show'])&&count(a.which)&&typeof a.ok==='boolean'&&(!has(a,'show')||typeof a.show==='boolean'));
  }
}
function checkRound(rr,cursor,byId,exercises){
  insist(only(rr,['id','seed','main','retry','settled','feedback','insightId','plus'])&&cursor&&rr.id===cursor.id&&
    roundKinds.has(cursor.kind)&&count(rr.seed,0xffffffff)&&typeof rr.settled==='boolean'&&Array.isArray(rr.main)&&Array.isArray(rr.retry));
  const round=sanitizePracticeRound(rr,rr.id);
  insist(matchesPracticeSnapshot(rr,round));
  if(rr.feedback!==null){
    insist(phase(round).kind!=='done'&&only(rr.feedback,['choice','ok'])&&typeof rr.feedback.ok==='boolean');
    const item=prompt(round,byId.get(rr.id),exercises.get(rr.id));
    insist(item.options.includes(rr.feedback.choice)&&round.feedback?.choice===rr.feedback.choice&&
      round.feedback.ok===rr.feedback.ok&&rr.feedback.ok===(rr.feedback.choice.toLocaleLowerCase('de-DE')===item.answer.toLocaleLowerCase('de-DE')));
  }
  return round;
}
function checkMixed(raw,ids,byId,exercises){
  insist(only(raw,['version','turn','scoredTurn','cursor','round','recent','visited','scores','normalScored','feedback'])&&(!has(raw,'feedback')||raw.feedback===null)&&safeShape(raw));
  const mixed=validateMixed(raw,ids);insist(mixed!==null);
  if(raw.round)checkRound(raw.round,mixed.cursor,byId,exercises);
  if(raw.cursor)insist(only(raw.cursor,['kind','id']));
  return mixed;
}
export function ordinaryProgressReadable(storage,verbs,groups,exercises){
  const byId=new Map(verbs.map(v=>[v.id,v])),ids=new Set(byId.keys());
  const extra=new Set(groups.flatMap(g=>[...(g.contrast||[]).map((_,i)=>g.id+'-c'+i),...(g.dialogueTask?[g.id+'-dialogue']:[])]));
  try{
    const strict=k=>{const raw=storage.getItem(k);if(raw===null)return null;const v=JSON.parse(raw);insist(record(v));return v;};
    const g=strict(keys.guided);if(g!==null)checkGuided(g,ids,extra,{sparse:true});
    const r=strict(keys.round);if(r!==null)checkRound(r,g?.cursor,byId,exercises);
    const m=strict(keys.mixed);if(m!==null)checkMixed(m,ids,byId,exercises);
    const epoch=storage.getItem(epochKey);
    if(epoch!==null)insist(count(JSON.parse(epoch),Number.MAX_SAFE_INTEGER-1));
    return true;
  }catch{return false;}
}
const parse=(storage,k)=>{try{return JSON.parse(storage.getItem(k)||'null');}catch{return null;}};
export function createProgressTransfer({storage,verbs,groups,exercises,live,grammarTopics=[],getLevelBank=()=>null}){
 const byId=new Map(verbs.map(v=>[v.id,v])),ids=new Set(byId.keys()),names=new Set(verbs.flatMap(v=>[v.id,v.de]));
 const levels=createLevelStore({storage,ids});
 const insights=createVerbInsights({storage,verbs,groups,grammarTopics,exercises});
 const extra=new Set(groups.flatMap(g=>[...(g.contrast||[]).map((_,i)=>g.id+'-c'+i),...(g.dialogueTask?[g.id+'-dialogue']:[])]));
 function read(){
  const cached=new Map(), snapshot={getItem(k){if(!cached.has(k))cached.set(k,storage.getItem(k));return cached.get(k);}};
  const strict=k=>{const raw=snapshot.getItem(k);if(raw===null)return null;const v=JSON.parse(raw);insist(record(v));return v;};
  const log=createVerbInsights({storage:snapshot,verbs,groups,grammarTopics,exercises}).read({strict:true});
  const levelState=createLevelStore({storage:snapshot,ids}).read({strict:true});
  // Validate the exact sparse legacy state before supplying only absent fields.
  // Read/export is observational: it never rewrites that legacy storage slot.
  insist(ordinaryProgressReadable(snapshot,verbs,groups,exercises));
  const guided={...blank(),...(strict(keys.guided)??{}),repeatPins:readRepeatPins(snapshot,ids,{strict:true})};
  if(log.cutoff!==null||log.rounds.length||Object.keys(log.schedule).length)guided.insightsV1=log;
  if(levelsNotEmpty(levelState))guided.levelsV1=levelState;
  return {guided,round:strict(keys.round),mixed:strict(keys.mixed),
    mastered:strict(keys.mastered)??{},mistakes:strict(keys.mistakes)??{},
    successes:strict(keys.successes)??{},grammar:strict(keys.grammar)??{attempts:0,best:0}};

 }
 function validate(raw,{exportedAt,now}={}){
  insist(record(raw)&&Object.keys(raw).length===Object.keys(keys).length&&Object.keys(keys).every(k=>has(raw,k))&&safeShape(raw));
  const mastered=table(raw.mastered,names,v=>typeof v==='boolean');
  const mistakes=table(raw.mistakes,names,count),successes=table(raw.successes,names,count);
  insist(record(raw.grammar)&&Object.keys(raw.grammar).length===2&&optional.every(k=>has(raw.grammar,k)&&count(raw.grammar[k]))&&raw.grammar.best<=12&&(raw.grammar.attempts>0||raw.grammar.best===0));
  const grammar={attempts:raw.grammar.attempts,best:raw.grammar.best};
  const g=raw.guided;
  if(g!==null)checkGuided(g,ids,extra);
  const guided=normalizeState(g,mastered,verbs);
  if(g&&has(g,'repeatPins'))guided.repeatPins=table(g.repeatPins,ids,validRepeatPin);
  if(g&&has(g,'insightsV1')){
   const log=insights.validate(g.insightsV1,{exportedAt,now});insist(log!==null);guided.insightsV1=log;
  }
  if(g&&has(g,'levelsV1')){
   const levelState=levels.validate(g.levelsV1);insist(levelState!==null);
   const bank=getLevelBank();
   if(levelState.active)insist(bank&&isBankRound(bank,levelState.active));
   for(const [id,row] of Object.entries(levelState.verbs))for(const n of [2,3])if(row[n]){
     const entry=bank?.get(id)?.[n],stat=row[n];
     insist(entry&&stat.picked.every((v,i)=>entry.byId.get(v)?.slot===i+1)&&stat.errors.every((v,i)=>entry.byId.get(v)?.slot===stat.errorSlots[i]));
   }
   guided.levelsV1=levelState;
  }
  const round=raw.round===null?null:checkRound(raw.round,guided.cursor,byId,exercises);
  const mixed=raw.mixed===null?null:checkMixed(raw.mixed,ids,byId,exercises);
  // Older files leave the receiver's manual choices in place; reflect those
  // in the preview without adding them to the validated import payload.
  const effective=has(guided,'repeatPins')?guided:{...guided};
  if(effective!==guided)useRepeatPins(effective,readRepeatPins(storage,ids));
  const completed=[...ids].filter(id=>status(effective,id)==='learned').length;
  const cursors=Number(!!guided.cursor&&guided.cursor.kind!=='complete')+Number(!!mixed?.cursor||!!mixed?.active);
  const snapshots=Number(!!round)+Number(!!mixed?.round||!!mixed?.active?.round);
  return {state:{guided,round,mixed,mastered,mistakes,successes,grammar},summary:{
    completed,attempts:Object.values(guided.status).filter(v=>v.attempted).length,cursors,snapshots}};
 }
 function apply(state){
  const {repeatPins,insightsV1,levelsV1,...guided}=state.guided??{};
  // Old backups have no manual choices. They must not erase newer marks.
  const next=Object.entries(keys).map(([k,n])=>[n,state[k]===null?null:JSON.stringify(k==='guided'?guided:state[k])]);
  if(repeatPins!==undefined)next.push(...repeatPinWrites(ids,repeatPins));
  if(insightsV1!==undefined)next.push(insights.importedWrite(insightsV1));
  if(levelsV1!==undefined)next.push(levels.importWrite(levelsV1));
  const epoch=parse(storage,epochKey);next.push([epochKey,String(count(epoch)?epoch+1:1)]);
  const changes=next.map(([k,val])=>[k,val,storage.getItem(k)]).filter(([,val,old])=>val!==old);
  function write(k,val){if(val===null)storage.removeItem(k);else storage.setItem(k,val);}
  let done=0;
  try{for(const [k,val] of changes){write(k,val);done++;}}
  catch(e){
   for(let i=done-1;i>=0;i--)try{const [k,val,old]=changes[i];if(storage.getItem(k)===val)write(k,old);}catch{}
   let restored=true;
   for(const [k,,old] of changes)try{if(storage.getItem(k)!==old)restored=false;}catch{restored=false;}
   if(!restored){const error=new Error('Rollback incomplete');error.code='rollback';throw error;}
   throw e;
  }
 }
 const receiverSnapshot=()=>JSON.stringify([...Object.values(keys),epochKey,INSIGHTS_KEY,LEVELS_KEY,...repeatPinWrites(ids).map(([k])=>k)].map(k=>[k,storage.getItem(k)]));
 return {read,validate,apply,receiverSnapshot};
}
