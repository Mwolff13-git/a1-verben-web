import {applicationDialogueTurn} from './verb-application-scenes.js?v=qa-content-p3-20261226';
/** Small, replay-safe first-answer sample and independent civil-date review plan. */
export const INSIGHTS_VERSION=1;
export const INSIGHTS_SAMPLE_LIMIT=384;
export const REVIEW_INTERVALS=Object.freeze([1,3,7,14,30]);
export const INSIGHT_PERSONS=Object.freeze(['ich','du','er/sie/es','wir','ihr','sie/Sie']);
export const INSIGHT_SKILLS=Object.freeze(['form','order','complement','correction','transfer']);
const legacyModes=new Set(['conjugation','gap','order','test']);
const aliases=new Map([['kontext','form'],['satzbau','order'],['ergänzung','complement'],['pattern','complement'],['fehler','correction']]);
const shape=(o,keys)=>o!==null&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).sort().join(',')===keys;
const safeInt=(n,max)=>Number.isSafeInteger(n)&&n>=0&&n<=max;
const cmp=(a,b)=>a===b?0:a<b?-1:1;
const maxDate=Date.UTC(9999,11,31,23,59,59,999);
const minDate=Date.UTC(2000,0,1);
const two=n=>String(n).padStart(2,'0');
const roundIdPattern=/^[0-9a-z]{10}-[0-9a-f]{24}$/;
export function validInsightRoundId(id){
  if(typeof id!=='string'||!roundIdPattern.test(id))return false;
  const ts=parseInt(id.slice(0,10),36);
  return ts>=minDate&&ts<=maxDate&&Number.isSafeInteger(ts);
}
export function newInsightRoundId(at=Date.now()){
  if(!Number.isSafeInteger(at)||at<minDate||at>maxDate)throw new RangeError('Invalid round origin');
  const bytes=new Uint8Array(12);
  if(globalThis.crypto?.getRandomValues)globalThis.crypto.getRandomValues(bytes);
  else for(let i=0;i<bytes.length;i++)bytes[i]=Math.floor(Math.random()*256);
  return at.toString(36).padStart(10,'0')+'-'+Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');
}

export function localReviewDay(date=new Date()){
  const d=date instanceof Date?date:new Date(date);
  if(!Number.isFinite(d.getTime())||d.getFullYear()<2000||d.getFullYear()>9999)throw new RangeError('Invalid review date');
  return d.getFullYear()+'-'+two(d.getMonth()+1)+'-'+two(d.getDate());
}
function isoDay(date){return date.getUTCFullYear()+'-'+two(date.getUTCMonth()+1)+'-'+two(date.getUTCDate());}
function civil(day){
  if(typeof day!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(day))return null;
  const [y,m,d]=day.split('-').map(Number);
  const n=Date.UTC(y,m-1,d);
  return y>=2000&&isoDay(new Date(n))===day?n:null;
}
export function addReviewDays(day,days){
  const n=civil(day);
  if(n===null||!safeInt(days,3650)||n+days*86400000>maxDate)return null;
  // Arithmetic on date labels only, not elapsed local hours: DST cannot move the date.
  return isoDay(new Date(n+days*86400000));
}
function key(row){return row[0]+'|'+row[1]+'|'+row[2];}
const sortRows=(a,b)=>cmp(key(a),key(b));
/** Validate the specific authored position and actual grammatical person. */
export function applicationInsightPerson(schema,lane,subject,index){
  if(!schema.verbIds.has(subject)||!safeInt(index,127))return null;
  const person=lane==='typed'&&index<6?schema.exercises.get(subject)?.rounds?.[index]?.person:
    lane==='dialogue'?applicationDialogueTurn(index,subject)?.person:null;
  return safeInt(person,5)?person:null;
}
export function blankInsights(){return {version:INSIGHTS_VERSION,cutoff:null,rounds:[],schedule:{}};}

