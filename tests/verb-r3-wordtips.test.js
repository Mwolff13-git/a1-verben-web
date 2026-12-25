import fs from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';import test from 'node:test';
const variant='standalone';
const app=new URL('../',import.meta.url);
const read=f=>fs.readFileSync(new URL(f,app),'utf8');
const {corpus}=await import(new URL('modules/verb-data.js',app));
const {extendGoethe}=await import(new URL('modules/v17-goethe.js',app));
const {exerciseMeaning,createExerciseMarkup}=await import(new URL('modules/verb-exercise-media.js',app));
const base=vm.runInNewContext(read('modules/legacy.js').match(/const verbs=\[[\s\S]*?\n\];/u)[0]+'verbs');
const original=corpus(base,JSON.parse(read('data/verb-expansion.json')));
const {verbs}=extendGoethe(original,JSON.parse(read('data/v17-catalogue.json')),[1,2,3,4].map(i=>read('data/v17-source/batch-'+i+'.txt')));
const bank=JSON.parse(read('data/verb-levels-v1.json')).verbs;
const byId=new Map(verbs.map(v=>[v.id,v]));
const quote=s=>String(s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const ui=createExerciseMarkup({esc:quote},{},()=>{});
const targetRows=[
 ['aussteigen','2','l2-s05-a','model','aus'],
 ['aussteigen','2','l2-s06-a','model','aus'],
 ['aussteigen','2','l2-s10-a','model','aus'],
 ['aussteigen','2','l2-s05-b','context','aus'],
 ['einkaufen','3','l3-s08-a','model','ein'],
 ['anmelden','2','l2-s08-a','model','an'],
 ['anmelden','2','l2-s08-a','context','an'],
 ['anmelden','2','l2-s10-a','objective','an'],
 ['vorstellen','3','l3-s10-a','model','vor'],
];
test('R3-V02 production occurrence IDs distinguish preposition/article and separable particle',()=>{
 for(const [id,level,row,kind,token] of targetRows){
  const r=bank[id][level].find(r=>r.id===row),sentence=(kind==='objective'?r.objective.model:r[kind]).de;
  const text=ui.textMarkup(sentence,{id:row,verb:id});
  const seen=[...text.matchAll(new RegExp('data-spoken="'+token+'"[^>]+?data-word-id="([^"]+)"','gu'))].map(m=>m[1]);
  assert.equal(seen.length,2);
  assert.notEqual(seen[0],seen[1],'renderer already emits different occurrence IDs');
  // Current production click uses these three arguments only, for both occurrences.
  const ids=seen.map(v=>v.replace(/&quot;/g,'"').replace(/&amp;/g,'&'));
  const first=exerciseMeaning(byId.get(id),token,sentence,ids[0]),last=exerciseMeaning(byId.get(id),token,sentence,ids[1]);
  assert.match(first,token==='ein'?/不定冠词/:/介词/);assert.equal(last,'可分动词的前缀（句末）');
  assert.equal(exerciseMeaning(byId.get(id),token,sentence),null,'ambiguous missing occurrence is not guessed');
  console.log(variant,id,row,kind,JSON.stringify(sentence),'=>',first);
 }
});

test('R3 both genuine separable particles in coordinated clauses remain tips',()=>{
  const s='Am Samstag bringe ich Brot mit und Tom bringt Saft mit.';
  const offsets=[...s.matchAll(/mit/g)].map(m=>m.index);
  assert.match(exerciseMeaning(byId.get('mitbringen'),'mit',s,JSON.stringify(['a',offsets[0]])),/可分动词的前缀/);
  assert.match(exerciseMeaning(byId.get('mitbringen'),'mit',s,JSON.stringify(['a',offsets[1]])),/可分动词的前缀/);
});
