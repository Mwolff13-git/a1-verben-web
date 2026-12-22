import test from 'node:test';
import assert from 'node:assert/strict';
const m=new URL(import.meta.url.endsWith('.mjs')?'../verben/modules/':'../modules/',import.meta.url);
const {pilot}=await import(new URL('v20-grammar-pilot.js',m));
const {begin,item,act,ready}=await import(new URL('v20-grammar-model.js',m));
const {ruleMarkup,renderLesson}=await import(new URL('v20-grammar-view.js',m));
const lesson=pilot.find(x=>x.id==='ort-zeit');
test('Präpositionsregeln und 32 Aufgaben bleiben über ort-zeit erreichbar',()=>{
 assert.equal(lesson.drills.length,8);
 assert.deepEqual(lesson.practiceSections.map(g=>g.drills.length),[7,6,6,5,8]);
 const ids=new Set(pilot.flatMap(t=>t.drills.map(d=>d.id))), rule=ruleMarkup(lesson);
 assert.equal((rule.match(/<summary>/g)||[]).length,1);
 for(const g of lesson.practiceSections){
  assert.ok(rule.includes(g.de)&&rule.includes(g.zh)&&g.rule.de&&g.rule.zh&&g.examples.every(ex=>ex.de&&ex.zh));
  let s=begin(g);
  for(const d of g.drills){
   assert.ok(!ids.has(d.id)&&d.prompt.de&&d.prompt.zh&&d.explain.de&&d.explain.zh);ids.add(d.id);
   if(d.kind==='choose'){
    assert.equal(new Set(d.choices.map(c=>c.de)).size,3);
    assert.equal(act(g,s,'choose',(d.correct+1)%3).feedback.result,'no');
    s=act(g,s,'choose',d.correct);
   }else{
    let words=d.answers[0].split(' ');
    for(const _ of d.tokens){
     const part=d.tokens.findIndex(t=>words.slice(0,t.split(' ').length).join(' ')===t);
     assert.notEqual(part,-1);s=act(g,s,'pick',part);words=words.slice(d.tokens[part].split(' ').length);
    }
    assert.ok(ready(d,s));s=act(g,s,'check');
   }
   assert.equal(s.feedback.result,'yes');s=act(g,s,'next');
  }
  assert.equal(item(g,s),undefined);
 }
});
test('Präpositionengruppen nutzen ihre eigene Sitzung und behalten den Zurückweg',()=>{
 const sessions=new Map();let buttons=[],back='';
 const mount={set innerHTML(html){buttons=[...html.matchAll(/<button[^>]*data-v20="([^"]+)"[^>]*>/g)].map(m=>({dataset:{v20:m[1],v20Section:m[0].match(/data-v20-section="([^"]+)"/)?.[1],v20Index:m[0].match(/data-v20-index="([^"]+)"/)?.[1]}}));},querySelector(){return null;},querySelectorAll(){return buttons;}};
 const click=(k,x)=>buttons.find(e=>e.dataset.v20===k&&(x===undefined||x===(e.dataset.v20Section??e.dataset.v20Index))).onclick();
 renderLesson(mount,lesson,sessions,{onBack:x=>{back=x;},onZh:()=>{},focus:false});
 assert.equal(buttons.filter(e=>e.dataset.v20==='pick-section').length,5);
 click('begin');click('choose','0');const original=sessions.get('ort-zeit');
 click('pick-section','wechsel');click('begin');click('choose','0');
 const current=sessions.get('ort-zeit:practice:wechsel');assert.equal(current.feedback.result,'no');
 click('section-menu');assert.equal(sessions.get('ort-zeit'),original);
 click('pick-section','wechsel');assert.equal(sessions.get('ort-zeit:practice:wechsel'),current);
 click('back');assert.equal(back,'ort-zeit');
});
