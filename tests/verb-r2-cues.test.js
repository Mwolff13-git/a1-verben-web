import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {gradeLevelAnswer} from '../modules/verb-level-model.js';
import {levelTaskMarkup} from '../modules/verb-level-view.js';
const data=JSON.parse(fs.readFileSync(new URL('../data/verb-levels-v1.json',import.meta.url),'utf8'));
const cues=[
 ['liegen','l2-s02-a','Mehrere Karten'],['mieten','l2-s02-a','Mehrere Frauen'],['rauchen','l2-s02-a','Eine Frau'],
 ['telefonieren','l2-s01-a','Mehrere Personen'],['telefonieren','l2-s02-b','Mehrere Personen'],['wollen','l2-s02-a','Mehrere Personen'],
 ['leben','l2-s01-a','Eine Frau'],['leben','l2-s07-b','Eine Frau'],
 ...Object.entries({schwimmen:['l2-s07-a','l2-s08-b'],überweisen:['l2-s01-a','l2-s07-b'],verkaufen:['l2-s01-a','l2-s07-b'],vermieten:['l2-s08-a','l2-s07-b'],vorstellen:['l2-s01-a','l2-s02-b'],wiederholen:['l2-s01-a','l2-s02-b']}).flatMap(([v,list])=>list.map(id=>[v,id,'Mehrere Personen']))
];
const before=[['dürfen','l2-s08-b','Höfliche Anrede'],['leben','l2-s08-b','Eine Frau'],['liegen','l2-s07-b','Mehrere Karten'],['mieten','l2-s08-b','Mehrere Frauen']];
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const ui={esc,words:(z,d)=>esc(z)+' '+esc(d),note:(z,d)=>'<p class="hint">'+esc(z)+' '+esc(d)+'</p>',title:(z,d)=>esc(z)+' '+esc(d),action:(k,z,d)=>esc(k)+' '+esc(z)+' '+esc(d),exercise:{textMarkup:s=>esc(s)}};
test('R2 N08 all 20 advanced ambiguous rows show German person cue independent of optional Chinese; four previous cues retained',()=>{
 assert.equal(cues.length,20);
 for(const [id,taskId,label] of [...cues,...before]){
  const task=data.verbs[id][2].find(t=>t.id===taskId);assert.ok(task,id+taskId);
  const round={level:2,i:0,picked:[taskId],objective:false,feedback:false,results:[]},verb={id,de:id,zh:id};
  for(const errors of [false,true]){
   const markup=levelTaskMarkup({verb,round:{...round,errors},task},ui);
   const germanOnly=markup.replace(/<p class="gv-translation"[\s\S]*?<\/p>/gu,'');
   assert.match(germanOnly,new RegExp('<p class="hint">[^<]*'+label));
   assert(!germanOnly.includes(task.model.de),'answer not displayed in cue');
  }
 }
});
test('R2 N08 all 10,049 exact authored L2/L3 answers remain scored correctly',()=>{
 let primary=0,objective=0;
 for(const levels of Object.values(data.verbs))for(const n of [2,3])for(const task of levels[n]){
  for(const answer of task.answers){assert.equal(gradeLevelAnswer(task,answer,false,n),'right');primary++;}
  for(const answer of task.objective?.answers??[]){assert.equal(gradeLevelAnswer(task,answer,true,n),'right');objective++;}
 }
 assert.equal(primary,6982);assert.equal(objective,3067);
});
