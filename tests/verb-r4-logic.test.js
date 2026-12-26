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
  if(new URL(url).pathname.endsWith('verb-levels-v1.json')){
    levelRequests++;
    return new Promise(resolve=>pending.push(resolve));
  }
  const text=fs.readFileSync(url,'utf8');
  return {ok:true,headers:{get:()=>null},json:async()=>JSON.parse(text),text:async()=>text};
};
dom();
const {boot}=await import(new URL('modules/learning-ui.js',app));
const {createLevelBank,pickLevelRows,gradeLevelAnswer,normalizeLevelAnswer}=await import(new URL('modules/verb-level-model.js',app));
const {LEVELS_KEY,validateLevels}=await import(new URL('modules/verb-level-store.js',app));
const {blank}=await import(new URL('modules/learning-model.js',app));
const data=JSON.parse(read('data/verb-levels-v1.json'));
const ids=Object.keys(data.verbs), bank=createLevelBank(data,ids);
const begin=target=>boot({base:()=>base,extend(){},mount:target,mastered:()=>({}),stop(){},zh:()=>true,header(){}});
async function dispatch(target,action,attrs={}){
  const button={dataset:{action,...attrs}};
  for(const cb of target.listeners.click??[])cb({target:{closest:selector=>selector==='button[data-action]'?button:null},preventDefault(){}});
  await new Promise(resolve=>setImmediate(resolve));
}
async function click(target,action,attrs={}){
  assert.match(target.innerHTML,new RegExp('data-action="'+action+'"','u'));
  await dispatch(target,action,attrs);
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
  await click(mount,'levelDay');
  assert.equal(levelRequests,1);
  assert.match(mount.innerHTML,/Aufgaben werden geladen/);
  assert.doesNotMatch(mount.innerHTML,/data-action="levelDayRun"/);
  await dispatch(mount,'levelDayRun',stale);assert.match(mount.innerHTML,/Aufgaben werden geladen/);
  assert.deepEqual([...m],before);
  await replyLevel({},false);
  assert.match(mount.innerHTML,/Aufgaben erneut laden/);assert.doesNotMatch(mount.innerHTML,/data-action="levelDayRun"/);
  await click(mount,'levelRetry');
  // Valid JSON, all 152 verbs but one missing Level 3: do not expose partial plan.
  const incomplete={...data,verbs:{...data.verbs,wohnen:{2:data.verbs.wohnen[2]}}};
  await replyLevel(incomplete);
  assert.match(mount.innerHTML,/Aufgaben erneut laden/);assert.doesNotMatch(mount.innerHTML,/data-action="levelDayRun"/);
  assert.deepEqual([...m],before);
  await click(mount,'levelRetry');await replyLevel(data);
  assert.equal(levelRequests,3);assert.match(mount.innerHTML,/data-day-id="wohnen" data-day-level="2" data-day-lane="due"/);
  await dispatch(mount,'levelDayRun',stale);assert.match(mount.innerHTML,/data-day-id="wohnen" data-day-level="2" data-day-lane="due"/);
  await click(mount,'levelDayRun',start);
  assert.match(mount.innerHTML,/data-level-task="l2-s09-a"/);
  window.history.go(-1);
  assert.match(mount.innerHTML,/Fortsetzen oder neu starten/);
  await click(mount,'levelDayRun',start);
  assert.match(mount.innerHTML,/data-level-task="l2-s09-a"/);
  const exact=bank.get('wohnen')[2].byId.get('l2-s09-a').answers[0];
  for(const cb of mount.listeners.submit??[])cb({target:{matches:s=>s.includes('[data-level-form]'),querySelector:()=>({value:exact})},preventDefault(){}});
  await tick();
  assert.match(mount.innerHTML,/data-level-feedback/);await click(mount,'levelNext');
  assert.match(mount.innerHTML,/data-level-result="2"/);
  await click(mount,'levelDayNext');
  assert.doesNotMatch(mount.innerHTML,/data-action="levelDayRun"[^>]*data-day-id="wohnen"/);
  assert.match(mount.innerHTML,/data-action="levelDayRun"[^>]*data-day-id="abfahren"/);
  assert.equal(levelRequests,3);
});
test('newcomer opens and launches L1 daily without any catalogue request',async()=>{
  m.clear();pending=[];levelRequests=0;
  const mount=dom();await begin(mount);
  await click(mount,'levelDay');assert.equal(levelRequests,0);
  const match=mount.innerHTML.match(/data-level-index="0" data-day-id="([^"]+)" data-day-level="1" data-day-lane="new"/);
  assert.ok(match);await click(mount,'levelDayRun',{levelIndex:'0',dayId:match[1],dayLevel:'1',dayLane:'new'});
  assert.match(mount.innerHTML,/gv-card/);assert.equal(levelRequests,0);
});

