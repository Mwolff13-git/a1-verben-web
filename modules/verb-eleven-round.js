import {firstRound,phase,prompt,sanitizeRound,answerRound,advanceRound} from './v16-round-model.js?v=qa-content-p2-20261226';
import {newInsightRoundId,validInsightRoundId} from './verb-insights-model.js?v=qa-content-p2-20261226';

export const ELEVEN_TOTAL=11;
export const PLUS_TOTAL=5;
const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const has=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const text=x=>typeof x==='string'&&x===x.trim()&&x.length>0&&x.length<=550;
const index=x=>Number.isInteger(x)&&x>=0&&x<3;
const booleans=(a,max)=>Array.isArray(a)&&a.length<=max&&[...a].every(x=>typeof x==='boolean');
const missed=a=>a.flatMap((yes,i)=>yes?[]:[i]);

/** Only a complete catalogue enables the new rated round. */
export function plusCorpus(rows,ids){
  const wanted=new Set(ids), byId=new Map();
  if(!Array.isArray(rows)||rows.length!==wanted.size)throw Error('Incomplete verb extension');
  for(const row of rows){
    if(!object(row)||!wanted.has(row.verbId)||byId.has(row.verbId)||
       !Array.isArray(row.items)||row.items.length!==PLUS_TOTAL)throw Error('Invalid verb extension');
    const models=new Set();
    const items=row.items.map((item,pos)=>{
      if(!object(item)||item.slot!==pos+1||
         !['skill','stemDe','cueZh','modelDe','modelZh','whyDe','whyZh'].every(k=>text(item[k]))||
         !Array.isArray(item.choices)||item.choices.length!==3||![...item.choices].every(text)||
         new Set(item.choices.map(x=>x.normalize('NFC').toLocaleLowerCase('de-DE'))).size!==3||
         !index(item.key)||/_{2,}/u.test(item.modelDe))throw Error('Invalid extension task: '+row.verbId+'/'+(pos+1));
      const model=item.modelDe.toLocaleLowerCase('de-DE').normalize('NFC');
      if(models.has(model))throw Error('Repeated extension model: '+row.verbId);
      models.add(model);
      return Object.freeze({...item,choices:Object.freeze([...item.choices])});
    });
    byId.set(row.verbId,Object.freeze(items));
  }
  return byId;
}

export function firstPracticeRound(id,{seed,cardPending=false}={}){
  return {...firstRound(id,seed),insightId:newInsightRoundId(),plus:{version:1,first:[],retry:[],choice:null,cardPending}};
}

export function practicePhase(round){
  const base=phase(round), x=round.plus;
  if(!x)return base;
  if(x.cardPending)return {kind:'start'};
  if(round.main.length<6)return {...base,total:ELEVEN_TOTAL};
  if(x.first.length<PLUS_TOTAL)return {kind:'plus',slot:x.first.length+1,count:7+x.first.length,total:ELEVEN_TOTAL};
  const retryTotal=missed(round.main).length+missed(x.first).length;
  if(base.kind==='retry')return {...base,total:retryTotal};
  const misses=missed(x.first);
  if(x.retry.length<misses.length)return {kind:'plusRetry',slot:misses[x.retry.length]+1,
    count:round.retry.length+x.retry.length+1,total:retryTotal};
  return {kind:'done',correct:base.correct+x.first.filter(Boolean).length,total:ELEVEN_TOTAL,
    reviewed:base.reviewed+x.retry.filter(Boolean).length,still:base.still+missed(x.retry).length};
}

function mayHavePlus(raw,r){
  const x=raw?.plus;
  if(!object(x)||x.version!==1||Object.keys(x).sort().join(',')!=='cardPending,choice,first,retry,version'||
     !booleans(x.first,PLUS_TOTAL)||!booleans(x.retry,missed(x.first).length)||
     (x.choice!==null&&!index(x.choice))||typeof x.cardPending!=='boolean')return false;
  if(x.cardPending&&(r.main.length||r.retry.length||r.feedback||x.first.length||x.retry.length||x.choice!==null))return false;
  if(r.main.length<6&&(x.first.length||x.retry.length))return false;
  if(x.first.length<PLUS_TOTAL&&(r.retry.length||x.retry.length))return false;
  if(x.retry.length&&phase(r).kind!=='done')return false;
  const p=practicePhase({...r,plus:x});
  return (!raw.settled||p.kind==='done')&&(!r.feedback||['main','retry'].includes(p.kind))&&
    (x.choice===null||['plus','plusRetry'].includes(p.kind));
}

