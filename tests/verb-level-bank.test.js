import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {corpus} from '../modules/verb-data.js';
import {extendGoethe} from '../modules/v17-goethe.js';
import {createLevelBank, LEVEL_SLOTS, normalizeLevelAnswer, pickLevelRows} from '../modules/verb-level-model.js';
import recordings from '../modules/verb-exercise-recordings.js';

const read=name=>fs.readFileSync(new URL('../'+name,import.meta.url),'utf8');
const json=name=>JSON.parse(read(name));
const lexer=read('modules/legacy.js').match(/const verbs=(\[[\s\S]+?\n\]);/);
assert.ok(lexer,'actual legacy verb source');
const legacy=vm.runInNewContext('('+lexer[1]+')').slice(0,20);
const original=corpus(legacy,json('data/verb-expansion.json'));
const {verbs}=extendGoethe(original,json('data/v17-catalogue.json'),[1,2,3,4].map(i=>read('data/v17-source/batch-'+i+'.txt')));
const ids=verbs.map(v=>v.id);
const payload=json('data/verb-levels-v1.json');
const knownAudio={window:{}};
vm.runInNewContext(read('audio-manifest.js'),knownAudio);
const indexed=knownAudio.window.A1_VERBEN_GOOGLE_AUDIO;
const verbClips=new Set([
  ...Object.entries(indexed).map(([text, clip])=>JSON.stringify([text.normalize('NFC'),clip])),
  ...Object.values(recordings.sentences).flatMap(r=>r?.voice===27?[JSON.stringify([r.text.normalize('NFC'),r.clip])]:[]),
]);
test('both advanced levels cover the actual 152-verb catalogue with twelve distinct authored core slots',()=>{
 const bank=createLevelBank(payload,ids);
 assert.equal(ids.length,152);
 assert.deepEqual(Object.keys(payload.verbs).sort(),[...ids].sort());
 assert.equal(bank.size,152);
 let slots=0,variants=0;
 for(const [verb,v] of bank)for(const level of [2,3]){
   const b=v[level],context=verb+' L'+level;
   assert.ok(b,context);
   assert.equal(b.slots.length,12,context);
   slots+=b.slots.length;
   variants+=b.byId.size-12;
   let prior=[];
   for(let cycle=0;cycle<4;cycle++){
     const next=pickLevelRows(b,prior);
     assert.ok(next,context);
     assert.equal(next.length,12,context);
     const models=next.map(id=>b.byId.get(id));
     assert.deepEqual(models.map(r=>r.kind),LEVEL_SLOTS[level],context);
     assert.equal(new Set(models.map(r=>normalizeLevelAnswer(r.model.de))).size,12,context);
     assert.ok(models.filter(r=>r.kind==='listen').every(r=>r.audio?.some(clip=>clip.role==='prompt')),context);
     prior=next;
   }
 }
 assert.equal(slots,3648);
 assert.ok(variants>0);
});
test('all reused audio in the standalone verb repository maps to the exact declared text and a real file',()=>{
 const seen=new Set();let checked=0;
 for(const levels of Object.values(payload.verbs)) for(const level of [2,3])for(const row of levels[level])for(const audio of row.audio??[]){
   if(audio.repo!=='verben')continue;
   const key=JSON.stringify([audio.text.normalize('NFC'),audio.clip]);
   if(seen.has(key))continue;
   seen.add(key);checked++;
   assert.ok(verbClips.has(key),key);
   assert.ok(fs.existsSync(new URL('../'+audio.clip,import.meta.url)),audio.clip);
 }
 assert.ok(checked>=1500);
});
