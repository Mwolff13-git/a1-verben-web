import fs from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {corpus} from '../modules/verb-data.js';
import {extendGoethe} from '../modules/v17-goethe.js';
import {practiceCorpus,firstRound,prompt,answerRound,advanceRound} from '../modules/v16-round-model.js';
import {search,normalizeState,status} from '../modules/learning-model.js';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const raw=read('modules/legacy.js').match(/const verbs=(\[[\s\S]+?\n\]);/)[1];
const base=corpus(vm.runInNewContext('('+raw+')').slice(0,20),JSON.parse(read('data/verb-expansion.json')));
const v17=extendGoethe(base,JSON.parse(read('data/v17-catalogue.json')),[1,2,3,4].map(i=>read('data/v17-source/batch-'+i+'.txt')));
const v=id=>v17.verbs.find(x=>x.id===id);
test('152 stable cards, 4 × 28, 5 searchable sein expressions',()=>{
 assert.equal(v17.verbs.length,152);assert.equal(v17.entries.size,112);
 assert.deepEqual(v17.verbs.slice(0,40).map(v=>v.id),base.verbs.map(v=>v.id));
 const s=normalizeState({urlVersion:1,status:{sein:{passed:true}},cursor:{id:'schreiben',kind:'task'}},{},v17.verbs);
 assert.equal(status(s,'sein'),'learned');assert.equal(s.cursor.id,'schreiben');
 for(const f of ['an sein','aus sein','auf sein','weg sein','zu sein'])assert.deepEqual(search(v17.verbs,s,{query:f}).map(x=>x.id),['sein']);
 assert.equal(v('bringen').grammar,'irregular');assert.equal(v('arbeiten').grammar,'regular');
 assert.equal(v('abfliegen').separable,true);assert.equal(v('anziehen').reflexive,true);
 assert.deepEqual(v('regnen').showForms,['—','—','regnet','—','—','—']);
 assert.equal(v('rad-fahren').showForms[1],'fährst Rad');
 assert.equal(v('weh-tun').showForms[5],'tun weh');
 const re=search(v17.verbs,s,{grammar:'regular'}),ir=search(v17.verbs,s,{grammar:'irregular'});
 assert.equal(re.length+ir.length,152);assert.ok(re.length>20&&ir.length>20);
 assert.deepEqual(search(v17.verbs,s,{grammar:'irregular',query:'bringen'}).map(x=>x.id).sort(),['bringen','mitbringen']);
 assert.equal(practiceCorpus(JSON.parse(read('data/v16-practice.json')),base.verbs).size,40);
});
test('all 672 prompts and retries are actionable with 3 unique choices and one correct solution',()=>{
 let n=0;
 for(const verb of v17.verbs.slice(40)){
  const run=firstRound(verb.id,456), entry=v17.entries.get(verb.id);
  for(let i=0;i<12;i++){
   const item=prompt(run,verb,entry);
   assert.equal(item.kind,i<6?'main':'retry');
   assert.equal(item.options.length,3);assert.equal(new Set(item.options).size,3);
   assert.equal(item.options.filter(o=>o===item.answer).length,1);
   assert.equal(item.de.split('___').length,2);assert.match(item.zh,/\p{Script=Han}/u);
   assert.equal(item.answer.toLowerCase(),verb.forms[item.person].toLowerCase());
   const chosen=item.options.findIndex(s=>i<6?s!==item.answer:s===item.answer);
   assert.equal(answerRound(run,item,chosen),true);assert.equal(advanceRound(run),true);
   if(i<6)n++;
  }
  assert.deepEqual(prompt(run,verb,entry),{kind:'done',correct:0,reviewed:6,still:0});
 }
 assert.equal(n,672);
});
