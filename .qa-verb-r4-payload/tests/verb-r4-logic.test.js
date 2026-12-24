import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const variant='standalone';
const app=new URL('../',import.meta.url);
const read=name=>fs.readFileSync(new URL(name,app),'utf8');
const base=vm.runInNewContext(read('modules/legacy.js').match(/const verbs=\[[\s\S]*?\n\];/u)[0]+'verbs');
const m=new Map(),prefix=variant==='embedded'?'a1-kurs:verben:':'';
const storage={getItem:k=>m.get(prefix+k)??null,setItem:(k,v)=>m.set(prefix+k,String(v)),removeItem:k=>m.delete(prefix+k),
  save:(scope,values)=>{for(const [k,v] of values)(v===null?storage.removeItem(k):storage.setItem(k,v));return true;}};
let levelRequests=0, pending=[];
function dom(){
  const doc={};
  class El{
    ownerDocument=doc;listeners={};style={};classList={toggle(){}};
    setAttribute(){} hasAttribute(){return false;} removeAttribute(){} appendChild(){} append(){} before(el){this.beforeChild=el;} after(el){this.afterChild=el;} focus(){} remove(){}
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

globalThis.fetch=async url=>{
  if(String(url).endsWith('verb-levels-v1.json')){
    levelRequests++;
    return new Promise(resolve=>pending.push(resolve));
  }
  const text=fs.readFileSync(url,'utf8');
  return {ok:true,headers:{get:()=>null},json:async()=>JSON.parse(text),text:async()=>text};
};
dom();
const {boot}=await import(new URL('modules/learning-ui.js',app));
const {createLevelBank,pickLevelRows,gradeLevelAnswer}=await import(new URL('modules/verb-level-model.js',app));
const {LEVELS_KEY,validateLevels}=await import(new URL('modules/verb-level-store.js',app));
const {blank}=await import(new URL('modules/learning-model.js',app));
const data=JSON.parse(read('data/verb-levels-v1.json'));
const ids=Object.keys(data.verbs), bank=createLevelBank(data,ids);
const begin=target=>boot({base:()=>base,extend(){},mount:target,mastered:()=>({}),stop(){},zh:()=>true,header(){}});
function dispatch(target,action,attrs={}){
  const button={dataset:{action,...attrs}};
  for(const cb of target.listeners.click??[])cb({target:{closest:selector=>selector==='button[data-action]'?button:null}});
}
function click(target,action,attrs={}){
  assert.match(target.innerHTML,new RegExp('data-action="'+action+'"','u'));
  dispatch(target,action,attrs);
}
const tick=()=>new Promise(resolve=>setImmediate(resolve));
async function replyLevel(body,ok=true){
  assert.equal(pending.length,1,'only one level request in flight');
  pending.shift()({ok,headers:{get:()=>null},json:async()=>body});await tick();
}
function stageDue(){
  m.clear();pending=[];levelRequests=0;
  const picked=pickLevelRows(bank.get('wohnen')[2]);
  const row=bank.get('wohnen')[2].byId.get('l2-s09-a');
  picked[row.slot-1]=row.id;
  const x={version:1,verbs:{wohnen:{l1:true,2:{best:10,latest:10,rounds:1,errors:[row.id],errorSlots:[row.slot],picked,day:Math.floor(Date.now()/86400000)}}}};
  assert.ok(validateLevels(x,ids));
  const guided=blank();
  for(const id of ids)if(id!=='abfahren')guided.status[id]={passed:true,attempted:true,seen:true};
  storage.setItem('a1-verben-guided-v15',JSON.stringify(guided));storage.setItem(LEVELS_KEY,JSON.stringify(x));
  storage.setItem('a1-verben-repeat-pin-v1:wohnen','review');
}
const stale={levelIndex:'0',dayId:'wohnen',dayLevel:'1',dayLane:'due'};
const start={...stale,dayLevel:'2'};
test('all 41 primary listening notes accept separator whitespace, reject exact reverse and retain neutral unknowns',()=>{
  const notes=Object.values(data.verbs).flatMap(v=>v[3]).filter(t=>t.id.endsWith('-notes'));
  assert.equal(notes.length,41);
  for(const row of notes){
    const match=row.model.de.match(/^1: (.*?) \| (.*?); 2: (.*?) \| (.*)$/u);
    assert.ok(match,row.id);const [,a,b,c,d]=match;
    const good='1 : '+a+'| '+b+' ;2 : '+c+' |'+d, bad='1: '+c+' | '+d+'; 2: '+a+' | '+b;
    assert.equal(gradeLevelAnswer(row,good,false,3),'right',row.id);
    for(const exact of row.answers)assert.equal(gradeLevelAnswer(row,exact,false,3),'right',row.id);
    assert.equal(gradeLevelAnswer(row,bad,false,3),'wrong',row.id);
    assert.equal(gradeLevelAnswer(row,'1: Abweichende Notiz | '+b+'; 2: '+c+' | '+d,false,3),'unclear',row.id);
    assert.equal(gradeLevelAnswer(row,row.objective.answers[0],true,3),'right',row.id);
    assert.equal(gradeLevelAnswer({...row,id:'x'},bad,false,3),'unclear','unrelated listening task');
  }
});
test('public boot/controller gates daily on exact complete bank, retries failure and never freezes stale L1 plan',async()=>{
  stageDue();
  const mount=dom();await begin(mount);
  const before=[...m];
  click(mount,'levelDay');
  assert.equal(levelRequests,1);
  assert.match(mount.innerHTML,/Aufgaben werden geladen/);
  assert.doesNotMatch(mount.innerHTML,/data-action="levelDayRun"/);
  dispatch(mount,'levelDayRun',stale);assert.match(mount.innerHTML,/Aufgaben werden geladen/);
  assert.deepEqual([...m],before);
  await replyLevel({},false);
  assert.match(mount.innerHTML,/Aufgaben erneut laden/);assert.doesNotMatch(mount.innerHTML,/data-action="levelDayRun"/);
  click(mount,'levelRetry');
  // Valid JSON, all 152 verbs but one missing Level 3: do not expose partial plan.
  const incomplete={...data,verbs:{...data.verbs,wohnen:{2:data.verbs.wohnen[2]}}};
  await replyLevel(incomplete);
  assert.match(mount.innerHTML,/Aufgaben erneut laden/);assert.doesNotMatch(mount.innerHTML,/data-action="levelDayRun"/);
  assert.deepEqual([...m],before);
  click(mount,'levelRetry');await replyLevel(data);
  assert.equal(levelRequests,3);assert.match(mount.innerHTML,/data-day-id="wohnen" data-day-level="2" data-day-lane="due"/);
  dispatch(mount,'levelDayRun',stale);assert.match(mount.innerHTML,/data-day-id="wohnen" data-day-level="2" data-day-lane="due"/);
  click(mount,'levelDayRun',start);
  assert.match(mount.innerHTML,/data-level-task="l2-s09-a"/);
  window.history.go(-1);
  assert.match(mount.innerHTML,/Fortsetzen oder neu starten/);
  click(mount,'levelDayRun',start);
  assert.match(mount.innerHTML,/data-level-task="l2-s09-a"/);
  const exact=bank.get('wohnen')[2].byId.get('l2-s09-a').answers[0];
  for(const cb of mount.listeners.submit??[])cb({target:{matches:s=>s==='[data-level-form]',querySelector:()=>({value:exact})},preventDefault(){}});
  assert.match(mount.innerHTML,/data-level-feedback/);click(mount,'levelNext');
  assert.match(mount.innerHTML,/data-level-result="2"/);
  click(mount,'levelDayNext');
  assert.doesNotMatch(mount.innerHTML,/data-action="levelDayRun"[^>]*data-day-id="wohnen"/);
  assert.match(mount.innerHTML,/data-action="levelDayRun"[^>]*data-day-id="abfahren"/);
  assert.equal(levelRequests,3);
});
test('newcomer opens and launches L1 daily without any catalogue request',async()=>{
  m.clear();pending=[];levelRequests=0;
  const mount=dom();await begin(mount);
  click(mount,'levelDay');assert.equal(levelRequests,0);
  const match=mount.innerHTML.match(/data-level-index="0" data-day-id="([^"]+)" data-day-level="1" data-day-lane="new"/);
  assert.ok(match);click(mount,'levelDayRun',{levelIndex:'0',dayId:match[1],dayLevel:'1',dayLane:'new'});
  assert.match(mount.innerHTML,/gv-card/);assert.equal(levelRequests,0);
});
