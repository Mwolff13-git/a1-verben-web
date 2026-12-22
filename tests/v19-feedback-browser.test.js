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
const plus=JSON.parse(await fs.readFile('data/verb-vertiefung-v1.json','utf8'));
test('320px: wrong form explains the exact mismatch and reviews a different sentence',async()=>{
 const ctx=await b.newContext({viewport:{width:320,height:850},isMobile:true,hasTouch:true});
 try{
  const p=await ctx.newPage();p.setDefaultTimeout(8000);
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  const a=k=>p.locator('#content [data-action="'+k+'"]');
  const pick=x=>a('roundAnswer').filter({hasText:new RegExp('^'+x+'$','u')});
  const feedback=p.locator('[data-round-feedback]');
  await p.goto(base);await a('resume').waitFor();
  await p.locator('.gv-nav [data-action=overview]').tap();
  await p.locator('#gv-query').fill('abfliegen');
  await p.locator('#content [data-verb=abfliegen]').tap();
  await a('task').tap();
  const first=await p.locator('.gv-task').innerText();
  const wrong=(await a('roundAnswer').allTextContents()).find(x=>x!=='fliege');
  await pick(wrong).tap();
  assert.match(await feedback.innerText(),/第一人称单数.*这里应填“fliege”/u);
  assert.ok((await feedback.innerText()).includes('“'+wrong+'”'));
  assert.match(await feedback.innerText(),/同一个动词形式/u);
  assert.equal(await feedback.evaluate(el=>el===document.activeElement),true);
  await a('roundNext').tap();
  for(const x of ['fliegst','fliegt','fliegen','fliegt','fliegen']){
    await pick(x).tap();await a('roundNext').tap();
  }
  for(const row of plus.find(item=>item.verbId==='abfliegen').items){
   const options=a('roundAnswer');
   const i=(await options.allTextContents()).indexOf(row.choices[row.key]);
   assert.ok(i>=0);await options.nth(i).tap();await a('roundNext').tap();
  }
  assert.equal(await p.locator('.gv-task').innerText(),'Ich ___ am Dienstag ab.');
  assert.notEqual(await p.locator('.gv-task').innerText(),first);
  await pick('fliege').tap();await a('roundNext').tap();
  await p.getByText('Beim ersten Versuch: 10 von 11 richtig · 5/5 Sterne',{exact:true}).waitFor();
  assert.deepEqual(errors,[]);
 }finally{await ctx.close();await b.close();server.close();}
});
