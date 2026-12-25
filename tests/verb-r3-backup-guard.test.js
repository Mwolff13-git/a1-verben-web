import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {readBackup,createBackup} from '../modules/v18-backup.js';
import {createProgressTransfer,ordinaryProgressReadable} from '../modules/v18-progress-store.js';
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
import {createVerbInsights,INSIGHTS_KEY} from '../modules/verb-insights-store.js';
import {newInsightRoundId} from '../modules/verb-insights-model.js';

const now=Date.UTC(2026,11,26),guidedKey='a1-verben-guided-v15';
const sparse={urlVersion:1,status:{sein:{seen:true},haben:{passed:true}},review:['lernen']};
test('R3 supported sparse v1 exports complete validated state, original raw bytes unchanged',()=>{
 const {storage,values}=storageFixture();storage.setItem(guidedKey,JSON.stringify(sparse));
 assert.equal(ordinaryProgressReadable(storage,data.verbs,data.groups,data.exercises),true);
 const transfer=createProgressTransfer({storage,...data});
 const file=createBackup(transfer.read(),transfer.validate,new Date(now)).json;
 const preview=readBackup(file,transfer.validate,{now});
 assert.equal(preview.state.guided.status.haben.passed,true);assert.deepEqual(preview.state.guided.review,['lernen']);
 assert.equal(storage.getItem(guidedKey),JSON.stringify(sparse));assert.equal(values.size,1);
 for(const raw of ['{bad',JSON.stringify({...sparse,urlVersion:2}),JSON.stringify({...sparse,unknown:true})]){
  storage.setItem(guidedKey,raw);assert.throws(()=>transfer.read());assert.equal(storage.getItem(guidedKey),raw);
 }
});
test('R3 future historical analytics cutoff is rejected on export, import and direct transfer; valid historical rows retained',()=>{
 const {storage}=storageFixture(),transfer=createProgressTransfer({storage,...data});
 const insights=createVerbInsights({storage,...data,clock:()=>new Date(now)});
 const token=newInsightRoundId(now-86400000);
 const record=(id,round)=>insights.recordLegacy(round,{verbId:id,mode:'conjugation',person:0,first:true,index:0,ok:true});
 assert.equal(record('haben',token),true);const original=storage.getItem(INSIGHTS_KEY);
 const donor=createProgressTransfer({storage:storageFixture().storage,...data});
 const payload=donor.read(),file=createBackup(payload,donor.validate,new Date(now)).json;
 const poison={version:1,cutoff:newInsightRoundId(Date.UTC(2099,0,1)),rounds:[],schedule:{}};
 payload.guided.insightsV1=poison;
 assert.throws(()=>createBackup(payload,donor.validate,new Date(now)));
 const malicious=JSON.parse(file);malicious.payload.guided.insightsV1=poison;
 assert.throws(()=>readBackup(JSON.stringify(malicious),transfer.validate,{now}));
 assert.throws(()=>transfer.apply(malicious.payload));assert.equal(storage.getItem(INSIGHTS_KEY),original);
 assert.equal(record('sein',newInsightRoundId(now+1)),true);assert.equal(insights.read().rounds.length,2);
 // A near-timezone civil date may be tomorrow in the exporting device.
 const history={version:1,cutoff:null,rounds:[],schedule:{sein:[['2026-12-27',true]]}};
 assert.ok(insights.validate(history,{exportedAt:new Date(now).toISOString(),now}));
 const tooFar={...history,schedule:{sein:[['2027-01-10',true]]}};
 assert.equal(insights.validate(tooFar,{exportedAt:new Date(now).toISOString(),now}),null);
 const oldExport='2026-11-20T00:00:00.000Z';
 assert.equal(insights.validate({...poison,cutoff:token},{exportedAt:oldExport,now}),null);
 storage.setItem(INSIGHTS_KEY,JSON.stringify(poison));
 assert.throws(()=>insights.read({strict:true}));assert.equal(record('sein',newInsightRoundId(now+2)),false);
 assert.equal(insights.storageFailed(),true);assert.equal(storage.getItem(INSIGHTS_KEY),JSON.stringify(poison));
});
