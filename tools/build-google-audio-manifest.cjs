'use strict';
const {readFileSync,mkdirSync,writeFileSync}=require('node:fs');
const {join}=require('node:path');
const {createHash}=require('node:crypto');
const normalize=s=>typeof s==='string'?s.trim().normalize('NFC'):'';
const sha=s=>createHash('sha256').update(s).digest('hex');
const order=(a,b)=>a<b?-1:a>b?1:0;
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const die=s=>{throw new Error(s);};
function build(corpus,reuse={items:[]}) {
 if(!corpus || !/^[0-9a-f]{40}$/.test(corpus.sourceCommit)||!Array.isArray(corpus.entries)||corpus.entries.length<1) die('Missing pinned corpus');
 if(!reuse || !Array.isArray(reuse.items)) die('Bad reuse list');
 const byText=new Map(), aliases=Object.create(null), slots=new Set(), identifiers=new Set();
 for(const row of corpus.entries) {
  const text=normalize(row?.text), spoken=normalize(row?.spoken ?? text);
  if (typeof row?.slot!=='string'||!/^[A-Za-z0-9_.:-]{1,100}$/.test(row.slot)||slots.has(row.slot)) die('Bad or duplicate slot');
  slots.add(row.slot);
  if (!text||!spoken||text.length>220||spoken.length>220||!/[A-Za-zÄÖÜäöüß]/.test(text)||/[\u0000-\u001f\u007f<>_]|[\p{Script=Han}]/u.test(spoken)||text.includes('___')) die('Bad German audio text at '+row.slot);
  const unchanged=text===spoken, sentenceStartAlias=text.toLocaleLowerCase('de-DE')===spoken.toLocaleLowerCase('de-DE');
  if(!unchanged && (!sentenceStartAlias || row.approvedCaseAlias!==true)) die('Unapproved utterance conversion at '+row.slot);
  if(own(aliases,text)&&aliases[text]!==spoken) die('Conflicting pronunciations for '+text);
  aliases[text]=spoken;
  if(!byText.has(spoken)) {
   const id=sha('de-DE\0'+spoken).slice(0,24);
   if(identifiers.has(id)) die('ID collision');
   identifiers.add(id);
   byText.set(spoken,{id,text:spoken});
  }
 }
 const reused=new Map();
 for(const r of reuse.items) {
  if(!byText.has(r.text)||reused.has(r.text)||!/^[a-f0-9]{64}$/.test(r.sha256)||!Number.isSafeInteger(r.bytes)||r.bytes<=0||typeof r.provenance!=='string'||!r.provenance||r.voice!=='de-de-concierge-4'||r.publicRedistributable!==true||r.normal!==true) die('Unproven, duplicate or unneeded reuse');
  reused.set(r.text,{sha256:r.sha256,bytes:r.bytes,provenance:r.provenance,voice:r.voice});
 }
 const rows=[...byText.values()].sort((a,b)=>order(a.id,b.id));
 const items=rows.map(x=>({...x,path:'audio/'+x.id+'.mp3',source:reused.has(x.text)?{type:'reused',...reused.get(x.text)}:{type:'generate'}}));
 const lookup=Object.fromEntries(Object.entries(aliases).sort(([a],[b])=>order(a,b)).map(([alias,spoken])=>[alias,'audio/'+byText.get(spoken).id+'.mp3']));
 const missing=items.filter(x=>x.source.type==='generate').map(({id,text})=>({id,text}));
 return {schema:1,sourceCommit:corpus.sourceCommit,locale:'de-DE',triggerCount:slots.size,items,lookup,missing};
}
if(require.main===module) {
 const [corpusPath,reusePath,destination]=process.argv.slice(2);
 if(!corpusPath||!reusePath||!destination) die('Usage: build-google-audio-manifest.cjs CORPUS.json REUSE.json FRESH_DIRECTORY');
 const x=build(JSON.parse(readFileSync(corpusPath,'utf8')),JSON.parse(readFileSync(reusePath,'utf8')));
 mkdirSync(destination);
 const put=(name,s)=>writeFileSync(join(destination,name),s,{flag:'wx'});
 put('audio-manifest.json',JSON.stringify(x,null,2)+'\n');
 put('missing.json',JSON.stringify(x.missing)+'\n');
 put('audio-manifest.js','window.A1_VERBEN_GOOGLE_AUDIO=Object.freeze('+JSON.stringify(x.lookup)+');\n');
 console.log(JSON.stringify({source:x.sourceCommit,triggers:x.triggerCount,distinct:x.items.length,reused:x.items.length-x.missing.length,missing:x.missing.length}));
}
module.exports={build};