// Runde 5: extend the same actual-controller harness instead of duplicating
// the fixture and all earlier assertions in a second test file.
const reviewedV1Cases=[
  ["fahren",3,"l3-s02-a","Ihr fahrt am Sonntag mit dem Fahrrad zum See."],
  ["kosten",2,"l2-s04-a","Ein Brötchen kostet fünfzig Cent."],
  ["kosten",3,"l3-s02-a","Eine Tasse Tee kostet zwei Euro."],
  ["dauern",2,"l2-s04-a","Der Kurs dauert zwei Wochen."],
  ["dauern",3,"l3-s02-a","Die Pause dauert fünf Minuten."],
  ["gefallen",2,"l2-s04-a","Dir gefällt das Bild."],
  ["gefallen",3,"l3-s01-a","Meinem Vater gefallen die Schuhe."],
  ["regnen",2,"l2-s04-a","Es regnet am Sonntag in Bonn."],
  ["regnen",3,"l3-s01-a","Es regnet am Sonntag in Bonn."],
  ["regnen",3,"l3-s02-a","Es regnet am Freitag in Köln."],
  ["scheinen",2,"l2-s03-a","Morgen scheint die Sonne."],
  ["scheinen",3,"l3-s02-a","Morgen scheint die Sonne."],
  ["schmecken",3,"l3-s01-a","Dir schmecken die Birnen gut."],
  ["schmecken",3,"l3-s02-a","Euch schmecken die Tomaten gut."],
  ["weh-tun",2,"l2-s04-a","Dir tut ein Fuß weh."]
];
test('R5 exact reviewed declarative reverses are wrong only with V1 task signature',()=>{
  assert.equal(reviewedV1Cases.length,15);
  for(const [verb,level,id,reverse] of reviewedV1Cases){
    const row=bank.get(verb)[level].byId.get(id);
    assert.ok(row,id);assert.match(row.prompt.de,/(?:gebeugten Verb|Verb an den Anfang|Verb am Anfang|zuerst das Verb)/);
    for(const a of row.answers)assert.equal(gradeLevelAnswer(row,a,false,level),'right',verb+' / '+id);
    assert.equal(gradeLevelAnswer(row,reverse,false,level),'wrong',verb+' / '+id);
    assert.equal(gradeLevelAnswer(row,' '+reverse.toLocaleLowerCase('de-DE').replace(/\.$/,'?').replaceAll(' ','  ')+' ',false,level),'wrong',verb+' / '+id);
    assert.equal(gradeLevelAnswer(row,'Eine unbekannte Fortsetzung.',false,level),'unclear',verb+' / '+id);
    assert.equal(gradeLevelAnswer({...row,prompt:{...row.prompt,de:'Formuliere einen Aussagesatz.'}},reverse,false,level),'unclear','no explicit V1 task');
    assert.equal(gradeLevelAnswer({...row,id:'unreviewed-variant'},reverse,false,level),'unclear','unreviewed signature');
  }
});
function overviewFilter(mount,id,value,type='change'){
  const el=mount.querySelector('#'+id);
  for(const listener of el.listeners[type]??[])listener({target:{value}});
}
test('R5 overview advanced filters distinguish loading, failure, retry and true empty while preserving other filters',async()=>{
  stageDue();const mount=dom();await begin(mount);
  const list=mount.querySelector('#gv-results'),count=mount.querySelector('#gv-count');
  await click(mount,'overviewAll');
  assert.match(count.textContent,/152 Verben/);assert.equal(levelRequests,0);
  overviewFilter(mount,'gv-query','wohnen','input');
  overviewFilter(mount,'gv-level-filter','2');
  const searchField=mount.querySelector('#gv-query');
  assert.equal(levelRequests,1);assert.match(count.textContent,/Aufgaben werden geladen/);
  assert.doesNotMatch(count.textContent,/0 Verben/);assert.doesNotMatch(list.innerHTML,/Kein Treffer/);
  // A late request cannot suppress a history-only or beginner filter.
  overviewFilter(mount,'gv-level-filter','done-1');assert.match(count.textContent,/1 Verben/);
  assert.match(list.innerHTML,/data-verb="wohnen"/);
  overviewFilter(mount,'gv-level-filter','1');assert.match(count.textContent,/1 Verben/);
  overviewFilter(mount,'gv-level-filter','done-3');assert.match(count.textContent,/0 Verben/);
  overviewFilter(mount,'gv-level-filter','3');assert.match(count.textContent,/Aufgaben werden geladen/);
  overviewFilter(mount,'gv-level-filter','2');assert.equal(levelRequests,1);
  await replyLevel({},false);
  assert.match(count.textContent,/Aufgaben konnten nicht geladen werden/);assert.doesNotMatch(count.textContent,/0 Verben/);
  assert.match(list.innerHTML,/Aufgaben erneut laden/);assert.doesNotMatch(list.innerHTML,/Kein Treffer/);
  assert.equal(mount.querySelector('#gv-query'),searchField);
  await dispatch(mount,'levelRetry');
  assert.match(count.textContent,/Aufgaben werden geladen/);
  const incomplete={...data,verbs:{...data.verbs,wohnen:{2:data.verbs.wohnen[2]}}};
  await replyLevel(incomplete);assert.match(list.innerHTML,/Aufgaben erneut laden/);assert.equal(levelRequests,2);
  await dispatch(mount,'levelRetry');
  // Simulate leaving and restoring exactly this overview route.
  await dispatch(mount,'practice');window.history.go(-1);
  assert.match(mount.innerHTML,/id="gv-query" value="wohnen"/);
  assert.match(count.textContent,/Aufgaben werden geladen/);
  await replyLevel(data);assert.match(count.textContent,/1 Verben/);assert.match(list.innerHTML,/data-verb="wohnen"/);
  assert.doesNotMatch(list.innerHTML,/Kein Treffer/);assert.equal(levelRequests,3);
  overviewFilter(mount,'gv-level-filter','3');assert.match(count.textContent,/0 Verben/);assert.match(list.innerHTML,/Kein Treffer/);
  await click(mount,'resetFilters');assert.match(count.textContent,/152 Verben/);
  assert.equal(levelRequests,3);assert.doesNotMatch(list.innerHTML,/Aufgaben erneut laden/);
});


