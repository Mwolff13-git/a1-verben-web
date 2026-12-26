import {matchesPracticeSnapshot,practicePhase,sanitizePracticeRound} from './verb-eleven-round.js?v=qa-content-p2-20261226';
import {scoreParts,validVerbScore,verbScore} from './verb-eleven-score.js';

export const MIXED_KEY='a1-verben-mixed-v18';
const everyFresh=3, historyLimit=3;
const object=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const own=(obj,key)=>Object.prototype.hasOwnProperty.call(obj,key);

const booleans=(arr,max)=>Array.isArray(arr)&&arr.length<=max&&arr.every(x=>typeof x==='boolean');

export function blankMixed(){
  return {version:1,turn:0,scoredTurn:0,cursor:null,round:null,recent:[],visited:[],scores:{},normalScored:[]};
}

// Also used by progress import. Reject broken relationships rather than
// partially merging an import or manufacturing scores from legacy flags.
export function validateMixed(raw,knownIds){
  if(!object(raw)||raw.version!==1||!Number.isSafeInteger(raw.turn)||raw.turn<0||
     !Number.isSafeInteger(raw.scoredTurn)||raw.scoredTurn<0||raw.scoredTurn>raw.turn||
     !object(raw.scores))return null;
  const ids=new Set(knownIds), out=blankMixed();
  const validIds=(arr,max)=>Array.isArray(arr)&&arr.length<=max&&new Set(arr).size===arr.length&&arr.every(id=>ids.has(id));
  const recent=raw.recent;
  if(!Array.isArray(recent)||recent.length>historyLimit||recent.length!==Math.min(raw.turn,historyLimit)||
     !recent.every((id,i)=>ids.has(id)&&(!i||id!==recent[i-1]))||
     !validIds(raw.visited,Math.min(raw.turn,ids.size))||!validIds(raw.normalScored,ids.size))return null;
  const visited=new Set(raw.visited);
  if(!recent.every(id=>visited.has(id)))return null;
  for(const [id,value] of Object.entries(raw.scores)){
    if(!ids.has(id)||!validVerbScore(value))return null;
  }
  if(!raw.normalScored.every(id=>own(raw.scores,id))||
     Object.keys(raw.scores).some(id=>!visited.has(id)&&!raw.normalScored.includes(id)))return null;
  const c=raw.cursor;
  if(raw.turn===0){
    if(c!==null||raw.round!==null)return null;
  }else{
    if(!object(c)||c.id!==recent.at(-1)||!['card','task'].includes(c.kind))return null;
    out.cursor={kind:c.kind,id:c.id};
    if(c.kind==='card'){
      if(raw.round!==null||raw.scoredTurn===raw.turn)return null;
    }else{
      const r=raw.round;
      if(!object(r)||r.id!==c.id||!Number.isInteger(r.seed)||r.seed<0||r.seed>0xffffffff||
         !booleans(r.main,6)||!booleans(r.retry,r.main.filter(x=>!x).length)||
         (r.main.length<6&&r.retry.length)||typeof r.settled!=='boolean')return null;
      out.round=sanitizePracticeRound(r,c.id);
      if(!matchesPracticeSnapshot(r,out.round))return null;
      const modern=!!out.round.plus;
      // Legacy archives recorded the sixth initial answer immediately.
      // New archives record only the complete 11-task result after reviews.
      const committed=modern?r.settled:r.main.length===6;
      if(!modern&&r.settled)return null;
      if(committed!==(raw.scoredTurn===raw.turn)||(committed&&!own(raw.scores,c.id)))return null;
      if(modern&&committed){
        const score=scoreParts(raw.scores[c.id]);
        if(!score||score.total!==11||score.correct!==practicePhase(out.round).correct)return null;
      }
      if(r.feedback!==null&&(!object(r.feedback)||typeof r.feedback.ok!=='boolean'||!out.round.feedback))return null;
    }
  }
  return {...out,turn:raw.turn,scoredTurn:raw.scoredTurn,recent:[...recent],visited:[...visited],
    scores:Object.fromEntries(Object.entries(raw.scores)),normalScored:[...raw.normalScored]};
}

