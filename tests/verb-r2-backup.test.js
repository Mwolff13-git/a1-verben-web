import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {attachBackup,createBackup} from '../modules/v18-backup.js';
import {createProgressTransfer} from '../modules/v18-progress-store.js';
import vm from 'node:vm';
import {corpus as buildCorpus} from '../modules/verb-data.js';
import {practiceCorpus} from '../modules/v16-round-model.js';
import {extendGoethe} from '../modules/v17-goethe.js';
import {createLevelBank} from '../modules/verb-level-model.js';
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const base=vm.runInNewContext(read('modules/legacy.js').match(/const verbs=\[[\s\S]*?\n\];/u)[0]+'verbs');
const original=buildCorpus(base,JSON.parse(read('data/verb-expansion.json')));
const {verbs,groups,entries}=extendGoethe(original,JSON.parse(read('data/v17-catalogue.json')),[1,2,3,4].map(i=>read('data/v17-source/batch-'+i+'.txt')));
const bank=createLevelBank(JSON.parse(read('data/verb-levels-v1.json')),verbs.map(v=>v.id));
const data={verbs,groups,exercises:new Map([...practiceCorpus(JSON.parse(read('data/v16-practice.json')),original.verbs),...entries]),getLevelBank:()=>bank};
function storageFixture(){
 const values=new Map();
 const storage={get length(){return values.size;},key:i=>[...values.keys()][i]??null,
 getItem:key=>values.get(key)??null,setItem:(key,value)=>values.set(key,String(value)),removeItem:key=>values.delete(key)};
 return {storage,values};
}
function fixture(storage,coordinate){
  const transfer=createProgressTransfer({storage,...data});
  const config={defaultView:{URL:{createObjectURL:()=> 'blob:sample',revokeObjectURL(){}},setTimeout(){}}};
  class Element {
    constructor(tag){this.tag=tag;this.children=[];this.events={};this.ownerDocument=config;this.style={};}
    appendChild(el){this.children.push(el);el.parent=this;}
    setAttribute(){} set textContent(s){this.text=s;this.children=[];}
    get textContent(){return (this.text||'')+this.children.map(el=>el.textContent).join('');}
    addEventListener(name,fn){this.events[name]=fn;} click(){return this.events.click?.();}
    focus(){} remove(){this.parent.children=this.parent.children.filter(el=>el!==this);}
  }
  config.createElement=tag=>new Element(tag);
  const mount=new Element('div');
  const handle=attachBackup({mount,...transfer,coordinate,ensureBank:async()=>true});
  const [row,status,preview]=mount.children[0].children;
  const [save,choose,input]=row.children;
  const [cancel,accept]=preview.children.at(-1).children;
  return {handle,status,preview,choose,cancel,accept,async select(json){input.files=[{size:json.length,text:async()=>json}];await input.events.change();}};
}
const sleep=()=>new Promise(r=>setImmediate(r));
const sourceStorage=storageFixture().storage;sourceStorage.setItem('a1-verben-v2','{"sein":true}');
const source=createProgressTransfer({storage:sourceStorage,...data});
const file=createBackup(source.read(),source.validate).json;
test('R2 S2-01 rejects new peer mastery after preview',async()=>{
 const {storage}=storageFixture();
 storage.setItem('a1-verben-v2','{"haben":true}');
 const f=fixture(storage,operation=>Promise.resolve(operation()));
 await f.select(file);assert.equal(f.preview.hidden,false);
 storage.setItem('a1-verben-v2','{"haben":true,"machen":true}');
 await f.accept.click();
 assert.equal(storage.getItem('a1-verben-v2'),'{"haben":true,"machen":true}');
 assert.match(f.status.textContent,/seit der Vorschau geändert/);
 await f.select(file);await f.accept.click();
 assert.equal(storage.getItem('a1-verben-v2'),'{"sein":true}');
 assert.match(f.status.textContent,/Lernstand ersetzt/);
});
test('R2 S2-01 destroyed preview invalidates queued import',async()=>{
 const {storage}=storageFixture();storage.setItem('a1-verben-v2','{"haben":true}');
 let release;const f=fixture(storage,operation=>new Promise(resolve=>{release=()=>resolve(operation());}));
 await f.select(file);const pending=f.accept.click();
 assert.equal(typeof release,'function');
 f.handle.destroy();await sleep();
 release();await pending;
 assert.equal(storage.getItem('a1-verben-v2'),'{"haben":true}');
});
test('R2 S2-01 cancelling replacement invalidates older queued import',async()=>{
 const {storage}=storageFixture();storage.setItem('a1-verben-v2','{"haben":true}');
 let release;const f=fixture(storage,operation=>new Promise(resolve=>{release=()=>resolve(operation());}));
 await f.select(file);const pending=f.accept.click();
 assert.equal(typeof release,'function');
 await f.select(file);f.cancel.click();
 assert.match(f.status.textContent,/Import abgebrochen. Nichts wurde geändert/);
 release();await pending;
 assert.equal(storage.getItem('a1-verben-v2'),'{"haben":true}');
 assert.match(f.status.textContent,/Import abgebrochen. Nichts wurde geändert/);
});

test('R2 S2-01 directly cancel a queued confirmation, no second commit',async()=>{
 const {storage}=storageFixture();storage.setItem('a1-verben-v2','{"haben":true}');
 let release;let calls=0;const f=fixture(storage,operation=>new Promise(resolve=>{calls++;release=()=>resolve(operation());}));
 await f.select(file);const pending=f.accept.click();await f.accept.click();
 assert.equal(calls,1);
 f.cancel.click();release();await pending;
 assert.equal(storage.getItem('a1-verben-v2'),'{"haben":true}');
 assert.match(f.status.textContent,/Import abgebrochen. Nichts wurde geändert/);
});
test('R2 S2-01 preview compares all relevant raw slots including a peer pin/epoch',async()=>{
 const {storage}=storageFixture();storage.setItem('a1-verben-v2','{"haben":true}');
 const f=fixture(storage,operation=>Promise.resolve(operation()));
 for(const [key,value] of [['a1-verben-repeat-pin-v1:sein','review'],['a1-verben-navigation-epoch-v16','7'],['a1-verben-insights-v1','irrelevant-to-import-but-peer-new']]){
  await f.select(file);assert.equal(f.preview.hidden,false);
  storage.setItem(key,value);await f.accept.click();
  assert.equal(storage.getItem('a1-verben-v2'),'{"haben":true}');
  assert.equal(storage.getItem(key),value);assert.match(f.status.textContent,/seit der Vorschau geändert/);
 }
});
