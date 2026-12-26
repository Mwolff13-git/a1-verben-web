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
let deferring=false;const delayed=[];
globalThis.indexedDB={open(){
 const request={result:{close(){},transaction(){return {objectStore(){return {get(){
  const latch={};if(deferring)delayed.push(()=>latch.onsuccess?.());else queueMicrotask(()=>latch.onsuccess?.());return latch;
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


function nav(mount){return mount.befores.find(el=>el.className==='gv-nav')??mount.afterChild;}
const bankData=JSON.parse(read('data/verb-levels-v1.json'));
const {gradeLevelAnswer,createLevelBank,pickLevelRows}=await import(new URL('modules/verb-level-model.js',app));
const bank=createLevelBank(bankData,verbs.map(v=>v.id));
test('R3 Level submits the captured value once despite an edit during the latch',async()=>{
 m.clear();
 storage.setItem('a1-verben-levels-v1',JSON.stringify({version:1,verbs:{sein:{l1:true}}}));
 const mount=await fresh();
 await click(nav(mount),'overview',0);
 await click(mount,'launch',0,{verb:'sein'},mount.querySelector('#gv-results'));
 await tick();assert.match(mount.innerHTML,/Level 2 üben/);
 await click(mount,'levelStart',0,{level:'2'});
 const round=JSON.parse(storage.getItem('a1-verben-levels-v1')).active;
 assert.equal(round.i,0);
 const item=bank.get('sein')[2].byId.get(round.picked[0]);
 const first=item.answers[0],second='falsch';
 assert.equal(gradeLevelAnswer(item,first,false,2),'right');
 assert.equal(gradeLevelAnswer(item,second,false,2),'wrong');
 // For an actual form element, matches uses CSS selector membership (not substring).
 const input={value:first}, form={matches:q=>q.split(',').includes('[data-level-form]'),querySelector:()=>input};
 deferring=true;
 for(const cb of mount.listeners.submit){cb({target:form,preventDefault(){}});cb({target:form,preventDefault(){}});}
 assert.equal(input.readOnly,true);
 await tick();assert.equal(delayed.length,1);
 assert.equal(JSON.parse(storage.getItem('a1-verben-levels-v1')).active.results.length,0);
 input.value=second;
 deferring=false;delayed.shift()();await tick();
 const changed=JSON.parse(storage.getItem('a1-verben-levels-v1')).active;
 assert.deepEqual(changed.results,[1]);assert.match(mount.innerHTML,/Deine Antwort/);assert.equal(input.readOnly,undefined);
 console.log('Level',variant,item.id,'submitted',first,'edited to',second,'persisted',changed.results);
});
test('R3 application records captured value once despite edit during latch',async()=>{
 m.clear();
 const mount=await fresh();
 await click(nav(mount),'practice',0);
 await click(mount,'application',0);
 const cb=mount.listeners.change[0];
 cb({target:{dataset:{applicationChoice:'sein'},checked:true}});
 await click(mount,'applicationTyped',0);
 assert.match(mount.innerHTML,/Ich ___ heute zu Hause/);assert.match(mount.innerHTML,/data-application-form/);
 const input={value:'bin'}, form={matches:q=>q.split(',').includes('[data-application-form]'),querySelector:()=>input};
 deferring=true;
 for(const cb of mount.listeners.submit){cb({target:form,preventDefault(){}});cb({target:form,preventDefault(){}});}
 assert.equal(input.readOnly,true);
 await tick();assert.equal(delayed.length,1);assert.equal(storage.getItem('a1-verben-insights-v1'),null);
 input.value='bist';deferring=false;delayed.shift()();await tick();
 const stats=JSON.parse(storage.getItem('a1-verben-insights-v1'));
 const actual=stats.rounds.find(r=>r[1]==='typed');
 assert.deepEqual(actual[3],[[0,0,true]]);
 assert.doesNotMatch(mount.innerHTML,/Noch nicht richtig/);
 console.log('Application',variant,'submitted bin, edited to bist, persisted',JSON.stringify(actual[3]));
});

test('R3 stale submitted application form after a newer Back route never records any answer',async()=>{
 m.clear();const mount=await fresh();
 await click(nav(mount),'practice',0);await click(mount,'application',0);
 mount.listeners.change[0]({target:{dataset:{applicationChoice:'sein'},checked:true}});
 await click(mount,'applicationTyped',0);
 const input={value:'bin'},form={matches:q=>q.split(',').includes('[data-application-form]'),querySelector:()=>input};
 deferring=true;for(const cb of mount.listeners.submit)cb({target:form,preventDefault(){}});
 await tick();assert.equal(delayed.length,1);
 window.history.go(-1);
 deferring=false;delayed.shift()();await tick();
 assert.equal(storage.getItem('a1-verben-insights-v1'),null);
 assert.equal(input.readOnly,undefined);
});

test('R3 empty typed submission is not queued; unavailable coordinator preserves captured draft and genuine retry',async()=>{
 m.clear();const mount=await fresh();
 await click(nav(mount),'practice',0);await click(mount,'application',0);
 mount.listeners.change[0]({target:{dataset:{applicationChoice:'sein'},checked:true}});
 await click(mount,'applicationTyped',0);
 const input={value:' ',setCustomValidity(v){this.validity=v;},reportValidity(){}},form={matches:q=>q.split(',').includes('[data-application-form]'),querySelector:()=>input};
 const submit=()=>{for(const cb of mount.listeners.submit)cb({target:form,preventDefault(){}});};
 submit();await tick();assert.match(input.validity,/Antwort/);assert.equal(storage.getItem('a1-verben-insights-v1'),null);
 input.value='bin';input.setCustomValidity('');
 const adapter=globalThis.indexedDB, originalOpen=adapter.open;adapter.open=()=>undefined;
 try{submit();await tick();assert.equal(input.value,'bin');assert.equal(input.readOnly,undefined);assert.equal(storage.getItem('a1-verben-insights-v1'),null);
  const warning=mount.befores.find(el=>el.innerHTML?.includes('Lernstand konnte nicht gespeichert werden. Lade die Seite neu'));assert.equal(warning.hidden,false);
 }finally{adapter.open=originalOpen;}
 submit();await tick();
 assert.deepEqual(JSON.parse(storage.getItem('a1-verben-insights-v1')).rounds.find(r=>r[1]==='typed')[3],[[0,0,true]]);
});
