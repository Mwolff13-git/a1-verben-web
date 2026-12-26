import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createLevelBank,gradeLevelAnswer,pickLevelRows,levelStars,normalizeLevelAnswer} from '../modules/verb-level-model.js';
import {createLevelStore,LEVELS_KEY} from '../modules/verb-level-store.js';
import {createVerbInsights,INSIGHTS_KEY} from '../modules/verb-insights-store.js';
import {newInsightRoundId} from '../modules/verb-insights-model.js';
const data=JSON.parse(fs.readFileSync(new URL('../data/verb-levels-v1.json',import.meta.url),'utf8'));
const rows=Object.entries(data.verbs).flatMap(([id,x])=>x[3].filter(r=>r.kind==='listen'&&r.objective).map(row=>[id,row]));
const memory=()=>{const e=new Map();return {getItem:k=>e.get(k)??null,setItem:(k,v)=>e.set(k,v),removeItem:k=>e.delete(k)};};
const rowOf=(v,id)=>rows.find(([x,r])=>x===v&&r.id===id)[1];
test('all Level 3 Hörfallbacks: authored answers, closed or open fields and correctable format',()=>{
 assert.equal(rows.length,304);
 let authored=0,bad=0,unassessed=0;
 const reviewedOpen=new Map([['sein/l3-s07-a',1],['rad-fahren/l3-s07-course',2],['regnen/l3-s07-course',2]]);
 for(const [id,row] of rows){
  for(const a of row.objective.answers){assert.equal(gradeLevelAnswer(row,a,true,3),'right',id+' '+row.id+' '+a);authored++;}
  const s=row.objective.answers[0].split('|').map(x=>x.trim());
  assert.equal(gradeLevelAnswer(row,s.join('  |  '),true,3),'right',id+' '+row.id);
  assert.equal(gradeLevelAnswer(row,s.slice(1).join('|'),true,3),'format',id+' '+row.id);
  assert.equal(gradeLevelAnswer(row,'   ',true,3),'format',id+' '+row.id);
  assert.equal(gradeLevelAnswer(row,s.concat('x').join('|'),true,3),'format');
  assert.equal(gradeLevelAnswer(row,s.map((x,i)=>i===0?' ':x).join('|'),true,3),'format');
  for(let i=0;i<s.length;i++){
   const fake=s.slice();fake[i]=fake[i].includes(':')&&row.objective.prompt.de.includes('Name: Angabe')?fake[i].split(':')[0]+': UNGUELTIG':'UNGUELTIG';
   // P4: an uninterpretable replacement is not evidence of a wrong
   // fact in a reviewed open cell. Actual counterfacts are tested
   // independently in the P4 suite; all closed cells remain strict.
   const open=row.objective.prompt.de.includes('Name: Angabe')||reviewedOpen.get(id+'/'+row.id)===i;
   assert.equal(gradeLevelAnswer(row,fake.join(' | '),true,3),open?'unclear':'wrong',id+' '+row.id+' '+fake);
   if(open)unassessed++;else bad++;
  }
 }
 assert.equal(authored,1267);assert.equal(bad,146);assert.equal(unassessed,483);
 const sein=rowOf('sein','l3-s07-a');
 assert.equal(gradeLevelAnswer(sein,'Mona | Nummer vom Büro | 030 48 72',true,3),'right');
 assert.equal(gradeLevelAnswer(sein,'Hans | Handynummer | 1234',true,3),'wrong');
 const shopping=rowOf('einkaufen','l3-s07-a');
 assert.equal(gradeLevelAnswer(shopping,'Tomaten | Äpfel | fünf Euro',true,3),'right');
 assert.equal(gradeLevelAnswer(shopping,'Äpfel | Äpfel | fünf Euro',true,3),'wrong');
 const writing=data.verbs.sein[3].find(r=>r.kind==='writing'&&r.objective&&!r.objective.closed);
 assert.equal(gradeLevelAnswer(writing,'Ein nicht objektiv prüfbarer anderer Satz.',true,3),'unclear');
});
test('one wrong factual answer produces 11/12, five stars and a retained mistake',()=>{
 const storage=memory(),bank=createLevelBank(data,['sein']),store=createLevelStore({storage,ids:['sein']});
 store.earnL1(['sein']);
 const start=level=>{const picked=pickLevelRows(bank.get('sein')[level]);assert.equal(store.start({id:'sein',level,token:newInsightRoundId(),picked,results:[],i:0,feedback:false,objective:false,day:20300}),true);return picked;};
 const next=(r,value)=>{const feedback={...r,feedback:true,results:[...r.results,value]};assert.equal(store.transition(r,feedback),true);assert.equal(store.transition(feedback,{...feedback,i:r.i+1,feedback:false,objective:false}),true);};
 start(2);for(let i=0;i<12;i++)next(store.read().active,1);
 const picked=start(3),bad=picked.indexOf('l3-s07-a');assert.ok(bad>=0);
 for(let i=0;i<12;i++){
  let r=store.read().active;
  if(i===bad){assert.equal(gradeLevelAnswer(rowOf('sein','l3-s07-a'),'FALSCH',false,3),'unclear');assert.equal(store.transition(r,{...r,objective:true}),true);r=store.read().active;assert.equal(gradeLevelAnswer(rowOf('sein','l3-s07-a'),'Hans | Handynummer | 1234',true,3),'wrong');next(r,0);}
  else next(r,1);
 }
 const stat=store.read().verbs.sein[3];assert.equal(stat.latest,11);assert.equal(levelStars(stat.latest),5);assert.deepEqual(stat.errors,['l3-s07-a']);
});
test('higher daily review is schedule-only, idempotent, and rejects incomplete/neutral/manual evidence',()=>{
 const storage=memory();let date=new Date('2026-12-22T12:00:00Z');
 const I=createVerbInsights({storage,verbs:[{id:'sein'}],clock:()=>date});
 const entry={byId:new Map(rows.filter(([v])=>v==='sein').map(([,r])=>[r.id,r]))};
 const round={id:'sein',level:3,token:newInsightRoundId(),picked:[...entry.byId.keys()],errors:true,dailyReview:true,i:2,feedback:false,results:[1,1]};
 assert.ok(I.recordDailyVerbReview({id:'sein',main:[true,true,true,true,true,true]}));
 date=new Date('2026-12-23T12:00:00Z');assert.equal(I.summary().due.length,1);
 storage.setItem(LEVELS_KEY,'unchanged levels');storage.setItem('pin-fixture','review');
 assert.equal(I.recordDailyLevelReview({...round,i:1},entry),false);
 assert.equal(I.recordDailyLevelReview({...round,results:[1,null]},entry),false);
 assert.equal(I.recordDailyLevelReview({...round,dailyReview:false},entry),false);
 assert.equal(I.recordDailyLevelReview({...round,picked:[round.picked[0],round.picked[0]]},entry),false);
 assert.equal(I.recordDailyLevelReview(round,entry),true);assert.equal(I.summary().due.length,0);
 assert.equal(I.read().rounds.length,0);assert.equal(I.recordDailyLevelReview(round,entry),true);assert.equal(I.read().schedule.sein.length,2);
 assert.equal(I.recordDailyLevelReview({...round,results:[1,0]},entry),true);assert.equal(I.recordDailyLevelReview(round,entry),true);assert.equal(I.read().schedule.sein.at(-1)[1],false);
 assert.equal(storage.getItem(LEVELS_KEY),'unchanged levels');assert.equal(storage.getItem('pin-fixture'),'review');
 date=new Date('2026-12-24T12:00:00Z');storage.setItem=()=>{throw Error('quota');};
 assert.equal(I.recordDailyLevelReview(round,entry),false);assert.equal(I.read().schedule.sein.length,2);
});
test('all 6504 alternatives selectable, and recorded rotation reaches each once or more',()=>{
 const bank=createLevelBank(data,Object.keys(data.verbs));assert.equal(bank.size,152);
 let count=0,rotated=0;
 for(const [v,levels] of bank)for(const l of [2,3]){
  const e=levels[l];assert(e,v+':'+l);
  for(const r of e.byId.values()){
   const slots=e.slots.map((s,i)=>i===r.slot-1?[r]:s);const got=pickLevelRows({slots});
   assert(got&&got[r.slot-1]===r.id,v+':'+r.id);
   assert.equal(new Set(got.map(id=>normalizeLevelAnswer(e.byId.get(id).model.de))).size,12);count++;
  }
  let prior=[],seen=new Set(),ids=new Set();
  for(let i=0;i<20000;i++){const next=pickLevelRows(e,prior),sig=JSON.stringify(next);assert(next);if(seen.has(sig))break;seen.add(sig);for(const id of next)ids.add(id);prior=next;}
  assert.equal(ids.size,e.byId.size,v+':'+l);rotated+=ids.size;
 }
 assert.equal(count,6504);assert.equal(rotated,6504);
});
test('explicit openings and clock aliases only; free continuations stay neutral',()=>{
let right=0,wrong=0,unknown=0,time=0,timeRows=0,allRows=0,seen={};
const labels=new Set(['Uhrzeit (24-Stunden-Format)','neue Uhrzeit im 24-Stunden-Format','Abfahrt im 24-Stunden-Format','späteste Uhrzeit','Arbeitsbeginn','Beginn der Pause','Filmbeginn','Treffzeit','Beginn vom Kurs','Uhrzeit','Startzeit']);
const parse=s=>{const m=s.trim().match(/^(\d{1,2}):(\d{2})(?: Uhr)?$/u)??s.trim().match(/^(\d{1,2}) Uhr(?: (\d{2}))?$/u);return m?[+m[1],+(m[2]??'00')]:null};
const pat=/(?:[Bb]eginne mit (?:der Zeitangabe )?„([^“]+)“|Aussagesatz mit „([^“]+)“ am Anfang|Aussage mit „([^“]+)“ am Anfang|Stelle „([^“]+)“ an den Anfang|Ersetze den Ort durch „([^“]+)“ am Satzanfang)/u;
for(const [v,levels] of Object.entries(data.verbs))for(const l of [2,3])for(const r of levels[l]){
 allRows++;
 for(const fallback of [false,true]){
  const item=fallback?r.objective:r;if(!item)continue;
  for(const a of item.answers){assert.equal(gradeLevelAnswer(r,a,fallback,l),'right',v+' '+r.id+' '+a);right++}
  const p=item.prompt.de;
  if((!fallback&&r.kind==='transform')||(fallback&&l===2&&r.kind==='translate'&&p.startsWith('Neue Übersetzung:'))){
   const prefix=p.match(pat)?.slice(1).find(Boolean);
   if(prefix){assert.equal(gradeLevelAnswer(r,'Eindeutig anderer Satzanfang.',fallback,l),'wrong',v+' '+r.id);assert.equal(gradeLevelAnswer(r,prefix+' vielleicht eine andere Fortsetzung.',fallback,l),'unclear',v+' '+r.id);wrong++;unknown++;const key=fallback?'translation':String(l);seen[key]=(seen[key]??0)+1;}
   if(!fallback&&l===3&&/\bbeginne mit dem Verb\b/iu.test(p)){assert.equal(gradeLevelAnswer(r,'Du hast heute Zeit.',false,l),'wrong');wrong++;seen.verbFirst=(seen.verbFirst??0)+1;}
  }
  if(fallback&&l===3&&r.kind==='dialogue'&&p.startsWith('Neue Situation: Frage in einer Ja-nein-Frage')){assert.equal(gradeLevelAnswer(r,'Frau Ebert hat heute Zeit?',true,3),'wrong');assert.equal(gradeLevelAnswer(r,'Wann hat Frau Ebert Zeit?',true,3),'wrong');assert.equal(gradeLevelAnswer(r,'Hat Frau Ebert vielleicht noch etwas Zeit?',true,3),'unclear');wrong+=2;unknown++;seen.dialogue=(seen.dialogue??0)+1;}
  if(fallback&&l===3&&r.kind==='listen'&&p.includes('geforderten Fakten')){
   const fields=item.context.de.split('|').map(x=>x.trim()), tuples=item.answers.map(a=>a.split('|').map(x=>x.trim()));let have=false;
   for(let i=0;i<fields.length;i++){
    if(!labels.has(fields[i]))continue;const source=tuples.find(a=>parse(a[i]));if(!source)continue;
    time++;have=true;const [h,m]=parse(source[i]),mm=String(m).padStart(2,'0');
    for(const alias of [h+':'+mm,String(h).padStart(2,'0')+':'+mm+' Uhr',h+' Uhr '+mm,...(m===0?[h+' Uhr']:[])]){const a=[...source];a[i]=alias;assert.equal(gradeLevelAnswer(r,a.join(' | '),true,3),'right',v+' '+r.id+' '+alias);}
    const a=[...source];a[i]=h+':'+String((m+1)%60).padStart(2,'0');assert.equal(gradeLevelAnswer(r,a.join('|'),true,3),'wrong',v+' '+r.id);
    a[i]='24:00';assert.equal(gradeLevelAnswer(r,a.join('|'),true,3),'wrong');a[i]='11:99';assert.equal(gradeLevelAnswer(r,a.join('|'),true,3),'wrong');
   }
   if(have)timeRows++;
  }
 }
}
assert.equal(allRows,6504);assert.equal(time,14);assert.equal(timeRows,11);
assert.deepEqual(seen,{'2':587,'3':748,translation:568,verbFirst:3,dialogue:272});
const sein=data.verbs.sein[3].find(r=>r.id==='l3-s01-a-context');assert.equal(gradeLevelAnswer(sein,'In diesem Beispiel bin du heute zu Hause.',false,3),'wrong');
assert.ok(right>=9988);assert.equal(wrong,2450);assert.equal(unknown,2175);
});

