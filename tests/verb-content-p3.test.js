import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {restoreBeforeContentP3} from './verb-content-p3-history.mjs';
import {gradeLevelAnswer} from '../modules/verb-level-model.js';
import {exerciseWordDetail} from '../modules/verb-exercise-media.js';
const text=p=>read(new URL(p,import.meta.url),'utf8');
test('standalone P3 exact verified leaf scope reconstructs accepted P2 bank and keeps all grading, audio, and exercise keys',()=>{
 const raw=text('../data/verb-levels-v1.json'),extra=text('../data/verb-vertiefung-v1.json');
 const before=JSON.parse(restoreBeforeContentP3(raw,'levels')),cur=JSON.parse(raw);
 restoreBeforeContentP3(extra,'extra');assert.equal(Object.keys(cur.verbs).length,152);
 let n=0,writes=0;
 for(const [v,group] of Object.entries(cur.verbs))for(const [l,variants] of Object.entries(group))for(const [i,task] of variants.entries()){
  n++;const prior=before.verbs[v][l][i];
  assert.equal(task.id,prior.id);assert.deepEqual(task.answers,prior.answers);
  assert.deepEqual(task.audio,prior.audio);assert.deepEqual(task.objective?.answers,prior.objective?.answers);
  if(task.why?.de==='Vergleiche, ob deine Nachricht alle Angaben enthält und klar ist, an wen sie gerichtet ist.'){
   writes++;assert.equal(l,'3');assert.equal(task.kind,'writing');assert.equal(task.why.zh,prior.why.zh);
  }
 }
 assert.equal(n,6504);assert.equal(writes,616);
 const t=cur.verbs.bedeuten[2].find(x=>x.id==='l2-s06-b');
 assert.equal(gradeLevelAnswer(t,'unseren'),'right');assert.equal(gradeLevelAnswer(t,'unsere'),'wrong');
 assert.match(t.why.de,/Dativ Plural/);assert.match(t.why.zh,/第三格复数/);
 const plus=JSON.parse(extra);
 assert.equal(plus.find(r=>r.verbId==='stehen').items[2].modelZh,'地址写在这封信的第一页上。');
 for(const [id,slot,w,ipa] of [['suchen',3,'Familie','faˈmiːli̯ə'],['ausmachen',1,'Musik','muˈziːk'],['abholen',2,'Paket','paˈkeːt']]){
  const sentence=plus.find(r=>r.verbId===id).items[slot-1].modelDe;
  assert.ok(sentence.includes(w));assert.equal(exerciseWordDetail(w,sentence).ipa,ipa);
 }
});
