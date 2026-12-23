import test from 'node:test';
import assert from 'node:assert/strict';
import {createLevelBank, assessedL1History, isBankRound, LEVEL_SLOTS, canStartLevel, gradeLevelAnswer, levelStars, pickLevelRows, planVerbDay, unlockedLevel} from '../modules/verb-level-model.js';
import {createLevelStore, LEVELS_KEY, validateLevels} from '../modules/verb-level-store.js';
import {createBackup,readBackup} from '../modules/v18-backup.js';
import {createProgressTransfer} from '../modules/v18-progress-store.js';
import {blank} from '../modules/learning-model.js';
import {createVerbInsights} from '../modules/verb-insights-store.js';
const epochKey='a1-verben-navigation-epoch-v16';
const cache=()=>{const m=new Map();return {m,getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)};};
const ids=['fahren','bringen','sein','lernen'];
const pair=(de,zh='提示')=>({de,zh});
const tokens=['abcdefghij','abcdefghik','abcdefghil'].map(x=>x+'-'+ 'a'.repeat(24));
function form(slot,kind,v='a'){
 return {id:'s'+slot+'-'+v,slot,kind,prompt:pair('Schreibe.'),model:pair('Heute fährst du nach Ziel '+slot+' '+v+'.'),answers:['Du fährst.'],
   sources:['test-fixture'],...(kind==='listen'?{audio:[{repo:'verben',role:'prompt',text:'Wann fährt der Bus?',clip:'audio/'+'a'.repeat(24)+'.mp3'}]}:{}),
   ...(['dialogue','writing'].includes(kind)?{objective:{prompt:pair('Prüffrage'),model:pair('Wir fahren heute.'),answers:['Wir fahren heute.']}}:{})};
}
function bankFixture(){
 const a=LEVEL_SLOTS[2].flatMap((k,i)=>[form(i+1,k),form(i+1,k,'b')]);
 const b=LEVEL_SLOTS[3].map((k,i)=>({...form(i+1,k),id:'l3-'+(i+1)}));
 return {version:1,verbs:{fahren:{2:a,3:b},sein:{2:a,3:b},lernen:{2:a.slice(0,-2)}}};
}
const snap=(bank,level,token=tokens[0],old=[])=>({id:'fahren',level,token,picked:pickLevelRows(bank.get('fahren')[level],old),results:[],feedback:false,objective:false,i:0,day:20300});
const finish=(store,resultOf)=>{
 for(let i=0;i<12;i++){
  const r=store.read().active;
  assert.equal(r.i,i);
  const value=resultOf(i);
  const feedback={...r,feedback:true,results:[...r.results,value]};
  assert.equal(store.transition(r,feedback),true);
  assert.equal(store.transition(r,{...feedback,results:[...r.results,1]}),false,'stale duplicate first attempt changed a result');
  assert.equal(store.transition(feedback,{...feedback,objective:false,feedback:false,i:i+1}),true);
 }
};
test('catalogue requires all twelve skill slots and safe exact-content audio roles',()=>{
 const data=bankFixture(), bank=createLevelBank(data,ids);
 assert.equal(bank.get('fahren')[2].byId.size,24);
 assert.equal(bank.get('fahren')[3].byId.size,12);
 assert.equal(bank.has('lernen'),false);
 data.verbs.fahren[2][2].kind='wrong';
 assert.equal(createLevelBank(data,ids).has('fahren'),false);
 const unsafe=bankFixture();unsafe.verbs.fahren[2].find(r=>r.kind==='listen').audio[0].clip='https://other.invalid/x.mp3';
 assert.equal(createLevelBank(unsafe,ids).has('fahren'),false);
 const noAudio=bankFixture();delete noAudio.verbs.sein[3].find(r=>r.kind==='listen').audio;
 assert.equal(createLevelBank(noAudio,ids).get('sein')[3],undefined);
 const rows=pickLevelRows(bank.get('fahren')[2]);
 assert.ok(pickLevelRows(bank.get('fahren')[2],rows).every((r,i)=>r!==rows[i]));
});
test('whole answers only; open uncertainty never becomes earned or false-tallied evidence',()=>{
 const task=form(9,'dialogue');
 assert.equal(gradeLevelAnswer(task,' Du  fa\u0308hrst! '),'right');
 assert.equal(gradeLevelAnswer(task,'Du fährst nicht.'),'unclear');
 assert.equal(gradeLevelAnswer(task,'Du fährst fährst.'),'unclear');
 assert.equal(gradeLevelAnswer(task,'Ich fahre vielleicht morgen.'),'unclear');
 assert.equal(gradeLevelAnswer(task,'Wir fahren heute.',true),'right');
 assert.equal(gradeLevelAnswer(task,'Wir fahren morgen.',true),'unclear');
 assert.equal(gradeLevelAnswer({...task,objective:{...task.objective,closed:true}},'Wir fahren morgen.',true),'wrong');
 assert.equal(gradeLevelAnswer(task,'    '),null);
 assert.equal(gradeLevelAnswer(form(1,'form'),'Bin nicht'),'wrong');
});
test('actual first answers settle, uncertain round cannot unlock, historical five stars never undo',()=>{
 const store=createLevelStore({storage:cache(),ids,epoch:0}),bank=createLevelBank(bankFixture(),ids);
 assert.equal(canStartLevel(bank,store.read(),'fahren',2),false);
 assert.equal(store.earnL1(['unknown','fahren']),true);
 assert.equal(unlockedLevel(store.read().verbs.fahren),2);
 assert.equal(store.start(snap(bank,3)),false);
 assert.equal(store.start(snap(bank,2)),true);
 finish(store,i=>i===0?null:1);
 assert.equal(store.read().verbs.fahren[2].latest,null);
 assert.equal(canStartLevel(bank,store.read(),'fahren',3),false);
 const first=store.read().verbs.fahren[2].picked;
 assert.equal(store.start(snap(bank,2,tokens[1],first)),true);
 finish(store,i=>i===4?0:1);
 const got=store.read().verbs.fahren[2];
 assert.equal(got.latest,11);
 assert.equal(levelStars(got.latest),5);
 assert.deepEqual(got.errors,[got.picked[4]]);
 assert.equal(canStartLevel(bank,store.read(),'fahren',3),true);
 assert.equal(store.start(snap(bank,2,tokens[2],got.picked)),true);
 finish(store,i=>i<4?0:1);
 assert.equal(store.read().verbs.fahren[2].latest,8);
 assert.equal(store.read().verbs.fahren[2].best,11);
 assert.equal(canStartLevel(bank,store.read(),'fahren',3),true);
});
test('isolated guard rejects stale/foreign/corrupt state without mutating',()=>{
 const storage=cache(), store=createLevelStore({storage,ids,epoch:0}),bank=createLevelBank(bankFixture(),ids);
 store.earnL1(['fahren']);assert.equal(store.start(snap(bank,2)),true);
 const prior=storage.getItem(LEVELS_KEY),a=store.read().active;
 assert.equal(store.start(snap(bank,2,tokens[1])),false);
 assert.equal(store.transition(a,{...a,i:7}),false);
 assert.equal(storage.getItem(LEVELS_KEY),prior);
 assert.equal(validateLevels({version:1,verbs:{unknown:{l1:true}}},ids),null);
 assert.equal(validateLevels({...JSON.parse(prior),active:{...a,answer:'private text'}},ids),null);
 storage.setItem(epochKey,'1');
 assert.equal(store.earnL1(['bringen']),false);
 assert.equal(storage.getItem(LEVELS_KEY),prior);
});
test('historical five proofs must cover every original slot and exclude targeted or incomplete rounds',()=>{
 const pos=(n,value=true)=>Array.from({length:n},(_,i)=>[i,i<6?0:i,value]);
 const log={rounds:[
  ['a','verb','fahren',pos(11).map((a,i)=>i===10?[10,10,false]:a),'2026-12-23'],
  ['b','verb','sein',pos(6),'2026-12-23'],
  ['c','verb','bringen',pos(11).slice(1),'2026-12-23'],
  ['d','verb','lernen',pos(6),null],
  ['d','focused','lernen',pos(6),'2026-12-23']
 ]};
 assert.deepEqual([...assessedL1History(log)],['fahren','sein']);
});
test('catalogue rejects an incompatible resume and keeps genuine errors after a neutral round',()=>{
 const store=createLevelStore({storage:cache(),ids,epoch:0}),bank=createLevelBank(bankFixture(),ids);
 store.earnL1(['fahren']);
 const open=snap(bank,2);assert.equal(isBankRound(bank,open),true);
 assert.equal(isBankRound(bank,{...open,objective:true}),false);
 assert.equal(isBankRound(bank,{...open,picked:[open.picked[1],open.picked[0],...open.picked.slice(2)]}),false);
 store.start(open);finish(store,i=>i===0?0:1);
 const old=store.read().verbs.fahren[2];
 store.start(snap(bank,2,tokens[1],old.picked));finish(store,()=>null);
 assert.deepEqual(store.read().verbs.fahren[2].errors,old.errors);
 assert.equal(store.read().verbs.fahren[2].best,11);
});
test('fresh, due and unlocked higher levels appear without duplication',()=>{
 const bank=createLevelBank(bankFixture(),ids),p={verbs:{fahren:{l1:true}}};
 const daily=planVerbDay(ids.map(id=>({id})),p,bank,{due:['lernen'],fresh:['lernen','bringen','sein'],day:9});
 assert.ok(['due','new','open'].every(lane=>daily.some(x=>x.lane===lane)));
 assert.equal(daily.find(x=>x.lane==='open').level,2);
 assert.equal(new Set(daily.map(row=>row.id)).size,daily.length);
});
test('level-aware backup v2; v1 valid and preserves existing newer progress; invalid input changes nothing',()=>{
 const storage=cache(), verbs=ids.map(id=>({id,de:id,forms:[]}));
 const make=()=>createProgressTransfer({storage,verbs,groups:[],exercises:new Map(),live:()=>({guided:blank()})});
 const bridge=make(), dt=new Date('2026-12-23T06:00:00.000Z');
 const old=createBackup(bridge.read(),bridge.validate,dt);
 assert.equal(JSON.parse(old.json).version,1);
 const store=createLevelStore({storage,ids});
 assert.equal(store.earnL1(['fahren']),true);
 const fresh=createBackup(bridge.read(),bridge.validate,dt);
 const parsed=JSON.parse(fresh.json);
 assert.equal(parsed.version,2);
 assert.deepEqual(parsed.payload.guided.levelsV1.verbs,{fahren:{l1:true}});
 bridge.apply(readBackup(old.json,bridge.validate).state);
 assert.deepEqual(JSON.parse(storage.getItem(LEVELS_KEY)).verbs,{fahren:{l1:true}});
 assert.equal(JSON.parse(storage.getItem('a1-verben-guided-v15')).levelsV1,undefined);
 assert.throws(()=>readBackup(JSON.stringify({...parsed,version:1}),bridge.validate));
 assert.throws(()=>readBackup(fresh.json,raw=>({state:{...raw,guided:blank()},summary:{attempts:0,completed:0,cursors:0,snapshots:0}})));
 assert.throws(()=>bridge.validate({...parsed.payload,guided:{...parsed.payload.guided,levelsV1:{version:1,verbs:{alien:{l1:true}}}}}));
 storage.removeItem(LEVELS_KEY);
 bridge.apply(readBackup(fresh.json,bridge.validate).state);
 assert.deepEqual(JSON.parse(storage.getItem(LEVELS_KEY)).verbs,{fahren:{l1:true}});
});

