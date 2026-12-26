let mutating=false;
import {LEVEL_SIZE,LEVEL_MIN_FIVE,displayLevel,levelRowId,levelScore,levelValue,record,unlockedLevel} from './verb-level-model.js?v=qa-content-p1-20261226';

export const LEVELS_KEY='a1-verben-levels-v1';
const MAX_BYTES=300_000, MAX_ROUNDS=1_000_000;
const EPOCH_KEY='a1-verben-navigation-epoch-v16';
const keys=(obj,allowed)=>record(obj)&&Object.keys(obj).every(k=>allowed.includes(k));
const whole=(n,low,high)=>Number.isSafeInteger(n)&&n>=low&&n<=high;
const tokenValid=t=>typeof t==='string'&&/^[0-9a-z]{10}-[0-9a-f]{24}$/.test(t);
const validResult=x=>x===0||x===1||x===null;
const validIdList=(rows,n=LEVEL_SIZE)=>Array.isArray(rows)&&rows.length<=n&&new Set(rows).size===rows.length&&rows.every(levelRowId);
export const blankLevels=()=>({version:1,verbs:Object.create(null)});
export const levelsNotEmpty=x=>Object.keys(x.verbs).length>0||!!x.active;
const EMPTY=Object.freeze(blankLevels());
const copy=raw=>JSON.parse(JSON.stringify(raw));

