import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createServer} from 'node:http';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import path from 'node:path';
import {INSIGHTS_KEY} from '../modules/verb-insights-store.js';
import {repeatPinKey} from '../modules/verb-repeat-pin.js';

const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(fileURLToPath(new URL('../',import.meta.url)));
const mime={'.js':'text/javascript','.css':'text/css','.html':'text/html','.json':'application/json','.txt':'text/plain; charset=utf-8'};
const lesson=JSON.parse(await readFile(path.join(root,'data/v16-practice.json'),'utf8')).verbs.sein.round;
const plus=JSON.parse(await readFile(path.join(root,'data/verb-vertiefung-v1.json'),'utf8')).find(v=>v.verbId==='sein').items;
const nav=(p,part)=>p.locator('.gv-nav [data-action="'+part+'"]');
const action=(p,part)=>p.locator('#content [data-action="'+part+'"]');
const options=p=>action(p,'roundAnswer');
const verbRound=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('a1-verben-round-v16')));
const feedback=p=>p.locator('[data-round-feedback]');
const inspect=p=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),INSIGHTS_KEY);
const invoke=(locator)=>locator.dispatchEvent('click');
const statuses=(p,kind,key)=>p.locator('[data-insight-kind="'+kind+'"][data-insight-key="'+key+'"]');
const firstDay=new Date('2026-12-22T12:00:00+08:00'), nextDay=new Date('2026-12-23T12:00:00+08:00');
const mobile=width=>({viewport:{width,height:820},isMobile:true,hasTouch:true,timezoneId:'Asia/Shanghai'});
async function finishItem(p,correct){
  await invoke(p.getByRole('button',{name:correct,exact:true}));
  await feedback(p).waitFor();
  await invoke(action(p,'roundNext'));
}
async function layout(p){
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  assert.ok((await nav(p,'progress').boundingBox()).height>=44);
}
async function progress(p){
  await nav(p,'progress').tap();
  await p.locator('#gv-insight-analysis').waitFor();
}

