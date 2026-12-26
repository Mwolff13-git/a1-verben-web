import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {restoreBeforeContentP6} from './verb-content-p6-history.mjs';
import {exerciseWordDetail} from '../modules/verb-exercise-media.js?v=qa-content-p6-20261226';
import {gradeLevelAnswer} from '../modules/verb-level-model.js?v=qa-content-p6-20261226';
const text=p=>read(new URL(p,import.meta.url),'utf8'),json=p=>JSON.parse(text(p));
test('P6 exact scheinen instruction preserves the authored model, alternatives and scoring',()=>{
 const raw=text('../data/verb-levels-v1.json');
 const row=raw=>JSON.parse(raw).verbs.scheinen[2].find(x=>x.id==='l2-s04-a');
 const revised=row(raw),before=row(restoreBeforeContentP6(raw,'levels'));
 assert.deepEqual({...revised,prompt:before.prompt},before);
 assert.match(revised.prompt.de,/Ortsangabe „in Frankfurt“ weg.*Zeitangabe „Am Abend“/);
 assert.match(revised.prompt.zh,/去掉地点状语.*时间状语 „Am Abend“/);
 assert.equal(gradeLevelAnswer(revised,'Am Abend scheint der Mond.',false,2),'right');
 assert.equal(gradeLevelAnswer(revised,'Morgen scheint der Mond.',false,2),'wrong');
 assert.equal(gradeLevelAnswer(revised,'Am Abend vielleicht eine andere Fortsetzung.',false,2),'unclear');
});
test('P6 exact additional IPA appears across the approved exercise contexts',()=>{
 const e=json('../data/verb-vertiefung-v1.json').find(x=>x.verbId==='erlauben').items[0];
 assert.match(e.modelDe,/zusätzliche Pause/);
 for(const sentence of [e.stem,e.modelDe]){
  assert.equal(exerciseWordDetail('zusätzliche',sentence).ipa,'ˈtsuːˌzɛtslɪçə');
  assert.equal(exerciseWordDetail('zusätzliche',sentence).zh,'额外的；附加的');
 }
});
