
import test from 'node:test';
import assert from 'node:assert/strict';
import {begin,act,item,sentenceKey} from '../modules/v20-grammar-model.js';
import {pilot} from '../modules/v20-grammar-pilot.js';
import {more} from '../modules/v20-grammar-more.js';
const all=[...pilot,...more];
test('existing grammar skills are separated by stable topic IDs and each round reaches a finish',()=>{
 assert.equal(new Set(all.map(t=>t.id)).size,all.length);
 const seen=new Set();
 for(const t of all){
  assert.deepEqual(new Set(t.drills.map(d=>d.kind)),new Set(['choose','order','write']));
  let s=begin(t);
  const check=(d,follow=false)=>{
   assert.ok(!seen.has(d.id),d.id);seen.add(d.id);
   assert.ok(d.prompt.de&&d.prompt.zh&&d.explain.de&&d.explain.zh,d.id);
   if(follow)assert.equal(d.follow,undefined);
   if(d.kind==='choose'){
    assert.ok(d.choices[d.correct]?.de);
    assert.equal(d.choices.length,d.wrong.length);
    assert.equal(new Set(d.choices.map(x=>x.de)).size,d.choices.length);
   }else{
    assert.ok(d.answers.length);
    if(d.kind==='order'){
     const targets=new Set(d.answers.map(w=>sentenceKey(w,!!d.punctuation)));
     const match=(remaining,order=[])=>!remaining.length?targets.has(sentenceKey(order.map(i=>d.tokens[i]).join(' '),!!d.punctuation)):remaining.some(i=>match(remaining.filter(x=>x!==i),[...order,i]));
     assert.ok(d.tokens.length<=7&&match(d.tokens.map((_,i)=>i)),d.id);
    }
   }
   if(d.follow)check(d.follow,true);
  };
  for(const d of t.drills){
   check(d);
   if(d.kind==='choose')s=act(t,s,'choose',d.correct);
   else if(d.kind==='write'){s=act(t,s,'draft',d.answers[0]);s=act(t,s,'check');}
   else {s=act(t,s,'skip');continue;}
   assert.equal(s.feedback.result,'yes',d.id);s=act(t,s,'next');
  }
  assert.equal(item(t,s),undefined);assert.equal(s.first.length,t.drills.length);
 }
});
test('a targeted repeat is fresh, never becomes another first attempt, and cannot be replayed after feedback',()=>{
 const t=pilot[0];let s=begin(t);
 while(!item(t,s).follow)s=act(t,s,'skip');
 const d=item(t,s),wrong=d.correct===0?1:0;
 let f=act(t,s,'choose',wrong);
 assert.equal(f.feedback.result,'no');assert.equal(act(t,f,'choose',d.correct),f);
 const follow=act(t,f,'next');
 assert.equal(item(t,follow).id,d.follow.id);assert.notEqual(item(t,follow).prompt.de,d.prompt.de);
 const result=act(t,follow,'choose',d.follow.correct);
 assert.deepEqual(result.first,f.first);
 assert.equal(act(t,result,'next').i,f.i+1);
});
test('open writes accept authored variants and use a neutral comparison for unknown wording',()=>{
 const t=pilot.find(x=>x.id==='ort-zeit');let s=begin(t);
 while(item(t,s).kind!=='write')s=act(t,s,'skip');
 const d=item(t,s);
 assert.equal(act(t,act(t,s,'draft',d.answers[1]+'   '),'check').feedback.result,'yes');
 assert.equal(act(t,act(t,s,'draft','Eine andere Formulierung.'),'check').feedback.result,'compare');
 assert.equal(act(t,s,'check'),s);
 assert.equal(sentenceKey('İ'), 'i̇');
 assert.equal(sentenceKey('Am Montag   lerne ich Deutsch .'),'am montag lerne ich deutsch');
 assert.notEqual(sentenceKey('Kommst du?',true),sentenceKey('Kommst du.',true));
});
