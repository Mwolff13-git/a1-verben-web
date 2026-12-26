import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createServer} from 'node:http';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import path from 'node:path';
import {LEVELS_KEY} from '../modules/verb-level-store.js';
import {createLevelBank} from '../modules/verb-level-model.js';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(fileURLToPath(new URL('../',import.meta.url)));
const bankBytes=await readFile(path.resolve(process.env.LEVEL_TEST_DATA||path.join(root,'data/verb-levels-v1.json')));
const data=JSON.parse(bankBytes);
const corpus=createLevelBank(data,['fahren','sein']);
assert.ok(corpus.get('fahren')?.[2]&&corpus.get('fahren')?.[3],'Complete test verbs with exact source');
const nav=(p,k)=>p.locator('.gv-nav [data-action="'+k+'"]');
const action=(p,k)=>p.locator('#content [data-action="'+k+'"]');
const submit=async(p,raw)=>{
  await p.locator('#gv-level-answer').fill(raw);
  const check=p.locator('[data-level-form] button[type=submit]');
  if(await check.isDisabled()){
    // Listening tasks now require every actual prompt to finish. No mocked
    // completion or synthetic answer submission is allowed in this browser suite.
    const clips=p.locator('#content [data-action=levelAudio]');
    const count=await clips.count();assert.ok(count>0);
    for(let i=0;i<count;i++){
      await clips.nth(i).tap();
      await p.waitForFunction(()=>document.querySelector('#mediaStatus')?.textContent.includes('Wiedergabe beendet'),{},{timeout:60000});
    }
  }
  await check.tap();
};
const local=p=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),LEVELS_KEY);
const mobile=width=>({viewport:{width,height:800},isMobile:true,hasTouch:true,timezoneId:'Asia/Shanghai'});
const layout=async(p)=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
async function openVerb(p,id){
 await nav(p,'overview').tap();
 await p.locator('#gv-query').fill(id);
 await p.locator('#content [data-verb="'+id+'"]').tap();
}
test('mobile levels: real legacy score, same-verb resume, exact model audio, durable unlock, variants, mistakes, progress and atomic backup',async()=>{
 const mime={'.js':'text/javascript','.css':'text/css','.html':'text/html','.json':'application/json','.txt':'text/plain; charset=utf-8','.mp3':'audio/mpeg','.wav':'audio/wav'};
 const server=createServer(async(req,res)=>{
  const u=new URL(req.url,'http://localhost');
  if(!u.pathname.startsWith('/a1-verben-web/')){res.writeHead(404).end();return;}
  const rel=decodeURIComponent(u.pathname).slice('/a1-verben-web/'.length), f=path.resolve(root,rel||'index.html');
  try{
   if(!f.startsWith(root+path.sep))throw Error('path');
   const bytes=rel==='data/verb-levels-v1.json'?bankBytes:await readFile(f);
   res.writeHead(200,{'Content-Type':mime[path.extname(f)]??'application/octet-stream','Cache-Control':'no-store'}).end(bytes);
  }catch{res.writeHead(404).end();}
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
 try{
  browser=await chromium.launch({executablePath:process.env.CHROMIUM||process.env.EDGE_PATH||undefined});
  const url='http://127.0.0.1:'+server.address().port+'/a1-verben-web/';
  const errors=[],audios=[],ctx=await browser.newContext(mobile(320)),p=await ctx.newPage();
  p.setDefaultTimeout(9000);
  p.on('pageerror',e=>errors.push(e.message));
  p.on('request',r=>{if(/\.(?:mp3|wav)$/.test(r.url()))audios.push(r.url());});
  await p.goto(url,{waitUntil:'domcontentloaded'});
  await openVerb(p,'fahren');
  await p.locator('.gv-card').waitFor();assert.equal(await p.locator('.gv-level-menu').count(),0);
  await p.locator('#content [data-repeat-pin="fahren"]').check();
  assert.equal(await local(p),null,'manual repeat created no historical stars');
  const classic=JSON.parse(await readFile(path.join(root,'data/v16-practice.json')));
  const plus=JSON.parse(await readFile(path.join(root,'data/verb-vertiefung-v1.json')));
  await action(p,'task').tap();
  for(const row of classic.verbs.fahren.round){
    const options=action(p,'roundAnswer'), texts=await options.allTextContents();
    const i=texts.indexOf(row.answer);
    assert.ok(i>=0,'existing first-round answer not present');
    await options.nth(i).tap();await action(p,'roundNext').tap();
  }
  for(const row of plus.find(x=>x.verbId==='fahren').items){
    const opts=action(p,'roundAnswer'), texts=await opts.allTextContents();
    const i=texts.indexOf(row.choices[row.key]);assert.ok(i>=0);
    await opts.nth(i).tap();await action(p,'roundNext').tap();
  }
  await action(p,'levelFromL1').tap();
  await p.locator('.gv-level-menu').waitFor();await layout(p);
  assert.equal((await local(p)).verbs.fahren.l1,true);
  assert.equal(await p.locator('#content [data-repeat-pin="fahren"]').isChecked(),true);
  assert.equal(await action(p,'levelStart').filter({hasText:'Level 3 üben'}).count(),0);
  await action(p,'levelStart').filter({hasText:'Level 2 üben'}).tap();
  const first=(await local(p)).active;
  assert.equal(first.level,2);assert.equal(first.picked.length,12);
  assert.equal(await action(p,'levelAudio').count(),0,'model not shown before answer');
  assert.equal(audios.length,0);
  const rowOf=(id,l=2)=>corpus.get('fahren')[l].byId.get(id);
  await submit(p,rowOf(first.picked[0]).answers[0]);
  await p.locator('[data-level-feedback]').waitFor();
  assert.match(await p.locator('[data-level-feedback]').innerText(),/Richtig/);
  const expected=rowOf(first.picked[0]).audio?.find(a=>a.role==='model'&&a.repo==='verben');
  if(expected){
    const heard=p.waitForRequest(r=>r.url().endsWith('/'+expected.clip));
    await action(p,'levelAudio').tap();await heard;
  }
  await action(p,'levelNext').tap();
  await p.reload({waitUntil:'domcontentloaded'});
  await p.locator('[data-level-task="'+first.picked[1]+'"]').waitFor();
  for(let i=1;i<12;i++){
    const row=rowOf(first.picked[i]);
    if(i===1){await submit(p,'TEST-FEHLER-ungueltigeForm');}
    else {if(row.kind==='listen')assert.ok(await action(p,'levelAudio').count());await submit(p,row.answers[0]);}
    await p.locator('[data-level-feedback]').waitFor();
    await action(p,'levelNext').tap();
  }
  await p.locator('[data-level-result="2"]').waitFor();await layout(p);
  const settled=(await local(p)).verbs.fahren[2];
  assert.equal(settled.best,11);assert.equal(settled.latest,11);assert.equal(settled.errors.length,1);
  assert.ok(!JSON.stringify(await local(p)).includes('TEST-FEHLER'));
  await action(p,'levelMenuPause').tap();
  await action(p,'levelErrors').tap();
  assert.equal(await p.locator('[data-level-task]').getAttribute('data-level-task'),settled.errors[0]);
  await submit(p,rowOf(settled.errors[0]).answers[0]);
  await action(p,'levelNext').tap();
  assert.deepEqual((await local(p)).verbs.fahren[2],settled);
  await action(p,'levelMenuPause').tap();
  await action(p,'levelStart').filter({hasText:'Level 3 üben'}).tap();
  const high=(await local(p)).active;
  for(let i=0;i<12;i++){
    const row=rowOf(high.picked[i],3);
    if(row.kind==='writing'&&row.objective){
      await submit(p,'Ein nicht automatisch prüfbarer Satz.');
      await p.getByText(/Zeige dieselbe Fertigkeit/).waitFor();
      assert.ok(!(await p.locator('#content').innerText()).includes(row.model.de));
      await submit(p,row.objective.answers[0]);
    }else{
      if(row.kind==='listen')assert.ok(await action(p,'levelAudio').count());
      await submit(p,row.answers[0]??'Ein unklarer Satz.');
      if(!row.answers.length&&row.objective)await submit(p,row.objective.answers[0]);
    }
    await p.locator('[data-level-feedback]').waitFor();await action(p,'levelNext').tap();
  }
  await p.locator('[data-level-result="3"]').waitFor();
  assert.equal((await local(p)).verbs.fahren[3].best,12);
  await action(p,'levelMenuPause').tap();
  await action(p,'levelStart').filter({hasText:'Level 2 üben'}).tap();
  const repeat=(await local(p)).active;
  assert.notDeepEqual(repeat.picked,first.picked,'repeat changes authored variants');
  // The peer may advance the same durable round. An answer typed into the
  // already visible old card must never be graded against the new task.
  const peer=await ctx.newPage();peer.on('pageerror',e=>errors.push(e.message));
  await peer.goto(url,{waitUntil:'domcontentloaded'});await openVerb(peer,'fahren');
  await action(peer,'levelStart').filter({hasText:'Level 2 üben'}).tap();
  await submit(peer,rowOf(repeat.picked[0]).answers[0]);await action(peer,'levelNext').tap();
  const peerState=(await local(peer)).active;
  assert.equal(peerState.i,1);
  await submit(p,'Eingabe aus dem alten Tab');
  await p.getByText(/in einem anderen Tab geändert/).waitFor();
  assert.deepEqual((await local(p)).active,peerState);
  await peer.close();
  await nav(p,'progress').tap();
  assert.deepEqual(await p.locator('.gv-level-progress progress').evaluateAll(xs=>xs.map(x=>x.value)),[1,1,1]);
  await p.locator('#content [data-level="done-3"]').tap();
  assert.equal(await p.locator('#gv-results [data-verb]').count(),1);
  await p.locator('#gv-settings > summary').tap();
  const [download]=await Promise.all([p.waitForEvent('download'),p.getByRole('button',{name:/Lernstand exportieren/}).tap()]);
  const bytes=await readFile(await download.path()), doc=JSON.parse(bytes);
  assert.equal(doc.version,2);
  const other=await browser.newContext(mobile(390)),q=await other.newPage();
  q.setDefaultTimeout(9000);q.on('pageerror',e=>errors.push(e.message));await q.goto(url,{waitUntil:'domcontentloaded'});
  await nav(q,'progress').waitFor();await q.locator('#gv-settings > summary').tap();
  await q.locator('.v18-backup input[type=file]').setInputFiles({name:'verben-level-sicherung.json',mimeType:'application/json',buffer:bytes});
  await Promise.all([q.waitForEvent('load'),q.getByRole('button',{name:/Lernstand jetzt ersetzen/}).tap()]);
  await nav(q,'overview').waitFor();
  assert.deepEqual(await local(q),doc.payload.guided.levelsV1);
  await openVerb(q,'fahren');
  await q.locator('.gv-level-menu').waitFor();
  await action(q,'levelStart').filter({hasText:'Level 2 üben'}).tap();
  await q.locator('[data-level-task]').waitFor();await layout(q);
  assert.equal((await local(q)).active.token,doc.payload.guided.levelsV1.active.token);
  assert.equal(await q.locator('#gv-level-answer').isVisible(),true);
  await q.locator('#gv-settings > summary').tap();
  q.once('dialog',dlg=>dlg.accept());
  await q.locator('#reset').tap();
  await q.locator('.gv-design-home').waitFor();
  assert.equal(await local(q),null);
  assert.deepEqual(errors,[]);
  await other.close();await ctx.close();
  // A continuing learner should not pay to fetch the large catalogue on
  // the regular Home, L1 list, progress or existing practice routes.
  const lazyContext=await browser.newContext(mobile(320)),lazy=await lazyContext.newPage();
  lazy.setDefaultTimeout(9000);lazy.on('pageerror',e=>errors.push(e.message));
  await lazy.addInitScript(({k})=>localStorage.setItem(k,JSON.stringify({version:1,verbs:{fahren:{l1:true}}})),{k:LEVELS_KEY});
  let catalogueCalls=0;
  await lazy.route(u=>u.pathname.endsWith('/data/verb-levels-v1.json'),async route=>{
    catalogueCalls++;
    if(catalogueCalls===1)await route.fulfill({status:503,body:'fixture: unavailable'});
    else await route.continue();
  });
  await lazy.goto(url,{waitUntil:'networkidle'});
  await nav(lazy,'home').waitFor();
  await nav(lazy,'practice').tap();
  await action(lazy,'application').tap();await lazy.locator('[data-application=menu]').waitFor();
  await nav(lazy,'progress').tap();await lazy.locator('.gv-level-progress progress').first().waitFor();
  assert.deepEqual(await lazy.locator('.gv-level-progress progress').evaluateAll(xs=>xs.map(x=>x.value)),[1,0,0]);
  await lazy.locator('#content [data-level="done-1"]').tap();
  await lazy.locator('#gv-results [data-verb="fahren"]').waitFor();
  await lazy.locator('#gv-level-filter').selectOption('1');
  await lazy.waitForLoadState('networkidle');assert.equal(catalogueCalls,0);
  await lazy.locator('#gv-results [data-verb="fahren"]').tap();
  await action(lazy,'levelRetry').first().waitFor();
  assert.equal(catalogueCalls,1);
  await action(lazy,'levelRetry').first().tap();
  await action(lazy,'levelStart').filter({hasText:'Level 2 üben'}).waitFor();
  assert.equal(catalogueCalls,2);
  await nav(lazy,'home').tap();await openVerb(lazy,'fahren');
  await action(lazy,'levelStart').filter({hasText:'Level 2 üben'}).waitFor();
  assert.equal(catalogueCalls,2,'same page reload of the catalogue');
  await lazyContext.close();
  assert.deepEqual(errors,[]);
 }finally{await browser?.close();await new Promise(r=>server.close(r));}
});