import {levelTaskMarkup} from '../modules/verb-level-view.js';
test('report alternatives show note rubric separately and own answer only escaped after feedback',()=>{
 const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
 const ui={esc,words:(z,d)=>esc(z)+' '+esc(d),note:(z,d)=>esc(z)+' '+esc(d),title:(z,d)=>esc(z)+' '+esc(d),action:(k,z,d)=>esc(k)+' '+esc(z)+' '+esc(d),exercise:{textMarkup:s=>esc(s)}};
 const sentinel='<img src=x onerror=alert(1)> & "quote"';let reports=0;
 for(const [v,rows] of Object.entries(data.verbs))for(const r of rows[3]){
  if(!r.id.endsWith('-report'))continue;reports++;
  const round={level:3,i:0,picked:[r.id],objective:true,feedback:true,results:[0]},verb={id:v,de:v,zh:v};
  const markup=levelTaskMarkup({verb,round,task:r,submitted:sentinel},ui);
  assert(markup.includes('data-level-own-answer'));assert(markup.includes(esc(sentinel)));assert(!markup.includes(sentinel));
  const detail=markup.match(/<details>([\s\S]+?)<\/details>/u)?.[1];assert(detail);
  const orig='Der Bericht nennt die richtigen Personen und passt Verb und Pronomen an.';
  assert(detail.includes(orig));assert(!markup.replace(/<details>[\s\S]+?<\/details>/u,'').includes(orig));
  assert(markup.includes('Die Notiz braucht keine angepasste Verbform.'));
  const before=levelTaskMarkup({verb,round:{...round,feedback:false,results:[]},task:r,submitted:sentinel},ui);
  assert(!before.includes('data-level-own-answer'));assert(!before.includes(esc(sentinel)));assert(!before.includes(r.model.de));
  const plain=levelTaskMarkup({verb,round:{...round,objective:false},task:r},ui);
  assert(!plain.includes('data-level-own-answer'));assert(plain.includes(orig));assert(!plain.includes('Die Notiz braucht keine angepasste Verbform.'));
 }
 assert.equal(reports,240);
});
