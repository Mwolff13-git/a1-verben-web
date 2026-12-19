import test from 'node:test';
import assert from 'node:assert/strict';
import {blankMixed,validateMixed,nextMixed,pickMixed,scoreMixedMain,firstAttemptWeight} from '../modules/v18-mixed.js';
import {firstRound} from '../modules/v16-round-model.js';

const ids=['gut','schwach','neu','spaeter'];
const draw0=()=>0;
const scores=n=>Array.from({length:6},(_,i)=>i<n);

test('no invented grades; normal sixth first pass counted once',()=>{
  const m=blankMixed();
  assert.equal(scoreMixedMain(m,'gut',[true],'normal'),false);
  assert.equal(scoreMixedMain(m,'gut',scores(5),'manual'),false);
  assert.equal(scoreMixedMain(m,'gut',scores(5),'normal'),true);
  assert.equal(scoreMixedMain(m,'gut',scores(1),'normal'),false);
  assert.deepEqual(m.scores,{gut:5});
  assert.deepEqual(validateMixed(JSON.parse(JSON.stringify(m)),ids),m);
});

test('weaker verbs appear earlier, fresh verbs are inserted, no immediate repeats',()=>{
  const m=blankMixed();
  scoreMixedMain(m,'gut',scores(6),'normal');
  scoreMixedMain(m,'schwach',scores(1),'normal');
  assert.equal(pickMixed(m,ids,{random:()=>0.25}),'schwach');
  assert.ok(nextMixed(m,ids,{random:()=>0.25}));
  assert.ok(nextMixed(m,ids,{random:draw0}));
  assert.equal(m.cursor.id,'gut');
  assert.ok(nextMixed(m,ids,{random:draw0}));
  assert.equal(m.cursor.id,'neu');
  assert.equal(pickMixed(m,['neu']),null);
  for(let i=0;i<30;i++){
    const previous=m.cursor.id;
    assert.ok(nextMixed(m,ids,{random:draw0}));
    assert.notEqual(m.cursor.id,previous);
  }
  assert.deepEqual(validateMixed(m,ids),m);
});

test('saving, reloading and finishing retries cannot re-score the mixed turn',()=>{
  let m=blankMixed();
  nextMixed(m,ids,{random:draw0});
  m.cursor.kind='task';
  m.round=firstRound('gut',7);
  m.round.main.push(true,false);
  m.round.feedback={choice:'gehe',ok:true};
  m=validateMixed(JSON.parse(JSON.stringify(m)),ids);
  assert.deepEqual(m.round.feedback,{choice:'gehe',ok:true});
  m.round.feedback=null;
  m.round.main.push(false,false,false,false);
  assert.ok(scoreMixedMain(m,'gut',m.round.main,'mixed'));
  m.round.retry.push(true,true,true,true,true);
  m=validateMixed(JSON.parse(JSON.stringify(m)),ids);
  assert.equal(scoreMixedMain(m,'gut',m.round.main,'mixed'),false);
  const old=firstAttemptWeight(m.scores.gut);
  assert.equal(m.scores.gut,1);
  nextMixed(m,ids,{random:draw0});
  nextMixed(m,ids,{random:draw0});
  assert.equal(m.cursor.id,'neu'); // fresh slot
  nextMixed(m,ids,{random:draw0});
  assert.equal(m.cursor.id,'gut');
  m.cursor.kind='task';
  m.round=firstRound('gut',8);
  m.round.main.push(...scores(6));
  assert.ok(scoreMixedMain(m,'gut',m.round.main,'mixed'));
  assert.ok(firstAttemptWeight(m.scores.gut)<old);
});

test('reject malformed or mismatched imported route, no scores accepted for old history',()=>{
  const m=blankMixed();
  for(const bad of [{version:2},{turn:2},{recent:['gut']},{scores:{gut:1}},{scores:{ungelistet:1}},{scoredTurn:1}]) {
    assert.equal(validateMixed({...m,...bad},ids),null);
  }
  nextMixed(m,ids,{random:draw0});
  assert.equal(validateMixed({...m,cursor:{id:'neu',kind:'card'}},ids),null);
  m.cursor.kind='task';
  m.round=firstRound('gut',7);
  m.round.main.push(...scores(6));
  assert.equal(validateMixed(m,ids),null);
  assert.ok(scoreMixedMain(m,'gut',m.round.main,'mixed'));
  assert.equal(validateMixed({...m,scoredTurn:0},ids),null);
});
