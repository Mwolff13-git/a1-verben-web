import test from 'node:test';
import assert from 'node:assert/strict';
import {blank,normalizeState,status,record,afterExtras,verbPerformance,recordVerbPerformance,search} from '../modules/learning-model.js';
import {useRepeatPins,repeatPinKey,readRepeatPins,repeatPinWrites,reviewVerbIds} from '../modules/verb-repeat-pin.js';
import {createProgressTransfer} from '../modules/v18-progress-store.js';
import {createBackup,readBackup} from '../modules/v18-backup.js';
const verbs=[{id:'sein',de:'sein',zh:'是',forms:[]},{id:'öffnen',de:'öffnen',zh:'打开',forms:[]},{id:'gehen',de:'gehen',zh:'去',forms:[]}];
const ids=verbs.map(v=>v.id);
const store=(start=[])=>{
 const slots=new Map(start);
 return {slots,getItem:k=>slots.get(k)??null,removeItem:k=>slots.delete(k),setItem:(k,v)=>slots.set(k,String(v))};
};
const backup=(storage,guided=blank())=>{storage.setItem('a1-verben-guided-v15',JSON.stringify(guided));return createProgressTransfer({storage,verbs,groups:[],exercises:new Map()});};
const clock=new Date('2026-12-22T00:00:00Z');

