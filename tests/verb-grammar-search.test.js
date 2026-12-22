import test from 'node:test';
import assert from 'node:assert/strict';
import {topics} from '../modules/grammar-topics.js';
import {pilot} from '../modules/v20-grammar-pilot.js';
import {more} from '../modules/v20-grammar-more.js';
import {grammarRuleIndex,grammarSearchTerms,grammarSearchValue,matchesGrammarRule,mountGrammarSearch} from '../modules/grammar-search.js';

const matches=(index,value)=>matchesGrammarRule(index,grammarSearchTerms(value));
const lessons=[...pilot,...more];
const index=id=>{
  const t=topics.find(x=>x.id===id);
  return grammarRuleIndex({id,lesson:lessons.find(x=>x.id===id),
    legacyText:t?[t.de,t.zh,t.rule,t.ruleZh,t.example,t.exampleZh]:[]});
};

test('real grammar rules match German aliases, topic tags, teaching examples and Chinese',()=>{
  const place=index('ort-zeit'), article=index('artikel'), pronouns=index('pronomen');
  for(const term of ['PRÄPOSITIONEN','praepositionen','prapositionen','in den Park','am Montag','介词','方向 时间','Wo? Wohin?']){
    assert.equal(matches(place,term),true,term);
  }
  for(const term of ['冠词','第四格','den Hund'])assert.equal(matches(article,term),true,term);
  assert.equal(matches(pronouns,'PERSONALPRONOMEN 第三格'),true);
  assert.equal(matches(place,'prapositionen abstraktertarnbegriff'),false);
  assert.equal(matches(place,'qwzxunbekannt'),false);
  assert.equal(matches(place,'   '),true);
  assert.equal(matches(place,'？ · '),true);
});

test('search indexes allowed rule fields rather than prompts, answers, choices, feedback or metadata',()=>{
  const s=grammarRuleIndex({id:'test-topic',legacyText:['Bisherige Regel'],lesson:{
    de:'Thema',zh:'语法主题',lead:{de:'Einleitung'},summary:{de:'Merkregel'},why:{de:'Begründung'},
    trap:{de:'Fehlerhinweis'},contrast:[{de:'Gegenbeispiel',focus:'Markupmetadatum'}],
    drills:[{prompt:{de:'Aufgabengeheimnis'},answers:['Antwortgeheimnis'],choices:[{de:'Auswahlgeheimnis'}],explain:{de:'Feedbackgeheimnis'}}],
    practiceSections:[{de:'Abschnittstitel',zh:'分组',rule:{de:'Abschnittsregel'},examples:[{de:'Abschnittsbeispiel'}],
      drills:[{answers:['Gruppengeheimnis']}]}],aux:'Zusatzgeheimnis'
  }});
  for(const q of ['Bisherige','Thema','Einleitung','Merkregel','Begründung','Fehlerhinweis','Gegenbeispiel','Abschnittstitel','Abschnittsregel','Abschnittsbeispiel','语法主','组']){
    assert.equal(matches(s,q),true,q);
  }
  for(const q of ['Markupmetadatum','Aufgabengeheimnis','Antwortgeheimnis','Auswahlgeheimnis','Feedbackgeheimnis','Gruppengeheimnis','Zusatzgeheimnis','test-topic']){
    assert.equal(matches(s,q),false,q);
  }
  assert.equal(grammarSearchValue('x'.repeat(200)).length,120);
  assert.equal(grammarSearchValue(null),'');
});

test('rules search keeps original cards, initializes from route value and clears and refocuses without writing storage',()=>{
  const el=()=>({events:{},attrs:{},addEventListener(k,fn){this.events[k]=fn;},
    setAttribute(k,v){this.attrs[k]=v;},focus(){this.focused=true;}});
  const input=el(), clear=el(), form=el(), de={}, zh={};
  form.querySelector=s=>s==='input'?input:clear;
  form.querySelectorAll=()=>[de,zh];
  const doc={createElement:tag=>{assert.equal(tag,'form');return form;}};
  const a={ownerDocument:doc,before(node){this.beforeNode=node;}}, b={ownerDocument:doc};
  const entries=[
    {id:'ort-zeit',card:a,lesson:lessons.find(t=>t.id==='ort-zeit')},
    {id:'aussage',card:b,lesson:lessons.find(t=>t.id==='aussage')}
  ];
  const changes=[];
  mountGrammarSearch(entries,{value:'介词',onQuery:v=>changes.push(v)});
  assert.equal(a.beforeNode,form);
  assert.equal(form.attrs.role,'search');
  assert.equal(a.hidden,false);assert.equal(b.hidden,true);
  assert.equal(de.textContent,'1 Grammatikthema');
  assert.deepEqual(changes,[]);
  input.value='unbekanntqwzx';input.events.input();
  assert.equal(a.hidden,true);assert.equal(b.hidden,true);
  assert.match(de.textContent,/Keine passenden/);assert.match(zh.textContent,/没有匹配/);
  clear.events.click();
  assert.equal(input.focused,true);
  assert.equal(clear.disabled,true);
  assert.equal(a.hidden,false);assert.equal(b.hidden,false);
  assert.deepEqual(changes,['unbekanntqwzx','']);
});
