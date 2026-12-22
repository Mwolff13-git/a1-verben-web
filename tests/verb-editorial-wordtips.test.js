import test from 'node:test';
import assert from 'node:assert/strict';
import details from '../modules/verb-exercise-editorial-details.js';
import recordings from '../modules/verb-exercise-recordings.js';
import {exerciseWordDetail,createExerciseMedia} from '../modules/verb-exercise-media.js';

test('reviewed additions preserve precise visible context and meaningful spelling',()=>{
  assert.equal(exerciseWordDetail('ihr','Die Eltern holen ihr Kind aus dem Kindergarten.').contextualZh,'他们的');
  assert.equal(exerciseWordDetail('ihr','Nur ihr Bruder zieht nach Dresden um.').contextualZh,'她的；他们的（依语境）');
  assert.equal(exerciseWordDetail('Klinik','Die Klinik liegt in der Stadt.').ipa,'ˈkliːnɪk');
  assert.equal(exerciseWordDetail('antwortst','Prüfe die Wortform antwortst.').zh,'题目中的待检查词形');
  assert.ok(details.uncertainWords.includes('antwortst'));
  assert.equal(Object.keys(details.byWord).length,1896);
  assert.equal(details.uncertainWords.length,36);
});
test('old exact word recordings can be reused only by reviewed identical case aliases',()=>{
  const key=Object.keys(recordings.existingWordAliases)[0], source=recordings.existingWordAliases[key];
  const old='audio/1234567890abcdef12345678.mp3';
  const m=createExerciseMedia({version:1,sentences:{},words:{},existingWordAliases:{[key]:source,wrong:'different'}},s=>s===source||s==='different',{[source]:old,different:old});
  assert.deepEqual(m.word('alias',key),{text:source});
  assert.equal(m.word('alias','wrong'),null);
  assert.equal(m.sentence('alias','___'),null);
});
