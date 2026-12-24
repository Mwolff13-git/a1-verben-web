// Read-only inventory of exact bilingual pairs, with source roles and selectors.
// node tools/verb-qa-inventory.mjs [--data PATH] [--contains TEXT] [--role ROLE] [--limit N] [--locations N]
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const options={data:fileURLToPath(new URL('../data/',import.meta.url)),contains:'',role:'',limit:30,locations:8};
for(let i=2;i<process.argv.length;i+=2){
  const key=process.argv[i].slice(2),val=process.argv[i+1];
  if(!Object.hasOwn(options,key)||val===undefined)throw Error('Options: --data PATH --contains TEXT --role ROLE --limit N');
  options[key]=['limit','locations'].includes(key)?Number(val):val;
}
if([options.limit,options.locations].some(n=>!Number.isSafeInteger(n)||n<1))throw Error('Limit must be a positive integer');
const read=f=>fs.readFileSync(path.join(options.data,f),'utf8');
const json=f=>JSON.parse(read(f));
const bank=json('verb-levels-v1.json');
const pairs=new Map(),byRole=new Map();
let rows=0;
function add(role,de,zh,location){
  if(typeof de!=='string'||typeof zh!=='string')return;
  if(options.role&&options.role!==role)return;
  // Deduplicate exact NFC pairs, not German alone: source templates, models and
  // learner cues need their actual Chinese wording. Roles/locations are retained.
  const key=JSON.stringify([de.normalize('NFC'),zh.normalize('NFC')]);
  let pair=pairs.get(key);
  if(!pair){pair={de,zh,locations:[]};pairs.set(key,pair);}
  pair.locations.push({role,...location});
  if(!byRole.has(role))byRole.set(role,{occurrences:0,pairs:new Set()});
  const counts=byRole.get(role);counts.occurrences++;counts.pairs.add(key);
}
function taskPairs(task,prefix,location){
  for(const role of ['prompt','model','context','why']){
    const p=task[role];if(p)add(prefix+role,p.de,p.zh,location);
  }
  for(const [i,p] of (task.rubric??[]).entries())add(prefix+'rubric',p.de,p.zh,{...location,rubric:i});
}
for(const [verb,levels] of Object.entries(bank.verbs))for(const [level,entries] of Object.entries(levels))for(const r of entries){
  rows++;
  const where={verb,level,id:r.id};
  taskPairs(r,'bank.',where);
  if(r.objective)taskPairs(r.objective,'bank.objective.',where);
}
for(const entry of json('verb-vertiefung-v1.json'))for(const r of entry.items){
  const where={verb:entry.verbId,slot:r.slot};
  add('vertiefung.model',r.modelDe,r.modelZh,where);
  add('vertiefung.cue',r.stemDe,r.cueZh,where);
  add('vertiefung.why',r.whyDe,r.whyZh,where);
}
for(const [verb,entry] of Object.entries(json('v16-practice.json').verbs)){
  for(const [i,r] of (entry.round??[]).entries())for(const [role,p] of [['L1.main',r],['L1.retry',r.retry]]){
    if(p)add(role,p.de,p.zh,{verb,index:i});
  }
}
for(let batch=1;batch<=4;batch++){
  for(const [line,text] of read('v17-source/batch-'+batch+'.txt').split(/\r?\n/u).entries()){
    if(!text.trim())continue;
    const [verb,,forms,stems,translations]=text.split('|');
    if(!forms||!stems||!translations)continue;
    const conjugations=forms.split(','),main=stems.split('§'),zh=translations.split('§');
    for(const [i,de] of main.entries())add('L1.batch',de.replace('~',conjugations[i]??'~'),zh[i],{verb,batch,line:line+1,index:i});
  }
}
const summary={bankRows:rows,uniquePairs:pairs.size,roles:Object.fromEntries([...byRole].sort().map(([name,c])=>[name,{occurrences:c.occurrences,uniquePairs:c.pairs.size}]))};
if(options.contains){
  const query=options.contains.normalize('NFC').toLowerCase();
  const matching=[...pairs.values()].filter(p=>p.de.toLowerCase().includes(query)||p.zh.toLowerCase().includes(query));
  summary.matchingPairs=matching.length;
  summary.returnedPairs=Math.min(matching.length,options.limit);
  summary.matches=matching.slice(0,options.limit).map(p=>({de:p.de,zh:p.zh,occurrences:p.locations.length,locations:p.locations.slice(0,options.locations),additionalLocations:Math.max(p.locations.length-options.locations,0)}));
}
console.log(JSON.stringify(summary,null,2));
