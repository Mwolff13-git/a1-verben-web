import fs from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {corpus} from '../modules/verb-data.js';
import {extendGoethe} from '../modules/v17-goethe.js';
import {practiceCorpus,firstRound,prompt,answerRound,advanceRound,sanitizeRound} from '../modules/v16-round-model.js';
import {newGoetheRetry,wrongFormExplanation} from '../modules/v19-form-feedback.js';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const raw=read('modules/legacy.js').match(/const verbs=(\[[\s\S]+?\n\]);/)[1];
const base=corpus(vm.runInNewContext('('+raw+')').slice(0,20),JSON.parse(read('data/verb-expansion.json')));
const v17=extendGoethe(base,JSON.parse(read('data/v17-catalogue.json')),[1,2,3,4].map(i=>read('data/v17-source/batch-'+i+'.txt')));
const legacy=practiceCorpus(JSON.parse(read('data/v16-practice.json')),base.verbs);
test('all 912 missed forms get a different bilingual prompt, same target, choices and saved feedback',()=>{
 let modern=0,existing=0;
 for(const verb of v17.verbs){
  const run=firstRound(verb.id,456), entry=v17.entries.get(verb.id)??legacy.get(verb.id);
  const original=[];
  for(let i=0;i<6;i++){
   const item=prompt(run,verb,entry);
   original.push(item);
   const wrong=item.options.find(x=>x!==item.answer);
   const note=wrongFormExplanation(verb,item,wrong);
   assert.match(note.zh,/主语/);
   assert.ok(note.zh.includes('“'+wrong+'”'));
   assert.ok(note.zh.includes('“'+item.answer+'”'));
   assert.equal(wrongFormExplanation(verb,item,item.answer),null);
   assert.ok(answerRound(run,item,item.options.indexOf(wrong)));
   assert.ok(advanceRound(run));
  }
  for(let i=0;i<6;i++){
   const item=prompt(run,verb,entry), prior=original[i];
   assert.equal(item.kind,'retry');
   assert.equal(item.reused,false,verb.id+'/'+i);
   assert.notEqual(item.de,prior.de,verb.id+'/'+i);
   assert.equal(item.person,prior.person);
   assert.equal(item.answer,entry.rounds[i].retry.answer);
   assert.equal(item.de.split('___').length,2);
   assert.match(item.zh,/\p{Script=Han}/u);
   assert.equal(item.options.filter(x=>x===item.answer).length,1);
   if(entry.goethe)assert.deepEqual(item.options,prompt(run,verb,{...entry,goethe:false}).options);
   assert.ok(answerRound(run,item,item.options.indexOf(item.answer)));
   const revived=sanitizeRound(JSON.parse(JSON.stringify(run)),verb.id);
   assert.deepEqual(prompt(revived,verb,entry),item);
   assert.deepEqual(revived.feedback,run.feedback);
   assert.ok(advanceRound(run));
   if(entry.goethe)modern++; else existing++;
  }
  assert.deepEqual(prompt(run,verb,entry),{kind:'done',correct:0,reviewed:6,still:0});
 }
 assert.equal(modern,672);
 assert.equal(existing,240);
});
test('concrete bilingual agreement, separable particle hint and absent context fallback',()=>{
 const verb=v17.verbs.find(x=>x.id==='abfliegen');
 const first=v17.entries.get(verb.id).rounds[0].first;
 assert.deepEqual(newGoetheRetry(verb,first),{de:'Ich ___ am Dienstag ab.',zh:'我星期二起飞。',answer:'fliege'});
 assert.match(wrongFormExplanation(verb,first,'fliegst').zh,/“fliegst”配 du.*“fliege”。动词的另一部分已在句末。$/u);
 assert.equal(newGoetheRetry({de:'no-template'},first),null);
 const rain=v17.verbs.find(x=>x.id==='regnen');
 assert.equal(newGoetheRetry(rain,{person:0,de:'Ich ___ gestern.',answer:'regne'}),null);
});
