import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {extendGoethe} from '../modules/v17-goethe.js';
import {createSatzumbau,applySatzumbau,satzumbauMarkup} from '../modules/v18-satzumbau.js';
const read = name => readFileSync(new URL('../data/'+name,import.meta.url),'utf8');
const meta=JSON.parse(read('v17-catalogue.json'));
const expanded=JSON.parse(read('verb-expansion.json')).verbs;
const allBase=meta.rows.filter(x=>x[2]==='base').map(([de])=>expanded.find(v=>v.de===de)||{id:de,de});
const {verbs}=extendGoethe({verbs:allBase,groups:[]},meta,[1,2,3,4].map(i=>read('v17-source/batch-'+i+'.txt')));
const ui={
  esc:s=>s, words:(z,d)=>z+' '+d, title:(z,d)=>'<h2>'+z+' '+d+'</h2>',
  note:(z,d)=>'<p>'+z+' '+d+'</p>', action:(kind,z,d)=>'<button data-action="'+kind+'">'+z+' '+d+'</button>'
};
const sample=()=>createSatzumbau(verbs.find(v=>v.id==='anrufen'));
const picks=(state, keys)=>keys.reduce((s,k)=>applySatzumbau(s,'umbauPick',k),state);

test('exact V17 eligibility and consistent deterministically scrambled banks',()=>{
  assert.equal(verbs.length,152);
  assert.equal(verbs.filter(v=>v.separable).length,31);
  assert.equal(verbs.filter(v=>createSatzumbau(v)).length,30);
  for(const v of verbs){
    const s=createSatzumbau(v);
    assert.equal(!!s,v.separable&&v.id!=='kennenlernen',v.id); // No unreviewed Satzumbau task for the new label.
    if(!s)continue;
    assert.equal(new Set(s.bank).size,s.bank.length);
    assert.notDeepEqual(s.bank,s.answer);
    assert.deepEqual([...s.bank].sort(),[...s.answer].sort());
    assert.deepEqual(createSatzumbau(v),s);
    const done=applySatzumbau(picks(s,s.answer),'umbauCheck');
    assert.equal(done.status,'correct',v.id);
    assert.match(satzumbauMarkup(done,ui,false),/<strong>[^<]+\?<\/strong>/);
    assert.match(satzumbauMarkup(done,ui,false),/变位动词放在句首，可分前缀放在句末/);
  }
  assert.equal(createSatzumbau({id:'anrufen',separable:true,forms:['x','x','x']}),null);
  assert.equal(createSatzumbau({id:'toString',separable:true}),null);
});
test('tap, undo, reset, incomplete, and stale actions',()=>{
  const s=sample(), one=picks(s,['subject']);
  assert.equal(applySatzumbau(s,'umbauCheck'),s);
  assert.equal(applySatzumbau(s,'umbauPick','?'),s);
  assert.equal(applySatzumbau(one,'umbauPick','subject'),one);
  assert.deepEqual(applySatzumbau(one,'umbauUndo'),s);
  assert.deepEqual(applySatzumbau(one,'umbauReset'),s);
  assert.equal(applySatzumbau(one,'umbauFinish'),one);
  assert.deepEqual(s.selected,[]);
});
test('wrong order diagnosis, retry, correct answer, and idempotent terminal states',()=>{
  const s=sample();
  const wrong=applySatzumbau(picks(s,['subject','verb','middle','prefix']),'umbauCheck');
  assert.equal(wrong.status,'wrong');
  assert.match(satzumbauMarkup(wrong,ui,false),/an den Anfang der Frage/);
  assert.deepEqual(applySatzumbau(wrong,'umbauRetry'),s);
  const again=applySatzumbau(picks(s,['verb','subject','prefix','middle']),'umbauCheck');
  assert.match(satzumbauMarkup(again,ui,false),/ans Ende der Frage/);
  const skipped=applySatzumbau(again,'umbauSkip');
  assert.equal(skipped.status,'skipped');
  assert.equal(applySatzumbau(skipped,'umbauRetry'),skipped);
  assert.equal(satzumbauMarkup(skipped,ui,false),'');
  const correct=applySatzumbau(picks(s,s.answer),'umbauCheck');
  assert.match(satzumbauMarkup(correct,ui,false),/Ruft er mich an\?/);
  assert.equal(applySatzumbau(correct,'umbauSkip'),correct);
  const finished=applySatzumbau(correct,'umbauFinish');
  assert.equal(finished.status,'finished');
  assert.equal(applySatzumbau(finished,'umbauFinish'),finished);
  assert.equal(satzumbauMarkup(finished,ui,false),'');
});
test('bilingual optional UI uses buttons, natural capitalization and native controls',()=>{
  const s=sample(), first=satzumbauMarkup(s,ui,true);
  assert.match(first,/Er ruft mich an\./);
  assert.match(first,/一般疑问句/);
  assert.match(first,/data-action="backList"/);
  assert.match(first,/data-action="umbauSkip"/);
  assert.match(first,/data-action="umbauPick" data-choice="verb" lang="de"/);
  assert.match(first,/data-action="umbauCheck" disabled/);
  assert.match(satzumbauMarkup(picks(s,['verb']),ui,false),/data-choice="verb" lang="de" disabled/);
  assert.match(satzumbauMarkup(s,ui,false),/data-action="roundPause"/);
});
