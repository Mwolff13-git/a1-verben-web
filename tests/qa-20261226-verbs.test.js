import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {createHash} from 'node:crypto';
const moduleRoot=existsSync(new URL('../verben/modules/verb-level-model.js',import.meta.url))?'../verben/':'../';
const file=name=>readFileSync(new URL(moduleRoot+name,import.meta.url),'utf8');
const mod=name=>import(new URL(moduleRoot+'modules/'+name,import.meta.url));
const {gradeLevelAnswer,createLevelBank,validLevelTask}=await mod('verb-level-model.js');
const {createLevelListeningGate}=await mod('verb-level-listening.js');
const {act,begin}=await mod('v20-grammar-model.js');
const {separableTopic}=await mod('v20-grammar-separable.js');
const {pilot}=await mod('v20-grammar-pilot.js');
const {levelTaskMarkup}=await mod('verb-level-view.js');
const data=JSON.parse(file('data/verb-levels-v1.json'));
const row=(v,n,id)=>data.verbs[v][n].find(r=>r.id===id);
const grade=(v,n,id,answer,objective=false)=>gradeLevelAnswer(row(v,n,id),answer,objective,n);
test('V01: all prompt clips end on this task; cancellation, model audio and stale task never unlock',()=>{
  const gate=createLevelListeningGate(),round={token:'round-A',i:10},task={id:'hear',kind:'listen',audio:[{role:'prompt'},{role:'model'},{role:'prompt'}]};
  assert.equal(gate.complete(round,task),false);
  const interrupted=gate.start(round,task,0);gate.cancel();
  assert.equal(interrupted('ended'),false);assert.equal(gate.complete(round,task),false);
  const first=gate.start(round,task,0);for(const event of ['playing','error','stopped'])assert.equal(first(event),false);
  assert.equal(first('ended'),true);assert.equal(gate.complete(round,task),false);
  assert.equal(gate.start(round,task,1)('ended'),false);
  assert.equal(gate.start(round,task,2)('ended'),true);
  assert.equal(gate.complete(round,task),true);
  assert.equal(gate.complete({...round,objective:true},task),true);
  assert.equal(gate.complete({...round,i:11},task),false);
  assert.equal(first('ended'),false);
  gate.reset();assert.equal(gate.complete(round,task),false);
});
test('V01: actual audio-player stops or seeks without reporting ended; only new uninterrupted media can complete',()=>{
  const window={location:{href:'https://example.invalid/verben/'}};
  runInNewContext(file('audio-player.js'),{window,URL});
  const fake=()=>{
    const event=new Map();
    return {ended:false,addEventListener(k,cb){event.set(k,cb)},pause(){event.get('pause')?.()},play(){},emit(k){if(k==='ended')this.ended=true;event.get(k)?.()}};
  };
  let audio;const reports=[];
  const player=window.A1VerbenAudio.create({},{makeAudio(){return audio=fake();}});
  const clip='audio/'+ 'e'.repeat(24)+'.mp3';
  player.speak('prompt',clip,x=>reports.push(x));const stale=audio;player.stop();stale.emit('ended');assert.equal(reports.includes('ended'),false);
  player.speak('prompt',clip,x=>reports.push(x));audio.emit('seeking');audio.emit('ended');assert.equal(reports.includes('ended'),false);
  player.speak('prompt',clip,x=>reports.push(x));audio.emit('pause');audio.emit('ended');assert.equal(reports.includes('ended'),false);
  player.speak('prompt',clip,x=>reports.push(x));audio.emit('error');audio.emit('ended');assert.equal(reports.includes('ended'),false);
  player.speak('prompt',clip,x=>reports.push(x));audio.emit('ended');assert.equal(reports.at(-1),'ended');
});
test('V01, M06: listening form waits and solution recordings never become prompt buttons',()=>{
  const verb={id:'sein',de:'sein',zh:'是'},task=row('sein',2,'l2-s11-a');
  const round={i:0,level:2,picked:[task.id],results:[],objective:false,feedback:false};
  const ui={esc:String,words:(z,d)=>d,note:(z,d)=>d,title:(z,d)=>d,exercise:{textMarkup:x=>x},action:(kind,z,d,more='')=>'<button data-action="'+kind+'" '+more+'>'+d+'</button>'};
  const get=(r,heard)=>levelTaskMarkup({verb,round:r,task,heard},ui);
  assert.match(get(round,false),/type="submit" class="primary" disabled/);
  assert.doesNotMatch(get(round,false),/Musterantwort anhören/);
  assert.doesNotMatch(get(round,true),/type="submit" class="primary" disabled/);
  assert.match(get({...round,feedback:true,results:[1]},true),/Musterantwort anhören/);
});
test('V02: fixed contractions require correct spelling, including same-place compound',()=>{
  for(const t of ['l2-s05-a','l2-s06-b']){
    assert.equal(grade('essen',2,t,'am'),'right');assert.equal(grade('essen',2,t,'an dem'),'wrong');
    assert.equal(grade('arbeiten',2,t,'im selben'),'right');assert.equal(grade('arbeiten',2,t,'in demselben'),'right');
    assert.equal(grade('arbeiten',2,t,'in dem selben'),'wrong');
  }
  const r=data.verbs['gehören'][2].find(t=>t.model.de.includes('zum selben Verein'));assert.equal(gradeLevelAnswer(r,'zu demselben',false,2),'right');assert.equal(gradeLevelAnswer(r,'zu dem selben',false,2),'wrong');
});
test('V03: translation source includes the reporting clause and standalone objects',()=>{
  for(const [n,t] of [[2,'l2-s09-a'],[2,'l2-s10-b'],[3,'l3-s05-a']]){
    const x=row('vorstellen',n,t);assert.match(x.context.zh,/老师对蒂姆说/);assert.match(x.model.zh,/老师对蒂姆说/);
  }
  const rep=row('reparieren',3,'l3-s04-a'),place=row('stellen',3,'l3-s04-a');
  assert.match(rep.model.de,/dieses Radio/);assert.match(place.model.de,/den Topf/);
  for(const x of [rep,place]){assert.equal(gradeLevelAnswer(x,x.model.de,false,3),'right');assert.equal(x.audio?.length??0,0);}
});
test('V04 and V05: all number-dependent forms have non-hideable explicit German cues',()=>{
  for(const v of ['fragen','suchen','abgeben','anmachen','holen','reparieren']){
    const rows=data.verbs[v][2].filter(t=>t.kind==='case'&&/___ (Nachbarn|Schlüssel|Computer)/.test(t.context.de));
    assert.ok(rows.length);
    for(const r of rows)assert.match(r.prompt.de,/Einzahl \(Singular\)/);
  }
  const sie=Object.values(data.verbs).flatMap(v=>v[2].filter(r=>r.kind==='form'&&/\bSie ___\b/.test(r.context.de)));
  assert.equal(sie.length,6);
  for(const t of sie){assert.match(t.prompt.de,/3\. Person (Singular|Plural)/);assert.equal(gradeLevelAnswer(t,t.answers[0],false,2),'right');}
});
test('V08, V09: formal Sie uppercase required and obsolete spelling not accepted',()=>{
  function answer(topic,id,value){
    const state={...begin(topic),i:topic.drills.findIndex(d=>d.id===id)};
    assert.ok(state.i>=0,id);
    return act(topic,act(topic,state,'draft',value),'check').feedback.result;
  }
  assert.equal(answer(separableTopic,'trennbar-bitte-sie-umform','Rufen Sie mich bitte an!'),'yes');
  assert.notEqual(answer(separableTopic,'trennbar-bitte-sie-umform','Rufen sie mich bitte an!'),'yes');
  const topic=pilot.find(x=>x.drills.some(d=>d.id==='w-fragen-schreiben'));
  assert.equal(answer(topic,'w-fragen-schreiben','Um wie viel Uhr kommt der Bus?'),'yes');
  assert.notEqual(answer(topic,'w-fragen-schreiben','Um wieviel Uhr kommt der Bus?'),'yes');
});
test('V10 and V06: scope is explicit instead of claiming full aggregate or all 152 in base modes',()=>{
 const ui=file('modules/learning-ui.js'),insight=file('modules/verb-insight-ui.js'),legacy=file('modules/legacy.js');
 assert.match(ui,/40 Grundverben; für alle 152 Verben/);assert.match(legacy,/von insgesamt 152/);
 assert.match(insight,/Reguläre Runden in Level 2 und 3.*nicht enthalten/);
});
test('V11: factual aliases in labelled fields remain strict to correct assignment',()=>{
 assert.equal(grade('anfangen',3,'l3-s08-course','halb 8 | sieben Uhr | Kasse',true),'right');
 assert.equal(grade('anfangen',3,'l3-s08-course','halb 9 | sieben Uhr | Kasse',true),'wrong');
 assert.equal(grade('fahren',3,'l3-s07-a','Mainz | 12:20 | Gleis 5',true),'right');
 assert.equal(grade('fahren',3,'l3-s07-a','Mainz | 12:20 | Gleis 6',true),'wrong');
 assert.equal(grade('fahren',3,'l3-s07-a','Mainz | Gleis 5 | 12:20',true),'wrong');
});
test('M06: every L2 exact model recording is bound by verified existing text and path; complete bank remains valid',()=>{
  const region=file('modules/verb-exercise-recordings.js'),records=JSON.parse(region.slice(region.indexOf('{'),region.lastIndexOf('}')+1));
  const manifestText=file('audio-manifest.js'),manifest=JSON.parse(manifestText.slice(manifestText.indexOf('{'),manifestText.lastIndexOf('}')+1));
  const match=new Map();
  for(const a of Object.values(records.sentences))if(a.voice===27)match.set(a.text.trim().normalize('NFC'),a.clip.replace(/^shared-/,''));
  let linked=0,total=0;
  for(const v of Object.values(data.verbs)){
    for(const n of [2,3])for(const t of v[n]){
      total++;assert.ok(validLevelTask(t,n),t.id);
      if(n!==2)continue;
      const text=t.model.de.trim().normalize('NFC'),clip=match.get(text)??manifest[text];
      if(!clip)continue;
      linked++;
      const role=t.audio?.find(a=>a.role==='model');
      assert.ok(role&&role.text.trim().normalize('NFC')===text,t.id+' missing model binding');
      // Some pre-existing rows have their own exact clip; the source
      // registry and the authored role can be separate recordings.
      assert.match(role.clip,/^audio\/[a-f0-9]{24}\.(mp3|wav)$|^medien\/lernen\/[a-f0-9]{64}\.wav$/);
      if(moduleRoot==='../'&&role.repo==='verben')assert.ok(existsSync(new URL(moduleRoot+role.clip,import.meta.url)));
    }
  }
  assert.ok(linked>=608);assert.equal(total,6504);
  assert.equal(createLevelBank(data,Object.keys(data.verbs)).size,152);
});
test('M07: the integrated restore manifest covers reviewed files with digests and explicit overlay/source distinctions',()=>{
 if(moduleRoot!=='../verben/')return;
 const doc=JSON.parse(file('source-version.json'));assert.equal(doc.schemaVersion,2);
 assert.equal(doc.upstream.commit,'02f08722c1e38aaf7f9553a30e03fc3d988fa34f');
 assert.equal(doc.files.length,doc.inventoryCounts.files);
 for(const r of doc.files){
  let bytes=readFileSync(new URL(moduleRoot+r.path,import.meta.url));
  if(r.path==='index.html')bytes=Buffer.from(bytes.toString().replace(/(_lernnetz\/)[a-f0-9]{24}(\/)/g,'$1<RELEASE>$2').replace(/(void loadRelease\(')[a-f0-9]{24}(')/g,'$1<RELEASE>$2'));
  assert.equal(createHash('sha256').update(bytes).digest('hex'),r.sha256,r.path);
 }
 assert.ok(doc.files.find(x=>x.path==='audio-player.js'&&x.source==='overlay'));
 assert.ok(doc.files.find(x=>x.path==='data/verb-levels-v1.json'&&x.source==='overlay'));
 assert.equal(doc.inventoryCounts.audio,792);
});

test('actual corrected Level 2 bank preserves all form, case and correction model reconstructions and IDs',()=>{
 const counts={form:0,case:0,correct:0};
 for(const [verb,levels] of Object.entries(data.verbs))for(const r of levels[2]){
   if(!Object.hasOwn(counts,r.kind))continue;
   counts[r.kind]++;
   const src=r.context.de,model=r.model.de,label=verb+'/'+r.id;
   if(r.kind==='correct'){
     const m=src.match(/^(.*?)\[[^\[\]]+\](.*?)$/u);
     assert.ok(m&&model.startsWith(m[1])&&model.endsWith(m[2]),label);
     assert.ok(r.answers.includes(model),label);
   }else{
     assert.equal(src.match(/___/g)?.length,1,label);
     assert.ok(r.answers.some(a=>src.replace('___',a)===model),label);
   }
 }
 assert.deepEqual(counts,{form:608,case:601,correct:608});
 const ids=Object.keys(data.verbs),bank=createLevelBank(data,ids);
 assert.equal(bank.size,152);assert.ok(ids.every(id=>bank.get(id)?.[2]&&bank.get(id)?.[3]));
});
test('M06 exact R11 inverse proves only new model links (608 rows, 536 unique texts) added, no prompt clips replaced',async()=>{
 const {restoreR11}=await import('./qa-20261226-verb-history.mjs');
 const prior=restoreR11(file('data/verb-levels-v1.json')),matches=new Set();let added=0;
 const raw=file('modules/verb-exercise-recordings.js'),records=JSON.parse(raw.slice(raw.indexOf('{'),raw.lastIndexOf('}')+1));
 const manifestText=file('audio-manifest.js'),manifest=JSON.parse(manifestText.slice(manifestText.indexOf('{'),manifestText.lastIndexOf('}')+1));
 const exact=new Map(Object.values(records.sentences).filter(x=>x.voice===27).map(a=>[a.text,a.clip.replace(/^shared-/,'')]));
 for(const [v,levels] of Object.entries(data.verbs))for(const n of [2,3])for(let i=0;i<levels[n].length;i++){
   const t=levels[n][i],before=prior.verbs[v][n][i];assert.equal(t.id,before.id);
   const oldAudio=before.audio??[],newAudio=t.audio??[];
   assert.deepEqual(newAudio.slice(0,oldAudio.length),oldAudio,v+'/'+t.id);
   if(newAudio.length===oldAudio.length)continue;
   assert.equal(n,2);assert.equal(newAudio.length,oldAudio.length+1);
   const a=newAudio.at(-1);assert.equal(a.role,'model');assert.equal(a.repo,'verben');assert.equal(a.text,t.model.de);
   assert.equal(a.clip,exact.get(a.text)??manifest[a.text],v+'/'+t.id);
   matches.add(a.text);added++;
 }
 assert.equal(added,608);assert.equal(matches.size,536);
});

test('R1 scoped numeric objective aliases preserve date and price assignments',()=>{
 assert.equal(grade('fahren',3,'l3-s08-a','Bonn | 12.05 | 14.05',true),'right');
 assert.equal(grade('fahren',3,'l3-s08-a','Bonn | 14.05 | 12.05',true),'wrong');
 assert.equal(grade('kosten',3,'l3-s07-course','3,00 € | 2.0 Euro',true),'right');
 assert.equal(grade('kosten',3,'l3-s07-course','2€ | 3€',true),'wrong');
 assert.equal(grade('kosten',3,'l3-s07-course','3,01 € | 2 €',true),'wrong');
});
test('R1 exact bank required before accepting active level snapshots',async()=>{
 const {createProgressTransfer}=await mod('v18-progress-store.js');
 const {createLevelStore}=await mod('verb-level-store.js');
 const {pickLevelRows}=await mod('verb-level-model.js');
 const ids=['sein'],verbs=[{id:'sein',de:'sein',forms:[]}],m=new Map();
 const storage={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};
 const bank=createLevelBank(data,ids),levels=createLevelStore({storage,ids});
 assert.equal(levels.earnL1(ids),true);
 const picked=pickLevelRows(bank.get('sein')[2]);
 const round={id:'sein',level:2,token:'0000000000-'+ 'a'.repeat(24),picked,results:[],feedback:false,objective:false,i:0,day:20300};
 assert.equal(levels.start(round),true);
 const transfer=createProgressTransfer({storage,verbs,groups:[],exercises:new Map(),getLevelBank:()=>bank});
 const raw=transfer.read(),before=new Map(m);
 assert.equal(transfer.validate(raw).state.guided.levelsV1.active.id,'sein');
 const tampered=structuredClone(raw);tampered.guided.levelsV1.active.picked=Array.from({length:12},(_,i)=>'nonexistent-slot-'+i);
 assert.throws(()=>transfer.validate(tampered));
 assert.deepEqual(m,before);
});
