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
    attrs={};befores=[];setAttribute(k,v){this.attrs[k]=v;} removeAttribute(){} appendChild(){} append(){} before(el){this.befores.push(el);} after(el){this.afterChild=el;} focus(){} remove(){}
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
const begin=target=>boot({base:()=>base,extend(){},mount:target,mastered:()=>({}),stop(){},zh:()=>true,header(){}});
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

test('R2 V01 mounted unsupported, damaged and invalid ordinary data remains exact, read-only',async()=>{
  const bad=[
    [guidedKey,'{"urlVersion":2,"status":{"haben":{"passed":true}},"future":"retain"}'],
    [guidedKey,'{broken'],[guidedKey,'null'],[guidedKey,'{"urlVersion":1,"status":[]}'],
    [guidedKey,'{"urlVersion":1,"status":{"sein":{"passed":"yes"}}}'],
    [mixedKey,'{"version":2}'],
    [roundKey,'{"id":"sein","seed":-1,"main":[],"retry":[],"feedback":null,"settled":false}']
  ];
  for(const [key,raw] of bad){
    m.clear();storage.setItem(key,raw);
    if(key===roundKey)storage.setItem(guidedKey,JSON.stringify({urlVersion:1,cursor:{kind:'task',id:'sein'}}));
    // The exact pre-existing raw storage (including unrelated bytes) must
    // be retained under normal learner actions, no implicit normalization.
    storage.setItem('unrelated','unchanged');
    const before=[...m],mount=await fresh();
    assert.equal(invalidNotice(mount).hidden,false,key+' '+raw);
    if(mount.innerHTML.includes('data-action="resume"'))await click(mount,'resume');
    if(mount.innerHTML.includes('data-action="task"'))await click(mount,'task');
    assert.deepEqual([...m],before,key+' '+raw);
    assert.equal(invalidNotice(mount).hidden,false);
  }
});
test('R2 V01 fresh-at-write rechecks peer damage and only a reload restores learning',async()=>{
  m.clear();const mount=await fresh();
  assert.equal(invalidNotice(mount).hidden,true);
  await click(mount,'resume');assert.match(mount.innerHTML,/data-action="task"/);
  const damage='{"urlVersion":9,"status":{"haben":{"passed":true}}}';
  storage.setItem(guidedKey,damage);
  const before=[...m];await click(mount,'task');
  assert.deepEqual([...m],before);assert.equal(invalidNotice(mount).hidden,false);
  // The initial normalized in-memory view is no longer reliable, even if
  // another tab restores valid bytes: require a fresh load or explicit reset.
  storage.setItem(guidedKey,JSON.stringify({urlVersion:1,status:{haben:{passed:true}}}));
  const recovered=[...m];await click(mount,'task');
  assert.deepEqual([...m],recovered);
  const newMount=await fresh();assert.equal(invalidNotice(newMount).hidden,true);
  await click(newMount,'resume');await click(newMount,'task');
  assert.match(newMount.innerHTML,/1 von 11/);
  assert.equal(JSON.parse(storage.getItem(guidedKey)).status.haben.passed,true);
  assert.equal(JSON.parse(storage.getItem(guidedKey)).status.sein.seen,true);
});
test('R2 V01 real supported sparse v1 and absent slots valid; denied storage and malformed peer invalid',()=>{
  m.clear();assert.equal(ordinaryProgressReadable(storage,verbs,groups,exercises),true);
  storage.setItem(guidedKey,JSON.stringify({urlVersion:1,status:{sein:{seen:true},haben:{passed:true}},review:['lernen']}));
  assert.equal(ordinaryProgressReadable(storage,verbs,groups,exercises),true);
  const denied={getItem:k=>{if(k===roundKey)throw Error('blocked');return storage.getItem(k);}};
  assert.equal(ordinaryProgressReadable(denied,verbs,groups,exercises),false);
  storage.setItem(mixedKey,'{"version":1,"turn":0}');assert.equal(ordinaryProgressReadable(storage,verbs,groups,exercises),false);
});
test('R2 B2 invalid seed, settled/feedback types and impossible grammar are rejected, valid old import remains',()=>{
  m.clear();const transfer=createProgressTransfer({storage,verbs,groups,exercises});
  const valid={...transfer.read(),guided:{...transfer.read().guided,cursor:{kind:'task',id:'sein'}},
    round:{id:'sein',seed:123,main:[true,true],retry:[],feedback:null,settled:false},grammar:{attempts:2,best:9}};
  storage.setItem('a1-verben-v2','{"haben":true}');const before=[...m];
  for(const bad of [
    {...valid,round:{...valid.round,seed:-1}},
    {...valid,round:{...valid.round,seed:4294967296}},
    {...valid,round:{...valid.round,settled:0}},
    {...valid,round:{...valid.round,feedback:false}},
    {...valid,grammar:{attempts:0,best:1}},
    {...valid,grammar:{attempts:1,best:13}}
  ]){assert.throws(()=>transfer.validate(bad));assert.deepEqual([...m],before);}
  const accepted=transfer.validate(valid);transfer.apply(accepted.state);
  assert.equal(JSON.parse(storage.getItem(roundKey)).seed,123);
  assert.deepEqual(JSON.parse(storage.getItem('a1-grammar-history-v1')),{attempts:2,best:9});
});

test('R2 V03 response headers and body share bounded deadline; valid retry',async()=>{
 const {readOptionalJSON}=await import(new URL('modules/learning-ui.js',app));
 const never=()=>new Promise(()=>{});
 for(const request of [never,async()=>({ok:true,json:never})]){
  let signalled=false;
  const source=(url,options)=>{options.signal.addEventListener('abort',()=>{signalled=true;});return request();};
  await assert.rejects(readOptionalJSON('https://test.invalid/bank',{timeout:5,request:source}),/timeout/);
  assert.equal(signalled,true);
 }
 await assert.rejects(readOptionalJSON('https://test.invalid/bank',{request:async()=>({ok:false})}),/unavailable/);
 assert.deepEqual(await readOptionalJSON('https://test.invalid/bank',{request:async()=>({ok:true,json:async()=>({ready:152})})}),{ready:152});
});

test('R2 D2 ordinary round schedule write failure is visible without erasing its scored result',async()=>{
  m.clear();
  const originalSet=storage.setItem.bind(storage);
  let failed=false;
  storage.setItem=(key,value)=>{
    if(key==='a1-verben-insights-v1'&&JSON.parse(value).schedule?.sein?.length){failed=true;throw Error('schedule write quota');}
    return originalSet(key,value);
  };
  try{
    const mount=await fresh();await click(mount,'resume');await click(mount,'task');
    const answers=[...roundData.verbs.sein.round.map(row=>row.answer),...fixture.find(row=>row.verbId==='sein').items.map(row=>row.choices[row.key])];
    for(const answer of answers){
      const choices=[...mount.innerHTML.matchAll(/data-action="roundAnswer" data-choice="(\d)"[^>]*>([^<]*)<\/button>/gu)];
      const selected=choices.find(x=>x[2]===answer);assert.ok(selected,answer);
      await click(mount,'roundAnswer',Number(selected[1]));await click(mount,'roundNext');
    }
    assert.equal(failed,true);
    const notice=mount.befores.find(el=>el.innerHTML?.includes('Lernstatistik konnte nicht gespeichert werden'));
    assert.equal(notice.hidden,false);
    assert.deepEqual(JSON.parse(storage.getItem(guidedKey)).performance.sein,{correct:11,total:11});
  }finally{storage.setItem=originalSet;}
});