/** Preserve old six-item snapshots. Never silently downgrade a malformed v23 snapshot. */
export function sanitizePracticeRound(raw,id,options){
  if(!raw||raw.id!==id)return firstPracticeRound(id,options);
  const r=sanitizeRound(raw,id);
  if(validInsightRoundId(raw.insightId))r.insightId=raw.insightId;
  if(!has(raw,'plus'))return r;
  if(!mayHavePlus(raw,r))return firstPracticeRound(id,{...options,seed:r.seed});
  r.plus={version:1,first:[...raw.plus.first],retry:[...raw.plus.retry],choice:raw.plus.choice,cardPending:raw.plus.cardPending};
  return r;
}

export function matchesPracticeSnapshot(raw,r){
  if(!object(raw)||raw.id!==r.id||!Array.isArray(raw.main)||!Array.isArray(raw.retry)||
     raw.main.length!==r.main.length||raw.retry.length!==r.retry.length||
     !raw.main.every((x,i)=>x===r.main[i])||!raw.retry.every((x,i)=>x===r.retry[i])||
     r.settled!==(raw.settled===true)||has(raw,'plus')!==has(r,'plus')||
     has(raw,'insightId')&&(!validInsightRoundId(raw.insightId)||raw.insightId!==r.insightId))return false;
  if(!has(raw,'plus'))return true;
  return (practicePhase(r).kind!=='done'||r.settled)&&mayHavePlus(raw,r)&&JSON.stringify(canonicalPlus(raw.plus))===JSON.stringify(canonicalPlus(r.plus));
}
const canonicalPlus=x=>[x.version,x.first,x.retry,x.choice,x.cardPending];

export function practicePrompt(r,v,entry,items){
  const stage=practicePhase(r);
  if(stage.kind==='start'||stage.kind==='done')return stage;
  if(!['plus','plusRetry'].includes(stage.kind)){
    const question=prompt(r,v,entry);
    return {...question,...stage,actualPerson:entry.rounds[stage.person]?.person??null};
  }
  const row=items?.[stage.slot-1];
  if(!row)return {kind:'unavailable'};
  const rotation=((Math.imul(r.seed^Math.imul(stage.slot,0x45d9f3b),0x27d4eb2f)>>>0)+(stage.kind==='plusRetry'?1:0))%3;
  const order=[0,1,2].map(i=>(rotation+i)%3);
  return {...row,...stage,order,shown:order.map(i=>row.choices[i])};
}

export function answerPracticeRound(r,item,choice){
  const p=practicePhase(r);
  if(r.settled||p.kind!==item.kind)return false;
  if(p.kind==='main'||p.kind==='retry')return answerRound(r,item,choice);
  if(!['plus','plusRetry'].includes(p.kind)||p.slot!==item.slot||r.plus.choice!==null||!index(choice))return false;
  r.plus.choice=item.order[choice];
  return true;
}
export function advancePracticeRound(r,item){
  const p=practicePhase(r);
  if(r.settled||p.kind!==item.kind)return false;
  if(p.kind==='main'||p.kind==='retry')return advanceRound(r);
  if(!['plus','plusRetry'].includes(p.kind)||p.slot!==item.slot||r.plus.choice===null)return false;
  (p.kind==='plus'?r.plus.first:r.plus.retry).push(r.plus.choice===item.key);
  r.plus.choice=null;
  return true;
}

export function settleElevenRound(r,record){
  const end=practicePhase(r);
  if(!r.plus||r.settled||end.kind!=='done')return false;
  // Set the sentinel before the callback so a duplicate or re-entrant
  // transition cannot write a second score.
  r.settled=true;
  record([...r.main,...r.plus.first],end);
  return true;
}
