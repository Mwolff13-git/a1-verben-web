import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createServer} from 'node:http';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import path from 'node:path';
import {repeatPinKey} from '../modules/verb-repeat-pin.js';
import {INSIGHTS_KEY} from '../modules/verb-insights-store.js';
import {APPLICATION_SCENES} from '../modules/verb-application-scenes.js';

const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(fileURLToPath(new URL('../',import.meta.url)));
const mime={'.js':'text/javascript','.css':'text/css','.html':'text/html','.json':'application/json','.txt':'text/plain; charset=utf-8','.mp3':'audio/mpeg','.wav':'audio/wav'};
const nav=(p,part)=>p.locator('.gv-nav [data-action="'+part+'"]');
const action=(p,part)=>p.locator('#content [data-action="'+part+'"]');
const input=p=>p.locator('#gv-application-answer');
const feedback=p=>p.locator('[data-application-feedback]');
const stats=(p,mode)=>p.locator('[data-insight-kind="mode"][data-insight-key="'+mode+'"]');
const storage=p=>p.evaluate(k=>Object.fromEntries(Object.keys(localStorage).filter(x=>x!==k).sort().map(x=>[x,localStorage.getItem(x)])),INSIGHTS_KEY);
const insight=p=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),INSIGHTS_KEY);
const tap=locator=>locator.tap();
async function submit(p,value){
  await input(p).fill(value);
  await input(p).press('Enter');
  await feedback(p).waitFor();
}
async function menu(p){
  await tap(nav(p,'practice'));
  await tap(action(p,'application'));
  await p.locator('[data-application=menu]').waitFor();
}
const mobile=width=>({viewport:{width,height:820},isMobile:true,hasTouch:true,timezoneId:'Asia/Shanghai'});
async function layout(p){
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'horizontal overflow');
  if(await input(p).count())assert.ok((await input(p).boundingBox()).height>=44);
}
test('application practice: typed, first-answer evidence, bounded history, eligible dialogue, exact media, backup/reset at 320/390',async()=>{
 const server=createServer(async(req,res)=>{
  try{
   const u=new URL(req.url,'http://localhost'),rel=decodeURIComponent(u.pathname).slice('/a1-verben-web/'.length);
   if(!u.pathname.startsWith('/a1-verben-web/'))throw Error('unexpected path');
   const f=path.resolve(root,rel||'index.html');
   if(!f.startsWith(root+path.sep))throw Error('path');
   const bytes=await readFile(f);
   res.writeHead(200,{'Content-Type':mime[path.extname(f)]??'application/octet-stream','Cache-Control':'no-store'}).end(bytes);
  }catch{if(!res.headersSent)res.writeHead(404);res.end();}
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
 try{
  browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||process.env.EDGE_PATH||undefined});
  const url='http://127.0.0.1:'+server.address().port+'/a1-verben-web/';
  const errors=[],ctx=await browser.newContext(mobile(320)),p=await ctx.newPage(),audioRequests=[];
  p.setDefaultTimeout(30000);p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(/\.(?:mp3|wav)/.test(r.url()))audioRequests.push(r.url());});
  await p.goto(url,{waitUntil:'domcontentloaded'});await menu(p);
  await layout(p);
  assert.equal(await p.locator('[data-application-empty=dialogue]').count(),1);
  assert.equal(await p.locator('#gv-application-verb option').count(),152);
  await p.locator('#gv-application-verb').selectOption('sein');
  const before=await storage(p);
  await tap(action(p,'applicationTyped'));
  assert.equal(await nav(p,'practice').getAttribute('aria-current'),'page');
  assert.equal(await input(p).getAttribute('maxlength'),'80');
  assert.equal(await action(p,'exerciseSentence').count(),0);
  assert.equal(await feedback(p).count(),0);
  const help=p.locator('.gv-application details.gv-translation');
  assert.equal(await help.isVisible(),true);
  await p.evaluate(()=>{const zh=document.querySelector('#showZh');zh.checked=false;zh.dispatchEvent(new Event('change',{bubbles:true}));});
  assert.equal(await help.isVisible(),false);
  await p.evaluate(()=>{const zh=document.querySelector('#showZh');zh.checked=true;zh.dispatchEvent(new Event('change',{bubbles:true}));});
  assert.equal(await help.isVisible(),true);
  assert.equal(audioRequests.length,0);
  await layout(p);
  await input(p).fill('   ');await input(p).press('Enter');
  assert.equal(await insight(p),null);
  assert.equal(await feedback(p).count(),0);
  const unknown='Falsch<xyz>';
  await submit(p,unknown);
  assert.match(await feedback(p).innerText(),/Noch nicht richtig/);
  assert.match(await feedback(p).innerText(),/bin/);
  assert.equal(await p.locator('#content xyz').count(),0);
  const first=await insight(p);
  assert.ok(first.rounds.some(row=>row[1]==='typed'&&row[2]==='sein'));
  assert.deepEqual(await storage(p),before,'application modifies existing progress storage');
  assert.ok(!(JSON.stringify(first)+JSON.stringify(await p.evaluate(()=>history.state))).includes(unknown));
  await submit(p,'bin');
  assert.deepEqual(await insight(p),first,'retry overwrote first evidence');
  await tap(action(p,'applicationNext'));
  await submit(p,'bist');
  await tap(nav(p,'progress'));
  await p.locator('#gv-insight-analysis').waitFor();
  assert.equal(await stats(p,'typed').getAttribute('data-attempts'),'2');
  assert.equal(await stats(p,'typed').getAttribute('data-wrong'),'1');
  assert.equal(await stats(p,'dialogue').getAttribute('data-attempts'),'0');
  assert.deepEqual(await storage(p),before);
  await p.goBack();await feedback(p).waitFor();
  assert.match(await feedback(p).innerText(),/Richtig/);
  assert.equal(await insight(p).then(x=>x.rounds.filter(row=>row[1]==='typed')[0][3].length),2);
  await tap(action(p,'applicationBack'));
  await p.locator('[data-application=menu]').waitFor();
  await tap(action(p,'applicationResume'));await feedback(p).waitFor();
  await p.reload({waitUntil:'domcontentloaded'});
  await p.locator('[data-application=menu]').waitFor();
  assert.equal(await feedback(p).count(),0,'ephemeral application round restored from disk');
  // No new learner state on dialog practice. The fixture marks the scene's
  // required verbs learned via the app's existing manual status store.
  const scene=APPLICATION_SCENES.find(x=>x.id==='bahnhof');
  const pins=[...new Set(scene.turns.map(x=>x.verbId))].map(repeatPinKey);
  await p.evaluate(keys=>keys.forEach(k=>localStorage.setItem(k,'learned')),pins);
  await p.reload({waitUntil:'domcontentloaded'});await p.locator('[data-application=menu]').waitFor();
  assert.equal(await p.locator('#gv-application-scene option[value=bahnhof]').count(),1);
  await p.locator('#gv-application-scene').selectOption('bahnhof');
  const withPins=await storage(p);
  await tap(action(p,'applicationDialogue'));
  const firstTurn=scene.turns[0],second=scene.turns[1];
  assert.equal(await action(p,'exerciseSentence').count(),0);
  assert.ok(!(await p.locator('#content').innerText()).includes(second.model));
  await submit(p,firstTurn.answer);
  assert.match(await feedback(p).innerText(),/Richtig/);
  const button=feedback(p).locator('[data-action=exerciseSentence]');
  assert.equal(await button.count(),1,'existing exact full dialogue audio not offered');
  const exact=await p.evaluate(t=>window.A1_VERBEN_GOOGLE_AUDIO[t],firstTurn.model);
  assert.ok(exact);
  const n=audioRequests.length;await tap(button);
  for(let i=0;i<25&&audioRequests.length===n;i++)await p.waitForTimeout(60);
  assert.ok(audioRequests.slice(n).some(u=>u.endsWith('/'+exact)),JSON.stringify(audioRequests.slice(n)));
  // Change a required verb in a second tab. Active and history-restored
  // dialogue pause without deleting scored answers or exposing a new task.
  const peer=await ctx.newPage();await peer.goto(url+'data/v17-catalogue.json');
  const scored=await insight(p);
  await peer.evaluate(k=>localStorage.setItem(k,'review'),pins[0]);
  await p.locator('[data-application=paused]').waitFor();
  assert.equal(await feedback(p).count(),0);assert.equal(await input(p).count(),0);
  assert.equal(await action(p,'applicationNext').count(),0);
  assert.deepEqual(await insight(p),scored);
  await tap(nav(p,'progress'));await p.locator('#gv-insight-analysis').waitFor();
  await p.goBack();await p.locator('[data-application=paused]').waitFor();
  await tap(action(p,'applicationBack'));await p.locator('[data-application=menu]').waitFor();
  assert.equal(await p.locator('[data-application-paused-note]').count(),1);
  assert.equal(await action(p,'applicationResume').count(),0);
  await peer.evaluate(k=>localStorage.setItem(k,'learned'),pins[0]);
  await action(p,'applicationResume').waitFor();
  await tap(action(p,'applicationResume'));await feedback(p).waitFor();
  assert.match(await feedback(p).innerText(),/Richtig/);
  assert.deepEqual(await insight(p),scored);
  await peer.close();
  await tap(action(p,'applicationNext'));assert.match(await p.locator('.gv-application-context').innerText(),/Gleis drei/);
  await submit(p,'falsch');assert.match(await feedback(p).innerText(),/Noch nicht richtig/);
  await submit(p,second.answer);
  for(const t of scene.turns.slice(2)){await tap(action(p,'applicationNext'));await submit(p,t.answer);}
  await tap(action(p,'applicationNext'));assert.match(await p.locator('[data-application-result]').innerText(),/3 von 4/);
  await tap(nav(p,'progress'));await p.locator('#gv-insight-analysis').waitFor();
  assert.equal(await stats(p,'dialogue').getAttribute('data-attempts'),'4');
  assert.equal(await stats(p,'dialogue').getAttribute('data-wrong'),'1');
  assert.deepEqual(await storage(p),withPins);
  await tap(action(p,'settings'));
  const [download]=await Promise.all([p.waitForEvent('download'),p.getByRole('button',{name:/Lernstand exportieren/}).tap()]);
  const bytes=await readFile(await download.path()),backup=JSON.parse(bytes.toString());
  assert.ok(backup.payload.guided.insightsV1.rounds.some(row=>row[1]==='typed'));
  assert.ok(backup.payload.guided.insightsV1.rounds.some(row=>row[1]==='dialogue'));
  const next=await browser.newContext(mobile(390)),q=await next.newPage();
  q.on('pageerror',e=>errors.push(e.message));await q.goto(url,{waitUntil:'domcontentloaded'});await tap(nav(q,'progress'));
  await tap(action(q,'settings'));
  await q.locator('.v18-backup input[type=file]').setInputFiles({name:'synthetischer-lernstand.json',mimeType:'application/json',buffer:bytes});
  await q.getByRole('button',{name:/Lernstand jetzt ersetzen/}).tap();
  await q.locator('.gv-design-hero').waitFor();
  await tap(nav(q,'progress'));await q.locator('#gv-insight-analysis').waitFor();
  assert.deepEqual(await insight(q),backup.payload.guided.insightsV1);
  await menu(q);await layout(q);
  await q.locator('#gv-application-verb').selectOption('sein');await tap(action(q,'applicationTyped'));await layout(q);
  await submit(q,'bin');
  await tap(nav(q,'progress'));await tap(action(q,'settings'));q.once('dialog',d=>d.accept());
  await q.locator('#reset').tap();await q.locator('.gv-design-hero').waitFor();assert.equal(await insight(q),null);
  await menu(q);assert.equal(await q.locator('[data-application-empty=dialogue]').count(),1);
  assert.deepEqual(errors,[]);
 }finally{await browser?.close();await new Promise(r=>server.close(r));}
});
