// Copy only exact, unambiguous word details from the existing Deutsch A1 course.
// node tools/verb-exercise-word-details.mjs /path/to/inhalte/lernen/sets > modules/verb-exercise-word-details.js
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {exactText,exerciseTokens} from '../modules/verb-exercise-media.js';
const source=process.argv[2];
if(!source)throw new Error('Pass the local Deutsch A1 sets directory');
const {words,sentences}=JSON.parse(execFileSync(process.execPath,['tools/verb-exercise-media-inventory.mjs'],{encoding:'utf8'}));
const wanted=new Set(Object.keys(words));
const knownSentences=new Set(Object.values(sentences).map(r=>r.text));
const wordInfo=new Map(), contextInfo=new Map();
const single=word=>exerciseTokens(word).length===1&&exerciseTokens(word)[0]===word;
const add=(map,key,kind,value)=>{
 if(typeof value!=='string'||!value.trim()||value.length>140)return;
 const record=map.get(key)??{ipa:new Set(),zh:new Set()};
 record[kind].add(exactText(value).replace(/^[/\[]|[/\]]$/g,''));
 map.set(key,record);
};
for(const file of fs.readdirSync(source).filter(name=>name.endsWith('.json')).sort()){
 const entries=JSON.parse(fs.readFileSync(path.join(source,file),'utf8')).entries||[];
 for(const entry of entries){
  if(entry.type!=='card')continue;
  const context=exactText(entry.prompt);
  for(const row of entry.words||[]){
   const word=exactText(row.text);
   if(!single(word)||!wanted.has(word))continue;
   add(wordInfo,word,'ipa',row.ipa);
   if(context===word)add(wordInfo,word,'zh',row.zh);
   if(knownSentences.has(context)){
    const id=JSON.stringify([context,word]);
    add(contextInfo,id,'ipa',row.ipa);
    add(contextInfo,id,'zh',row.zh);
   }
  }
  if(single(context)&&wanted.has(context)){
   add(wordInfo,context,'ipa',entry.ipa);
   add(wordInfo,context,'zh',entry.zh);
  }
 }
}
const finalize=map=>Object.fromEntries([...map].sort(([a],[b])=>a.localeCompare(b,'de')).flatMap(([key,rec])=>{
 const item=Object.fromEntries(Object.entries(rec).filter(([,values])=>values.size===1).map(([field,values])=>[field,[...values][0]]));
 return Object.keys(item).length?[[key,item]]:[];
}));
const result={byWord:finalize(wordInfo),byContext:finalize(contextInfo)};
console.log('// Exact, non-conflicting IPA and glosses from course card data; no synthesized audio.\nexport default '+JSON.stringify(result,null,2)+';');
