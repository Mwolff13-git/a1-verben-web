import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright');
const mime={'.html':'text/html','.js':'text/javascript','.json':'application/json','.txt':'text/plain; charset=utf-8','.css':'text/css','.mp3':'audio/mpeg','.wav':'audio/wav'};
const root=process.cwd();
const server=http.createServer(async (req,res)=>{
 try {const name=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
 const f=path.resolve(root,name==='/'?'index.html':'.'+name);
 if(!f.startsWith(root+path.sep))throw Error('path');
 const data=await fs.readFile(f);res.writeHead(200,{'Content-Type':mime[path.extname(f)]||'application/octet-stream'}).end(data);
 } catch {res.writeHead(404).end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||undefined});
const base='http://127.0.0.1:'+server.address().port+'/';
const data=JSON.parse(await fs.readFile('data/v16-practice.json','utf8'));
const plus=JSON.parse(await fs.readFile('data/verb-vertiefung-v1.json','utf8'));
const take=(p,key)=>p.locator('#content button[data-action="'+key+'"]').first().tap();
const nav=(p,key)=>p.locator('.gv-nav button[data-action="'+key+'"]').tap();
const idAt=(p,k)=>p.locator('#content button[data-verb="'+k+'"]').tap();
const action=(p,key)=>p.locator('#content button[data-action="'+key+'"]');
const width=async p=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
async function ready(p){await p.goto(base);await action(p,'resume').waitFor();}
async function answer(p,text){const l=action(p,'roundAnswer');await (text?l.filter({hasText:new RegExp('^'+text+'$','u')}):l.first()).tap();await take(p,'roundNext');}
test('V18 mobile: IPA, optional sentence, separate paths and safe file transfer',async()=>{
 const ctx=await b.newContext({viewport:{width:320,height:850},isMobile:true,hasTouch:true,acceptDownloads:true});
 try{
  const p=await ctx.newPage();p.setDefaultTimeout(8000);
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await ready(p);await nav(p,'overview');await p.locator('#gv-query').fill('lernen');await idAt(p,'lernen');
  await p.locator('#content .gv-word[data-spoken=lerne]').first().tap();
  assert.equal(await p.locator('.gv-word-tip [lang=de-fonipa]').innerText(),'/ˈlɛʁnə/');
  assert.match(await p.locator('.gv-word-tip [lang=zh-Hans]').innerText(),/学习/u);
  await width(p);
  await take(p,'backList');await p.locator('#gv-query').fill('anrufen');await idAt(p,'anrufen');await take(p,'task');
  for(const row of data.verbs.anrufen.round)await answer(p,row.answer);
  for(const row of plus.find(item=>item.verbId==='anrufen').items){
   const options=action(p,'roundAnswer');
   const i=(await options.allTextContents()).indexOf(row.choices[row.key]);
   assert.ok(i>=0);await options.nth(i).tap();await take(p,'roundNext');
  }
  await take(p,'openRoundBonus');
  await p.getByText('Freiwillig: eine Ja/Nein-Frage bilden',{exact:true}).waitFor();
  for(const k of ['verb','prefix','subject','middle'])await p.locator('[data-umbau-token][data-choice='+k+']').tap();
  await take(p,'umbauCheck');
  assert.match(await p.locator('[data-umbau-feedback]').innerText(),/ans Ende/u);
  await take(p,'umbauRetry');
  for(const k of ['verb','subject','middle','prefix'])await p.locator('[data-umbau-token][data-choice='+k+']').tap();
  await take(p,'umbauCheck');await p.getByText('Ruft er mich an?',{exact:true}).last().waitFor();
  await take(p,'umbauFinish');
  await p.getByText('Beim ersten Versuch: 11 von 11 richtig · 5/5 Sterne',{exact:true}).waitFor();
  await take(p,'roundFinish');
  await nav(p,'home');await take(p,'resume');await take(p,'task');
  await answer(p);await nav(p,'home');await take(p,'resumeMixed');
  const mixedVerb=await p.locator('#content .gv-card h2').innerText();await take(p,'task');await answer(p);
  await nav(p,'home');await take(p,'resume');await p.getByText('2 von 11',{exact:true}).waitFor();
  await p.locator('#gv-settings > summary').tap();
  const dl=p.waitForEvent('download');
  await p.getByRole('button',{name:/Lernstand exportieren/}).tap();const f=await dl;
  const json=await fs.readFile(await f.path(),'utf8'),backup=JSON.parse(json);
  assert.match(f.suggestedFilename(),/^a1-verben-lernstand-\d{4}-\d{2}-\d{2}\.json$/);
  assert.equal(backup.payload.round.main.length,1);
  assert.equal(backup.payload.mixed.round.main.length,1);
  assert.notEqual(mixedVerb,'');
  const raw=()=>p.evaluate(()=>localStorage.getItem('a1-verben-guided-v15'));
  const prev=await raw(),input=p.locator('input[type=file]');
  await input.setInputFiles({name:'invalid.json',mimeType:'application/json',buffer:Buffer.from('{bad}')});
  await p.getByText('Keine gültige Sicherung dieser App. Dein Lernstand bleibt unverändert.',{exact:true}).waitFor();
  assert.equal(await raw(),prev);
  await input.setInputFiles({name:'backup.json',mimeType:'application/json',buffer:Buffer.from(json)});
  await p.getByText('Vorschau: Lernstand ersetzen',{exact:true}).waitFor();
  assert.equal(await raw(),prev);
  await p.getByRole('button',{name:/Abbrechen/}).tap();
  await p.locator('#gv-settings > summary').tap();
  await answer(p);
  const changed=await p.evaluate(()=>JSON.parse(localStorage.getItem('a1-verben-round-v16')).main.length);
  assert.equal(changed,2);
  await p.locator('#gv-settings > summary').tap();
  await input.setInputFiles({name:'backup.json',mimeType:'application/json',buffer:Buffer.from(json)});
  await p.getByText('Vorschau: Lernstand ersetzen',{exact:true}).waitFor();
  await Promise.all([p.waitForNavigation({waitUntil:'domcontentloaded'}),p.getByRole('button',{name:/Lernstand jetzt ersetzen/}).tap()]);
  await action(p,'resume').waitFor();await take(p,'resume');await p.getByText('2 von 11',{exact:true}).waitFor();
  await nav(p,'home');await take(p,'resumeMixed');await p.getByText('2 von 11',{exact:true}).waitFor();
  assert.deepEqual(errors,[]);
 }finally{await ctx.close();await b.close();server.close();}
});
