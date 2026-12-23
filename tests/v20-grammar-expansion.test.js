import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,stat} from 'node:fs/promises';
import vm from 'node:vm';
import {grammarTopics,newGrammarTopics} from '../modules/v20-grammar-registry.js';
import {exactGrammarRecordings,grammarWordMeaning} from '../modules/v20-grammar-exact-media.js';
import {grammarRuleIndex,grammarSearchTerms,matchesGrammarRule} from '../modules/grammar-search.js';
import {ruleMarkup,grammarTopicLinks} from '../modules/v20-grammar-view.js';
import {resolveCourseEntry} from '../modules/course-entry.js';
import {act,begin,item} from '../modules/v20-grammar-model.js';
import recordingData from '../modules/verb-exercise-recordings.js';

const [p,s]=newGrammarTopics;
test('canonical registry leaves twelve original rule IDs unchanged; nine case-complete personal rows',()=>{
 assert.equal(grammarTopics.length,15);
 assert.equal(new Set(grammarTopics.map(t=>t.id)).size,15);
 assert.deepEqual(newGrammarTopics.map(t=>t.id),['personalpronomen','trennbare-verben','zeitformen']);
 assert.deepEqual(p.caseTable.rows.map(r=>[r.nom,r.akk,r.dat]),[
  ['ich','mich','mir'],['du','dich','dir'],['er','ihn','ihm'],['sie','sie','ihr'],['es','es','ihm'],
  ['wir','uns','uns'],['ihr','euch','euch'],['sie','sie','ihnen'],['Sie','Sie','Ihnen']]);
 assert.equal(p.drills.length,42);
 assert.equal(s.drills.length,40);
 assert.equal(s.drills.filter(d=>d.listen).length,8);
});
test('deep links, rule tables and teaching-material-only search work in both languages',()=>{
 const grammar=new Map(grammarTopics.map(t=>[t.id,t]));
 assert.deepEqual(resolveCourseEntry('?grammatik=personalpronomen',new Set(),grammar),{type:'grammatik',id:p.id});
 assert.equal(resolveCourseEntry('?grammatik=personalpronomen&grammatik=trennbare-verben',new Set(),grammar),null);
 assert.match(ruleMarkup(p),/<table class="gv20-case-table"/);
 assert.match(grammarTopicLinks([p]),/\?grammatik=personalpronomen/);
 const find=(lesson,value)=>matchesGrammarRule(grammarRuleIndex({id:lesson.id,lesson}),grammarSearchTerms(value));
 assert.equal(find(p,'Ihnen 第三格'),true);
 assert.equal(find(s,'Praefix 可分动词'),true);
 for(const t of newGrammarTopics){
  assert.equal(find({...t,drills:[{answers:['AusdrücklichNichtImSuchindex']}],practiceSections:[]},'AusdrücklichNichtImSuchindex'),false);
 }
});
test('accepted order variants and unscored free writing retain existing model semantics',()=>{
 const freeIndex=p.drills.findIndex(d=>d.open===true);
 assert.ok(freeIndex>=0);
 const free=act(p,{...begin(p),i:freeIndex,draft:'Ein neuer Satz.'},'check');
 assert.equal(item(p,free).kind,'write');
 assert.equal(free.feedback.result,'compare');
 const alt=s.drills.findIndex(d=>d.kind==='order'&&d.answers.length>1);
 assert.ok(alt>=0);
 const d=s.drills[alt],words=d.answers[1].split(/\s+/);
 const order=[];
 while(words.length){
   const i=d.tokens.findIndex((w,i)=>!order.includes(i)&&words.slice(0,w.split(/\s+/).length).join(' ')===w);
   assert.ok(i>=0);order.push(i);words.splice(0,d.tokens[i].split(/\s+/).length);
 }
 assert.equal(act(s,{...begin(s),i:alt,order},'check').feedback.result,'yes');
});
test('all attached audio names are exact public voice-27 source paths with real bytes',async()=>{
 const sandbox={window:{}};
 vm.runInNewContext(await readFile(new URL('../audio-manifest.js',import.meta.url),'utf8'),sandbox);
 const base=sandbox.window.A1_VERBEN_GOOGLE_AUDIO;
 const rows=[...Object.entries(exactGrammarRecordings).map(([text,clip])=>({text,clip})),...s.drills.filter(d=>d.listen).map(d=>d.listen)];
 for(const {text,clip} of rows){
  assert.match(clip,/^audio\/[a-f0-9]{24}\.mp3$/);
  assert.ok(base[text]===clip||Object.values(recordingData.sentences).some(e=>e.text===text&&e.clip===clip&&e.voice===27),text);
  assert.ok((await stat(new URL('../'+clip,import.meta.url))).size>250,text);
 }
 assert.match(grammarWordMeaning('Ich helfe dir.','dir'),/你/);
});

test('separable particles and identical prepositions are scoped by sentence and exact position',()=>{
 const sentence='Am Rathaus steigen wir aus dem Bus aus.';
 assert.match(grammarWordMeaning('Mia kauft heute ein.','ein'),/可分前缀/);
 assert.match(grammarWordMeaning('Ich melde dich an.','an'),/anmelden.*可分前缀/);
 assert.equal(grammarWordMeaning('Ein anderer Satz.','ein'),null);
 assert.match(grammarWordMeaning(sentence,'aus',JSON.stringify(['grammar-test',sentence.indexOf(' aus ')+1])),/介词/);
 assert.match(grammarWordMeaning(sentence,'aus',JSON.stringify(['grammar-test',sentence.lastIndexOf('aus')])),/可分前缀/);
});