function checkedRound(raw,allowed,rows){
  if(!keys(raw,['id','level','token','picked','results','feedback','objective','day','i'])||
     !allowed.has(raw.id)||!levelValue(raw.level)||!tokenValid(raw.token)||!validIdList(raw.picked)||
     raw.picked.length!==LEVEL_SIZE||!whole(raw.i,0,LEVEL_SIZE-1)||!Array.isArray(raw.results)||
     raw.results.length!==raw.i+Number(raw.feedback)||!raw.results.every(validResult)||
     typeof raw.feedback!=='boolean'||typeof raw.objective!=='boolean'||(!raw.feedback&&raw.results.length!==raw.i)||
     !whole(raw.day,0,100_000)||unlockedLevel(rows[raw.id])<raw.level)return null;
  return {...raw,picked:[...raw.picked],results:[...raw.results]};
}
function checkedStat(raw){
  if(!keys(raw,['best','latest','rounds','errors','errorSlots','picked','day'])||
     !(raw.best===null||whole(raw.best,0,LEVEL_SIZE))||
     !(raw.latest===null||whole(raw.latest,0,LEVEL_SIZE)&&raw.best!==null&&raw.latest<=raw.best)||
     !whole(raw.rounds,1,MAX_ROUNDS)||!validIdList(raw.errors)||!validIdList(raw.picked)||raw.picked.length!==LEVEL_SIZE||
     !whole(raw.day,0,100_000))return null;
  const slots=raw.errorSlots??raw.errors.map(id=>raw.picked.indexOf(id)+1);
  if(!Array.isArray(slots)||slots.length!==raw.errors.length||
     new Set(slots).size!==slots.length||!slots.every(i=>whole(i,1,LEVEL_SIZE)))return null;
  return {...raw,errors:[...raw.errors],errorSlots:[...slots],picked:[...raw.picked]};
}
export function validateLevels(value,knownIds){
  if(!keys(value,['version','verbs','active'])||value.version!==1||!record(value.verbs))return null;
  const allowed=knownIds instanceof Set?knownIds:new Set(knownIds), out=blankLevels();
  for(const [id,row] of Object.entries(value.verbs)){
    if(!allowed.has(id)||!keys(row,['l1','2','3'])||row.l1!==true)return null;
    const l2=Object.hasOwn(row,'2')?checkedStat(row[2]):undefined;
    const l3=Object.hasOwn(row,'3')?checkedStat(row[3]):undefined;
    if(l2===null||l3===null||l3&&!(l2?.best>=LEVEL_MIN_FIVE))return null;
    out.verbs[id]={l1:true,...(l2?{2:l2}:{}),...(l3?{3:l3}:{})};
  }
  if(Object.hasOwn(value,'active')){
    const round=checkedRound(value.active,allowed,out.verbs);
    if(!round)return null;
    out.active=round;
  }
  return JSON.stringify(out).length<=MAX_BYTES?out:null;
}
export function createLevelStore({storage,ids,epoch}){
  const allowed=new Set(ids);
  let cacheRaw,cache;
  const parse=raw=>{
    if(raw===null)return EMPTY;
    if(raw===cacheRaw&&cache)return cache;
    if(raw.length>MAX_BYTES)throw Error('level storage size');
    const state=validateLevels(JSON.parse(raw),allowed);
    if(!state)throw Error('level storage schema');
    cacheRaw=raw;cache=state;
    return state;
  };
  function read({strict=false}={}){
    try{return parse(storage.getItem(LEVELS_KEY));}catch(e){if(strict)throw e;return EMPTY;}
  }
  function mutate(change){
    if(mutating)return false;
    mutating=true;
    try{
      if(epoch!==undefined&&(Number(storage.getItem(EPOCH_KEY))||0)!==epoch)return false;
      const before=storage.getItem(LEVELS_KEY), x=copy(parse(before));
      const changed=change(x);
      if(changed==='unchanged')return true;
      if(changed!==true)return false;
      const state=validateLevels(x,allowed);
      if(!state)return false;
      const serialized=JSON.stringify(state);
      if(serialized.length>MAX_BYTES||storage.getItem(LEVELS_KEY)!==before)return false;
      if(epoch!==undefined&&(Number(storage.getItem(EPOCH_KEY))||0)!==epoch)return false;
      storage.setItem(LEVELS_KEY,serialized);
      if(storage.getItem(LEVELS_KEY)!==serialized)return false;
      cacheRaw=serialized;cache=state;
      return true;
    }catch{return false;}finally{mutating=false;}
  }
  function earnL1(ids){
    const earned=[...new Set(ids)].filter(id=>allowed.has(id));
    if(!earned.length)return true;
    return mutate(x=>{
      let change=false;
      for(const id of earned)if(!Object.hasOwn(x.verbs,id)){x.verbs[id]={l1:true};change=true;}
      return change||'unchanged';
    });
  }
  function start(round,expected=null){
    return mutate(x=>{
      if((x.active?.token??null)!==expected||round.i!==0||round.results.length||round.feedback||round.objective)return false;
      x.active=round;return true;
    });
  }
  function transition(expected,next){
    return mutate(x=>{
      if(!x.active||x.active.token!==expected?.token||JSON.stringify(x.active)!==JSON.stringify(expected))return false;
      if(next===null){delete x.active;return true;}
      if(!next||next.token!==expected.token||next.id!==expected.id||next.level!==expected.level||
         next.day!==expected.day||JSON.stringify(next.picked)!==JSON.stringify(expected.picked))return false;
      const a=expected,b=next;
      if(a.feedback&&!b.feedback&&b.i===a.i+1&&JSON.stringify(a.results)===JSON.stringify(b.results)&&!b.objective){
        if(b.i===LEVEL_SIZE){
          const row=x.verbs[a.id], old=row[a.level], score=levelScore(a.results);
          const retained=new Map((old?.errorSlots??[]).map((slot,i)=>[slot,old.errors[i]]));
          a.results.forEach((result,i)=>{if(result===0)retained.set(i+1,a.picked[i]);else if(result===1)retained.delete(i+1);});
          const errorSlots=[...retained.keys()].sort((a,b)=>a-b),errors=errorSlots.map(n=>retained.get(n));
          row[a.level]={best:score===null?(old?.best??null):Math.max(old?.best??0,score),latest:score,
            rounds:Math.min(MAX_ROUNDS,(old?.rounds??0)+1),errors,errorSlots,picked:[...a.picked],day:a.day};
          delete x.active;
          return true;
        }
      }else if(!a.feedback&&b.i===a.i&&(!a.objective&&b.objective&&!b.feedback&&JSON.stringify(a.results)===JSON.stringify(b.results)||
        b.feedback&&b.objective===a.objective&&b.results.length===a.results.length+1&&b.results.slice(0,-1).every((r,i)=>r===a.results[i]))) {
        // One new objective result, never a re-scored response.
      }else return false;
      x.active=b;return true;
    });
  }
  return {read,earnL1,start,transition,
    validate:x=>validateLevels(x,allowed),
    importWrite:x=>[LEVELS_KEY,JSON.stringify(x)],
    mastered:(x,n)=>Object.values(x.verbs).filter(row=>displayLevel(row)>=n).length};
}
