import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {grammarTopics} from '../modules/v20-grammar-registry.js';
import {renderLesson,ruleMarkup} from '../modules/v20-grammar-view.js';
import {begin,act,sentenceKey,ready} from '../modules/v20-grammar-model.js';
import {exactGrammarRecordings,grammarWordMeaning} from '../modules/v20-grammar-exact-media.js';
import {createExerciseMarkup,mediaKey} from '../modules/verb-exercise-media.js';
import {contextualGloss} from '../modules/v18-word-gloss.js';

const topic=grammarTopics.find(t=>t.id==='trennbare-verben');
const source=readFileSync(new URL('../modules/v20-grammar-exact-media.js',import.meta.url),'utf8');
const wordTips=JSON.parse(source.slice(source.indexOf('const grammarWordTips=')+'const grammarWordTips='.length,source.indexOf(';\n// Word IDs')));
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const unescape=x=>x.replace(/&(amp|lt|gt|quot|#39);/g,(_,k)=>({amp:'&',lt:'<',gt:'>',quot:'"','#39':"'"}[k]));
const markup=createExerciseMarkup({esc,words:(z,d)=>esc(d)+' · '+esc(z)},{sentence:()=>null},()=>{});
const captured=()=>{const calls=[];return {calls,text:(de,id,opts={})=>{
 const html=markup.textMarkup(de,{id,...opts});calls.push({de,id,html});return html;
}};};
const listenRecordings=new Map(topic.drills.filter(d=>d.listen).map(d=>[d.listen.text,d.listen.clip]));
const audioFor=de=>{const clip=Object.hasOwn(exactGrammarRecordings,de)?exactGrammarRecordings[de]:listenRecordings.get(de);
 return clip?'<button type="button" data-qa-exact-clip="'+esc(clip)+'">Ganzen Satz anhören</button>':'';
};
function makeMount(){
 let saved='',buttons=[];
 const status={isConnected:true,innerHTML:''};const mount={
  set innerHTML(v){saved=v;buttons=[...v.matchAll(/<button[^>]*data-v20="([^"]+)"[^>]*>/g)].map(([html,v20])=>({
   dataset:{v20,v20Index:html.match(/data-v20-index="([^"]+)"/)?.[1],v20Section:html.match(/data-v20-section="([^"]+)"/)?.[1]},
   disabled:/\bdisabled\b/.test(html),isConnected:true,focus(){}
  }));},
  get innerHTML(){return saved;},
  querySelector(q){return q==='.gv20-listening [role=status]'?status:null;},
  querySelectorAll(q){return q==='button[data-v20]'?buttons:q==='[data-v20=choose]'?buttons.filter(b=>b.dataset.v20==='choose'):[];},
  button(k,i){const b=buttons.find(b=>b.dataset.v20===k&&(i===undefined||String(i)===b.dataset.v20Index));assert.ok(b,k);return b;},
  click(k,i){const b=mount.button(k,i);assert.equal(b.disabled,false,k);b.onclick();}
 };return mount;
}
function* permutations(xs){if(!xs.length){yield [];return;}for(let i=0;i<xs.length;i++)for(const rest of permutations(xs.filter((_,n)=>n!==i)))yield [xs[i],...rest];}
function initial(d,i,correct){
 let s={...begin(topic),i};
 if(d.kind==='write')s=act(topic,s,'draft',correct?d.answers[0]:'Das ist keine passende Antwort.');
 if(d.kind==='order'){
  const matches=q=>d.answers.some(a=>sentenceKey(a,!!d.punctuation)===sentenceKey(q.map(k=>d.tokens[k]).join(' '),!!d.punctuation));
  const wanted=[...d.tokens.keys()];
  const order=Array.from((function*(){for(const q of permutations(wanted))if(matches(q)===correct){yield q;return;}})())[0];
  assert.ok(order,d.id);for(const k of order)s=act(topic,s,'pick',k);
 }
 if(d.kind!=='choose')assert.equal(ready(d,s),true);
 return s;
}
function buttonTreeValid(html){let depth=0;for(const b of html.matchAll(/<\/?button\b[^>]*>/g)){if(b[0][1]==='/')depth--;else depth++;assert.ok(depth>=0&&depth<=1,'nested/invalid button');}assert.equal(depth,0);}
const tokenInfo=html=>[...html.matchAll(/data-spoken="([^"]*)" data-word-sentence="([^"]*)" data-word-id="([^"]*)"/g)].map(([,word,text,id])=>({
 word:unescape(word),text:unescape(text),id:unescape(id)
}));
test('R3 GDEEP01: all 80 exact previously unreachable texts / 213 authored tips become clickable only after answering both ways',()=>{
 assert.equal(topic.drills.length,40);
 const baseline=new Set();for(const t of grammarTopics){ruleMarkup(t,{text:de=>{baseline.add(de);return de;}});for(const g of [t,...t.practiceSections??[]])for(const d of (g.drills??[]).flatMap(d=>[d,d.follow].filter(Boolean))){if(d.model)baseline.add(d.model.de);if(d.listen)baseline.add(d.listen.text);}}
 const expected=Object.keys(wordTips).filter(de=>!baseline.has(de));assert.equal(Object.keys(wordTips).length,181);assert.equal(expected.length,80);
 assert.equal(expected.reduce((n,de)=>n+Object.keys(wordTips[de]).length,0),213);
 for(const correct of [true,false]){
  const reachable=new Set();let count=0;
  for(const [i,d] of topic.drills.entries()){
   const sessions=new Map([[topic.id,initial(d,i,correct)]]),mount=makeMount(),capture=captured(),objectives=[];
   let report=null,requested=null;
   renderLesson(mount,topic,sessions,{onBack:()=>{},onZh:()=>{},focus:false,text:capture.text,exampleAudio:audioFor,
    playRecording:(recording,r)=>{requested=recording;report=r;return true;},onObjective:(...args)=>objectives.push(args)});
   assert.equal(capture.calls.length,0,d.id+' pre-answer');assert.doesNotMatch(mount.innerHTML,/data-word-sentence=|gv20-feedback-solutions|gv20-result/);
   assert.doesNotMatch(mount.innerHTML,/data-qa-exact-clip/);buttonTreeValid(mount.innerHTML);
   const before=sessions.get(topic.id);
   if(d.listen){
    assert.equal(mount.button('choose',d.correct).disabled,true);
    mount.button('choose',d.correct).onclick();assert.equal(sessions.get(topic.id),before,'hearing gate cannot be bypassed');
    mount.click('listen');assert.equal(requested,d.listen);assert.ok(report);
    report('playing');assert.equal(mount.button('choose',d.correct).disabled,true);
    assert.equal(capture.calls.length,0);report('ended');assert.equal(mount.button('choose',d.correct).disabled,false);
   }
   if(d.kind==='choose')mount.click('choose',correct?d.correct:d.choices.findIndex((_,k)=>k!==d.correct));
   else mount.click('check');
   const result=correct?'yes':d.kind==='write'?'compare':'no';
   assert.equal(sessions.get(topic.id).feedback.result,result,d.id);assert.equal(objectives.length,d.kind==='write'?0:1);
   if(d.kind==='write'&&!correct)assert.match(mount.innerHTML,/Vergleiche deinen Satz mit dem Beispiel/);
   assert.match(mount.innerHTML,/gv20-result/);assert.match(mount.innerHTML,/gv20-feedback-solutions/);buttonTreeValid(mount.innerHTML);
   assert.ok(mount.innerHTML.includes(esc(d.explain.zh)),d.id+' explanation zh');
   const authored=[d.explain.de,...(d.kind==='choose'?[d.choices[d.correct].de]:d.answers),...(d.listen?[d.listen.text]:d.model?[d.model.de]:[])];
   assert.deepEqual([...new Set(capture.calls.map(c=>c.de))].sort(),[...new Set(authored)].sort(),d.id+' all authored text rows only');assert.equal(capture.calls.length,new Set(authored).size,d.id+' no duplicated rows');
   for(const {de,id,html} of capture.calls){
    assert.match(html,/data-action="exerciseWord"/);assert.ok(mount.innerHTML.includes(html));
    if(!expected.includes(de))continue;
    assert.equal(reachable.has(de),false,de);reachable.add(de);
    const tokens=tokenInfo(html);assert.ok(tokens.length>0);
    for(const [key,gloss] of Object.entries(wordTips[de])){
     const possible=tokens.filter(tok=>tok.text===de&&(/^\d+$/.test(key)?JSON.parse(tok.id)[1]===Number(key):tok.word===key));
     assert.ok(possible.some(tok=>{assert.equal(JSON.parse(tok.id)[0],id);
      const contextual=contextualGloss(tok.word,de);
      return grammarWordMeaning(tok.text,tok.word,tok.id)===gloss&&(!contextual||contextual===gloss);}),
      d.id+' unresolved exact tip '+de+' / '+key);count++;
    }
   }
  }
  assert.deepEqual([...reachable].sort(),expected.sort());assert.equal(count,213);
 }
});