test('pin overrides completion and stays in targeted review without changing score or historical queue',()=>{
 const s=blank();record(s,'sein',true);record(s,'öffnen',false);
 recordVerbPerformance(s,'sein',Array(6).fill(true));
 useRepeatPins(s,{sein:'review'});
 assert.equal(status(s,'sein'),'review');
 assert.deepEqual(reviewVerbIds(s),['öffnen','sein']);
 assert.deepEqual(search(verbs,s,{progress:'review'}).map(v=>v.id),['öffnen','sein']);
 assert.deepEqual(verbPerformance(s,'sein'),{correct:6,total:6,stars:5});
 record(s,'sein',true);
 assert.equal(status(s,'sein'),'review');
 assert.deepEqual(s.review,['öffnen']);
 s.count=3;
 assert.deepEqual(afterExtras(s,'öffnen','gehen'),{kind:'review',id:'sein',next:'gehen'});
 s.repeatPins.sein='learned';
 assert.equal(status(s,'sein'),'learned');
 assert.deepEqual(reviewVerbIds(s),['öffnen']);
 assert.deepEqual(search(verbs,s,{progress:'learned'}).map(v=>v.id),['sein']);
 assert.equal(verbPerformance(s,'sein').stars,5);
 // Explicit learned wins even over a previously triggered automatic review.
 s.repeatPins.öffnen='learned';
 record(s,'öffnen',false);
 assert.equal(status(s,'öffnen'),'learned');
 assert.equal(s.status.öffnen.passed,false);
 assert.deepEqual(reviewVerbIds(s),[]);
 assert.equal(status(s,'gehen'),'new');
});
test('separate per-verb slots leave normal guided persistence and unrelated edits alone',()=>{
 const storage=store([[repeatPinKey('sein'),'review'],[repeatPinKey('öffnen'),'learned'],[repeatPinKey('unknown'),'review']]);
 const s=normalizeState(null,{sein:true},verbs);
 useRepeatPins(s,readRepeatPins(storage,ids));
 assert.deepEqual(s.repeatPins,{sein:'review',öffnen:'learned'});
 assert.equal(JSON.parse(JSON.stringify(s)).repeatPins,undefined);
 storage.setItem(repeatPinKey('sein'),'learned');
 assert.equal(storage.getItem(repeatPinKey('öffnen')),'learned');
 assert.equal(storage.getItem(repeatPinKey('sein')),'learned');
 assert.deepEqual(repeatPinWrites(ids),ids.map(id=>[repeatPinKey(id),null]));
});
test('version 1 backup carries both marks; legacy import keeps them, explicit empty map clears',()=>{
 const s=blank();recordVerbPerformance(s,'sein',Array(6).fill(true));
 const origin=backup(store([[repeatPinKey('sein'),'review'],[repeatPinKey('öffnen'),'learned']]),s);
 const targetStorage=store([[repeatPinKey('gehen'),'review'],['unrelated','yes']]);
 const target=backup(targetStorage);
 const doc=createBackup(origin.read(),origin.validate,clock);
 assert.equal(JSON.parse(doc.json).version,1);
 const selected=readBackup(doc.json,target.validate);
 target.apply(selected.state);
 assert.deepEqual(readRepeatPins(targetStorage,ids),{sein:'review',öffnen:'learned'});
 assert.equal(JSON.parse(targetStorage.getItem('a1-verben-guided-v15')).repeatPins,undefined);
 assert.equal(JSON.parse(targetStorage.getItem('a1-verben-guided-v15')).performance.sein,6);
 assert.equal(targetStorage.getItem('unrelated'),'yes');
 const old=JSON.parse(doc.json);delete old.payload.guided.repeatPins;
 target.apply(readBackup(JSON.stringify(old),target.validate).state);
 assert.deepEqual(readRepeatPins(targetStorage,ids),{sein:'review',öffnen:'learned'});
 old.payload.guided.repeatPins={};
 target.apply(readBackup(JSON.stringify(old),target.validate).state);
 assert.deepEqual(readRepeatPins(targetStorage,ids),{});
});
test('reject unsupported marker, unknown ID and unsafe key before any write',()=>{
 const storage=store([[repeatPinKey('sein'),'review']]);
 const transfer=backup(storage),before=new Map(storage.slots);
 const raw=transfer.read();
 for(const bad of [{keinVerb:'review'},{sein:true},{sein:'automatic'},JSON.parse('{"__proto__":"review"}')]){
   assert.throws(()=>transfer.validate({...raw,guided:{...raw.guided,repeatPins:bad}}));
 }
 assert.deepEqual(storage.slots,before);
 storage.setItem(repeatPinKey('sein'),'bad');
 assert.throws(()=>transfer.read());
 assert.deepEqual(readRepeatPins(storage,ids),{});
});
test('an import failure after a pin write rolls every changed slot back',()=>{
 const storage=store([[repeatPinKey('sein'),'review'],[repeatPinKey('öffnen'),'learned']]);
 const transfer=backup(storage),before=new Map(storage.slots);
 const validated=transfer.validate({...transfer.read(),guided:{...blank(),repeatPins:{sein:'learned',öffnen:'review'}}});
 const write=storage.setItem;
 storage.setItem=(k,v)=>{if(k===repeatPinKey('öffnen'))throw Error('quota');return write(k,v);};
 assert.throws(()=>transfer.apply(validated.state),/quota/);
 assert.deepEqual(storage.slots,before);
});
test('guided interleave rotates two persistent review marks across restore and excludes the current verb',()=>{
 const pins={sein:'review',öffnen:'review'};
 const s=blank();useRepeatPins(s,pins);s.count=3;
 assert.equal(afterExtras(s,'gehen','gehen').id,'sein');
 const t=normalizeState(JSON.parse(JSON.stringify(s)),{},verbs);
 t.count=6;useRepeatPins(t,pins);
 assert.equal(afterExtras(t,'gehen','gehen').id,'öffnen');
 t.count=9;
 assert.equal(afterExtras(t,'gehen','gehen').id,'sein');
 t.count=12;
 assert.deepEqual(afterExtras(t,'öffnen','gehen'),{kind:'review',id:'sein',next:'gehen'});
});
test('backup preview counts effective learning status, never rewriting score or completion',()=>{
 const s=blank();
 record(s,'sein',true);recordVerbPerformance(s,'sein',Array(6).fill(true));
 const storage=store([[repeatPinKey('sein'),'review']]);
 const transfer=backup(storage,s),data=transfer.read();
 assert.equal(transfer.validate(data).summary.completed,0);
 const old=JSON.parse(JSON.stringify(data));delete old.guided.repeatPins;
 assert.equal(transfer.validate(old).summary.completed,0);
 assert.equal(transfer.validate(old).state.guided.repeatPins,undefined);
 data.guided.repeatPins['öffnen']='learned';
 const validated=transfer.validate(data);
 assert.equal(validated.summary.completed,1);
 assert.equal(validated.state.guided.status.sein.passed,true);
 assert.equal(verbPerformance(validated.state.guided,'sein').stars,5);
 assert.equal(verbPerformance(validated.state.guided,'öffnen').stars,0);
});
