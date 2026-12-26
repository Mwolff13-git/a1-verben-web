let mutating=false;
import {INSIGHT_PERSONS,INSIGHT_SKILLS,addInsightAttempt,applicationInsightPerson,blankInsights,createInsightsSchema,localReviewDay,mergeInsights,
  reviewedHistory,summarizeInsights,validInsightRoundId,validateInsights,verbTaskInsight,insightHistoryTimeValid} from './verb-insights-model.js?v=qa-content-p3-20261226';

import {LEVEL_SIZE,levelRowId,levelValue} from './verb-level-model.js?v=qa-content-p3-20261226';

export const INSIGHTS_KEY='a1-verben-insights-v1';
export const insightResetWrite=()=>[INSIGHTS_KEY,null];
const modeSet=new Set(['conjugation','gap','order','test']);
const owns=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
export function createVerbInsights({storage,verbs=[],groups=[],grammarTopics=[],exercises=new Map(),clock=()=>new Date()}){
  const schema=createInsightsSchema({verbs,groups,grammarTopics,exercises});
  let cacheText,cacheState;
  const checked=(raw,context={})=>{const x=validateInsights(raw,schema);return x&&insightHistoryTimeValid(x,{now:clock(),...context})?x:null;};
  function read({strict=false}={}){
    try{
      const raw=storage.getItem(INSIGHTS_KEY);
      if(raw===null)return blankInsights();
      if(raw===cacheText&&cacheState&&insightHistoryTimeValid(cacheState,{now:clock()}))return cacheState;
      if(raw.length>350_000)throw Error('Invalid insight storage size');
      const state=checked(JSON.parse(raw));
      if(state){cacheText=raw;cacheState=state;return state;}
      throw Error('Invalid insight storage data');
    }catch(e){if(strict)throw e;return blankInsights();}
  }
  let saveFailure=false;
  function mutate(fn){
    saveFailure=false;
    if(mutating){saveFailure=true;return false;}
    mutating=true;
    try{
      // Copy the validated snapshot: if the write fails, the last stored
      // version remains authoritative and is safe to retry.
      const x=JSON.parse(JSON.stringify(read({strict:true})));
      if(!fn(x))return false;
      if(!checked(x))throw Error('Invalid insight timestamp');
      const raw=JSON.stringify(x);
      storage.setItem(INSIGHTS_KEY,raw);
      cacheText=raw;cacheState=x;
      return true;
    }catch{saveFailure=true;return false;}finally{mutating=false;}
  }
  function recordVerb(round,item,ok){
    if(!schema.verbIds.has(round?.id)||!validInsightRoundId(round.insightId)||round.settled||typeof ok!=='boolean')return false;
    const pos=verbTaskInsight(item);
    if(pos===null)return false;
    if(pos<6&&(!Array.isArray(round.main)||round.main.length!==pos||round.feedback?.ok!==ok))return false;
    if(pos>=6&&(round.main?.length!==6||round.plus?.first?.length!==pos-6||
       !Number.isInteger(round.plus.choice)||!Number.isInteger(item.key)||(round.plus.choice===item.key)!==ok))return false;
    let detail=pos;
    if(pos<6){
      const authored=schema.exercises.get(round.id)?.rounds?.[pos]?.person;
      const actual=item.actualPerson??authored;
      if(actual!==undefined&&actual!==null&&(!Number.isSafeInteger(actual)||actual<0||actual>5||
         (authored??actual)!==actual))return false;
      // Index is a dedup key, not the pronoun. Unknown metadata still allows
      // an observed Boolean for the overall sample, but not a person claim.
      detail=actual??11;
    }
    const last=pos===(round.plus?10:5);
    return mutate(x=>addInsightAttempt(x,round.insightId,'verb',round.id,pos,detail,ok,last?localReviewDay(clock()):null));
  }
  function completeVerb(round){
    const id=round?.id, token=round?.insightId;
    if(!schema.verbIds.has(id)||!validInsightRoundId(token)||round.main?.length!==6||round.plus&&round.plus.first?.length!==5)return false;
    return mutate(x=>{
      const event=x.rounds.find(([t,l,v])=>t===token&&l==='verb'&&v===id);
      const total=round.plus?11:6;
      if(!event||event[4]===null||event[3].length!==total||event[3].some(([i],pos)=>i!==pos))return false;
      // History can restore an older input: never let a changed answer on
      // replay replace the first objective outcome that was recorded.
      const successes=event[3].filter(([, ,ok])=>ok).length;
      // A completion can be restored days later via history/import. Only the
      // calendar day of the final genuine first answer is eligible (recorded below).
      const d=event[4];
      const previous=owns(x.schedule,id)?x.schedule[id]:[];
      const good=successes*5>=total*4;
      const next=reviewedHistory(previous,[[d,good]]);
      if(JSON.stringify(next)===JSON.stringify(previous))return false;
      Object.defineProperty(x.schedule,id,{value:next,enumerable:true,writable:true,configurable:true});
      return true;
    });
  }
  function recordDailyVerbReview(round){
    const id=round?.id, first=round?.plus?[...round.main,...round.plus.first]:round?.main;
    const size=round?.plus?11:6;
    if(!schema.verbIds.has(id)||!Array.isArray(first)||first.length!==size||!first.every(x=>typeof x==='boolean'))return false;
    const d=localReviewDay(clock()), good=first.filter(Boolean).length*5>=size*4;
    try{
      const previous=read({strict:true}).schedule[id]??[];
      if(JSON.stringify(reviewedHistory(previous,[[d,good]]))===JSON.stringify(previous))return true;
    }catch{return false;}
    return mutate(x=>{
      const previous=owns(x.schedule,id)?x.schedule[id]:[];
      const next=reviewedHistory(previous,[[d,good]]);
      Object.defineProperty(x.schedule,id,{value:next,enumerable:true,writable:true,configurable:true});
      return true;
    });
  }
  // Higher Level daily mistake reviews update only the independent schedule.
  // Ordinary mistake training, abandoned or ungraded tasks never update it.
  function recordDailyLevelReview(round,entry){
    const id=round?.id,picked=round?.picked,results=round?.results;
    if(!schema.verbIds.has(id)||round?.dailyReview!==true||round.errors!==true||
       !levelValue(round.level)||!validInsightRoundId(round.token)||!Array.isArray(picked)||
       picked.length<1||picked.length>LEVEL_SIZE||new Set(picked).size!==picked.length||
       !entry?.byId||!picked.every(p=>levelRowId(p)&&entry.byId.has(p))||
       round.i!==picked.length||round.feedback!==false||!Array.isArray(results)||
       results.length!==picked.length||!results.every(v=>v===0||v===1))return false;
    const day=localReviewDay(clock()),good=results.filter(v=>v===1).length*5>=picked.length*4;
    try{
      const past=read({strict:true}).schedule[id]??[];
      if(JSON.stringify(reviewedHistory(past,[[day,good]]))===JSON.stringify(past))return true;
    }catch{return false;}
    return mutate(x=>{
      const previous=owns(x.schedule,id)?x.schedule[id]:[];
      const next=reviewedHistory(previous,[[day,good]]);
      Object.defineProperty(x.schedule,id,{value:next,enumerable:true,writable:true,configurable:true});
      return true;
    });
  }
  function recordGrammar(topic,state,result){
    if(!state||state.alternate||state.feedback||!schema.grammar.has(topic?.id)||
       !validInsightRoundId(state.insightId)||!['yes','no'].includes(result)||
       !Number.isSafeInteger(state.i)||state.i<0||state.i>127||
       !schema.grammar.get(topic.id).entry.drills[state.i])return false;
    return mutate(x=>addInsightAttempt(x,state.insightId,'grammar',topic.id,state.i,0,result==='yes'));
  }
  function recordLegacy(token,{verbId,mode,index,person,first,ok}={}){
    if(!validInsightRoundId(token)||!schema.verbIds.has(verbId)||!modeSet.has(mode)||
       first!==true||typeof ok!=='boolean'||!Number.isSafeInteger(index)||index<0||index>127)return false;
    const p=person===undefined?6:person;
    if(!Number.isSafeInteger(p)||p<0||p>6||(['order','gap'].includes(mode)&&p!==6))return false;
    return mutate(x=>addInsightAttempt(x,token,mode,verbId,index,p,ok));
  }
  function recordFocused(token,{verbId,kind,key,ok}={}){
    if(!validInsightRoundId(token)||!schema.verbIds.has(verbId)||typeof ok!=='boolean')return false;
    const p=kind==='person'?INSIGHT_PERSONS.indexOf(key):
      kind==='skill'?INSIGHT_SKILLS.indexOf(key):-1;
    if(p<0)return false;
    if(kind==='person'){
      const entry=schema.exercises.get(verbId);
      if(entry?.rounds?.length&&!entry.rounds.some(r=>r.person===p))return false;
    }
    return mutate(x=>addInsightAttempt(x,token,'focused',verbId,0,kind==='skill'?p+6:p,ok));
  }
  function recordApplication(token,{mode,verbId,index,person,ok}={}){
    if(!validInsightRoundId(token)||typeof ok!=='boolean'||!['typed','dialogue'].includes(mode))return false;
    const actual=applicationInsightPerson(schema,mode,verbId,index);
    if(actual===null||person!==actual)return false;
    return mutate(x=>addInsightAttempt(x,token,mode,verbId,index,actual,ok));
  }
  return {read,storageFailed:()=>saveFailure,recordVerb,completeVerb,recordDailyVerbReview,recordDailyLevelReview,recordGrammar,recordLegacy,recordFocused,recordApplication,
    validate:(raw,context)=>checked(raw,context),
    importedWrite:raw=>{const next=checked(raw);if(!next)throw Error('Invalid insight history');return [INSIGHTS_KEY,JSON.stringify(mergeInsights(read({strict:true}),next))];},
    summary:(statusFor,now=clock())=>summarizeInsights(read(),schema,statusFor,now)};
}
