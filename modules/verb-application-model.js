import {APPLICATION_SCENES} from './verb-application-scenes.js?v=qa-content-p4-20261226';
import {mediaKey,sentenceWithAnswer} from './verb-exercise-media.js?v=qa-content-p4-20261226';
import {validInsightRoundId} from './verb-insights-model.js?v=qa-content-p4-20261226';

const modeSet=new Set(['typed','dialogue']);
const validPerson=n=>Number.isSafeInteger(n)&&n>=0&&n<6;
const normalizeAnswer=raw=>typeof raw==='string'?raw.normalize('NFC').trim().replace(/\s+/gu,' '):'';
export const normalizedApplicationAnswer=normalizeAnswer;
const fold=raw=>normalizeAnswer(raw).toLocaleLowerCase('de-DE');
const text=raw=>typeof raw==='string'&&raw.trim()===raw&&raw.length>0&&raw.length<=300;
function authoredForm(v,item){
  const actual=v?.forms?.[item.person];
  if(!text(actual)||!text(item.de)||!text(item.zh)||!text(item.answer)||!validPerson(item.person)||
    !item.model||sentenceWithAnswer(item.de,item.answer)!==item.model)return false;
  if(fold(actual)===fold(item.answer))return true;
  const [base,...tail]=actual.split(/\s+/u);
  // The exact finite form alone is acceptable only when the source prompt has
  // already provided the particle/other part of the authored form.
  return tail.length>0&&fold(base)===fold(item.answer)&&
    new RegExp('(?:^|\\s)'+tail.join(' ').replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?:[.!?]|$)','iu').test(item.de);
}

/** Independent application corpus. Guided rounds remain unchanged; no random
 * forms, alternate pronoun assumptions or incomplete audio substitutions. */
export function createApplicationCorpus({verbs=[],exercises=new Map()}={}){
  const byId=new Map(verbs.map(v=>[v.id,v]));
  const typed=new Map();
  for(const v of verbs){
    const rows=exercises.get(v.id)?.rounds;
    if(!Array.isArray(rows)||rows.length!==6)throw Error('Incomplete application corpus: '+v.id);
    typed.set(v.id,Object.freeze(rows.map((row,index)=>{
      const {de,zh,answer}=row.first??{};
      const item=Object.freeze({verbId:v.id,index,person:row.person,de,zh,answer,
        model:sentenceWithAnswer(de,answer),audioId:mediaKey('round',v.id,'main',index),
        contextTips:Object.freeze({})});
      if(!authoredForm(v,item))throw Error('Invalid application form: '+v.id+'/'+index);
      return item;
    })));
  }
  const dialogues=APPLICATION_SCENES.filter(scene=>scene.turns.every(t=>byId.has(t.verbId)));
  for(const scene of dialogues){
    if(scene.turns.length<3||scene.turns.length>4||new Set(scene.turns.map(t=>t.verbId)).size!==scene.turns.length||
      scene.turns.some(t=>!authoredForm(byId.get(t.verbId),t)))throw Error('Invalid application dialogue: '+scene.id);
  }
  return {typed,dialogues:Object.freeze(dialogues)};
}

/** Show only scenes for which all scored verbs really have learned status.
 * A manual review pin (status=review) therefore excludes a scene rather than
 * making an unseen or review-only verb appear mastered. Due and observed
 * weakness are ranking signals, never eligibility shortcuts. */
export function eligibleDialogues(corpus,statusFor,summary={}){
  if(typeof statusFor!=='function')return [];
  const due=new Set((summary?.due??[]).map(r=>r.id));
  const weak=summary?.recommendation?.verbId;
  const rank=s=>s.turns.reduce((n,t)=>n+Number(due.has(t.verbId))+2*Number(t.verbId===weak),0);
  return (corpus?.dialogues??[]).filter(s=>s.turns.every(t=>statusFor(t.verbId)==='learned'))
    .sort((a,b)=>rank(b)-rank(a)||(a.id<b.id?-1:a.id>b.id?1:0));
}
function withState(session,patch){return Object.freeze({...session,...patch});}
export function newApplicationSession(mode,items,token){
  if(!modeSet.has(mode)||!validInsightRoundId(token)||!Array.isArray(items)||
    items.length<3||items.length>912||items.some(t=>!t||!validPerson(t.person)||!text(t.verbId)||!text(t.answer)||!t.model)||
    (mode==='typed'&&items.length%6!==0)||
    (mode==='dialogue'&&(items.length>4||new Set(items.map(t=>t.verbId)).size!==items.length))||
    (mode==='typed'&&(new Set(items.map(t=>t.verbId)).size!==items.length/6||items.some((t,i)=>t.index!==i%6||t.verbId!==items[i-i%6].verbId))))return null;
  return Object.freeze({mode,token,items:Object.freeze([...items]),i:0,first:Object.freeze([]),feedback:null});
}
function score(item,raw,attempt){
  const given=normalizeAnswer(raw);
  if(!given||given.length>128||!item)return null;
  const expected=normalizeAnswer(item.answer),ok=fold(given)===fold(expected);
  return Object.freeze({ok,caseOnly:ok&&given!==expected,attempt});
}
/** A session snapshot never contains raw typed text. First outcomes are
 * append-only; rejected empty input and later retry do not create evidence. */
export function answerApplication(session,raw){
  if(!session||session.feedback||session.i!==session.first.length)return session;
  const feedback=score(session.items[session.i],raw,1);
  if(!feedback)return session;
  return withState(session,{feedback,first:Object.freeze([...session.first,feedback.ok])});
}
export function retryApplication(session,raw){
  if(!session?.feedback||session.feedback.ok||session.first.length!==session.i+1)return session;
  const feedback=score(session.items[session.i],raw,session.feedback.attempt+1);
  return feedback?withState(session,{feedback}):session;
}
export function advanceApplication(session){
  if(!session?.feedback||session.first.length!==session.i+1)return session;
  return withState(session,{i:session.i+1,feedback:null});
}
