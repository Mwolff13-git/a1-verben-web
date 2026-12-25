import test from 'node:test';
import assert from 'node:assert/strict';
import {createProgressTransfer} from '../modules/v18-progress-store.js';
import {blank} from '../modules/learning-model.js';
import {firstRound} from '../modules/v16-round-model.js';
import {blankMixed,nextMixed} from '../modules/v18-mixed.js';
const verbs=[{id:'sein',de:'sein',forms:['bin','bist','ist','sind','seid','sind']},{id:'lernen',de:'lernen'}];
function makeStorage(){
 const m=new Map([['a1-verben-v2','{"sein":true}'],['unrelated','keep']]);
 return {m,fail:null,getItem(k){return m.get(k)??null;},setItem(k,v){if(this.fail===k)throw Error('quota');m.set(k,v);},removeItem(k){if(this.fail===k)throw Error('quota');m.delete(k);}};
}
function make(){
 const storage=makeStorage(),state=blank();state.status.sein={passed:true,attempted:true,seen:true};state.cursor={id:'sein',kind:'task'};
 const round=firstRound('sein',33);round.main=[true,false];
 const mixed=blankMixed();assert.ok(nextMixed(mixed,['lernen'],{random:()=>0}));
 storage.m.set('a1-verben-guided-v15',JSON.stringify(state));storage.m.set('a1-verben-round-v16',JSON.stringify(round));storage.m.set('a1-verben-mixed-v18',JSON.stringify(mixed));
 const bridge=createProgressTransfer({storage,verbs,groups:[],exercises:new Map(),live:()=>({guided:state,round,mixed})});
 return {storage,bridge,raw:bridge.read()};
}
test('exchange snapshots retain both modes and current fixed round',()=>{
 const {storage,bridge,raw}=make();const v=bridge.validate(JSON.parse(JSON.stringify(raw)));
 assert.equal(v.summary.completed,1);assert.equal(v.summary.cursors,2);assert.equal(v.summary.snapshots,1);
 bridge.apply(v.state);
 assert.deepEqual(JSON.parse(storage.getItem('a1-verben-round-v16')).main,[true,false]);
 assert.equal(JSON.parse(storage.getItem('a1-verben-mixed-v18')).cursor.id,'lernen');
 assert.equal(storage.getItem('unrelated'),'keep');
});
test('reject malformed mode, foreign IDs, invalid legacy counts and unsafe keys',()=>{
 const {bridge,raw}=make();
 assert.throws(()=>bridge.validate({...raw,round:{...raw.round,main:[0]}}));
 assert.throws(()=>bridge.validate({...raw,mastered:{unknown:true}}));
 assert.throws(()=>bridge.validate({...raw,mistakes:{sein:-1}}));
 assert.throws(()=>bridge.validate({...raw,mastered:JSON.parse('{"__proto__":true}')}));
 assert.throws(()=>bridge.validate({...raw,guided:{...raw.guided,cursor:{kind:'unrelated',id:'sein'}}}));
});
test('an interrupted replacement restores previously touched keys',()=>{
 const {storage,bridge,raw}=make(),before=new Map(storage.m);
 storage.fail='a1-verben-errors-v3';
 const validated=bridge.validate(raw); assert.throws(()=>bridge.apply(validated.state),/quota/);
 assert.deepEqual(storage.m,before);
});

test('persisted snapshot is authoritative and unreadable values fail closed',()=>{
 const {storage,bridge}=make();
 storage.m.set('a1-verben-v2','{"lernen":true}');
 assert.deepEqual(bridge.read().mastered,{lernen:true});
 const old=storage.getItem;
 storage.getItem=k=>{if(k==='a1-verben-v2')throw Error('blocked');return old(k);};
 assert.throws(()=>bridge.read(),/blocked/);
 storage.getItem=old;
 storage.m.set('a1-verben-v2','null');
 assert.throws(()=>bridge.read());
});
test('rollback failure is distinguished from a fully preserved import',()=>{
 const {storage,bridge,raw}=make();
 const state=bridge.validate({...raw,mastered:{lernen:true}}).state;
 const set=storage.setItem.bind(storage);
 storage.setItem=(k,v)=>{if(k==='a1-verben-errors-v3'||k==='a1-verben-v2'&&v==='{"sein":true}')throw Error('quota');set(k,v);};
 assert.throws(()=>bridge.apply(state),e=>e.code==='rollback');
});
