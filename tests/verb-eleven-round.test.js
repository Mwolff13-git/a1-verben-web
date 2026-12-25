import test from 'node:test';
import assert from 'node:assert/strict';
import {firstRound} from '../modules/v16-round-model.js';
import {plusCorpus,firstPracticeRound,practicePhase,practicePrompt,answerPracticeRound,
  advancePracticeRound,settleElevenRound,sanitizePracticeRound,matchesPracticeSnapshot} from '../modules/verb-eleven-round.js';
import {plusMarkup,elevenResultMarkup} from '../modules/verb-eleven-view.js';
import {recordVerbPerformance,blank,normalizeState,verbPerformance} from '../modules/learning-model.js';
import {blankMixed,nextMixed,scoreMixedMain,scoreMixedEleven,validateMixed,firstAttemptWeight,pickMixed} from '../modules/v18-mixed.js';
import {createProgressTransfer} from '../modules/v18-progress-store.js';
import {createBackup,readBackup} from '../modules/v18-backup.js';

const verb={id:'sein',de:'sein',forms:['bin','bist','ist','sind','seid','sind']};
const entry={rounds:verb.forms.map((answer,i)=>({first:{de:'Heute ___ '+i+'.',zh:'测试',answer},retry:{de:'Morgen ___ '+i+'.',zh:'复习',answer}}))};
const rows=[{verbId:verb.id,items:Array.from({length:5},(_,i)=>({slot:i+1,skill:'fixture',
  stemDe:'Im Kurs ___ wir heute zusammen. ('+i+')',cueZh:'请选择合适的形式。',
  modelDe:'Im Kurs sind wir heute zusammen. ('+i+')',modelZh:'我们今天一起上课。',
  choices:['sind','bist','bin'],key:0,whyDe:'Zu „wir“ gehört „sind“.',whyZh:'wir 搭配 sind。'}))}];
const items=plusCorpus(rows,[verb.id]).get(verb.id);
const read=r=>practicePrompt(r,verb,entry,items);
function respond(r,correct){
  const item=read(r);
  const right=item.order?item.order.indexOf(item.key):item.options.indexOf(item.answer);
  assert.ok(right>=0);
  const picked=correct?right:(right+1)%3;
  assert.ok(answerPracticeRound(r,item,picked));
  assert.equal(answerPracticeRound(r,item,picked),false);
  assert.ok(advancePracticeRound(r,item));
  assert.equal(advancePracticeRound(r,item),false);
}

