import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,stat} from 'node:fs/promises';
import vm from 'node:vm';
import {grammarTopics,newGrammarTopics} from '../modules/v20-grammar-registry.js';
import {exactGrammarRecordings,grammarWordMeaning} from '../modules/v20-grammar-exact-media.js';
import {grammarRuleIndex,grammarSearchTerms,matchesGrammarRule} from '../modules/grammar-search.js';
import {ruleMarkup,grammarTopicLinks,grammarVerbLinks} from '../modules/v20-grammar-view.js';
import {resolveCourseEntry} from '../modules/course-entry.js';
import {act,begin,item,ready} from '../modules/v20-grammar-model.js';
import {createInsightsSchema,blankInsights,newInsightRoundId,validateInsights} from '../modules/verb-insights-model.js';
import recordingData from '../modules/verb-exercise-recordings.js';
import {tenseTopic} from '../modules/v20-grammar-tense.js';

const t=tenseTopic;
const expectedIds=['praesens','perfekt','hilfsverb','partizip','praeteritum','futur1','plusquamperfekt','futur2','vergleich'];
test('tense lesson is additive, bilingual and all six forms are represented',()=>{
 assert.equal(grammarTopics.length,15);
 assert.equal(newGrammarTopics.length,3);
 assert.deepEqual(t.lessonSections.map(s=>s.id),expectedIds);
 assert.ok(t.contrast.every(ex=>ex.de&&ex.zh));
 for(const section of t.lessonSections)assert.ok(section.de&&section.zh&&section.rule.de&&section.rule.zh&&section.examples.every(e=>e.de&&e.zh));
 const markup=ruleMarkup(t);
 for(const name of ['Präsens','Perfekt','Präteritum','Futur I','Plusquamperfekt','Futur II','我明天去学校'])assert.ok(markup.includes(name),name);
 assert.ok(markup.includes('Ich gehe morgen zur Schule.'));
 const visibleText=markup.replace(/<[^>]*>/g,'');
 assert.ok(visibleText.includes('Ich ging zur Schule.')&&visibleText.includes('Ich bin zur Schule gegangen.'));
 assert.ok(t.lessonSections.find(s=>s.id==='plusquamperfekt').de.includes('nur Überblick'));
 assert.ok(t.lessonSections.find(s=>s.id==='futur2').de.includes('nur Überblick'));
 const grammar=new Map(grammarTopics.map(x=>[x.id,x]));
 assert.deepEqual(resolveCourseEntry('?grammatik=zeitformen',new Map(),grammar),{type:'grammatik',id:'zeitformen'});
 for(const id of t.relatedTopicIds){assert.ok(grammar.has(id));assert.ok(grammar.get(id).relatedTopicIds.includes(t.id));}
 assert.match(grammarTopicLinks([t]),/\?grammatik=zeitformen/);
 const idx=grammarRuleIndex({id:t.id,lesson:t});
 for(const query of ['Zeitformen','Praesens','Praeteritum','完成时','过去完成时','Futur II','Partizip II'])assert.ok(matchesGrammarRule(idx,grammarSearchTerms(query)),query);
 const sentinel=grammarRuleIndex({id:t.id,lesson:{...t,drills:[{answers:['NichtImSuchindexXYZ']}]}});
 assert.ok(!matchesGrammarRule(sentinel,grammarSearchTerms('NichtImSuchindexXYZ')));
});
test('24 tasks: objective first attempts, correct explanations, alternative order and free text comparison',()=>{
 assert.equal(t.drills.length,24);
 assert.equal(new Set(t.drills.map(d=>d.id)).size,24);
 const otherIds=new Set(grammarTopics.filter(x=>x.id!==t.id).flatMap(x=>x.drills.map(d=>d.id)));
 for(const d of t.drills){assert.ok(!otherIds.has(d.id)&&d.prompt.de&&d.prompt.zh&&d.explain.de&&d.explain.zh);}
 let state=begin(t);
 for(const d of t.drills){
  if(d.kind==='choose'){
   assert.ok(d.choices.length>=2&&d.correct>=0&&d.correct<d.choices.length);
   assert.ok(d.choices.every(c=>c.de));
   for(let i=0;i<d.choices.length;i++){
    const graded=act(t,state,'choose',i);
    assert.equal(graded.feedback.result,i===d.correct?'yes':'no');
    assert.equal(graded.first.length,state.first.length+1);
    if(i!==d.correct)assert.ok(d.wrong[i]?.de&&d.wrong[i]?.zh);
   }
   state=act(t,state,'choose',d.correct);
  }else if(d.kind==='order'){
   for(const answer of d.answers){
    let rest=answer.split(' '),draft=state;
    while(rest.length){const k=d.tokens.findIndex((v,i)=>!draft.order.includes(i)&&rest.slice(0,v.split(' ').length).join(' ')===v);assert.ok(k>=0,answer);draft=act(t,draft,'pick',k);rest=rest.slice(d.tokens[k].split(' ').length);}
    assert.ok(ready(d,draft));assert.equal(act(t,draft,'check').feedback.result,'yes');
    state=act(t,draft,'check');if(answer!==d.answers.at(-1))state={...state,order:[],feedback:null,first:state.first.slice(0,-1)};
   }
  }else{
   assert.equal(act(t,act(t,state,'draft','Ein anderer Satz.'),'check').feedback.result,'compare');
   state=act(t,act(t,state,'draft',d.answers[0]),'check');
  }
  assert.equal(state.feedback.result,'yes');
  state=act(t,state,'next');
 }
 assert.equal(item(t,state),undefined);
 const oldTopics=grammarTopics.filter(x=>x.id!==t.id);
 const oldSchema=createInsightsSchema({grammarTopics:oldTopics}),newSchema=createInsightsSchema({grammarTopics});
 const token=newInsightRoundId(Date.parse('2026-12-23T01:00:00Z'));
 const old={...blankInsights(),rounds:[[token,'grammar','personalpronomen',[[0,0,true]],null]]};
 assert.deepEqual(validateInsights(old,newSchema),validateInsights(old,oldSchema));
 assert.ok(validateInsights({...old,rounds:[[token,'grammar',t.id,[[0,0,true]],null]]},newSchema));
});
test('only existing exact recordings are linked; tense word tips are scoped by sentence',async()=>{
 const sandbox={window:{}};
 vm.runInNewContext(await readFile(new URL('../audio-manifest.js',import.meta.url),'utf8'),sandbox);
 const base=sandbox.window.A1_VERBEN_GOOGLE_AUDIO;
 const texts=new Set([...t.contrast,...t.lessonSections.flatMap(x=>x.examples),...t.drills.map(x=>x.model).filter(Boolean)].map(x=>x.de));
 const linked=[...texts].filter(x=>exactGrammarRecordings[x]);
 assert.equal(linked.length,6);
 for(const text of linked){
  const clip=exactGrammarRecordings[text];
  assert.match(clip,/^audio\/[a-f\d]{24}\.mp3$/);
  assert.ok(base[text]===clip||Object.values(recordingData.sentences).some(x=>x.text===text&&x.voice===27&&x.clip===clip),text);
  assert.ok((await stat(new URL('../'+clip,import.meta.url))).size>250);
 }
 assert.equal(exactGrammarRecordings['Ich bin zur Schule gegangen.'],undefined);
 assert.match(grammarWordMeaning('Ich gehe morgen zur Schule.','gehe'),/现在时/);
 assert.match(grammarWordMeaning('Ich bin nach Hause gegangen.','bin'),/助动词/);
 assert.match(grammarWordMeaning('Ich ging gestern zur Schule.','ging'),/过去时/);
 assert.equal(grammarWordMeaning('Ein anderer Satz.','ging'),null);
});