export function createInsightsSchema({verbs=[],groups=[],grammarTopics=[],exercises=new Map()}={}){
  const byVerb=new Map(verbs.map(v=>[v.id,v])),verbIds=new Set(byVerb.keys());
  const grammar=new Map();
  for(const topic of grammarTopics){
    for(const entry of [topic,...(topic.practiceSections??[])]){
      if(entry?.id&&Array.isArray(entry.drills))grammar.set(entry.id,{entry,topicId:topic.id});
    }
  }
  return {verbs,groups,byVerb,verbIds,grammar,exercises};
}
/** Rows hold only a token, fixed lane/subject and numeric task outcomes. */
export function validateInsights(raw,schema){
  if(!shape(raw,'cutoff,rounds,schedule,version')||raw.version!==INSIGHTS_VERSION||
     (raw.cutoff!==null&&!validInsightRoundId(raw.cutoff))||
     !Array.isArray(raw.rounds)||raw.rounds.length>INSIGHTS_SAMPLE_LIMIT||
     !raw.schedule||typeof raw.schedule!=='object'||Array.isArray(raw.schedule))return null;
  const out={...blankInsights(),cutoff:raw.cutoff}, seen=new Set();
  for(const row of raw.rounds){
    if(!Array.isArray(row)||row.length!==5)return null;
    const [token,lane,subject,attempts,lastAnswerDay]=row;
    const v=lane==='verb', g=lane==='grammar', l=legacyModes.has(lane), f=lane==='focused', a=lane==='typed'||lane==='dialogue';
    if(!validInsightRoundId(token)||(out.cutoff!==null&&token<=out.cutoff)||
       (g?!schema.grammar.has(subject):(!(v||l||f||a)||!schema.verbIds.has(subject)))||
       (lastAnswerDay!==null&&(!v||civil(lastAnswerDay)===null))||
       !Array.isArray(attempts)||attempts.length<1||attempts.length>(v?11:128)||seen.has(key(row)))return null;
    const positions=new Set(), sanitized=[];
    for(const task of attempts){
      if(!Array.isArray(task)||task.length!==3)return null;
      const [i,detail,ok]=task;
      if(!safeInt(i,v?10:127)||positions.has(i)||typeof ok!=='boolean')return null;
      if(v){
        const actual=schema.exercises.get(subject)?.rounds?.[i]?.person;
        if(i<6?(!(safeInt(detail,5)||detail===11)||(actual!=null&&actual!==detail)):detail!==i)return null;
      }
      if(a&&(applicationInsightPerson(schema,lane,subject,i)===null||detail!==applicationInsightPerson(schema,lane,subject,i)))return null;
      if(f&&(i!==0||!safeInt(detail,10)))return null;
      if(g&&(detail!==0||!schema.grammar.get(subject).entry.drills[i]))return null;
      if(l&&(!safeInt(detail,6)||(['gap','order'].includes(lane)&&detail!==6)))return null;
      positions.add(i);sanitized.push([i,detail,ok]);
    }
    if(lastAnswerDay!==null&&!positions.has(5)&&!positions.has(10))return null;
    seen.add(key(row));out.rounds.push([token,lane,subject,sanitized.sort((a,b)=>a[0]-b[0]),lastAnswerDay]);
  }
  out.rounds.sort(sortRows);
  for(const [id,history] of Object.entries(raw.schedule)){
    if(!schema.verbIds.has(id)||!Array.isArray(history)||!history.length||history.length>REVIEW_INTERVALS.length)return null;
    let previous='';
    const clean=[];
    for(const pair of history){
      if(!Array.isArray(pair)||pair.length!==2||civil(pair[0])===null||pair[0]<=previous||typeof pair[1]!=='boolean')return null;
      previous=pair[0];clean.push([previous,pair[1]]);
    }
    Object.defineProperty(out.schedule,id,{value:clean,enumerable:true,writable:true,configurable:true});
  }
  return out;
}
// An archived cutoff describes *past* first-answer history, not a future
// scheduled due date. A wildly future cutoff otherwise erases real answers
// on merge and suppresses every subsequent real result. Permit bounded
// cross-device clock drift and both civil-date/UTC calendar offsets.
export function insightHistoryTimeValid(history,{now=Date.now(),exportedAt}={}){
  const current=Number(now instanceof Date?now.getTime():now);
  const exported=exportedAt===undefined?current:Date.parse(exportedAt);
  if(!Number.isFinite(current)||!Number.isFinite(exported))return false;
  const day=86400000,tolerance=day;
  const limit=Math.min(current,exported)+tolerance;
  const tokenPast=token=>validInsightRoundId(token)&&parseInt(token.slice(0,10),36)<=limit;
  const civilPast=value=>civil(value)!==null&&civil(value)<=Math.floor(Math.min(current,exported)/day)*day+2*day; // UTC day label can be ahead of instant
  return (history.cutoff===null||tokenPast(history.cutoff))&&
    history.rounds.every(row=>tokenPast(row[0])&&(row[4]===null||civilPast(row[4])))&&
    Object.values(history.schedule).every(rows=>rows.every(([d])=>civilPast(d)));
}

