import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {corpus} from '../modules/verb-data.js';
import {extendGoethe} from '../modules/v17-goethe.js';
import {practiceCorpus} from '../modules/v16-round-model.js';
import {APPLICATION_SCENES,applicationDialogueTurn} from '../modules/verb-application-scenes.js?v=qa-content-p6-20261226';
import {createApplicationCorpus,eligibleDialogues,newApplicationSession,answerApplication,retryApplication,advanceApplication} from '../modules/verb-application-model.js';
import {newInsightRoundId,blankInsights,createInsightsSchema,validateInsights} from '../modules/verb-insights-model.js';
import {INSIGHTS_KEY,createVerbInsights,insightResetWrite} from '../modules/verb-insights-store.js';
import {createExerciseMedia,mediaKey} from '../modules/verb-exercise-media.js';
import {createProgressTransfer} from '../modules/v18-progress-store.js';
import {createBackup,readBackup} from '../modules/v18-backup.js';
import {blank} from '../modules/learning-model.js';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const json=p=>JSON.parse(read(p));
const expansion=json('data/verb-expansion.json');
const original=corpus(vm.runInNewContext('('+read('modules/legacy.js').match(/const verbs=(\[[\s\S]+?\n\]);/)[1]+')').slice(0,20),expansion);
const actual=extendGoethe(original,json('data/v17-catalogue.json'),[1,2,3,4].map(i=>read('data/v17-source/batch-'+i+'.txt')));
const exercises=new Map([...practiceCorpus(json('data/v16-practice.json'),original.verbs),...actual.entries]);
const config={verbs:actual.verbs,groups:actual.groups,exercises};
const application=createApplicationCorpus(config);
const token=()=>newInsightRoundId(Date.UTC(2026,11,22,15));
const storage=()=>({map:new Map(),getItem(k){return this.map.get(k)??null;},setItem(k,v){this.map.set(k,v);},removeItem(k){this.map.delete(k);}});
const store=s=>createVerbInsights({storage:s,...config});

test('all 152 verbs supply six exact authored cloze forms with actual grammatical person and unchanged first audio keys',()=>{
  assert.equal(application.typed.size,152);
  assert.equal([...application.typed.values()].flat().length,912);
  for(const [id,items] of application.typed)for(const item of items){
    const row=exercises.get(id).rounds[item.index];
    assert.equal(item.person,row.person,id);
    assert.deepEqual([item.de,item.zh,item.answer],[row.first.de,row.first.zh,row.first.answer]);
    assert.equal(item.audioId,mediaKey('round',id,'main',item.index));
    assert.equal(item.model,item.de.replace('___',item.answer));
  }
  assert.deepEqual(new Set(application.typed.get('regnen').map(i=>i.person)),new Set([2]));
});

test('seven bilingual scenes have 3–4 distinct real target verbs and all 23 full exact recordings exist',()=>{
  const vmContext={window:{}};vm.runInNewContext(read('audio-manifest.js'),vmContext);
  const baseMap=vmContext.window.A1_VERBEN_GOOGLE_AUDIO;
  const media=createExerciseMedia(null,text=>!!baseMap[text],baseMap);
  assert.equal(application.dialogues.length,7);
  assert.equal(application.dialogues.flatMap(s=>s.turns).length,23);
  assert.equal(new Set(application.dialogues.flatMap(s=>s.turns.map(t=>t.index))).size,23);
  assert.equal(new Set(application.dialogues.flatMap(s=>s.turns.map(t=>t.id))).size,23);
  for(const scene of application.dialogues){
    assert.ok(scene.de&&scene.zh&&scene.turns.length>=3&&scene.turns.length<=4);
    assert.equal(new Set(scene.turns.map(t=>t.verbId)).size,scene.turns.length);
    for(const turn of scene.turns){
      assert.ok(turn.speaker.de&&turn.speaker.zh&&turn.zh&&Object.keys(turn.contextTips).length);
      assert.equal(applicationDialogueTurn(turn.index,turn.verbId),turn);
      assert.equal(applicationDialogueTurn(turn.index,'not-real'),null);
      assert.equal(media.sentence(turn.audioId,turn.de),null);
      assert.ok(media.sentence(turn.audioId,turn.model));
      assert.ok(fs.existsSync(new URL('../'+baseMap[turn.model],import.meta.url)));
      const [kind,group,,line]=JSON.parse(turn.audioId);
      if(kind==='dialogue')assert.equal(expansion.groups.find(g=>g.id+'-dialogue'===group).dialogue[line].de,turn.model);
    }
  }
  assert.equal(applicationDialogueTurn(8,'kosten'),null,'reserved unscored response has no evidence turn');
  assert.deepEqual(eligibleDialogues(application,()=> 'new'),[]);
  const bahnhof=application.dialogues.find(s=>s.id==='bahnhof');
  const ids=new Set(bahnhof.turns.map(t=>t.verbId));
  assert.deepEqual(eligibleDialogues(application,id=>ids.has(id)?'learned':'working'),[bahnhof]);
  assert.deepEqual(eligibleDialogues(application,id=>id==='abfahren'?'review':ids.has(id)?'learned':'new'),[]);
  assert.equal(eligibleDialogues(application,()=> 'learned',{due:[{id:'abfahren'}]})[0],bahnhof);
});

