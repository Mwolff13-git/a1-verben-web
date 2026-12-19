import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import vm from 'node:vm';
import {corpus} from '../modules/verb-data.js';
import {practiceCorpus,firstRound,sanitizeRound,phase,prompt,answerRound,advanceRound} from '../modules/v16-round-model.js';
const json=async name=>JSON.parse(await fs.readFile(new URL('../data/'+name,import.meta.url),'utf8'));
const legacy=(await fs.readFile(new URL('../modules/legacy.js',import.meta.url),'utf8')).split('const $')[0];
const {verbs}=corpus(JSON.parse(JSON.stringify(vm.runInNewContext(legacy+'\n; verbs',{}))),await json('verb-expansion.json'));
const data=await json('v16-practice.json'), entries=practiceCorpus(data,verbs);
const byId=new Map(verbs.map(v=>[v.id,v]));
test('forty verbs, every person, and 480 unique per-verb prompts; exact choices',()=>{
 assert.equal(entries.size,40);
 for(const v of verbs){
  const entry=entries.get(v.id),r=firstRound(v.id);
  for(let i=0;i<6;i++){
   const item=prompt(r,v,entry);
   assert.equal(item.person,i);assert.equal(item.kind,'main');
   assert.equal(item.total,6);assert.equal(item.count,i+1);
   assert.equal(item.options.length,3);
   assert.equal(new Set(item.options.map(x=>x.toLowerCase())).size,3);
   const idx=item.options.indexOf(item.answer);
   assert(idx>=0);
   assert(answerRound(r,item,(idx+1)%3));assert(advanceRound(r));
  }
  for(let i=0;i<6;i++){
   const item=prompt(r,v,entry);
   assert.equal(item.kind,'retry');assert.equal(item.person,i);
   assert.notEqual(item.de,entry.rounds[i].first.de);
   assert(item.options.includes(item.answer));
   assert(answerRound(r,item,item.options.indexOf(item.answer)));assert(advanceRound(r));
  }
  assert.deepEqual(phase(r),{kind:'done',correct:0,reviewed:6,still:0});
 }
});
test('only incorrect forms get one new item, retained position and no duplicate response',()=>{
 const v=byId.get('sein'),e=entries.get(v.id);let r=firstRound(v.id);
 for(let i=0;i<6;i++){
  const q=prompt(r,v,e);const ix=q.options.indexOf(q.answer);
  assert(answerRound(r,q,i===0||i===4?(ix+1)%q.options.length:ix));
  assert(!answerRound(r,q,0));
  r=sanitizeRound(JSON.parse(JSON.stringify(r)),v.id);
  assert(advanceRound(r));assert(!advanceRound(r));
 }
 let q=prompt(r,v,e);assert.equal(q.person,0);
 assert(answerRound(r,q,q.options.indexOf(q.answer)));advanceRound(r);
 q=prompt(r,v,e);assert.equal(q.person,4);
 assert(answerRound(r,q,(q.options.indexOf(q.answer)+1)%3));advanceRound(r);
 assert.deepEqual(phase(r),{kind:'done',correct:4,reviewed:1,still:1});
});
test('corrupt rounds, duplicate text and incorrect forms cannot migrate silently',()=>{
 assert.deepEqual(sanitizeRound({id:'sein',main:[true],retry:[true],settled:true},'sein'),firstRound('sein'));
 const copy=structuredClone(data);
 copy.verbs.sein.round[0].answer='bist';
 assert.throws(()=>practiceCorpus(copy,verbs),/Invalid V16 item sein/);
 const dup=structuredClone(data);
 dup.verbs.sein.round[0].retry.de=dup.verbs.sein.round[0].de;
 assert.throws(()=>practiceCorpus(dup,verbs),/Duplicate V16 prompt sein/);
});