// R6: check repeated stock-transform patterns as a single corpus invariant.
test('R6 explicit stock subject constraints reject all same-tail sibling models without rejecting authored answers',()=>{
  const lower=s=>normalizeLevelAnswer(s).toLocaleLowerCase('de-DE');
  const simple=/^in diesem beispiel (\p{L}+) (ich|du|wir|ihr) (.+)$/u;
  let pairs=0,affected=0,answers=0;
  for(const [verb,levels] of Object.entries(data.verbs)){
    for(const level of [2,3])for(const task of levels[level]){
      for(const fallback of [false,true]){
        if(fallback&&!task.objective)continue;
        for(const answer of (fallback?task.objective:task).answers){
          assert.equal(gradeLevelAnswer(task,answer,fallback,level),'right',verb+' '+task.id+' '+answer);
          answers++;
        }
      }
    }
    for(const task of levels[3]){
      const required=task.kind==='transform'&&task.prompt.de.match(/^Formuliere aus der Vorlage einen Aussagesatz\. Verwende „(ich|du|wir|ihr)“ als Subjekt,/u)?.[1];
      const expected=lower(task.model.de).match(simple);
      if(!required||!expected||expected[2]!==required)continue;
      const candidates=new Set();
      for(const sibling of levels[3]){
        const raw=lower(sibling.model.de),actual=raw.match(simple);
        if(!actual||actual[1]===expected[1]||actual[2]===required||actual[3]!==expected[3]||
           raw.split(/[^\p{L}]+/u).includes(required)||/[,;:]|\b(?:und|oder|aber|denn|sondern)\b/u.test(raw))continue;
        candidates.add(sibling.model.de);
      }
      if(candidates.size)affected++;
      for(const candidate of candidates){
        assert.equal(gradeLevelAnswer(task,candidate,false,3),'wrong',verb+' '+task.id+' '+candidate);
        pairs++;
      }
    }
  }
  assert.equal(affected,312);
  assert.equal(pairs,928);
  assert.ok(answers>=10036);
  const task=bank.get('sein')[3].byId.get('l3-s01-a-context');
  assert.equal(gradeLevelAnswer(task,'In diesem Beispiel seid ihr heute zu Hause.',false,3),'wrong');
  assert.equal(gradeLevelAnswer(task,' In diesem Beispiel  SEID ihr heute zu Hause! ',false,3),'wrong');
  assert.equal(gradeLevelAnswer(task,'In diesem Beispiel seid ihr jetzt zu Hause.',false,3),'unclear','different continuation');
  assert.equal(gradeLevelAnswer({...task,prompt:{...task.prompt,de:'Formuliere einen Aussagesatz.'}},'In diesem Beispiel seid ihr heute zu Hause.',false,3),'unclear','no explicit subject constraint');
  for(const tail of ['heute zu Hause und morgen unterwegs','heute zu Hause, weil es regnet','heute zu Hause, wo ich wohne','heute dort; morgen verreisen wir','heute dort: Das stimmt','heute dort, obwohl ich lieber draußen wäre']){
    const example={...task,model:{...task.model,de:'In diesem Beispiel bin ich '+tail+'.'}};
    assert.equal(gradeLevelAnswer(example,'In diesem Beispiel seid ihr '+tail+'.',false,3),'unclear','guard: '+tail);
  }
});

test('queued nav action cannot override a newer native back route',async()=>{
  m.clear();pending=[];levelRequests=0;
  const mount=dom();await begin(mount);
  await click(mount,'levelDay');
  assert.match(mount.innerHTML,/data-action="levelDayRun"/);
  const queued=dispatch(mount,'practice');
  window.history.go(-1);
  await queued;
  assert.match(mount.innerHTML,/Lernen starten/);
  assert.doesNotMatch(mount.innerHTML,/data-mode="application"/);
});
