/** Offline assembler. Never run a public release on a partial catalogue. */
import fs from 'node:fs';
import vm from 'node:vm';
import {corpus} from '../modules/verb-data.js';
import {extendGoethe} from '../modules/v17-goethe.js';
import {plusCorpus} from '../modules/verb-eleven-round.js';

const [manifestPath,a,b,c,out]=process.argv.slice(2);
if(!out)throw Error('Usage: node tools/merge-verb-vertiefung.mjs manifest.json plus-a.json plus-b.json plus-c.json data/verb-vertiefung-v1.json');
const json=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const app=new URL('../',import.meta.url),read=p=>fs.readFileSync(new URL(p,app),'utf8');
const base=vm.runInNewContext(read('modules/legacy.js').match(/const verbs=\[[\s\S]*?\n\];/u)[0]+'verbs');
const original=corpus(base,JSON.parse(read('data/verb-expansion.json')));
const {verbs}=extendGoethe(original,JSON.parse(read('data/v17-catalogue.json')),[1,2,3,4].map(i=>read('data/v17-source/batch-'+i+'.txt')));
const ids=verbs.map(v=>v.id);
const manifest=json(manifestPath);
if(ids.length!==152||manifest.length!==152||!manifest.every((row,i)=>row.index===i&&row.id===ids[i]))throw Error('Wrong runtime manifest');
const rows=[a,b,c].flatMap((p,lane)=>{
  const loaded=json(p),start=[0,51,102][lane],stop=[51,102,152][lane];
  plusCorpus(loaded,ids.slice(start,stop));
  return loaded;
});
const authored=plusCorpus(rows,ids);
const norm=s=>String(s).normalize('NFC').toLocaleLowerCase('de-DE').replace(/\s+/gu,' ').replace(/[.?!]+$/u,'').trim();
const han=/\p{Script=Han}/u;
const messages=[];
const merged=manifest.map(({id,examples,existingSentences})=>{
  const old=new Set([...(existingSentences??[]),...(examples??[]).map(x=>x[0])].map(norm));
  const stems=new Set();
  return {verbId:id,items:authored.get(id).map(item=>{
    if(old.has(norm(item.modelDe)))messages.push(id+'/'+item.slot+': existing example duplicated');
    if(stems.has(norm(item.stemDe)))messages.push(id+'/'+item.slot+': duplicate stem');
    stems.add(norm(item.stemDe));
    if(!han.test(item.cueZh)||!han.test(item.modelZh)||!han.test(item.whyZh))messages.push(id+'/'+item.slot+': Chinese text missing');
    return Object.fromEntries(['slot','skill','stemDe','cueZh','choices','key','modelDe','modelZh','whyDe','whyZh'].map(key=>[key,item[key]]));
  })};
});
if(messages.length)throw Error(messages.join('\n'));
fs.writeFileSync(out,JSON.stringify(merged)+'\n');
console.log(merged.length+' Verben × '+merged[0].items.length+' Aufgaben = '+merged.flatMap(x=>x.items).length);
