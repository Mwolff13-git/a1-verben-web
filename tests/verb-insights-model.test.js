import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {spawnSync} from 'node:child_process';
import {INSIGHTS_SAMPLE_LIMIT,addReviewDays,localReviewDay,blankInsights,createInsightsSchema,
  newInsightRoundId,validInsightRoundId,validateInsights,verbTaskInsight} from '../modules/verb-insights-model.js';
import {INSIGHTS_KEY,createVerbInsights,insightResetWrite} from '../modules/verb-insights-store.js';
import {advancePracticeRound,answerPracticeRound,firstPracticeRound,matchesPracticeSnapshot,practicePrompt,sanitizePracticeRound} from '../modules/verb-eleven-round.js';
import {firstRound} from '../modules/v16-round-model.js';
import {act,begin} from '../modules/v20-grammar-model.js';
import {createProgressTransfer} from '../modules/v18-progress-store.js';
import {createBackup,readBackup} from '../modules/v18-backup.js';
import {blank} from '../modules/learning-model.js';
import {corpus} from '../modules/verb-data.js';
import {extendGoethe} from '../modules/v17-goethe.js';
const utcDay=Date.UTC(2026,8,20,12);
const makeStorage=()=>({map:new Map(),fail:null,getItem(k){return this.map.get(k)??null;},
  setItem(k,v){if(k===this.fail)throw Error('quota');this.map.set(k,v);},
  removeItem(k){if(k===this.fail)throw Error('quota');this.map.delete(k);}});
const verbs=[{id:'abfahren',de:'abfahren',zh:'出发',group:'unterwegs',separable:true,
  forms:['fahre','fährst','fährt','fahren','fahrt','fahren']},
 {id:'regnen',de:'regnen',group:'umwelt',forms:['regne','regnest','regnet','regnen','regnet','regnen']},
 {id:'lernen',de:'lernen',group:'arbeit',forms:['lerne','lernst','lernt','lernen','lernt','lernen']}];
