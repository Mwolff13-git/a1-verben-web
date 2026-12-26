import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const variant='standalone';
const app=new URL('../',import.meta.url);
const read=name=>fs.readFileSync(new URL(name,app),'utf8');
const base=vm.runInNewContext(read('modules/legacy.js').match(/const verbs=\[[\s\S]*?\n\];/u)[0]+'verbs');
const roundData=JSON.parse(read('data/v16-practice.json'));
const m=new Map(),prefix=variant==='embedded'?'a1-kurs:verben:':'';
const storage={getItem:k=>m.get(prefix+k)??null,setItem:(k,v)=>m.set(prefix+k,String(v)),removeItem:k=>m.delete(prefix+k),
  save:(scope,values)=>{for(const [k,v] of values)(v===null?storage.removeItem(k):storage.setItem(k,v));return true;}};
let noPlus=false;
// Scheduling adapter: fake IndexedDB requests retain asynchronous latch order;
// actual browser exclusion is tested separately with two tabs.
globalThis.indexedDB={open(){
 const request={result:{close(){},transaction(){return {objectStore(){return {get(){
  const latch={};queueMicrotask(()=>latch.onsuccess?.());return latch;
 }};}};}}};
 queueMicrotask(()=>request.onsuccess?.());
 return request;
}};
function dom(){
  const doc={};
  class El{
    ownerDocument=doc;listeners={};style={};classList={toggle(){}};
    attrs={};befores=[];setAttribute(k,v){this.attrs[k]=v;} removeAttribute(){} hasAttribute(k){return Object.hasOwn(this.attrs,k);} appendChild(){} append(){} before(el){this.befores.push(el);} after(el){this.afterChild=el;} focus(){} remove(){}
    childrenBySelector=new Map();
    closest(){return new El();} querySelector(q){if(!this.childrenBySelector.has(q))this.childrenBySelector.set(q,new El());return this.childrenBySelector.get(q);}
    querySelectorAll(){return [];} contains(){return true;}
    addEventListener(k,listener){(this.listeners[k]??=[]).push(listener);}
  }
  Object.assign(doc,{createElement:()=>new El(),getElementById:()=>new El(),querySelector:()=>new El(),body:new El()});
  globalThis.document=doc;
  globalThis.localStorage=storage;
  globalThis.requestAnimationFrame=f=>f();
  const events=new Map(), frames=[null];
  let index=0;
  const history={get state(){return frames[index];},replaceState(data){frames[index]=structuredClone(data);},
    pushState(data){frames.splice(index+1);frames.push(structuredClone(data));index++;},
    go(delta){
      const next=index+delta;
      if(next<0||next>=frames.length)return;
      index=next;
      for(const cb of events.get('popstate')??[])cb({state:this.state});
    }};
  const win={document:doc,scrollY:0,scrollTo(){},addEventListener(k,cb){events.set(k,[...(events.get(k)??[]),cb]);},
    A1CourseVerbsStorage:storage,A1_VERBEN_GOOGLE_AUDIO:{},location:{href:'https://test.invalid/',search:'',reload(){}},history};
  doc.defaultView=win;
  globalThis.window=win;
  win.dispatchStorage=key=>{for(const cb of events.get('storage')??[])cb({key,newValue:m.get(key)??null});};
  win.dispatchPageshow=()=>{for(const cb of events.get('pageshow')??[])cb({persisted:true});};
  return new El();
}
const {corpus}=await import(new URL('modules/verb-data.js',app));
const {extendGoethe}=await import(new URL('modules/v17-goethe.js',app));
const original=corpus(base,JSON.parse(read('data/verb-expansion.json')));
const {verbs}=extendGoethe(original,JSON.parse(read('data/v17-catalogue.json')),[1,2,3,4].map(i=>read('data/v17-source/batch-'+i+'.txt')));
const fixture=JSON.parse(read('data/verb-vertiefung-v1.json'));
globalThis.fetch=async url=>{
  if(new URL(url).pathname.endsWith('verb-vertiefung-v1.json'))return {ok:!noPlus,headers:{get:()=>null},json:async()=>fixture};
  const text=fs.readFileSync(url,'utf8');
  return {ok:true,headers:{get:()=>null},json:async()=>JSON.parse(text),text:async()=>text};
};
dom();
const {boot}=await import(new URL('modules/learning-ui.js',app));
const begin=target=>boot({base:()=>base,extend(){},mount:target,mastered:()=>({}),stop(){},zh:()=>true,header(learned,total){window.__r3Header=[learned,total];}});
async function click(target,action,choice,attrs={},markup=target){
  assert.match(markup.innerHTML,new RegExp('data-action="'+action+'"','u'));
  const button={dataset:{action,choice:String(choice??0),...attrs}};
  for(const cb of target.listeners.click)cb({target:{closest:selector=>selector==='button[data-action]'?button:null},preventDefault(){}});
  await new Promise(resolve=>setImmediate(resolve));
}