test('actual mobile boot: first answers, targeted practice without losing a paused round, topics, due repeat, and backup/reset',async()=>{
 const server=createServer(async(req,res)=>{
  try{
   const u=new URL(req.url,'http://localhost'),rel=decodeURIComponent(u.pathname).slice('/a1-verben-web/'.length);
   if(!u.pathname.startsWith('/a1-verben-web/'))throw Error('unexpected path');
   const f=path.resolve(root,rel||'index.html');
   if(!f.startsWith(root+path.sep))throw Error('path');
   res.writeHead(200,{'Content-Type':mime[path.extname(f)]??'application/octet-stream','Cache-Control':'no-store'}).end(await readFile(f));
  }catch{if(!res.headersSent)res.writeHead(404);res.end();}
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 let browser;
 try{
  browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||undefined});
  const ctx=await browser.newContext(mobile(320)),p=await ctx.newPage(),errors=[];
  p.setDefaultTimeout(30000);p.on('pageerror',e=>errors.push(e.message));
  await p.clock.install({time:firstDay});
  const url='http://127.0.0.1:'+server.address().port+'/a1-verben-web/';
  await p.goto(url,{waitUntil:'domcontentloaded'});
  await progress(p);
  assert.equal(await inspect(p),null);
  assert.match(await p.locator('.gv-insight').nth(1).innerText(),/Noch keine auswertbaren Erstantworten/);
  assert.equal(await action(p,'insightRecommend').count(),0);
  assert.equal(await action(p,'insightDue').count(),0);
  await layout(p);
  const topic=action(p,'overviewTopic').filter({hasText:'Restaurant und Einkauf'}).first(),topicId=await topic.getAttribute('data-insight-topic');
  const topicTotal=Number(await topic.locator('progress').getAttribute('max'));
  assert.ok(topicTotal>0);
  await topic.tap();
  assert.equal(await p.locator('#gv-group').inputValue(),topicId);
  assert.equal(await action(p,'launch').count(),topicTotal);
  await p.locator('#gv-query').fill('keinpassendestrefferxyz');
  await nav(p,'practice').tap();await p.goBack();
  assert.equal(await p.locator('#gv-group').inputValue(),topicId);
  assert.equal(await p.locator('#gv-query').inputValue(),'keinpassendestrefferxyz');

  await nav(p,'home').tap();await action(p,'resume').tap();
  await p.locator('input[data-repeat-pin=sein]').check();
  await action(p,'task').tap();
  const wrong=(await options(p).allTextContents()).find(x=>x.trim()!==lesson[0].answer);
  await p.getByRole('button',{name:wrong.trim(),exact:true}).tap();
  await feedback(p).waitFor();
  const pending=await verbRound(p);
  assert.ok(pending.insightId);
  await progress(p);await p.reload({waitUntil:'domcontentloaded'});await p.locator('#gv-insight-analysis').waitFor();
  assert.equal(await statuses(p,'person','ich').getAttribute('data-attempts'),'1');
  assert.equal(await statuses(p,'person','ich').getAttribute('data-wrong'),'1');
  await nav(p,'practice').tap();await p.locator('[data-mode=conj]').tap();
  for(let i=0;i<7;i++){
   const correct=await p.locator('[data-value]').allTextContents();
   const expected=['bin','bist','ist','sind','seid','sind','habe'][i];
   await invoke(p.getByRole('button',{name:correct.find(x=>x.trim()!==expected).trim(),exact:true}));
   if(i<6)await invoke(p.locator('#nextConj'));
  }
  await progress(p);
  assert.equal(await statuses(p,'person','ich').getAttribute('data-attempts'),'3');
  assert.equal(await statuses(p,'person','ich').getAttribute('data-wrong'),'3');
  await action(p,'insightRecommend').tap();
  await p.locator('[data-insight-coaching=person]').waitFor();
  assert.equal(await action(p,'insightAnswer').count(),3);
  await action(p,'insightAnswer').first().tap();
  await feedback(p).waitFor();
  assert.deepEqual(await verbRound(p),pending);
  assert.equal(await p.evaluate(k=>localStorage.getItem(k),repeatPinKey('sein')),'review');
  await p.reload({waitUntil:'domcontentloaded'});await p.locator('[data-insight-coaching=person]').waitFor();
  assert.equal(await action(p,'insightAnswer').first().isDisabled(),true);
  await action(p,'insightBack').tap();await p.locator('#gv-insight-analysis').waitFor();
  assert.equal(await statuses(p,'person','ich').getAttribute('data-attempts'),'4');
  await nav(p,'home').tap();await action(p,'resume').tap();
  await feedback(p).waitFor();await invoke(action(p,'roundNext'));
  for(const item of lesson.slice(1))await finishItem(p,item.answer);
  for(const item of plus)await finishItem(p,item.choices[item.key]);
  await finishItem(p,lesson[0].retry.answer);
  await p.locator('[data-eleven-phase=done]').waitFor();
  assert.match(await p.locator('[data-eleven-phase=done]').innerText(),/10 von 11 richtig/);
  const entries=await inspect(p),guided=entries.rounds.find(row=>row[0]===pending.insightId);
  assert.equal(guided[3].length,11);
  assert.equal(guided[3].filter(([,_,ok])=>!ok).length,1);
  assert.deepEqual(entries.schedule.sein,[['2026-12-22',true]]);
  await action(p,'roundFinish').tap();
  await progress(p);
  assert.equal(await action(p,'insightDue').count(),0);
  await p.clock.setSystemTime(nextDay);
  await nav(p,'home').tap();
  await p.locator('.gv-insight-home').waitFor();
  assert.match(await p.locator('.gv-insight-home').innerText(),/1 Verb zur Wiederholung fällig/);
  await progress(p);
  await p.locator('#gv-insight-repeat + p + button[data-action=insightDue]').tap();
  await p.locator('input[data-repeat-pin=sein]').waitFor();
  assert.equal(await p.locator('input[data-repeat-pin=sein]').isChecked(),true);
  await action(p,'backList').tap();await p.locator('#gv-insight-analysis').waitFor();
  assert.equal((await inspect(p)).rounds.length,entries.rounds.length);
  await nav(p,'practice').tap();await action(p,'resumeMixed').tap();
  await p.locator('input[data-repeat-pin=sein]').waitFor();
  await progress(p);

  await action(p,'settings').tap();
  const [download]=await Promise.all([p.waitForEvent('download'),p.getByRole('button',{name:/Lernstand exportieren/}).tap()]);
  const bytes=await readFile(await download.path()),backup=JSON.parse(bytes.toString());
  assert.deepEqual(backup.payload.guided.insightsV1.schedule.sein,[['2026-12-22',true]]);
  assert.equal(backup.payload.guided.repeatPins.sein,'review');
  assert.deepEqual(backup.payload.guided.performance.sein,{correct:10,total:11});

  const next=await browser.newContext(mobile(390)),other=await next.newPage();
  other.setDefaultTimeout(30000);other.on('pageerror',e=>errors.push(e.message));
  await other.clock.install({time:nextDay});
  await other.goto(url,{waitUntil:'domcontentloaded'});await progress(other);await layout(other);
  await action(other,'settings').tap();
  await other.locator('.v18-backup input[type=file]').setInputFiles({name:'synthetischer-lernstand.json',mimeType:'application/json',buffer:bytes});
  await other.getByRole('button',{name:/Lernstand jetzt ersetzen/}).tap();
  await other.locator('.gv-design-hero').waitFor();
  await progress(other);await layout(other);
  assert.deepEqual(await inspect(other),backup.payload.guided.insightsV1);
  await action(other,'settings').tap();
  other.once('dialog',d=>d.accept());
  await other.locator('#reset').tap();
  await other.locator('.gv-design-hero').waitFor();
  assert.equal(await inspect(other),null);
  assert.equal(await other.evaluate(k=>localStorage.getItem(k),repeatPinKey('sein')),null);
  await progress(other);assert.equal(await action(other,'insightDue').count(),0);
  assert.equal(await action(other,'insightRecommend').count(),0);
  assert.deepEqual(errors,[]);
 }finally{await browser?.close();await new Promise(r=>server.close(r));}
});
