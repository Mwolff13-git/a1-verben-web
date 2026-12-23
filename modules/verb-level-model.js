/** One release-time catalogue; a syntactically incomplete level is never startable. */
export const LEVEL_SLOTS = Object.freeze({
  2:Object.freeze(['form','form','transform','transform','case','case','correct','correct','translate','translate','listen','listen']),
  3:Object.freeze(['transform','transform','transform','translate','translate','translate','listen','listen','dialogue','dialogue','writing','writing'])
});
export const LEVEL_SIZE=12;
export const LEVEL_MIN_FIVE=11;
export const record=x=>!!x&&typeof x==='object'&&!Array.isArray(x)&&[Object.prototype,null].includes(Object.getPrototypeOf(x));
export const levelRowId=x=>typeof x==='string'&&/^[a-z0-9][a-z0-9._:-]{0,119}$/.test(x);
export const levelValue=x=>x===2||x===3;
const text=(x,max=1200)=>typeof x==='string'&&x.trim()===x&&x.length>0&&x.length<=max;
const pair=x=>record(x)&&text(x.de)&&text(x.zh);
const contextPair=x=>record(x)&&(text(x.de)||x.de==='')&&text(x.zh);
const answerList=(a,empty=false)=>Array.isArray(a)&&a.length>=(empty?0:1)&&a.length<=16&&a.every(x=>text(x,450));
const own=(o,k)=>Object.hasOwn(o,k);
export const exactLevelText=s=>typeof s==='string'?s.trim().normalize('NFC'):'';

export function levelAudioPath(repo,clip){
  if(typeof clip!=='string')return false;
  return repo==='verben'?/^audio\/[a-f0-9]{24}\.(?:mp3|wav)$/.test(clip):
    repo==='kurs'&&/^medien\/lernen\/[a-f0-9]{64}\.wav$/.test(clip);
}
function validAudio(a,model){
  return record(a)&&['prompt','model'].includes(a.role)&&text(a.text)&&levelAudioPath(a.repo,a.clip)&&
    (a.role!=='model'||exactLevelText(a.text)===exactLevelText(model.de));
}
const validObjective=x=>record(x)&&pair(x.prompt)&&(!own(x,'context')||contextPair(x.context))&&answerList(x.answers)&&pair(x.model)&&(!own(x,'closed')||typeof x.closed==='boolean');
export function validLevelTask(row,level){
  if(!record(row)||!levelRowId(row.id)||!Number.isInteger(row.slot)||LEVEL_SLOTS[level]?.[row.slot-1]!==row.kind||
     !pair(row.prompt)||!pair(row.model)||!answerList(row.answers,!!row.objective)||
     (own(row,'context')&&!contextPair(row.context))||(own(row,'why')&&!pair(row.why))||
     (own(row,'objective')&&!validObjective(row.objective))||!Array.isArray(row.sources)||row.sources.length<1||
     row.sources.length>12||!row.sources.every(s=>text(s,500)))return false;
  if(own(row,'rubric')&&(!Array.isArray(row.rubric)||row.rubric.length>8||!row.rubric.every(pair)))return false;
  const audio=row.audio??[];
  if(!Array.isArray(audio)||audio.length>6||!audio.every(a=>validAudio(a,row.model)))return false;
  if(row.kind==='listen'&&!audio.some(a=>a.role==='prompt'))return false;
  if(['dialogue','writing'].includes(row.kind)&&!row.objective)return false;
  if(row.objective&&normalizeLevelAnswer(row.objective.model.de)===normalizeLevelAnswer(row.model.de))return false;
  return true;
}
export function createLevelBank(raw,ids){
  const out=new Map();
  if(raw?.version!==1||!record(raw.verbs))return out;
  for(const id of ids){
    const source=own(raw.verbs,id)?raw.verbs[id]:null;
    if(!record(source))continue;
    const levels={};
    const claimed=new Set();
    for(const level of [2,3]){
      const rows=source[level];
      if(!Array.isArray(rows)||rows.length<LEVEL_SIZE||rows.length>LEVEL_SIZE*12)continue;
      const slots=Array.from({length:LEVEL_SIZE},()=>[]), byId=new Map();
      let intact=true;
      for(const row of rows){
        if(!validLevelTask(row,level)||byId.has(row.id)||claimed.has(row.id)){intact=false;break;}
        byId.set(row.id,row);slots[row.slot-1].push(row);
      }
      if(intact&&slots.every(s=>s.length)&&pickLevelRows({slots})){
        for(const key of byId.keys())claimed.add(key);
        levels[level]={slots,byId};
      }
    }
    if(levels[2])out.set(id,levels);
  }
  return out;
}
// Keep inner punctuation, grammar, capitalization, tokens and accent distinctions.
// A terminal full stop/question mark is not the intended skill in these tasks.
export function normalizeLevelAnswer(value){
  return typeof value==='string'?value.trim().normalize('NFC').replace(/[’‘]/g,"'").replace(/\s+/gu,' ').replace(/\s*[.!?]+$/u,''):'';
}
export const answerMatches=(raw,answers)=>answers.some(a=>normalizeLevelAnswer(raw)===normalizeLevelAnswer(a));

