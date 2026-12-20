import test from 'node:test';
import assert from 'node:assert/strict';
import {blank,markSeen,normalizeState,recordVerbPerformance,verbPerformance} from '../modules/learning-model.js';

test('first pass performance distinguishes unseen, opened, and zero from real results',()=>{
  const state=blank(), id='sein';
  markSeen(state,id);
  assert.deepEqual(verbPerformance(state,id),{correct:null,total:6,stars:0});
  assert.equal(recordVerbPerformance(state,id,[true,false]),false);
  recordVerbPerformance(state,id,Array(6).fill(false));
  assert.deepEqual(verbPerformance(state,id,{sein:6}),{correct:0,total:6,stars:0});
  recordVerbPerformance(state,id,[true,true,true,true,false,false]);
  assert.deepEqual(verbPerformance(state,id),{correct:4,total:6,stars:3});
  recordVerbPerformance(state,id,Array(6).fill(true));
  assert.equal(verbPerformance(state,id).stars,5);
});

test('preserves historical exact scores and safely round-trips optional current scores',()=>{
  const id='sein', old=blank();
  assert.equal(verbPerformance(old,id,{sein:2}).stars,2);
  assert.equal(verbPerformance(old,id,{sein:7}).correct,null);
  old.performance={sein:5,haben:-1,other:2};
  const restored=normalizeState(JSON.parse(JSON.stringify(old)),{},[{id},{id:'haben'}]);
  assert.deepEqual(restored.performance,{sein:5});
  assert.deepEqual(verbPerformance(restored,id,{sein:6}),{correct:5,total:6,stars:4});
});