test('new queue is six old prompts, five appended prompts, targeted review and exactly one settlement',()=>{
  const r=firstPracticeRound(verb.id,{seed:413});
  for(let n=1;n<=11;n++){
    const item=read(r);
    assert.equal(item.count,n);
    assert.equal(item.total,11);
    assert.equal(item.kind,n<=6?'main':'plus');
    assert.equal(settleElevenRound(r,()=>assert.fail('premature score')),false);
    respond(r,n!==2&&n!==8);
  }
  assert.equal(read(r).de,entry.rounds[1].retry.de);
  assert.deepEqual([read(r).count,read(r).total],[1,2]);respond(r,true);
  assert.equal(read(r).slot,2);
  assert.deepEqual([read(r).count,read(r).total],[2,2]);respond(r,true);
  const s=blank();
  assert.equal(settleElevenRound(r,(answers,end)=>{
    assert.deepEqual(end,{kind:'done',correct:9,total:11,reviewed:2,still:0});
    recordVerbPerformance(s,verb.id,answers);
  }),true);
  assert.equal(settleElevenRound(r,()=>assert.fail('duplicate score')),false);
  assert.deepEqual(verbPerformance(s,verb.id),{correct:9,total:11,stars:4});
});
test('stable shuffled option review and unfinished v23 snapshots resume safely',()=>{
  let r=firstPracticeRound(verb.id,{seed:17,cardPending:true});
  assert.equal(read(r).kind,'start');r.plus.cardPending=false;
  while(practicePhase(r).kind==='main')respond(r,true);
  const item=read(r),right=item.order.indexOf(item.key);answerPracticeRound(r,item,right);
  const saved=structuredClone(r);
  r=sanitizePracticeRound(saved,r.id);
  assert.ok(matchesPracticeSnapshot(saved,r));
  assert.deepEqual(read(r),item);
  assert.equal(r.plus.choice,item.key);
  assert.ok(advancePracticeRound(r,read(r)));
  assert.equal(read(r).count,8);
  assert.equal(practicePrompt(r,verb,entry,undefined).kind,'unavailable');
  const broken={...saved,plus:{...saved.plus,first:[false],choice:12}};
  assert.equal(matchesPracticeSnapshot(broken,sanitizePracticeRound(broken,r.id)),false);
});
test('legacy rounds and numeric ratings survive; a completed 11-score never downgrades',()=>{
  const s=blank();
  assert.ok(recordVerbPerformance(s,verb.id,[true,true,true,false,true,true]));
  assert.deepEqual(verbPerformance(normalizeState(s,{},[verb]),verb.id),{correct:5,total:6,stars:4});
  const legacy=firstRound(verb.id,1);
  assert.equal(practicePrompt(sanitizePracticeRound(legacy,verb.id),verb,entry,items).total,6);
  assert.ok(recordVerbPerformance(s,verb.id,Array(11).fill(false)));
  assert.equal(recordVerbPerformance(s,verb.id,Array(6).fill(true)),false);
  assert.deepEqual(verbPerformance(normalizeState(s,{},[verb]),verb.id),{correct:0,total:11,stars:0});
});
test('mixed scoring is persisted only after eleven first answers plus review',()=>{
  const m=blankMixed(),ids=[verb.id,'haben'];
  assert.ok(nextMixed(m,ids,{random:()=>0}));
  m.cursor.kind='task';m.round=firstPracticeRound(verb.id,{seed:99});
  for(let n=1;n<=11;n++){
    respond(m.round,n!==11);
    assert.ok(validateMixed(structuredClone(m),ids));
    assert.equal(m.scoredTurn,0);
    assert.equal(m.scores.sein,undefined);
  }
  respond(m.round,true);
  assert.ok(settleElevenRound(m.round,()=>assert.ok(scoreMixedEleven(m,verb.id,m.round))));
  assert.equal(scoreMixedEleven(m,verb.id,m.round),false);
  assert.deepEqual(validateMixed(structuredClone(m),ids).scores.sein,{correct:10,total:11});
  const bad=structuredClone(m);bad.scores.sein.correct=11;
  assert.equal(validateMixed(bad,ids),null);
  assert.ok(firstAttemptWeight({correct:3,total:11})>firstAttemptWeight(3));
  assert.equal(firstAttemptWeight({correct:11,total:11}),firstAttemptWeight(6));
  const old=blankMixed();assert.ok(nextMixed(old,ids,{random:()=>0}));
  old.cursor.kind='task';old.round=firstRound(verb.id,15);old.round.main=Array(6).fill(true);
  assert.ok(scoreMixedMain(old,verb.id,old.round.main,'mixed'));
  assert.equal(validateMixed(old,ids).scores.sein,6);
  const pick=blankMixed();
  assert.equal(pickMixed(pick,ids,{latestScores:{sein:{correct:11,total:11},haben:{correct:0,total:11}},random:()=>0.5}),'haben');
});
test('old and new v18 backup files round-trip in one schema, with pins independent',()=>{
  const store=new Map(),storage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)};
  const state=blank();state.cursor={id:verb.id,kind:'task'};
  const r=firstPracticeRound(verb.id);
  for(let i=0;i<8;i++)respond(r,true);
  recordVerbPerformance(state,verb.id,Array(11).fill(true));
  store.set('a1-verben-guided-v15',JSON.stringify(state));store.set('a1-verben-round-v16',JSON.stringify(r));
  const bridge=createProgressTransfer({storage,verbs:[verb],groups:[],exercises:new Map([[verb.id,entry]]),live:()=>({guided:state,round:r})});
  const backup=createBackup(bridge.read(),bridge.validate,{toISOString:()=> '2026-12-22T00:00:00.000Z'});
  const result=readBackup(backup.json,bridge.validate);
  assert.equal(result.state.round.plus.first.length,2);
  assert.deepEqual(result.state.guided.performance.sein,{correct:11,total:11});
  bridge.apply(result.state);
  assert.equal(JSON.parse(storage.getItem('a1-verben-round-v16')).plus.first.length,2);
  const old=bridge.read();old.guided.performance={sein:3};old.round=firstRound('sein');
  assert.equal(bridge.validate(old).state.guided.performance.sein,3);
  old.guided.performance={sein:{correct:12,total:11}};
  assert.throws(()=>bridge.validate(old));
});
test('choice feedback does not render completed sentences, explanations or audio before response',()=>{
  const r=firstPracticeRound(verb.id);
  for(let i=0;i<6;i++)respond(r,true);
  const ui={esc:String,words:(zh,de)=>de,title:(zh,de)=>de,note:(zh,de)=>de,
    action:(kind,zh,de)=>'['+kind+de+']',exercise:{textMarkup:x=>x,audioMarkup:()=>'<audio-marker>'}};
  const item=read(r),before=plusMarkup(verb,item,r,ui,false);
  assert.match(before,/7 von 11/u);
  for(const hidden of [item.modelDe,item.modelZh,item.whyDe,item.whyZh,'audio-marker'])assert.ok(!before.includes(hidden));
  assert.ok(answerPracticeRound(r,item,item.order.indexOf(item.key)));
  const after=plusMarkup(verb,item,r,ui,false);
  assert.ok(after.includes(item.modelDe)&&after.includes('audio-marker')&&after.includes(item.whyDe));
  assert.match(elevenResultMarkup(verb,{correct:9,total:11,reviewed:0,still:0},ui,false,false),/9 von 11 richtig/u);
});
test('the new catalogue fails closed on missing verbs or duplicate answers',()=>{
  assert.throws(()=>plusCorpus(rows,[verb.id,'haben']));
  const broken=structuredClone(rows);broken[0].items[0].choices=['sind','Sind','bist'];
  assert.throws(()=>plusCorpus(broken,[verb.id]));
});