const {ordinaryProgressReadable,createProgressTransfer}=await import(new URL('modules/v18-progress-store.js',app));
const {practiceCorpus}=await import(new URL('modules/v16-round-model.js',app));
const {entries,groups}=extendGoethe(original,JSON.parse(read('data/v17-catalogue.json')),[1,2,3,4].map(i=>read('data/v17-source/batch-'+i+'.txt')));
const exercises=new Map([...practiceCorpus(roundData,original.verbs),...entries]);
const guidedKey='a1-verben-guided-v15',roundKey='a1-verben-round-v16',mixedKey='a1-verben-mixed-v18';
const invalidNotice=mount=>mount.befores.find(el=>Object.hasOwn(el.attrs,'data-invalid-verb-progress'));
const fresh=async()=>{const mount=dom();await begin(mount);return mount;};
const tick=()=>new Promise(r=>setImmediate(r));


const {blank}=await import(new URL('modules/learning-model.js',app));
test('R3 '+variant+' current home, header and progress reflect peer mastery without overwriting local raw state',async()=>{
  m.clear();const mount=await fresh();await tick();
  assert.match(mount.innerHTML,/0 von 152 Verben gelernt/);
  const state={...blank(),status:{haben:{passed:true,attempted:true,seen:true}},done:{haben:'attempted'},count:1,performance:{haben:{correct:11,total:11}}};
  storage.setItem(guidedKey,JSON.stringify(state));
  assert.equal(ordinaryProgressReadable(storage,verbs,groups,exercises),true);
  for(const k of [guidedKey,'a1-verben-insights-v1'])window.dispatchStorage(prefix+k);
  window.dispatchPageshow();
  assert.match(mount.innerHTML,/1 von 152 Verben gelernt/);
  assert.equal(storage.getItem(guidedKey),JSON.stringify(state));
  assert.equal(window.A1Flow.learned('haben'),true);
  const nav=mount.afterChild??mount.befores.find(el=>el.className==='gv-nav');
  await click(nav,'progress');
  assert.match(mount.innerHTML,/1 von 152 gelernt/);
  assert.match(mount.innerHTML,/1 bewertetes Verb/);
  assert.deepEqual(window.__r3Header,[1,152]);
  const reload=await fresh();await tick();
  assert.match(reload.innerHTML,/1 von 152 Verben gelernt/);
  assert.equal(window.A1Flow.learned('haben'),true);
  assert.deepEqual(window.__r3Header,[1,152]);
});
test('R3 '+variant+' damaged Level and analytic slots are shown as unavailable, never zero',async()=>{
  m.clear();
  storage.setItem('a1-verben-levels-v1','{invalid');
  storage.setItem('a1-verben-insights-v1','{invalid');
  const mount=await fresh();await tick();
  assert.equal(invalidNotice(mount).hidden,true,'ordinary progress corruption warning does not cover independent Level/analytic slots');
  const nav=mount.afterChild??mount.befores.find(el=>el.className==='gv-nav');
  await click(nav,'progress');
  assert.doesNotMatch(mount.innerHTML,/Level 1: 0 \/ 152 gemeistert/);
  assert.doesNotMatch(mount.innerHTML,/Noch keine auswertbaren Erstantworten/);
  assert.match(mount.innerHTML,/Lernstand nicht verfügbar/);
  assert.equal(storage.getItem('a1-verben-levels-v1'),'{invalid');
  assert.equal(storage.getItem('a1-verben-insights-v1'),'{invalid');
  const transfer=createProgressTransfer({storage,verbs,groups,exercises});
  assert.throws(()=>transfer.read());
});
test('R3 '+variant+' unavailable IndexedDB permits read-only navigation, but denies a write',async()=>{
  m.clear();const before=globalThis.indexedDB;globalThis.indexedDB=undefined;
  try{
    const mount=await fresh();await tick();
    assert.match(mount.innerHTML,/0 von 152 Verben gelernt/);
    const nav=mount.afterChild??mount.befores.find(el=>el.className==='gv-nav');
    await click(nav,'overview');assert.match(mount.innerHTML,/id="gv-query"/);
    await click(nav,'progress');assert.match(mount.innerHTML,/gv-design-progress/);
    const warning=mount.befores.find(el=>el.innerHTML?.includes('Lernstand konnte nicht gespeichert werden. Lade die Seite neu'));
    assert.equal(warning.hidden,true);
    await click(nav,'home');await click(mount,'resume');assert.equal(warning.hidden,false);
    assert.equal(m.has(prefix+guidedKey),false);
    // Healthy coordinator restores navigation (no rewrite of stored progress).
    globalThis.indexedDB=before;
    const ready=await fresh();await tick();
    const readyNav=ready.afterChild??ready.befores.find(el=>el.className==='gv-nav');
    await click(readyNav,'overview');
    assert.match(ready.innerHTML,/id="gv-query"/);
    await click(readyNav,'progress');
    assert.match(ready.innerHTML,/gv-design-progress/);
  }finally{globalThis.indexedDB=before;}
});