function capSample(x){
  x.rounds.sort(sortRows);
  if(x.rounds.length>INSIGHTS_SAMPLE_LIMIT){
    const boundary=x.rounds[x.rounds.length-INSIGHTS_SAMPLE_LIMIT-1][0];
    x.cutoff=boundary;x.rounds=x.rounds.filter(row=>row[0]>boundary);
  }
  return x;
}
export function addInsightAttempt(x,token,lane,id,index,detail,ok,day=null){
  if(!validInsightRoundId(token)||(x.cutoff!==null&&token<=x.cutoff))return false;
  let row=x.rounds.find(row=>row[0]===token&&row[1]===lane&&row[2]===id);
  if(!row){row=[token,lane,id,[],null];x.rounds.push(row);}
  if(row[3].some(t=>t[0]===index))return false;
  row[3].push([index,detail,ok]);
  if(day!==null)row[4]=day;
  row[3].sort((a,b)=>a[0]-b[0]);
  capSample(x);
  return x.cutoff===null||token>x.cutoff;
}
export function reviewedHistory(a,b){
  const dates=new Map();
  for(const [day,ok] of [...a,...b])dates.set(day,(dates.get(day)??true)&&ok);
  return [...dates].sort(([l],[r])=>cmp(l,r)).slice(-REVIEW_INTERVALS.length);
}
export function mergeInsights(a,b){
  const cutoff=a.cutoff===null?b.cutoff:b.cutoff===null?a.cutoff:[a.cutoff,b.cutoff].sort().at(-1);
  const out={...blankInsights(),cutoff};
  const rows=new Map();
  for(const [token,lane,subject,tasks,lastAnswerDay] of [...a.rounds,...b.rounds]){
    if(cutoff!==null&&token<=cutoff)continue;
    const k=key([token,lane,subject]), row=rows.get(k)??[token,lane,subject,[],null];
    if(row[4]===null)row[4]=lastAnswerDay;
    const used=new Set(row[3].map(t=>t[0]));
    for(const t of tasks)if(!used.has(t[0])){used.add(t[0]);row[3].push([...t]);}
    row[3].sort((u,v)=>u[0]-v[0]);rows.set(k,row);
  }
  out.rounds=[...rows.values()];
  for(const id of [...new Set([...Object.keys(a.schedule),...Object.keys(b.schedule)])].sort()){
    Object.defineProperty(out.schedule,id,{value:reviewedHistory(a.schedule[id]??[],b.schedule[id]??[]),enumerable:true,writable:true,configurable:true});
  }
  return capSample(out);
}
export function verbTaskInsight(item){
  if(item?.kind==='main'&&safeInt(item.person,5))return item.person;
  if(item?.kind!=='plus'||!Number.isInteger(item.slot)||item.slot<1||item.slot>5)return null;
  const skill=aliases.get(item.skill)??item.skill;
  return skill===INSIGHT_SKILLS[item.slot-1]?item.slot+5:null;
}

