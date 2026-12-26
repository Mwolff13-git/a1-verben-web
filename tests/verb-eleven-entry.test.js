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
    setAttribute(){} removeAttribute(){} appendChild(){} append(){} before(){} after(el){this.afterChild=el;} focus(){} remove(){}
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
const fixture=verbs.map(v=>({verbId:v.id,items:Array.from({length:5},(_,i)=>({slot:i+1,skill:'fixture',
 stemDe:'Jetzt ___ alle zusammen. ('+i+')',cueZh:'请选择恰当的形式。',
 choices:['sind','bin','bist'],key:0,modelDe:'Jetzt sind alle zusammen. ('+i+')',modelZh:'现在大家都在一起。',
 whyDe:'„Alle“ ist Plural.',whyZh:'alle 是复数。'}))}));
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
const answer=async(target,text)=>{
  const options=[...target.innerHTML.matchAll(/data-action="roundAnswer" data-choice="(\d)"[^>]*>([^<]*)<\/button>/gu)];
  const option=options.find(x=>x[2]===text);
  assert.ok(option,'choice '+text+' not available');
  await click(target,'roundAnswer',Number(option[1]));
  await click(target,'roundNext');
};
const data=()=>JSON.parse(storage.getItem('a1-verben-guided-v15'));
test('standalone boots the four menus and actual filtered progress without mutation',async()=>{
  m.clear();
  const first=dom();await begin(first);
  const nav=first.afterChild;
  assert.match(nav.innerHTML,/data-action="progress"/);
  assert.match(first.innerHTML,/Lernen starten/);
  assert.equal(m.size,0);
  await click(nav,'progress');
  assert.match(first.innerHTML,/0 von 152 gelernt/);
  await click(first,'overviewReview');
  assert.match(first.querySelector('#gv-results').innerHTML,/Noch keine Verben zum Wiederholen/);
  await click(nav,'home');await click(first,'overviewAll');
  assert.equal((first.querySelector('#gv-results').innerHTML.match(/data-action="launch"/g)??[]).length,152);
  assert.equal(m.size,0);
  m.set('a1-verben-repeat-pin-v1:sein','review');
  const pinned=dom();await begin(pinned);
  await click(pinned,'overviewReview');
  assert.match(pinned.querySelector('#gv-results').innerHTML,/data-verb="sein"/);
  assert.equal((pinned.querySelector('#gv-results').innerHTML.match(/data-action="launch"/g)??[]).length,1);
  for(const cb of pinned.listeners.click)cb({target:{closest:sel=>sel==='button[data-action]'?{dataset:{action:'launch',verb:'sein'}}:null},preventDefault(){}});
  await new Promise(resolve=>setImmediate(resolve));
  assert.match(pinned.innerHTML,/data-repeat-pin="sein"[^>]* checked/);
  assert.match(pinned.innerHTML,/data-stars="0" data-scored="false"/);
  assert.match(pinned.innerHTML,/11 Aufgaben starten/);
  assert.equal(storage.getItem('a1-verben-repeat-pin-v1:sein'),'review');
  m.clear();
});

