import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {levelTaskMarkup} from '../modules/verb-level-view.js';
import {gradeLevelAnswer,matchesDailyCompletion} from '../modules/verb-level-model.js';
import {createExerciseMedia,createExerciseMarkup} from '../modules/verb-exercise-media.js';
import recordings from '../modules/verb-exercise-recordings.js';
const file=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const {verbs}=JSON.parse(file('data/verb-levels-v1.json'));
const box={window:{}};vm.runInNewContext(file('audio-manifest.js'),box);
const base=box.window.A1_VERBEN_GOOGLE_AUDIO, media=createExerciseMedia(recordings,t=>Object.hasOwn(base,t),base);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const registered=new Map();
const ui={esc,words:(z,d)=>esc(z)+' '+esc(d),note:(z,d)=>esc(z)+' '+esc(d),title:(z,d)=>esc(z)+' '+esc(d),action:(k,z,d,x)=>'<button data-action="'+k+'" '+(x??'')+'>'+esc(z)+' '+esc(d)+'</button>'};
ui.exercise=createExerciseMarkup(ui,media,(id,r)=>registered.set(id,r));
const rows=Object.entries(verbs).flatMap(([v,levels])=>[2,3].flatMap(l=>levels[l].map(task=>[v,l,task])));
function render(v,l,task,objective,feedback=false){
  registered.clear();
  return levelTaskMarkup({verb:{id:v,de:v,zh:v},task,round:{level:l,objective,i:0,picked:[task.id],feedback,results:feedback?[1]:[]}},ui);
}
test('required Chinese source contexts survive translation toggle while models remain optional',()=>{
  const n={};let optional=0;
  assert.match(file('modules/learning-ui.js'),/querySelectorAll\('\.gv-translation'\)\.forEach\(el=>\{el\.hidden=!zh;/);
  for(const [v,l,task] of rows)for(const objective of [false,true]){
    const item=objective?task.objective:task;if(!item?.context)continue;
    const required=task.kind==='translate'||/chinesisch/i.test(item.context.de)||item.context.de==='Beispiel aus dem Kurs; ändere nur die Person und den Satztyp.';
    const html=render(v,l,task,objective);
    const id=v+':'+task.id+':'+objective;
    assert(!html.includes('data-level-feedback'),id);
    if(required){
      const key=l+':'+task.kind+':'+objective;n[key]=(n[key]??0)+1;
      assert(html.includes('<p class="gv-required-source" lang="zh-Hans">'+esc(item.context.zh)+'</p>'),id);
      assert(!html.includes('<p class="gv-translation" lang="zh-Hans">'+esc(item.context.zh)+'</p>'),id);
      const feedback=render(v,l,task,objective,true);
      assert(feedback.includes('<p class="gv-translation" lang="zh-Hans">'+esc(item.model.zh)+'</p>'),id);
    }else if(item.context.de){optional++;assert(html.includes('<p class="gv-translation" lang="zh-Hans">'+esc(item.context.zh)+'</p>'),id);}
  }
  assert.deepEqual(n,{'2:translate:false':608,'2:translate:true':568,'3:translate:false':575,'3:dialogue:false':576,'3:dialogue:true':576,'3:writing:false':608,'3:writing:true':608});
  assert.equal(optional,3858);
});
test('all 13 reviewed fallback recordings resolve exactly and never render before feedback',()=>{
  let count=0;const seen=new Set();
  for(const [v,l,task] of rows){
    if(!task.objective)continue;
    const model=task.objective.model.de, matching=Object.entries(recordings.sentences).find(([,r])=>r.voice===27&&r.text===model);
    const expected=(Object.hasOwn(base,model)||matching)&&!task.audio?.some(a=>a.text===model);
    const pre=render(v,l,task,true);
    assert(!pre.includes('data-action="exerciseSentence"'));assert.equal(registered.size,0);
    const feedback=render(v,l,task,true,true);
    if(!expected){assert.equal(registered.size,0,v+':'+task.id);continue;}
    count++;seen.add(model);
    assert.equal(registered.size,1,v+':'+task.id);assert(feedback.includes('data-action="exerciseSentence"'));
    const [[source,actual]]=registered;
    assert.equal(actual.text,model);
    if(matching){assert.equal(source,matching[0]);assert.equal(actual.clip,matching[1].clip);}
    else {assert.equal(actual.clip,undefined);assert(Object.hasOwn(base,actual.text));}
    const modified={...task,objective:{...task.objective,model:{...task.objective.model,de:model+' geändert'}}};
    const changed=render(v,l,modified,true,true);assert(!changed.includes('data-action="exerciseSentence"'));assert.equal(registered.size,0);
  }
  assert.equal(count,13);assert.equal(seen.size,8);
});
test('all explicit named yes/no dialogues check the opening on main and fallback answers',()=>{
  const seen=[0,0];
  for(const [v,l,t] of rows){
    if(l!==3||t.kind!=='dialogue')continue;
    for(const fallback of [false,true]){
      const item=fallback?t.objective:t;
      const name=item?.prompt.de.match(/^Neue Situation: Frage in einer Ja-nein-Frage, ob (Frau Ebert|Herr Sato) dasselbe tut\./u)?.[1];
      if(!name)continue;
      seen[Number(fallback)]++;
      for(const answer of item.answers)assert.equal(gradeLevelAnswer(t,answer,fallback,l),'right',v+':'+t.id);
      assert.equal(gradeLevelAnswer(t,name+' hat heute Zeit?',fallback,l),'wrong');
      assert.equal(gradeLevelAnswer(t,'Wann hat '+name+' Zeit?',fallback,l),'wrong');
      assert.equal(gradeLevelAnswer(t,item.model.de.split(' ')[0]+' '+name+' vielleicht noch etwas Zeit?',fallback,l),'unclear',v+':'+t.id);
    }
  }
  assert.deepEqual(seen,[272,272]);
});
test('daily completion matches the exact launched item, token, lane and next index',()=>{
  const q=[{id:'sein',level:1,lane:'new'},{id:'fahren',level:3,lane:'due'},{id:'kommen',level:2,lane:'open'}];
  for(let i=0;i<q.length;i++){
    const r={...q[i],token:'attempt-'+i}, attempt={...r,index:i};
    assert(matchesDailyCompletion(q,i,i-1,attempt,r));
    assert(!matchesDailyCompletion(q,i,i-1,null,r),'cancelled start');
    assert(!matchesDailyCompletion(q,i,i-1,attempt,null),'paused before terminal result');
    assert(!matchesDailyCompletion(q,i,i,attempt,r),'already completed');
    assert(!matchesDailyCompletion(q,i,i-2,attempt,r),'cannot skip a position');
    assert(!matchesDailyCompletion(q,i,i-1,attempt,{...r,token:'stale'}),'restarted/other session');
    assert(!matchesDailyCompletion(q,i,i-1,attempt,{...r,lane:'unrelated'}),'wrong lane');
    assert(!matchesDailyCompletion(q,i,i-1,attempt,{...r,level:4}),'wrong level');
    assert(!matchesDailyCompletion(q,i,i-1,attempt,{...r,id:'lesen'}),'wrong verb');
    assert(!matchesDailyCompletion([],i,i-1,attempt,r),'reset');
  }
});

import {createVerbInsights,INSIGHTS_KEY} from '../modules/verb-insights-store.js';
test('L1 due schedule completion is idempotent, false dominates and a real write failure is not success',()=>{
  const m=new Map();let fail=false;
  const storage={getItem:k=>m.get(k)??null,setItem:(k,v)=>{if(fail)throw Error('quota');m.set(k,v);}};
  const insights=createVerbInsights({storage,verbs:[{id:'sein'}],clock:()=>new Date('2026-12-24T12:00:00Z')});
  const round={id:'sein',main:Array(6).fill(true)};
  fail=true;assert.equal(insights.recordDailyVerbReview(round),false);assert.equal(storage.getItem(INSIGHTS_KEY),null);
  fail=false;assert.equal(insights.recordDailyVerbReview(round),true);
  const saved=storage.getItem(INSIGHTS_KEY);fail=true;assert.equal(insights.recordDailyVerbReview(round),true,'already persisted');
  const wrong={...round,main:[true,true,false,false,false,false]};
  assert.equal(insights.recordDailyVerbReview(wrong),false);assert.equal(storage.getItem(INSIGHTS_KEY),saved);
  fail=false;assert.equal(insights.recordDailyVerbReview(wrong),true);assert.equal(insights.recordDailyVerbReview(round),true);
  assert.deepEqual(insights.read().schedule.sein,[['2026-12-24',false]]);
});