const groups=[{id:'unterwegs',de:'Unterwegs',zh:'出行'},{id:'umwelt',de:'Umwelt'},{id:'arbeit',de:'Arbeit'}];
const exercises=new Map(verbs.map(v=>[v.id,{rounds:v.forms.map((form,i)=>{
  const person=v.id==='regnen'?2:i;
  const base={de:'Test ___ '+i+'.',zh:'测试',answer:v.forms[person]};
  return {person,first:base,retry:base};
})}]));
const grammarDrill={id:'wahl',kind:'choose',choices:['a','b'],correct:0,follow:{id:'anders',kind:'choose',choices:['a'],correct:0}};
const grammarSection={id:'dativ',drills:[grammarDrill]};
const grammarTopics=[{id:'praep',drills:[grammarDrill,{id:'schreiben',kind:'write',answers:['Ich lerne.']}],practiceSections:[grammarSection]}];
const catalogue={verbs,groups,exercises,grammarTopics};
const plus=['kontext','satzbau','pattern','fehler','transfer'].map((skill,i)=>({slot:i+1,skill,choices:['a','b','c'],key:0}));
const setup=(storage=makeStorage())=>{
 let at=utcDay;return {storage,insights:createVerbInsights({storage,...catalogue,clock:()=>new Date(at)}),
  day:(n)=>{at=utcDay+n*86400000;},today:()=>localReviewDay(new Date(at))};
};
function submit(app,r,ok,verb=verbs[0]){
 const item=practicePrompt(r,verb,exercises.get(verb.id),plus);
 const right=item.order?item.order.indexOf(item.key):item.options.indexOf(item.answer);
 assert.ok(answerPracticeRound(r,item,ok?right:(right+1)%(item.order??item.options).length));
 const tracked=app.insights.recordVerb(r,item,item.kind.startsWith('plus')?r.plus.choice===item.key:r.feedback.ok);
 assert.ok(advancePracticeRound(r,item));
 app.insights.completeVerb(r);
 return {tracked,item};
}
function pass(app,n=11,misses=[],id='abfahren',attemptAt=utcDay){
 const r=n===6?{...firstRound(id,1),insightId:newInsightRoundId(attemptAt)}:
   {...firstPracticeRound(id,{seed:1}),insightId:newInsightRoundId(attemptAt)};
 const verb=verbs.find(v=>v.id===id);
 for(let i=0;i<n;i++)assert.equal(submit(app,r,!misses.includes(i),verb).tracked,true);
 return r;
}
test('first answers only; exact Goethe pronouns independent from display position; no imaginary results',()=>{
 const a=setup(), old=firstRound('regnen',15);
 assert.equal(a.insights.summary().totals.attempts,0);
 assert.equal(a.insights.summary().recommendation.kind,'continue');
 assert.equal(submit(a,old,true,verbs[1]).tracked,false);
 const r=pass(a,11,[0,7],'regnen');
 const before=a.insights.summary();
 assert.deepEqual(before.totals,{attempts:11,wrong:2});
 assert.deepEqual(before.person.map(p=>p.attempts),[0,0,6,0,0,0]);
 assert.deepEqual(before.skill.map(s=>s.attempts),[1,1,1,1,1]);
 assert.equal(before.skill[1].wrong,1);
 assert.equal(submit(a,r,true,verbs[1]).tracked,false);
 assert.equal(submit(a,r,true,verbs[1]).tracked,false);
 assert.deepEqual(a.insights.summary().totals,before.totals);
 assert.equal(a.insights.summary().due.length,0);
 const bad=structuredClone(a.insights.read());bad.rounds[0][3][0][1]=0;
 assert.equal(validateInsights(bad,createInsightsSchema(catalogue)),null);
});
test('missing authored metadata does not treat exercise position as grammatical person',()=>{
 const v=verbs[0], original=exercises.get(v.id);
 const unmarked={rounds:original.rounds.map(({first,retry})=>({first,retry}))};
 const insights=createVerbInsights({storage:makeStorage(),verbs,groups,exercises:new Map([[v.id,unmarked]])});
 const r=firstPracticeRound(v.id);
 const item=practicePrompt(r,v,unmarked,plus);
 assert.equal(item.actualPerson,null);
 assert.equal(answerPracticeRound(r,item,item.options.indexOf(item.answer)),true);
 assert.equal(insights.recordVerb(r,item,true),true);
 assert.equal(insights.summary().person.every(x=>x.attempts===0),true);
 assert.deepEqual(insights.summary().totals,{attempts:1,wrong:0});
 // A measurable weakness on a different verb must not crash when the
 // first verb contributed to totals without any known skill/person.
 for(const ok of [false,false,true])assert.equal(insights.recordFocused(newInsightRoundId(utcDay),
   {verbId:'lernen',kind:'person',key:'du',ok}),true);
 assert.deepEqual(insights.summary().recommendation,{kind:'person',key:'du',attempts:3,wrong:2,verbId:'lernen'});
 assert.deepEqual(insights.summary().totals,{attempts:4,wrong:2});
});
test('Back/reload cannot replace first answer or schedule the same pass on another calendar day',()=>{
 const a=setup(), r={...firstPracticeRound('abfahren',{seed:2}),insightId:newInsightRoundId(utcDay)};
 const before=structuredClone(r);
 assert.equal(submit(a,r,false).tracked,true);
 const reload=sanitizePracticeRound(structuredClone(before),r.id);
 assert.equal(matchesPracticeSnapshot(before,reload),true);
 assert.equal(reload.insightId,r.insightId);
 assert.equal(submit(a,reload,true).tracked,false);
 a.day(1);
 for(let i=1;i<11;i++)assert.equal(submit(a,reload,i<9).tracked,true);
 const scheduled=a.insights.summary().scheduled[0];
 assert.equal(scheduled.lastDay,a.today());
 assert.equal(scheduled.good,false); // first miss + last two, despite Back choosing a different option
 a.day(12);
 assert.equal(a.insights.completeVerb(reload),false);
 assert.equal(a.insights.summary().scheduled[0].lastDay,scheduled.lastDay);
 assert.deepEqual(a.insights.summary().totals,{attempts:11,wrong:3});
 assert.equal(a.insights.summary().due.length,1);
});
test('schedule uses local civil days, advances once per date, caps strength, and hard resets to tomorrow',()=>{
 const a=setup();
 for(let d=0;d<6;d++){
  a.day(d);pass(a,d===1?6:11,[],'abfahren',utcDay+d*86400000);
  const review=a.insights.summary().scheduled[0];
  assert.equal(review.interval,[1,3,7,14,30,30][d]);
  assert.equal(review.dueDay,addReviewDays(review.lastDay,review.interval));
 }
 pass(a,11,[],'abfahren',utcDay+5*86400000);
 assert.equal(a.insights.read().schedule.abfahren.length,5);
 assert.equal(a.insights.summary().scheduled[0].interval,30);
 pass(a,11,[0,1,2],'abfahren',utcDay+5*86400000);
 assert.equal(a.insights.summary().scheduled[0].interval,1);
 a.day(6);assert.equal(a.insights.summary().due[0].id,'abfahren');
 pass(a,11,[],'abfahren',utcDay+6*86400000);
 assert.equal(a.insights.summary().scheduled[0].interval,1);
 assert.equal(addReviewDays('2028-02-28',2),'2028-03-01');
 assert.equal(addReviewDays('2026-02-29',1),null);
 const model=new URL('../modules/verb-insights-model.js',import.meta.url);
 const dst=spawnSync(process.execPath,['--input-type=module','-e',
  'import {localReviewDay,addReviewDays} from '+JSON.stringify(model.href)+';'+
  "const x=localReviewDay(new Date('2026-03-28T23:30:00Z')); console.log(x+' '+addReviewDays(x,1));"],
  {encoding:'utf8',env:{...process.env,TZ:'Europe/Berlin'}});
 assert.equal(dst.status,0,dst.stderr);assert.equal(dst.stdout.trim(),'2026-03-29 2026-03-30');
});
test('grammar only exact original yes/no; skip, compare, draft, repeats and alternative never inflate sample',()=>{
 const {storage,insights}=setup(), t=grammarTopics[0], token=newInsightRoundId(utcDay);
 let s={...begin(t),insightId:token};
 const next=act(t,s,'choose',1);
 assert.equal(insights.recordGrammar(t,s,next.feedback.result),true);
 assert.equal(insights.recordGrammar(t,s,'yes'),false);
 assert.equal(insights.recordGrammar(t,next,'yes'),false);
 s=act(t,next,'next');
 assert.equal(s.alternate,true);assert.equal(insights.recordGrammar(t,s,'yes'),false);
 s={...s,alternate:false,i:1,draft:'Ein privater Satz'};
 assert.equal(insights.recordGrammar(t,s,'compare'),false);
 assert.equal(insights.recordGrammar(t,s,'skipped'),false);
 assert.equal(insights.recordGrammar(t,s,'yes'),true);
 assert.ok(!storage.getItem(INSIGHTS_KEY).includes('privater'));
 assert.deepEqual(insights.summary().totals,{attempts:2,wrong:1});
 assert.equal(insights.summary().recommendation.kind,'continue');
 for(let i=0;i<3;i++)assert.equal(insights.recordGrammar(grammarSection,{...begin(grammarSection),insightId:newInsightRoundId(utcDay+i)},i===2?'yes':'no'),true);
 assert.deepEqual(insights.summary().recommendation,{kind:'grammar',key:'dativ',attempts:3,wrong:2,topicId:'praep',sectionId:'dativ'});
});
test('legacy/focused genuine attempts are scoped to the stable on-screen task, not stars or schedules',()=>{
 const {insights}=setup(), token=newInsightRoundId(utcDay);
 assert.equal(insights.recordLegacy(token,{verbId:'abfahren',mode:'test',index:0,person:1,first:true,ok:false}),true);
 assert.equal(insights.recordLegacy(token,{verbId:'abfahren',mode:'test',index:0,person:1,first:true,ok:true}),false);
 assert.equal(insights.recordLegacy(token,{verbId:'abfahren',mode:'conjugation',index:0,person:1,first:false,ok:false}),false);
 assert.equal(insights.recordFocused(token,{verbId:'regnen',kind:'person',key:'du',ok:false}),false);
 assert.equal(insights.recordFocused(token,{verbId:'abfahren',kind:'person',key:'du',ok:false}),true);
 assert.equal(insights.summary().recommendation.kind,'continue');
 assert.equal(insights.recordFocused(newInsightRoundId(utcDay),{verbId:'abfahren',kind:'person',key:'du',ok:true}),true);
 assert.deepEqual(insights.summary().recommendation,{kind:'person',key:'du',attempts:3,wrong:2,verbId:'abfahren'});
 assert.deepEqual(insights.summary().types[0],{kind:'type',key:'separable',attempts:3,wrong:2});
 assert.deepEqual(insights.summary(id=>id==='abfahren'?'review':'new').topics.map(x=>[x.id,x.total,x.review,x.attempts]),
   [['unterwegs',1,1,3],['umwelt',1,0,0],['arbeit',1,0,0]]);
 assert.deepEqual(insights.summary().scheduled,[]);
});
test('real catalogue has exactly one known current topic for all 152 verbs and the slot skill aliases are real',()=>{
 const exp=JSON.parse(fs.readFileSync(new URL('../data/verb-expansion.json',import.meta.url)));
 const meta=JSON.parse(fs.readFileSync(new URL('../data/v17-catalogue.json',import.meta.url)));
 const plus=JSON.parse(fs.readFileSync(new URL('../data/verb-vertiefung-v1.json',import.meta.url)));
 const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
 const original=corpus(vm.runInNewContext('('+read('modules/legacy.js').match(/const verbs=(\[[\s\S]+?\n\]);/)[1]+')').slice(0,20),exp);
 const actual=extendGoethe(original,meta,[1,2,3,4].map(i=>read('data/v17-source/batch-'+i+'.txt')));
 const model=createVerbInsights({storage:makeStorage(),verbs:actual.verbs,groups:actual.groups});
 assert.equal(actual.verbs.length,152);
 assert.equal(new Set(actual.verbs.map(x=>x.id)).size,152);
 assert.equal(model.summary().topics.reduce((n,t)=>n+t.total,0),152);
 for(const v of actual.verbs){
  assert.equal(actual.groups.filter(g=>g.verbIds.includes(v.id)&&g.id===v.group).length,1,v.id);
 }
 for(const row of plus)for(const item of row.items)assert.equal(verbTaskInsight({...item,kind:'plus'}),item.slot+5);
 assert.equal(plus.length,152);
});
test('round ledger has bounded privacy-safe data and a tombstone for pruned tasks',()=>{
 const {storage,insights}=setup(), tokens=[];
 for(let i=0;i<=INSIGHTS_SAMPLE_LIMIT;i++){
  const token=newInsightRoundId(utcDay+i);tokens.push(token);
  assert.equal(insights.recordLegacy(token,{verbId:'abfahren',mode:'gap',index:1,first:true,ok:true}),true);
 }
 const data=insights.read();assert.equal(data.rounds.length,INSIGHTS_SAMPLE_LIMIT);
 assert.equal(data.cutoff,tokens[0]);assert.equal(insights.summary().sampleLimited,true);
 assert.equal(insights.recordLegacy(tokens[0],{verbId:'abfahren',mode:'gap',index:1,first:true,ok:true}),false);
 assert.equal(insights.summary().totals.attempts,INSIGHTS_SAMPLE_LIMIT);
 assert.ok(storage.getItem(INSIGHTS_KEY).length<50_000);
 assert.equal(validInsightRoundId('a bad id'),false);
});
test('new/old backups use seven keys, are additive for analytics, and roll back if a later write fails',()=>{
 const source=setup(), recv=setup();
 pass(source);pass(recv,11,[0,1,2],'lernen');
 const transfer=(a)=>createProgressTransfer({storage:a.storage,...catalogue,live:()=>({guided:blank()})});
 const sender=transfer(source), receiver=transfer(recv);
 const data=sender.read();assert.equal(Object.keys(data).length,7);assert.ok(data.guided.insightsV1);
 const json=createBackup(data,sender.validate,new Date(utcDay)).json;
 const staged=readBackup(json,receiver.validate).state;
 const before=new Map(recv.storage.map);
 recv.storage.fail='a1-verben-navigation-epoch-v16';
 assert.throws(()=>receiver.apply(staged),/quota/);
 assert.deepEqual(recv.storage.map,before);
 recv.storage.fail=null;receiver.apply(staged);
 assert.equal(recv.insights.summary().totals.attempts,22);
 receiver.apply(staged);
 assert.equal(recv.insights.summary().totals.attempts,22);
 const legacy=structuredClone(data);delete legacy.guided.insightsV1;
 receiver.apply(receiver.validate(legacy).state);
 assert.equal(recv.insights.summary().totals.attempts,22);
 const unsafe=structuredClone(data);
 unsafe.guided.insightsV1.rounds[0][2]='invented';
 assert.throws(()=>receiver.validate(unsafe),/Ungültiger Lernstand/);
 const [k,v]=insightResetWrite();assert.equal(v,null);recv.storage.removeItem(k);
 assert.deepEqual(recv.insights.read(),blankInsights());
});