export function firstAttemptWeight(score){
  // Errors matter much more than a single unlucky response. The latest
  // observed first pass replaces the past score, so recovery takes effect.
  const parts=scoreParts(score);
  if(!parts)return 1;
  const errors=6*(parts.total-parts.correct)/parts.total;
  return 1+errors*errors;
}

export function pickMixed(mixed,knownIds,{review=[],freshPriority=[],latestScores={},scheduledDue=[],random=Math.random}={}){
  const all=[...new Set(knownIds)];
  const last=mixed.recent.at(-1);
  const choices=all.filter(id=>id!==last);
  if(!choices.length)return null;
  const visited=new Set(mixed.visited), board=new Set(review), priority=new Set(freshPriority);
  const score=id=>{
    const newest=own(latestScores,id)&&validVerbScore(latestScores[id])?latestScores[id]:null;
    const archive=own(mixed.scores,id)?mixed.scores[id]:null;
    return (scoreParts(newest)?.total===11?newest:scoreParts(archive)?.total===11?archive:newest)??archive;
  };
  const fresh=choices.filter(id=>!visited.has(id)&&score(id)===null);
  const known=choices.filter(id=>score(id)!==null||board.has(id));
  const freshTurn=mixed.turn>0&&(mixed.turn+1)%everyFresh===0;
  const due=scheduledDue.find(id=>choices.includes(id));
  if(due&&!(freshTurn&&fresh.length))return due;
  const newFirst=fresh.filter(id=>priority.has(id));
  const pool=(!known.length||freshTurn)&&fresh.length?(newFirst.length?newFirst:fresh):known.length?known:choices;
  const weights=pool.map(id=>(score(id)!==null?firstAttemptWeight(score(id)):board.has(id)?3:1)*
    (mixed.recent.slice(0,-1).includes(id)?0.45:1));
  const sum=weights.reduce((a,b)=>a+b,0);
  let draw=Math.max(0,Math.min(1,Number(random())||0))*sum;
  for(let i=0;i<pool.length;i++){
    draw-=weights[i];
    if(draw<0)return pool[i];
  }
  return pool.at(-1);
}

export function nextMixed(mixed,knownIds,options){
  const id=pickMixed(mixed,knownIds,options);
  if(id===null)return false;
  mixed.turn++;
  mixed.cursor={kind:'card',id};mixed.round=null;
  mixed.recent=[...mixed.recent,id].slice(-historyLimit);
  if(!mixed.visited.includes(id))mixed.visited.push(id);
  return true;
}

// The caller invokes this only on advancing the sixth primary prompt, not
// after retries, settling, restoring a history entry, or replaying a list card.
export function scoreMixedMain(mixed,id,main,source){
  if(!booleans(main,6)||main.length!==6)return false;
  if(source==='normal'){
    if(mixed.normalScored.includes(id))return false;
    mixed.normalScored.push(id);
  }else{
    if(source!=='mixed'||mixed.cursor?.kind!=='task'||mixed.cursor.id!==id||
       mixed.round?.main!==main||mixed.scoredTurn===mixed.turn)return false;
    mixed.scoredTurn=mixed.turn;
  }
  if(scoreParts(mixed.scores[id])?.total!==11)mixed.scores[id]=main.filter(Boolean).length;
  return true;
}


/** All eleven initial answers, no retry answers; call at one-shot settlement. */
export function scoreMixedEleven(mixed,id,r){
  if(mixed.cursor?.kind!=='task'||mixed.cursor.id!==id||mixed.round!==r||
     mixed.scoredTurn===mixed.turn||!r.settled||!r.plus||practicePhase(r).kind!=='done')return false;
  const value=verbScore([...r.main,...r.plus.first]);
  if(!value||value.total!==11)return false;
  mixed.scoredTurn=mixed.turn;
  mixed.scores[id]=value;
  return true;
}