export function gradeLevelAnswer(task,raw,fallback=false,level=2){
  if(!task||typeof raw!=='string'||raw.length>450||!normalizeLevelAnswer(raw))return null;
  const item=fallback?task.objective:task;
  if(!item)return null;
  if(answerMatches(raw,item.answers))return 'right';
  if(!fallback&&task.objective)return 'unclear';
  if(fallback&&!item.closed&&item.answers.some(a=>/\s/u.test(a.trim())))return 'unclear';
  // If the author supplies no objectively finite answer space, unknown is
  // not wrong. Do not turn guesses or self-reports into scoring evidence.
  if(!fallback&&(['transform','translate','dialogue','writing'].includes(task.kind)||(level===3&&task.kind==='listen')))return 'unclear';
  return 'wrong';
}
export function levelScore(results){
  if(!Array.isArray(results)||results.length!==LEVEL_SIZE||!results.every(x=>x===1||x===0))return null;
  return results.reduce((a,b)=>a+b,0);
}
export const levelStars=n=>Number.isInteger(n)&&n>=0&&n<=LEVEL_SIZE?Math.round(5*n/LEVEL_SIZE):0;
export const displayLevel=({l1,2:l2,3:l3}={})=>l3?.best>=LEVEL_MIN_FIVE?3:l2?.best>=LEVEL_MIN_FIVE?2:l1?1:0;
export const unlockedLevel=({l1,2:l2}={})=>l2?.best>=LEVEL_MIN_FIVE?3:l1?2:1;
export const canStartLevel=(bank,progress,id,level)=>levelValue(level)&&unlockedLevel(progress.verbs[id])>=level&&!!bank.get(id)?.[level];
export function pickLevelRows(entry,previous=[]){
  const choices=entry.slots.map((slot,i)=>{
    const past=slot.findIndex(task=>task.id===previous[i]);
    return slot.slice(past+1).concat(slot.slice(0,past+1));
  });
  const used=new Map(), picked=Array(LEVEL_SIZE);
  function place(slot,visited){
    for(const candidate of choices[slot]){
      const key=normalizeLevelAnswer(candidate.model.de);
      if(visited.has(key))continue;
      visited.add(key);
      const owner=used.get(key);
      if(owner===undefined||place(owner,visited)){
        used.set(key,slot);picked[slot]=candidate.id;return true;
      }
    }
    return false;
  }
  for(let i=0;i<choices.length;i++)if(!place(i,new Set()))return null;
  return picked;
}
export function assessedL1History(log){
  const results=new Set();
  for(const [,lane,id,positions,date] of log?.rounds??[]){
    if(lane!=='verb'||date===null||![6,11].includes(positions.length)||
       !positions.every(([pos,,ok],i)=>pos===i&&typeof ok==='boolean'))continue;
    if(Math.round(5*positions.filter(([, ,ok])=>ok).length/positions.length)===5)results.add(id);
  }
  return results;
}
export function isBankRound(bank,round){
  if(!round)return false;
  const level=bank.get(round.id)?.[round.level];
  if(!level)return false;
  const items=round.picked.map(id=>level.byId.get(id));
  return items.every((task,i)=>task&&(round.errors||task.slot===i+1))&&
    (!round.objective||!!items[round.i]?.objective);
}
export function planVerbDay(verbs,progress,bank,{due=[],fresh=[],day=0}={}){
  const allIds=new Set(verbs.map(x=>x.id));
  const valid=xs=>Array.from(new Set(xs)).filter(id=>allIds.has(id));
  const levels=verbs.map(({id})=>{
    const data=progress.verbs[id], level=unlockedLevel(data);
    return level>1&&displayLevel(data)<level&&canStartLevel(bank,progress,id,level)?{id,level,lane:'open'}:null;
  }).filter(Boolean);
  const rev=id=>{
    const data=progress.verbs[id], level=[3,2].find(n=>canStartLevel(bank,progress,id,n)&&data?.[n]?.errors?.length)??1;
    return {id,level,lane:'due'};
  };
  const rotate=xs=>xs.length?xs.slice(day%xs.length).concat(xs.slice(0,day%xs.length)):xs;
  const stock=[valid(due).map(rev),rotate(valid(fresh)).map(id=>({id,level:1,lane:'new'})),rotate(levels)];
  const out=[], seen=new Set();
  for(let i=0;i<2;i++)for(const rows of stock){
    const row=rows.find(x=>!seen.has(x.id));
    if(row){out.push(row);seen.add(row.id);}
  }
  return out;
}