test('public boot/controller: 11 flow through reload and retries; only one 11-answer score',async()=>{
  const mount=dom();await begin(mount);
  await click(mount,'resume');assert.match(mount.innerHTML,/gv-card/);await click(mount,'task');
  assert.match(mount.innerHTML,/1 von 11/u);
  for(const [n,item] of roundData.verbs.sein.round.entries()){
    assert.match(mount.innerHTML,new RegExp((n+1)+' von 11','u'));
    await answer(mount,item.answer);
  }
  assert.match(mount.innerHTML,/7 von 11/u);assert.equal(data().performance,undefined);
  await answer(mount,'bin');assert.match(mount.innerHTML,/8 von 11/u);
  const second=dom();
  await begin(second);await click(second,'resume');assert.match(second.innerHTML,/8 von 11/u);
  for(let n=8;n<=11;n++){assert.match(second.innerHTML,new RegExp(n+' von 11','u'));await answer(second,'sind');}
  assert.match(second.innerHTML,/data-eleven-phase="plusRetry"/u);
  assert.equal(data().performance,undefined);
  await answer(second,'sind');
  assert.match(second.innerHTML,/10 von 11 richtig/u);
  assert.deepEqual(data().performance.sein,{correct:10,total:11});
  await click(second,'roundFinish');
  assert.match(second.innerHTML,/gv-card/u);
  assert.match(second.innerHTML,/haben/u);
});
test('unavailable catalogue preserves current v23 round without issuing or scoring a smaller round',async()=>{
  m.clear();
  const first=dom();await begin(first);await click(first,'resume');await click(first,'task');
  for(const item of roundData.verbs.sein.round)await answer(first,item.answer);
  const saved=storage.getItem('a1-verben-round-v16');
  noPlus=true;
  const restored=dom();await begin(restored);await click(restored,'resume');
  assert.match(restored.innerHTML,/Übungen gerade nicht verfügbar/u);
  assert.doesNotMatch(restored.innerHTML,/data-action="roundAnswer"/u);
  assert.equal(storage.getItem('a1-verben-round-v16'),saved);
  noPlus=false;
  await click(restored,'retryPlusData');
  await new Promise(r=>setImmediate(r));
  assert.match(restored.innerHTML,/7 von 11/u);
  assert.equal(data().performance,undefined);
});

const resultIds=mount=>[...mount.querySelector('#gv-results').innerHTML.matchAll(/data-verb="([^"]+)"/gu)].map(([,id])=>id);
const openStatus=async(mount,status)=>{
  await click(mount.afterChild,'progress');
  await click(mount,'overviewStatus',0,{status});
};

test('all four progress cards open the exact matching list; Back, empty and navigation preserve learning data',async()=>{
  m.clear();
  m.set('a1-verben-guided-v15',JSON.stringify({urlVersion:1,status:{sein:{seen:true},haben:{passed:true}},review:['lernen']}));
  const mount=dom();await begin(mount);
  const storedBefore=[...m];
  await click(mount.afterChild,'progress');
  const cases={learned:['haben'],working:['sein'],review:['lernen'],new:verbs.map(v=>v.id).filter(id=>!['sein','haben','lernen'].includes(id))};
  assert.equal((mount.innerHTML.match(/data-action="overviewStatus"/gu)??[]).length,4);
  await click(mount,'overviewStatus',0,{status:'invalid'});
  assert.match(mount.innerHTML,/data-action="overviewStatus"/);
  for(const [status,ids] of Object.entries(cases)){
    await click(mount,'overviewStatus',0,{status});
    assert.match(mount.innerHTML,new RegExp('value="'+status+'" selected','u'));
    assert.deepEqual(resultIds(mount).sort(),ids.sort());
    window.history.go(-1);
    assert.match(mount.innerHTML,/data-action="overviewStatus"/);
  }
  assert.deepEqual([...m],storedBefore);
  m.clear();
  const fresh=dom();await begin(fresh);
  await openStatus(fresh,'review');
  assert.match(fresh.querySelector('#gv-results').innerHTML,/Noch keine Verben zum Wiederholen/);
  assert.equal(m.size,0);
});

for(const mode of ['guided','mixed','manual']){
  test('Progress working filter resumes the exact '+mode+' task and browser Back restores both prior views',async()=>{
    m.clear();
    const mount=dom();await begin(mount);
    let id='sein';
    if(mode==='guided')await click(mount,'resume');
    if(mode==='mixed'){
      await click(mount,'resumeMixed');
      id=JSON.parse(storage.getItem('a1-verben-mixed-v18')).cursor.id;
    }
    if(mode==='manual'){
      await click(mount,'overviewAll');
      await click(mount,'launch',0,{verb:id},mount.querySelector('#gv-results'));
    }
    await click(mount,'task');
    await click(mount,'roundAnswer',0);await click(mount,'roundNext');
    assert.match(mount.innerHTML,/2 von 11/u);
    await click(mount,'roundAnswer',1);
    const task=mount.innerHTML, saved=[...m];
    await openStatus(mount,'working');
    const list=mount.querySelector('#gv-results');
    assert.deepEqual(resultIds(mount),[id]);
    assert.match(list.innerHTML,new RegExp('data-verb="'+id+'" data-resume-mode="'+mode+'"','u'));
    await click(mount,'launch',0,{verb:id,resumeMode:mode},list);
    assert.equal(mount.innerHTML,task);
    assert.deepEqual([...m],saved);
    window.history.go(-1);
    assert.match(mount.innerHTML,/value="working" selected/);
    window.history.go(-1);
    assert.match(mount.innerHTML,/data-action="overviewStatus"/);
  });
}

