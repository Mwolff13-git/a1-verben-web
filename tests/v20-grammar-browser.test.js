
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import {createRequire} from 'node:module';
import {pilot} from '../modules/v20-grammar-pilot.js';
import {more} from '../modules/v20-grammar-more.js';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright');
const folder=process.cwd();
const server=http.createServer(async(req,res)=>{
 try{
  const q=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  const f=path.resolve(folder,'.'+(q==='/'?'/index.html':q));
  if(!f.startsWith(folder+path.sep))throw Error();
  const body=await fs.readFile(f);
  res.writeHead(200,{'Content-Type':({'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8'})[path.extname(f)]||'text/plain; charset=utf-8'}).end(body);
 }catch{if(!res.headersSent)res.writeHead(404);res.end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||undefined});
const which=[...pilot,...more];
const takeState=p=>p.evaluate(()=>Object.fromEntries(Object.entries(localStorage)));
test('320px: rules, fresh retry, keyboard/touch order, new sentence, navigation and only objective first-answer writes',async()=>{
 const ctx=await browser.newContext({viewport:{width:320,height:800},isMobile:true,hasTouch:true});
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 p.setDefaultTimeout(7500);
 try {
  await p.goto(process.env.V20_LIVE||'http://127.0.0.1:'+server.address().port+'/');
  await p.locator('.gv-nav [data-action=practice]').tap();
  const base=await takeState(p);
  await p.locator('[data-mode=grammar]').tap();
  assert.equal(await p.locator('[data-v20-rule]').count(),which.length);
  const search=p.getByRole('searchbox',{name:/Grammatik durchsuchen/});
  const beforeSearch=await takeState(p);
  if(!process.env.V20_LIVE){
    await search.fill('keinepassendeqwzx');
    assert.equal(await p.locator('[data-v20-rule]:visible').count(),0);
    await p.getByRole('status').getByText(/Keine passenden Themen/).waitFor();
    await p.getByRole('button',{name:/Suche leeren/}).tap();
    assert.equal(await p.locator('[data-v20-rule]:visible').count(),which.length);
    assert.equal(await search.evaluate(el=>el===document.activeElement),true);
    await search.fill('PRAEPOSITIONEN');
    await p.locator('[data-v20-rule="ort-zeit"]:visible').waitFor();
    assert.equal(await p.locator('[data-v20-rule="aussage"]:visible').count(),0);
    await search.fill('介词');
    assert.deepEqual(await takeState(p),beforeSearch);
  }
  const t=which.find(x=>x.id==='ort-zeit');
  const card=p.locator('[data-v20-rule="'+t.id+'"]');
  assert.ok((await card.innerText()).includes('in den Park'));
  await card.locator('summary').tap();
  assert.ok((await card.locator('details').innerText()).includes('am Montag'));
  await p.locator('#gv-settings > summary').tap();
  await p.locator('#showZh').tap();
  await p.locator('#gv-settings > summary').tap();
  assert.equal(await card.locator('.gv-translation:visible').count(),0);
  await p.locator('#gv-settings > summary').tap();
  await p.locator('#showZh').tap();
  await p.locator('#gv-settings > summary').tap();
  await card.getByRole('button',{name:/Thema vertiefen/}).tap();
  assert.equal(await search.count(),0);
  if(!process.env.V20_LIVE){
    await p.goBack();
    await p.waitForFunction(()=>document.activeElement?.closest('[data-v20-rule="ort-zeit"]'));
    assert.equal(await search.inputValue(),'介词');
    await card.getByRole('button',{name:/Thema vertiefen/}).tap();
  }
  await p.getByRole('button',{name:/Übung beginnen/}).tap();
  const answer=(i)=>p.locator('[data-v20=choose]').nth(i).tap();
  for(const d of t.drills){
   if(d.kind==='choose'){
    if(d.follow){
      await answer(d.correct===0?1:0);
      assert.match(await p.locator('#content [role=status]').innerText(),/So passt es/);
      await p.getByRole('button',{name:/Ähnlichen Satz üben/}).tap();
      assert.ok((await p.locator('.gv20-task-heading').innerText()).includes(d.follow.prompt.de));
      await answer(d.follow.correct);
    }else await answer(d.correct);
    assert.match(await p.locator('#content [role=status]').innerText(),/Richtig/);
   }else if(d.kind==='order'){
    const bank=d.tokens;
    const first=d.answers[0].split(/\s+/);
    let rendered='';
    while(first.length){
      const i=bank.findIndex(w=>first.slice(0,w.split(/\s+/).length).join(' ')===w);
      assert.ok(i>=0,rendered);
      const el=p.locator('[data-v20=pick][data-v20-index="'+i+'"]');
      await el.tap();first.splice(0,bank[i].split(/\s+/).length);rendered+=bank[i];
    }
    await p.getByRole('button',{name:/Satz prüfen/}).tap();
    assert.match(await p.locator('#content [role=status]').innerText(),/Richtig/);
   }else{
    await p.locator('textarea').fill(d.answers[1]||d.answers[0]);
    await p.getByRole('button',{name:/Satz vergleichen/}).tap();
    assert.match(await p.locator('#content [role=status]').innerText(),/Richtig/);
   }
   await p.locator('[data-v20=next]').tap();
  }
  await p.getByText('Vertiefung abgeschlossen.',{exact:true}).waitFor();
  const current=await takeState(p);
  const insight=JSON.parse(current['a1-verben-insights-v1']);
  assert.equal(insight.rounds.length,1);
  assert.equal(insight.rounds[0][1],'grammar');
  assert.equal(insight.rounds[0][2],t.id);
  assert.equal(insight.rounds[0][3].length,t.drills.filter(d=>d.kind!=='write').length);
  assert.ok(insight.rounds[0][3].some(([,_,ok])=>!ok),'the correct retry did not overwrite the first error');
  delete current['a1-verben-insights-v1'];
  delete base['a1-verben-insights-v1'];
  assert.deepEqual(current,base);
  await p.getByRole('button',{name:/Zurück zur Regel/}).tap();
  await p.waitForFunction(()=>document.activeElement?.closest('[data-v20-rule="ort-zeit"]'));
  if(!process.env.V20_LIVE){
    assert.equal(await search.inputValue(),'介词');
    await p.getByRole('button',{name:/Suche leeren/}).tap();
  }
  await p.evaluate(()=>document.documentElement.style.fontSize='200%');
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  if(which.length===12){
    const pc=p.locator('[data-v20-rule="pronomen"]');
    assert.match(await pc.innerText(),/Ihr macht ihr Bett/);
    assert.match(await pc.innerText(),/Ihr macht euer Bett/);
    await pc.getByRole('button',{name:/Thema vertiefen/}).tap();
    await p.goBack();await p.waitForFunction(()=>document.activeElement?.closest('[data-v20-rule="pronomen"]'));
  }
  await p.evaluate(()=>document.documentElement.style.fontSize='');
  await p.locator('.gv-nav [data-action=practice]').tap();
  await p.locator('[data-mode=practice]').tap();
  await p.getByText('Alle Themen (36 Aufgaben)',{exact:true}).waitFor();
  assert.equal(await search.count(),0);
  await p.getByText('Bisherige Runde (12 Aufgaben)',{exact:true}).waitFor();
  assert.equal(await p.locator('[data-v20=start][data-topic]').count(),which.length);
  await p.locator('.gv-nav [data-action=practice]').tap();
  await p.locator('[data-mode=test]').tap();
  assert.equal(await p.locator('.gv20-content').count(),0);
  assert.deepEqual(errs,[]);
 }finally{await ctx.close();await browser.close();server.close();}
});
