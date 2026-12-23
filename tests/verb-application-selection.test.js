import test from 'node:test';
import assert from 'node:assert/strict';
import {filterApplicationVerbs,difficultApplicationVerbs,selectedApplicationItems} from '../modules/verb-application-selection.js';
const verbs=[{id:'fahren',de:'fahren',zh:'乘车',forms:['fährst'],group:'verkehr'},{id:'sein',de:'sein',zh:'是',forms:['bin'],group:'grund'},{id:'essen',de:'essen',zh:'吃',group:'essen'},{id:'lesen',de:'lesen',zh:'读',group:'essen'}];
const status=id=>id==='fahren'?'review':id==='sein'?'learned':'new';
const ids=rows=>rows.map(v=>v.id);
test('application search finds lemma/forms/Chinese, combines theme/status and does not mutate selection',()=>{
  const selected=new Set(['sein','fahren']);
  assert.deepEqual(ids(filterApplicationVerbs(verbs,status,{query:'faehrst',progress:'review'},selected)),['fahren']);
  assert.deepEqual(ids(filterApplicationVerbs(verbs,status,{query:'乘车',group:'verkehr'},selected)),['fahren']);
  assert.deepEqual(ids(filterApplicationVerbs(verbs,status,{query:'bin',group:'verkehr'},selected)),[]);
  assert.deepEqual(ids(filterApplicationVerbs(verbs,status,{selectedOnly:true},selected)),['fahren','sein']);
  assert.deepEqual([...selected],['sein','fahren']);
  const corpus={typed:new Map(verbs.map(v=>[v.id,[v.id]]))};
  assert.deepEqual(selectedApplicationItems(corpus,selected),['sein','fahren']);
});
test('difficult shortcuts only use genuine verb error rows, not successful, unknown or grammar evidence',()=>{
  const r=(lane,id,ok)=>['token',lane,id,ok.map((v,i)=>[i,i,v]),null];
  const state={rounds:[r('typed','fahren',[false,true]),r('verb','sein',[false,false]),r('grammar','essen',[false]),r('typed','lesen',[true]),r('typed','unknown',[false])]};
  assert.deepEqual(difficultApplicationVerbs(verbs,state),[{id:'sein',wrong:2,attempts:2},{id:'fahren',wrong:1,attempts:2}]);
  assert.deepEqual(difficultApplicationVerbs(verbs,state,1).map(v=>v.id),['sein']);
  assert.deepEqual(difficultApplicationVerbs(verbs,{rounds:[]}),[]);
});