function resultFor(history, today){
  let step=-1;
  for(const [,good] of history)step=good?Math.min(step+1,4):-1;
  const [lastDay,good]=history.at(-1);
  const interval=REVIEW_INTERVALS[Math.max(0,step)], dueDay=addReviewDays(lastDay,interval);
  return {lastDay,good,interval,dueDay,due:dueDay!==null&&dueDay<=today};
}
const statusValues=['learned','working','review','new'];
const stat=(kind,key)=>({kind,key,attempts:0,wrong:0});
const increment=(s,ok)=>{s.attempts++;if(!ok)s.wrong++;};
function weakest(a,b){
  return b.wrong*a.attempts-a.wrong*b.attempts||b.wrong-a.wrong||
    b.attempts-a.attempts||cmp(a.kind,b.kind)||cmp(a.key,b.key);
}
export function summarizeInsights(state,schema,statusFor=()=>null,now=new Date()){
  const today=localReviewDay(now), person=INSIGHT_PERSONS.map(k=>stat('person',k)),
    skill=INSIGHT_SKILLS.map(k=>stat('skill',k)), grammar=new Map(), perVerb=new Map(), separable=stat('type','separable');
  const per=(map,k,kid)=>{if(!map.has(k))map.set(k,stat(kid,k));return map.get(k);};
  const totals={attempts:0,wrong:0};
  const byMode=['choice','typed','dialogue'].map(key=>stat('mode',key));
  for(const [,lane,id,tasks] of state.rounds)for(const [,detail,ok] of tasks){
    increment(totals,ok);
    // Only lanes known to use explicit answer choices are classified as such.
    const mode=lane==='verb'||lane==='focused'?byMode[0]:lane==='typed'?byMode[1]:lane==='dialogue'?byMode[2]:null;
    if(mode)increment(mode,ok);
    if(lane==='grammar'){
      increment(per(grammar,id,'grammar'),ok);continue;
    }
    if(schema.byVerb.get(id)?.separable===true)increment(separable,ok);
    const target=lane==='verb'||lane==='focused'?(detail<6?person[detail]:skill[detail-6]):
      lane==='order'?skill[1]:detail<6?person[detail]:skill[0];
    const v=per(perVerb,id,'verb');
    if(target){
      increment(target,ok);
      const key=target.kind+'|'+target.key;
      v.byAbility??=new Map();
      increment(per(v.byAbility,key,target.kind),ok);
    }
    increment(v,ok);
  }
  const weaknesses=[...person,...skill,...grammar.values()].filter(x=>x.attempts>=3&&x.wrong>=2).sort(weakest);
  const weak=weaknesses[0];
  let recommendation={kind:'continue'};
  if(weak?.kind==='grammar')recommendation={...weak,topicId:schema.grammar.get(weak.key).topicId,sectionId:weak.key===schema.grammar.get(weak.key).topicId?null:weak.key};
  else if(weak){
    const k=weak.kind+'|'+weak.key;
    const list=[...perVerb].flatMap(([id,v])=>{
      const ability=v.byAbility?.get(k);
      return ability?.wrong?[{...ability,key:id}]:[];
    });
    list.sort(weakest);recommendation={...weak,verbId:list[0]?.key??null};
  }
  const due=[],scheduled=[];
  const topicMembers=new Map(schema.groups.map(g=>[g.id,{id:g.id,de:g.de,zh:g.zh,total:0,learned:0,working:0,review:0,new:0,due:0,attempts:0,wrong:0}]));
  for(const v of schema.verbs){
    const topic=topicMembers.get(v.group), raw=state.schedule[v.id];
    const date=Array.isArray(raw)&&raw.length?resultFor(raw,today):null;
    if(date){const review={id:v.id,de:v.de,zh:v.zh,...date};scheduled.push(review);if(date.due)due.push(review);}
    if(topic){
      const status=statusFor(v.id);
      topic.total++;if(statusValues.includes(status))topic[status]++;
      topic.due+=Number(!!date?.due);
      topic.attempts+=perVerb.get(v.id)?.attempts??0;
      topic.wrong+=perVerb.get(v.id)?.wrong??0;
    }
  }
  const dateSort=(a,b)=>cmp(a.dueDay??'9999',b.dueDay??'9999')||cmp(a.id,b.id);
  return {today,totals,byMode,person,skill,types:[separable],grammar:[...grammar.values()].sort((a,b)=>cmp(a.key,b.key)),weaknesses,recommendation,
    scheduled:scheduled.sort(dateSort),due:due.sort(dateSort),topics:[...topicMembers.values()],
    sampleLimited:state.cutoff!==null};
}