test('a saved guided exercise can be resumed from the freshly loaded working list',async()=>{
  m.clear();
  const original=dom();await begin(original);
  await click(original,'resume');await click(original,'task');
  await click(original,'roundAnswer',0);await click(original,'roundNext');
  const task=original.innerHTML, saved=[...m];
  const reloaded=dom();await begin(reloaded);
  await openStatus(reloaded,'working');
  const list=reloaded.querySelector('#gv-results');
  assert.match(list.innerHTML,/data-verb="sein" data-resume-mode="guided"/);
  await click(reloaded,'launch',0,{verb:'sein',resumeMode:'guided'},list);
  assert.equal(reloaded.innerHTML,task);
  assert.deepEqual([...m],saved);
});

test('old manual history entries cannot repeat a round scored via progress resume',async()=>{
  m.clear();
  const mount=dom();await begin(mount);
  const list=mount.querySelector('#gv-results');
  await click(mount,'overviewAll');
  await click(mount,'launch',0,{verb:'sein'},list);
  await click(mount,'task');
  await answer(mount,roundData.verbs.sein.round[0].answer);
  await openStatus(mount,'working');
  await click(mount,'launch',0,{verb:'sein',resumeMode:'manual'},list);
  for(const item of roundData.verbs.sein.round.slice(1))await answer(mount,item.answer);
  for(let i=0;i<5;i++)await answer(mount,'sind');
  assert.deepEqual(data().performance.sein,{correct:11,total:11});
  await click(mount,'roundFinish'); // Back to the filtered list from the resumed round.
  assert.match(mount.innerHTML,/value="working" selected/);
  const saved=[...m];
  window.history.go(-1); // Progress.
  window.history.go(-1); // The pre-resume history snapshot of task 2.
  assert.match(mount.innerHTML,/id="gv-query"/);
  assert.doesNotMatch(mount.innerHTML,/data-action="roundAnswer"/);
  assert.doesNotMatch(list.innerHTML,/data-resume-mode="manual"/);
  assert.deepEqual([...m],saved);
  // A new intentional round for this verb is still possible and begins at 1.
  await click(mount,'launch',0,{verb:'sein'},list);
  assert.match(mount.innerHTML,/data-level-verb="sein"/);
  await click(mount,'levelStart',0,{level:'1'});
  await click(mount,'task');
  assert.match(mount.innerHTML,/1 von 11/);
});


test('leaving the rated manual recap protects it while a new round remains resumable',async()=>{
  m.clear();
  const mount=dom();await begin(mount);
  const list=mount.querySelector('#gv-results');
  await click(mount,'overviewAll');
  await click(mount,'launch',0,{verb:'sein'},list);
  await click(mount,'task');
  await answer(mount,roundData.verbs.sein.round[0].answer);
  await openStatus(mount,'working');
  await click(mount,'launch',0,{verb:'sein',resumeMode:'manual'},list);
  for(const item of roundData.verbs.sein.round.slice(1))await answer(mount,item.answer);
  for(let i=0;i<5;i++)await answer(mount,'sind');
  const saved=[...m];
  await openStatus(mount,'learned'); // Leave the scored recap without pressing Finish.
  await click(mount,'launch',0,{verb:'sein'},list);
  await click(mount,'levelStart',0,{level:'1'});
  await click(mount,'task');
  const newRound=mount.innerHTML;
  assert.match(newRound,/1 von 11/);
  window.history.go(-7); // An old task-2 snapshot from the now-scored round.
  assert.match(mount.innerHTML,/id="gv-query"/);
  assert.doesNotMatch(mount.innerHTML,/data-action="roundAnswer"/);
  assert.match(list.innerHTML,/data-resume-verb="sein" data-resume-mode="manual"/);
  await click(mount,'resumeListed',0,{resumeVerb:'sein',resumeMode:'manual'},list);
  assert.equal(mount.innerHTML,newRound);
  assert.deepEqual([...m],saved);
});
