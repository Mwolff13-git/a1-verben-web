import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import vm from 'node:vm';
import {blank,normalizeState,status,markSeen,record,queueSkip,availableExtras,advance,finishExtra,search,solution,explain} from '../modules/learning-model.js';
import {corpus,spokenTexts} from '../modules/verb-data.js';
const old=(await fs.readFile(new URL('../modules/legacy.js',import.meta.url),'utf8')).split('const $')[0];
const raw=JSON.parse(JSON.stringify(vm.runInNewContext(old+'\n; verbs',{})));
const importJson=async p=>JSON.parse(await fs.readFile(new URL(p,import.meta.url),'utf8'));
const {verbs,groups}=corpus(raw,await importJson('../data/verb-expansion.json'));
const byId=new Map(verbs.map(v=>[v.id,v]));
test('Exact 20 old + 20 new definitions and compilation of Google synthesis corpus',async()=>{
 assert.equal(byId.size,40);
 assert.equal(groups.filter(g=>g.dialogueTask).length,5);
 assert.equal(groups.flatMap(g=>g.contrast||[]).length,5);
 const texts=spokenTexts(verbs,groups);
 const fixture=await importJson('../data/spoken-texts.json');
 assert.deepEqual(texts,fixture.texts);
 assert.equal(texts.length,318);
 assert.equal(new Set(texts.map(x=>x.toLocaleLowerCase('de-DE'))).size,315);
 assert(texts.includes('E-Mail'));
 assert(texts.includes('Du bezahlst den Kaffee.'));
});
test('Search normalized German forms and Chinese meaning, retain old learned flags',()=>{
 const s=normalizeState(null,{sein:true},verbs);
 assert.equal(status(s,'sein'),'learned');
 assert.deepEqual(search(verbs,s,{query:'bezahlst'}).map(v=>v.id),['bezahlen']);
 assert.deepEqual(search(verbs,s,{query:'付款'}).map(v=>v.id),['bezahlen']);
 assert.deepEqual(search(verbs,s,{query:'oeffnen'}).map(v=>v.id),['öffnen']);
 assert.deepEqual(search(verbs,s,{query:'schliessen'}).map(v=>v.id),['schließen']);
 assert(search(verbs,s,{query:'去'}).some(v=>v.id==='fahren'));
 assert(search(verbs,s,{query:'去'}).some(v=>v.id==='gehen'));
});
test('Skip is not mastery, three new steps yield one earlier actionable review',()=>{
 const s=blank();advance(s,verbs,groups,'sein',true);
 assert.equal(status(s,'sein'),'review');assert.equal(s.status.sein.passed,undefined);
 for(const id of ['haben','heißen']){record(s,id,true);advance(s,verbs,groups,id);}
 assert.deepEqual(s.cursor,{kind:'review',id:'sein',next:'kommen'});
 assert.equal(s.reviewBlock,1);
 const restored=normalizeState(JSON.parse(JSON.stringify(s)),{},verbs);
 assert.deepEqual(restored.cursor,s.cursor);assert.equal(restored.reviewBlock,1);
 record(s,'sein',true);assert.equal(status(s,'sein'),'learned');
});
test('Contrast/dialogue unlocked only after four individual tasks, skip remains eligible for manual review',()=>{
 const s=blank();
 for(const id of ['bestellen','bezahlen','kosten'])record(s,id,true);
 assert(!availableExtras(s,groups).some(e=>e.g.id==='restaurant-einkauf'));
 record(s,'suchen',true);advance(s,verbs,groups,'suchen');
 assert.equal(s.cursor.kind,'contrast');
 const key=s.cursor.extra;
 finishExtra(s,groups,true);
 assert.equal(s.extras[key],'deferred');
 assert.equal(s.cursor.kind,'dialogue');
 assert(availableExtras(s,groups,true).some(e=>e.key===key));
 assert(!availableExtras(s,groups).some(e=>e.key===key));
});
test('Correct sentence and error-specific feedback are coherent and deterministic',()=>{
 const v=byId.get('bezahlen'),t=v.task;
 assert.equal(solution(t),'Du bezahlst den Kaffee.');
 const a=explain(t,t.options.indexOf('bezahlt'),v);
 const b=explain(t,t.options.indexOf('bezahlen'),v);
 assert.match(a.de,/er\/sie\/es/);assert.match(b.zh,/原形/);assert.notDeepEqual(a,b);
});