test('free-entry first scores are immutable; whitespace/NFC/case only normalization, no raw answer retained',()=>{
  const items=application.typed.get('fahren');
  let session=newApplicationSession('typed',items,token());
  assert.ok(Object.isFrozen(session.first));
  assert.equal(answerApplication(session,' \u00a0 '),session);
  assert.equal(advanceApplication(session),session);
  session=answerApplication(session,'private raw string');
  assert.deepEqual(session.first,[false]);
  assert.equal(session.feedback.ok,false);
  assert.ok(!JSON.stringify(session).includes('private raw string'));
  assert.equal(answerApplication(session,items[0].answer),session);
  const retry=retryApplication(session,'  '+items[0].answer.toUpperCase()+'  ');
  assert.equal(retry.feedback.ok,true);
  assert.equal(retry.feedback.caseOnly,true);
  assert.deepEqual(retry.first,[false]);
  assert.deepEqual(session.first,[false]);
  session=advanceApplication(retry);
  assert.equal(session.i,1);
  assert.equal(items[1].answer,'fährst');
  const ascii=answerApplication(session,'faehrst');assert.equal(ascii.feedback.ok,false);
  session=answerApplication(session,'fa\u0308hrst');assert.equal(session.feedback.ok,true);
  assert.equal(session.feedback.caseOnly,false);
  session=advanceApplication(session);
  for(let i=2;i<6;i++)session=advanceApplication(answerApplication(session,items[i].answer));
  assert.equal(session.i,6);assert.equal(session.first.length,6);
  assert.equal(answerApplication(session,'fährt'),session);
  assert.equal(newApplicationSession('dialogue',items,token()),null);
});

test('application evidence deduplicates first result, rejects invented turns/persons, reports a separate mode and never schedules or changes stars',()=>{
  const s=storage(),insights=store(s),t=token();
  const typed=application.typed.get('regnen')[0],scene=APPLICATION_SCENES.find(s=>s.id==='bahnhof');
  const row=(item,mode,ok)=>({verbId:item.verbId,index:item.index,person:item.person,mode,ok});
  assert.equal(insights.recordApplication(t,{...row(typed,'typed',false),person:0}),false);
  assert.equal(insights.recordApplication(t,row(typed,'typed',false)),true);
  assert.equal(insights.recordApplication(t,row(typed,'typed',true)),false);
  for(const item of scene.turns)assert.equal(insights.recordApplication(t,row(item,'dialogue',true)),true);
  assert.equal(insights.recordApplication(t,{...row(scene.turns[0],'dialogue',true),index:8}),false);
  assert.equal(insights.recordApplication(t,{...row(scene.turns[0],'dialogue',true),verbId:'fahren'}),false);
  const state=insights.read();assert.deepEqual(state.schedule,{});
  assert.deepEqual(insights.summary().byMode.map(m=>[m.key,m.attempts,m.wrong]),[['choice',0,0],['typed',1,1],['dialogue',4,0]]);
  assert.deepEqual(insights.summary().totals,{attempts:5,wrong:1});
  assert.deepEqual([...s.map.keys()],[INSIGHTS_KEY]);
  const raw=structuredClone(state),typedRow=raw.rounds.find(r=>r[1]==='typed');typedRow[3][0][1]=5;
  assert.equal(validateInsights(raw,createInsightsSchema(config)),null);
  const badDay=structuredClone(state);badDay.rounds[0][4]='2026-12-22';
  assert.equal(insights.validate(badDay),null);
});

test('application evidence is compatible with old backups and idempotent on new-backup import and reset',()=>{
  const src=storage(),dst=storage(),sender=store(src),receiver=store(dst),t=token();
  const item=application.typed.get('fahren')[1],turn=APPLICATION_SCENES[0].turns[0];
  assert.equal(sender.recordApplication(t,{...item,mode:'typed',ok:false}),true);
  assert.equal(sender.recordApplication(t,{...turn,mode:'dialogue',ok:true}),true);
  const transfer=s=>createProgressTransfer({storage:s,...config,live:()=>({guided:blank()})});
  const a=transfer(src),b=transfer(dst),data=a.read();
  assert.equal(Object.keys(data).length,7);
  const file=createBackup(data,a.validate,new Date('2026-12-22T00:00:00Z')).json;
  const staged=readBackup(file,b.validate).state;
  b.apply(staged);b.apply(staged);
  assert.deepEqual(receiver.summary().totals,{attempts:2,wrong:1});
  const old=structuredClone(data);delete old.guided.insightsV1;
  b.apply(b.validate(old).state);assert.deepEqual(receiver.summary().totals,{attempts:2,wrong:1});
  const [k,v]=insightResetWrite();assert.equal(v,null);dst.removeItem(k);assert.deepEqual(receiver.read(),blankInsights());
});

test('multi-verb training retains the six authored indices per distinct verb, and scores once per token/lane/subject/index',()=>{
  const items=[...application.typed.get('sein'),...application.typed.get('fahren')];
  const t=token(),s=storage(),insights=store(s);
  let session=newApplicationSession('typed',items,t);
  assert.ok(session);assert.equal(session.items.length,12);
  for(const item of items){
    session=answerApplication(session,item.answer);
    assert.equal(insights.recordApplication(t,{mode:'typed',verbId:item.verbId,index:item.index,person:item.person,ok:session.feedback.ok}),true);
    session=advanceApplication(session);
  }
  assert.equal(session.i,12);assert.deepEqual(session.first,Array(12).fill(true));
  assert.deepEqual(insights.summary().totals,{attempts:12,wrong:0});
  assert.equal(insights.read().rounds.filter(r=>r[1]==='typed').length,2);
  assert.equal(newApplicationSession('typed',[...items.slice(0,6),...items.slice(0,6)],t),null);
  assert.equal(newApplicationSession('typed',[...items.slice(0,5),...items.slice(6)],t),null);
  const wrong=[...items];[wrong[5],wrong[6]]=[wrong[6],wrong[5]];
  assert.equal(newApplicationSession('typed',wrong,t),null);
});
