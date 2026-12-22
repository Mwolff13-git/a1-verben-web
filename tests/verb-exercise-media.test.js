import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createExerciseMarkup,createExerciseMedia,exerciseMeaning,exerciseTokens,mediaKey} from '../modules/verb-exercise-media.js';
import {roundMarkup} from '../modules/v16-round-view.js';
import {createSatzumbau,applySatzumbau,satzumbauMarkup} from '../modules/v18-satzumbau.js';
const clip='audio/'+('a'.repeat(24))+'.wav';
const st=mediaKey('round','sein','main',0);
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const base={esc,words:(zh,de)=>esc(zh)+' · '+esc(de),title:(z,d)=>'<h2>'+z+' '+d+'</h2>',note:(z,d)=>'<p>'+z+' '+d+'</p>',action:(k,z,d)=>'<button data-action="'+k+'">'+z+' '+d+'</button>'};
const verb={id:'sein',de:'sein',forms:['bin','bist','ist','sind','seid','sind'],zh:'是'};
const item={kind:'main',person:0,count:1,total:6,de:'Ich ___ heute zu Hause.',zh:'我今天在家。',answer:'bin',options:['bin','bist','ist']};
function setup(sentences={},words={},old={}){
 const media=createExerciseMedia({version:1,sentences,words},text=>Object.hasOwn(old,text),old);
 const registrations=new Map();
 const ui={...base,exercise:createExerciseMarkup(base,media,(id,r)=>registrations.set(id,r))};
 return {media,ui,registrations};
}
test('open gap prompt only exposes actual words, with no answer in attributes or registered audio',()=>{
 const {ui,registrations}=setup({[st]:{text:'Ich bin heute zu Hause.',clip,voice:27}});
 const html=roundMarkup(verb,item,{feedback:null},ui,false);
 assert.equal((html.match(/data-action="exerciseWord"/g)||[]).length,4);
 assert.equal((html.match(/data-action="roundAnswer"/g)||[]).length,3);
 assert.equal((html.match(/aria-expanded="false"/g)||[]).length,4);
 assert.doesNotMatch(html,/Ich bin|exerciseSentence|data-spoken="bin"|data-spoken="_+/);
 assert.equal(registrations.size,0);
});
test('right and wrong feedback expose exactly the same canonical solution; retry IDs are independent',()=>{
 for(const kind of ['main','retry'])for(const ok of [true,false]){
   const id=mediaKey('round','sein',kind,0);
   const {ui,registrations}=setup({[id]:{text:'Ich bin heute zu Hause.',clip,voice:27}});
   const html=roundMarkup(verb,{...item,kind},{feedback:{ok,choice:ok?'bin':'bist'}},ui,false);
   assert.match(html,/data-round-feedback/);
   assert.match(html,/data-spoken="bin"/);
   assert.doesNotMatch(html,/data-spoken="bist"/);
   assert.equal((html.match(/data-action="exerciseSentence"/g)||[]).length,1);
   assert.deepEqual(registrations.get(id),{text:'Ich bin heute zu Hause.',clip});
 }
});
test('missing/wrong/stale/non-27/unsafe clips are not bound, and no fuzzy audio is used',()=>{
 for(const record of [
   {text:'Ich bist heute zu Hause.',clip,voice:27},{text:'Ich bin heute zu Hause.',clip,voice:9},
   {text:'Ich bin heute zu Hause.',clip:'../audio/evil.wav',voice:27},{text:'Ich bin heute zu Hause',clip,voice:27},undefined
 ]){
   const {ui,registrations,media}=setup({[st]:record},{},{'Ich ___ heute zu Hause.':clip});
   const html=roundMarkup(verb,item,{feedback:{ok:true,choice:'bin'}},ui,false);
   assert.match(html,/noch keine Aufnahme/); assert.doesNotMatch(html,/exerciseSentence/);
   assert.equal(registrations.size,0);assert.equal(media.sentence(st,item.de),null);
 }
 const {media}=setup({a:{text:'A\u0308pfel.',clip,voice:27}}, {'häufig':{text:'ha\u0308ufig',clip,voice:27}},{'Buch':clip});
 assert.deepEqual(media.sentence('a',' Äpfel. '),{text:'Äpfel.',clip});
 assert.deepEqual(media.word('word','häufig'),{text:'häufig',clip});
 assert.deepEqual(media.word('word','Buch'),{text:'Buch'});
 assert.equal(media.word('word','buch'),null);
});
test('transform leaves wordbank actions alone, plays already-shown assertion, and only plays correct question after success',()=>{
 const v={id:'anrufen',separable:true,forms:['rufe','rufst','ruft','rufen','ruft','rufen']};
 const state=createSatzumbau(v);
 const question='Ruft er mich an?';
 const assertion='Er ruft mich an.';
 const aid=mediaKey('satzumbau',v.id,'assertion');
 const qid=mediaKey('satzumbau',v.id,'question');
 const {ui,registrations}=setup({[aid]:{text:assertion,clip,voice:27},[qid]:{text:question,clip,voice:27}});
 const open=satzumbauMarkup(state,ui,false);
 assert.match(open,/data-umbau-token/);assert.ok(registrations.has(aid));assert.ok(!registrations.has(qid));
 assert.doesNotMatch(open,/Ruft er mich an\?/);
 const wrong=satzumbauMarkup({...state,status:'wrong',selected:state.bank},ui,false);
 assert.ok(!registrations.has(qid));assert.doesNotMatch(wrong,/data-word-sentence="Ruft er mich an\?"/);
 const good=applySatzumbau({...state,selected:state.answer},'umbauCheck');
 assert.match(satzumbauMarkup(good,ui,false),/data-word-sentence="Ruft er mich an\?"/);
 assert.equal(registrations.get(qid).text,question);
});
test('tokenization preserves punctuation, apostrophes, and gap but only attaches to actual words',()=>{
 assert.deepEqual(exerciseTokens('Ich ___ E-Mail, Ärger; geh’ jetzt.'),['Ich','E-Mail','Ärger','geh','jetzt']);
 const html=setup().ui.exercise.textMarkup('Deutsch? „Ich“ ___ E-Mail!',{id:'test'});
 assert.match(html,/<\/button><\/span>\? „<span/);
 assert.match(html,/<\/button><\/span>“ ___ <span/);
 assert.doesNotMatch(html,/data-spoken="_+|data-spoken="E"/);
 const v={id:'einsteigen',separable:true,showForms:['steige ein','steigst ein','steigt ein'],zh:'上车'};
 assert.equal(exerciseMeaning(v,'ein','Ich ___ am Bahnhof ein.'),'可分动词的前缀（句末）');
 assert.equal(exerciseMeaning(v,'ein','Ich habe ein Ticket.'),null);
});
test('offline inventory has all 152 × 12 actual generated initial and retry keys',()=>{
 const inventory=JSON.parse(execFileSync(process.execPath,['tools/verb-exercise-media-inventory.mjs'],{cwd:new URL('../',import.meta.url),encoding:'utf8'}));
 const rounds=Object.entries(inventory.sentences).filter(([id])=>JSON.parse(id)[0]==='round');
 assert.equal(rounds.length,152*12);
 assert.equal(rounds.filter(([id])=>JSON.parse(id)[2]==='retry').length,152*6);
 assert.ok(rounds.every(([,row])=>!/_{2,}/.test(row.text)));
 assert.equal(Object.keys(inventory.sentences).filter(id=>JSON.parse(id)[0]==='legacy-gap').length,40);
});

test('separate recording map prefers reviewed exact token audio over the old exact same-label recording',()=>{
 const prior='audio/'+('b'.repeat(24))+'.wav';
 const {media}=setup({}, {'Weg':{text:'Weg',clip,voice:27}}, {'Weg':prior});
 assert.deepEqual(media.word('wordid','Weg'),{text:'Weg',clip});
});

test('the legacy formal verb test never renders hint or audio controls, even before results',async()=>{
 const {readFile}=await import('node:fs/promises');
 const source=await readFile(new URL('../modules/legacy.js',import.meta.url),'utf8');
 const formal=source.slice(source.indexOf('function test(){'),source.indexOf("document.querySelectorAll('[data-tab]').forEach(b=>b.onclick="));
 assert.ok(formal.includes('testQuestions'));
 assert.doesNotMatch(formal,/exerciseLine|exerciseAudio|data-action="exercise|data-word-sentence/);
});
test('the unchanged player invokes play in the current gesture stack while validating a supplemental path',async()=>{
 const {default:vm}=await import('node:vm');
 const {readFile}=await import('node:fs/promises');
 const root={};
 vm.runInNewContext(await readFile(new URL('../audio-player.js',import.meta.url),'utf8'),{window:root,URL});
 const events=[];
 const player=root.A1VerbenAudio.create({},{
   page:'https://example.test/a1-verben-web/',
   makeAudio:url=>({addEventListener(){},pause:()=>events.push('pause'),play(){events.push(url);return Promise.resolve();}}),
   onStatus:status=>events.push(status)
 });
 assert.equal(player.speak('Ich bin zu Hause.',clip),true);
 assert.deepEqual(events,['https://example.test/a1-verben-web/'+clip]);
 assert.equal(player.speak('alternate','https://wrong.test/'+clip),false);
 assert.deepEqual(events,['https://example.test/a1-verben-web/'+clip,'pause','missing']);
 await Promise.resolve();
 assert.equal(events.length,3,'superseded play promise must not emit playing');
});
