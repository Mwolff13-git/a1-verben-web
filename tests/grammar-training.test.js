import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const read=path=>readFile(new URL('../modules/'+path,import.meta.url),'utf8');
const data=await read('grammar-topics.js');
const legacy=await read('legacy.js');
const ui=await read('learning-ui.js');
const source=legacy.match(/const grammarQuestions=\[[\s\S]+?\n\];/)[0];
const original=Function(source+'return grammarQuestions;')();
const dataUrl='data:text/javascript;base64,'+Buffer.from(data).toString('base64');
const {topics}=await import(dataUrl);
const controller=(await read('grammar-training.js')).replace(/'\.\/grammar-topics\.js(?:\?[^']+)?'/u,JSON.stringify(dataUrl));
const {groupQuestions}=await import('data:text/javascript;base64,'+Buffer.from(controller).toString('base64'));
const groups=groupQuestions(original);
assert.equal(original.length,12);
assert.equal(groups.length,12);
assert.equal(topics.length,4);
for(const t of topics){assert.equal(t.items.length,6);assert.ok(t.rule&&t.ruleZh&&t.example&&t.exampleZh);}
const items=groups.flatMap(t=>t.items);
assert.equal(items.length,36);
assert.equal(new Set(items.map(q=>q.id)).size,36);
for(const q of items){
  assert.ok(q.de&&q.cn&&q.ex&&q.zh);
  assert.ok(Number.isInteger(q.correct)&&q.correct>=0&&q.correct<q.choices.length);
  assert.equal(new Set(q.choices).size,q.choices.length);
}
for(const [i,q] of original.entries()){
  const mapped=items.find(x=>x.id==='v17-item-'+(i+1));
  assert.deepEqual(mapped.choices,q.choices);
  assert.equal(mapped.choices[mapped.correct],q.answer);
}
assert.match(ui,/appendRules\(mount/);
assert.match(ui,/openTraining\(mount/);
assert.match(ui,/exerciseView==='practice-v17'\?'practice':exerciseView/);
console.log('Grammatik: 4×6 neue Aufgaben, 12 Originalaufgaben, 36 eindeutige IDs und UI-Hooks geprüft.');