test('daily review schedules a next review without adding unlock evidence',()=>{
 const storage=cache(),verbs=ids.map(id=>({id,de:id}));
 const insights=createVerbInsights({storage,verbs,clock:()=>new Date('2026-12-23T12:00:00Z')});
 assert.equal(insights.recordDailyVerbReview({id:'fahren',main:Array(6).fill(true),plus:{first:Array(5).fill(true)}}),true);
 assert.equal(insights.read().rounds.length,0);
 assert.equal(insights.read().schedule.fahren.length,1);
 assert.deepEqual([...assessedL1History(insights.read())],[]);
});
test('canonical backup validation rejects a state too large to read from storage',()=>{
 const manyIds=Array.from({length:152},(_,i)=>'verb-'+i);
 const selected=Array.from({length:12},(_,i)=>i+'-'+ 'x'.repeat(105));
 const errors=Array.from({length:12},(_,i)=>i+'-'+ 'y'.repeat(105));
 const grade={best:11,latest:0,rounds:10,errors,errorSlots:Array.from({length:12},(_,i)=>i+1),picked:selected,day:20000};
 const input={version:1,verbs:Object.fromEntries(manyIds.map(id=>[id,{l1:true,2:grade,3:grade}]))};
 assert.ok(JSON.stringify(input).length>300000);assert.equal(validateLevels(input,manyIds),null);
});
