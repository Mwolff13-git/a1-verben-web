// Offline audit only: no keys, network calls, or synthesis.
import fs from 'node:fs';
import vm from 'node:vm';
import {corpus} from '../modules/verb-data.js';
import {extendGoethe} from '../modules/v17-goethe.js';
import {practiceCorpus,firstRound,prompt} from '../modules/v16-round-model.js';
import {createSatzumbau,correctQuestion} from '../modules/v18-satzumbau.js';
import {exerciseTokens,mediaKey,sentenceWithAnswer,exactText} from '../modules/verb-exercise-media.js';
import {contextualIPA} from '../modules/v18-word-ipa.js';
import {plusCorpus} from '../modules/verb-eleven-round.js';
const root=new URL('../',import.meta.url);
const read=path=>fs.readFileSync(new URL(path,root),'utf8');
const data=path=>JSON.parse(read('data/'+path));
const baseSource=read('modules/legacy.js').match(/const verbs=\[[\s\S]*?\n\];/u)?.[0];
if(!baseSource)throw Error('Verb basis array missing');
const base=vm.runInNewContext(baseSource+'verbs');
const original=corpus(base,data('verb-expansion.json'));
const {verbs,groups,entries}=extendGoethe(original,data('v17-catalogue.json'),[1,2,3,4].map(i=>read('data/v17-source/batch-'+i+'.txt')));
const exercises=new Map([...practiceCorpus(data('v16-practice.json'),original.verbs),...entries]);
const existing={};
vm.runInNewContext(read('audio-manifest.js'),{window:existing});
const old=existing.A1_VERBEN_GOOGLE_AUDIO;
const sentences={}, display=new Set();
const add=(text,...parts)=>{
  const id=mediaKey(...parts), key=exactText(text);
  if(!key||Object.hasOwn(sentences,id)||/_{2,}/u.test(key))throw Error('Invalid exact sentence '+id);
  display.add(key);sentences[id]={text:key,existing:old[key]||null};
};
for(const v of verbs){
  for(let p=0;p<6;p++){
    const r={...firstRound(v.id,0),main:[],retry:[]};
    const first=prompt({...r,main:Array(p).fill(true)},v,exercises.get(v.id));
    const retry=prompt({...r,main:Array.from({length:6},(_,i)=>i!==p)},v,exercises.get(v.id));
    for(const row of [first,retry]){
      display.add(row.de);
      add(sentenceWithAnswer(row.de,row.answer),'round',v.id,row.kind,p);
    }
  }
  const transform=createSatzumbau(v);
  if(transform){
    const {subject,verb,middle,prefix}=transform.tokens;
    add([subject[0].toLocaleUpperCase('de-DE')+subject.slice(1),verb,middle,prefix].filter(Boolean).join(' ')+'.','satzumbau',v.id,'assertion');
    add(correctQuestion({...transform,status:'correct'}),'satzumbau',v.id,'question');
  }
}
if(fs.existsSync(new URL('data/verb-vertiefung-v1.json',root))){
  const plus=plusCorpus(data('verb-vertiefung-v1.json'),verbs.map(v=>v.id));
  for(const [verbId,rows] of plus)for(const item of rows){
    add(item.modelDe,'plus',verbId,item.slot,'model');
    display.add(item.stemDe);
  }
}
for(const [i,v] of original.verbs.entries()){
  const core=base[i];
  const complete=core?.[3].find(example=>exerciseTokens(example[0]).some(word=>v.forms.some(f=>f.toLocaleLowerCase('de-DE')===word.toLocaleLowerCase('de-DE'))))?.[0];
  add(complete||sentenceWithAnswer(v.task.de,v.task.options[v.task.correct]),'legacy-gap',v.de);
  for(const [position,example] of v.examples.entries())add(example[0],'legacy-order',v.de,position);
}
for(const g of groups){
  for(const [i,x] of (g.contrast||[]).entries()){
    add(x.de,'contrast',g.id+'-c'+i,'question');display.add(verbs.find(v=>v.id===x.options[x.correct]).de);
  }
  if(g.dialogue?.length){
    const id=g.id+'-dialogue';
    g.dialogue.forEach((l,i)=>add(l.de,'dialogue',id,'line',i));
    add(g.dialogueTask.de,'dialogue',id,'question');
    add(g.dialogueTask.options[g.dialogueTask.correct].de,'dialogue',id,'answer');
  }
}
const words={};
for(const sentence of display)for(const token of exerciseTokens(sentence)){
  const word=words[token]??={count:0,existing:old[token]||null,ipa:true};
  word.count++;
  word.ipa&&=!!contextualIPA(token,sentence);
}
const values=Object.values(sentences), tokens=Object.values(words);
const summary={
  sentenceSlots:values.length,uniqueSentences:new Set(values.map(x=>x.text)).size,
  knownSentenceSlots:values.filter(x=>x.existing).length,knownUniqueSentences:new Set(values.filter(x=>x.existing).map(x=>x.text)).size,
  uniqueTokens:tokens.length,knownAudioTokens:tokens.filter(x=>x.existing).length,knownIpaTokens:tokens.filter(x=>x.ipa).length
};
console.log(JSON.stringify(process.argv.includes('--summary')?summary:{version:1,summary,sentences,words},null,2));
