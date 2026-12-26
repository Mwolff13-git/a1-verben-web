import {newGoetheRetry} from './v19-form-feedback.js?v=qa-content-p2-20261226';
/** Six present-tense prompts, then one fresh attempt per missed form. */
export const persons=Object.freeze(['ich','du','er/sie/es','wir','ihr','sie/Sie']);
const text=x=>typeof x==='string'&&x.trim()===x&&x.length>0&&x.length<=300;
const fold=x=>String(x).toLocaleLowerCase('de-DE');
const blank=/___/g;
export const splitSlot=de=>de.split('___');
function slotForm(form,expected){
  if(fold(form)===fold(expected))return form;
  const words=form.split(/\s+/);
  return words.length>1&&fold(words[0])===fold(expected)?words[0]:null;
}
function assertItem(row,v,p){
  if(!row||!text(row.de)||!text(row.zh)||!text(row.answer)||row.de.match(blank)?.length!==1||
     !slotForm(v.forms[p],row.answer))throw new Error('Invalid V16 item '+v.id+'/'+p);
  const full=v.forms[p].split(/\s+/);
  if(full.length>1&&fold(row.answer)!==fold(v.forms[p])&&!new RegExp('(?:^|\\s)'+full.slice(1).join(' ').replace(/[.*+?^$\x7b\x7d()|[\]\\]/g,'\\$&')+'[.!?]?$','iu').test(row.de))
    throw new Error('Missing separable prefix '+v.id+'/'+p);
  return {de:row.de,zh:row.zh,answer:row.answer};
}
export function practiceCorpus(payload,verbs){
  if(payload?.version!==1||!payload.verbs||Object.keys(payload.verbs).length!==verbs.length)
    throw new Error('Invalid V16 corpus');
  return new Map(verbs.map(v=>{
    const item=payload.verbs[v.id];
    if(!item||!Array.isArray(item.round)||item.round.length!==persons.length)throw new Error('Missing round '+v.id);
    const seen=new Set();
    const rounds=item.round.map((raw,p)=>{
      if(raw.person!==p)throw new Error('Unexpected V16 person '+v.id+'/'+p);
      const first=assertItem(raw,v,p),retry=assertItem(raw.retry,v,p);
      for(const row of [first,retry]){
        const k=fold(row.de);
        if(seen.has(k))throw new Error('Duplicate V16 prompt '+v.id+'/'+p);
        seen.add(k);
      }
      return {first,retry,person:p};
    });
    const notes=item.notes;
    return [v.id,{rounds,notes:notes&&text(notes.de)&&text(notes.zh)?{de:notes.de,zh:notes.zh,highlights:Array.isArray(notes.highlights)?notes.highlights.filter(text).slice(0,12):[]}:null}];
  }));
}
function mix(x){
  x=Math.imul(x^(x>>>16),0x45d9f3b);
  x=Math.imul(x^(x>>>16),0x45d9f3b);
  return (x^(x>>>16))>>>0;
}
function idSeed(id){
  let x=2166136261;
  for(const ch of String(id))x=Math.imul(x^ch.codePointAt(0),16777619);
  return x>>>0;
}
const seedOK=n=>Number.isInteger(n)&&n>=0&&n<=0xffffffff;
export function firstRound(id,seed=Math.floor(Math.random()*0x100000000)){
  return {id,seed:seedOK(seed)?seed:idSeed(id),main:[],retry:[],feedback:null,settled:false};
}
export function phase(r){
  if(r.main.length<6)return {kind:'main',person:r.main.length,count:r.main.length+1,total:6};
  const miss=r.main.flatMap((ok,i)=>ok?[]:[i]);
  if(r.retry.length<miss.length)return {kind:'retry',person:miss[r.retry.length],count:r.retry.length+1,total:miss.length};
  return {kind:'done',correct:r.main.filter(Boolean).length,reviewed:r.retry.filter(Boolean).length,still:r.retry.filter(x=>!x).length};
}
export function sanitizeRound(raw,id){
  if(raw?.id!==id||!Array.isArray(raw.main)||raw.main.length>6||!raw.main.every(x=>typeof x==='boolean')||
     !Array.isArray(raw.retry)||raw.retry.length>raw.main.filter(x=>!x).length||
     !raw.retry.every(x=>typeof x==='boolean')||(raw.main.length<6&&raw.retry.length))return firstRound(id);
  const out={id,seed:seedOK(raw.seed)?raw.seed:idSeed(id),main:[...raw.main],retry:[...raw.retry],settled:raw.settled===true,feedback:null};
  if(phase(out).kind!=='done')out.settled=false;
  if(!out.settled&&phase(out).kind!=='done'&&text(raw.feedback?.choice))out.feedback={choice:raw.feedback.choice,ok:raw.feedback.ok===true};
  return out;
}
export function prompt(r,v,entry){
  const stage=phase(r);
  if(stage.kind==='done')return stage;
  return formPrompt(v,entry,stage,r.seed);
}
/** Reuse an authored first item without manufacturing a round or its outcome. */
export function formPromptAt(v,entry,position,seed){
  if(!entry?.rounds?.[position])return null;
  return formPrompt(v,entry,{kind:'main',person:position,count:1,total:1},seed);
}
function formPrompt(v,entry,stage,seed){
  const authored=entry.rounds[stage.person];
  const row=authored[stage.kind==='main'?'first':'retry'];
  const forms=entry.goethe?v.forms:v.forms[stage.person].includes(' ')&&fold(v.forms[stage.person])!==fold(row.answer)?
       v.forms.map(f=>f.split(/\s+/)[0]):v.forms;
  const unique=new Map();
  for(const f of [row.answer,...forms])if(!unique.has(fold(f)))unique.set(fold(f),f);
  const pool=[...unique.values()].slice(1), options=[row.answer];
  // New rounds get one local seed; only the seed, verb and question/phase
  // affect layout. Repaints, focus, Back and reload don't reshuffle an item.
  const salt=stage.kind==='retry'?0xa5611c7d:0x27d4eb2f;
  const order=mix((seedOK(seed)?seed:idSeed(v.id))^idSeed(v.id)^Math.imul(stage.person+1,salt));
  for(let i=0;i<Math.min(2,pool.length);i++)options.push(pool[(order+i)%pool.length]);
  const shift=(order>>>16)%options.length;
  const transfer=entry.goethe===true?newGoetheRetry(v,row):null;
  const alternate=stage.kind==='retry'?transfer:null;
  return {...stage,...row,...alternate,actualPerson:authored.person,transferAvailable:entry.goethe!==true||!!transfer,reused:entry.goethe===true&&stage.kind==='retry'&&!alternate,options:options.slice(shift).concat(options.slice(0,shift))};
}
export function answerRound(r,item,index){
  if(!r||r.settled||r.feedback||item.kind==='done'||!Number.isInteger(index)||index<0||index>=item.options.length)return false;
  const choice=item.options[index];
  r.feedback={choice,ok:fold(choice)===fold(item.answer)};
  return true;
}
export function advanceRound(r){
  if(r.settled||!r.feedback)return false;
  const p=phase(r);
  if(p.kind==='done')return false;
  (p.kind==='main'?r.main:r.retry).push(r.feedback.ok);
  r.feedback=null;
  return true;
}
