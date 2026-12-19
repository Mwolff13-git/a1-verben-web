
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright');
const dir=process.cwd(),root='/a1-verben-web/';
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.mp3':'audio/mpeg','.wav':'audio/wav','.txt':'text/plain; charset=utf-8'};
const server=http.createServer(async(req,res)=>{
 try{
  const u=new URL(req.url,'http://127.0.0.1');
  if(!u.pathname.startsWith(root))throw Error();
  const f=path.resolve(dir,decodeURIComponent(u.pathname.slice(root.length))||'index.html');
  if(!f.startsWith(dir+path.sep))throw Error();
  const b=await fs.readFile(f);
  res.writeHead(200,{'Content-Type':mime[path.extname(f)],'Content-Length':b.length}).end(b);
 }catch{if(!res.headersSent)res.writeHead(404);res.end();}
});
test('320px: table tips, independent pronouns, actual isolated audio and unchanged practice',async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||undefined});
 const ctx=await browser.newContext({viewport:{width:320,height:850},isMobile:true,hasTouch:true});
 const p=await ctx.newPage();p.setDefaultTimeout(8500);
 const e=[];p.on('pageerror',x=>e.push(x.message));
 await p.addInitScript(()=>{
   window.qaMedia=[];
   const O=window.Audio;
   window.Audio=new Proxy(O,{construct(target,args){
     const a=Reflect.construct(target,args),r={src:a.src};window.qaMedia.push(r);
     a.addEventListener('ended',()=>{r.ended=true;});return a;
   }});
 });
 try{
   await p.goto('http://127.0.0.1:'+server.address().port+root);
   const nav=p.locator('.gv-nav'), rows=p.locator('.gv-conjugation tbody tr');
   const tip=p.locator('.gv-word-tip');
   async function open(id){
     await nav.locator('[data-action=overview]').tap();
     await p.locator('#gv-query').fill(id);
     await p.locator('[data-verb="'+id+'"]').tap();
     assert.equal(await rows.count(),6);
   }
   await open('treffen');
   const triffst=rows.nth(1).locator('[data-spoken="triffst"]');
   assert.equal(await triffst.locator('mark').innerText(),'triffst');
   await triffst.tap();
   assert.match(await tip.innerText(),/triffst.*见面/su);
   if(!await triffst.getAttribute('data-exact-audio'))assert.match(await tip.innerText(),/Keine Aufnahme dieser Form/);
   const a=await triffst.boundingBox(),b=await tip.boundingBox();
   assert.ok(b.y>=a.y+a.height-1&&b.x>=0&&b.x+b.width<=321);
   assert.equal(await rows.nth(2).locator('th button').count(),3);
   await rows.nth(2).locator('th [data-spoken=sie]').tap();assert.match(await tip.innerText(),/她（单数）/);
   await rows.nth(5).locator('th [data-spoken=sie]').tap();assert.match(await tip.innerText(),/他们／她们（复数）/);
   await rows.nth(5).locator('th [data-spoken=Sie]').tap();assert.match(await tip.innerText(),/您／您几位/);
   assert.equal(await tip.count(),1);
   await p.keyboard.press('Escape');assert.equal(await tip.count(),0);
   await p.evaluate(()=>document.documentElement.style.fontSize='200%');
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
   await p.evaluate(()=>document.documentElement.style.fontSize='');
   await open('anrufen');
   assert.equal(await rows.nth(0).locator('td [data-spoken=an]').count(),1);
   await open('sein');
   const bin=rows.nth(0).locator('[data-spoken=bin]'), pick=await bin.getAttribute('data-exact-audio');
   assert.ok(pick);
   const leaf=await p.evaluate(x=>window.A1_VERBEN_GOOGLE_AUDIO[x],pick);
   await bin.tap();assert.match(await tip.innerText(),/bɪn/u);
   await p.waitForFunction(n=>window.qaMedia.some(x=>x.src.endsWith(n)&&x.ended),leaf,{timeout:10000});
   await nav.locator('[data-action=practice]').tap();
   await p.locator('[data-mode=conj]').tap();assert.equal(await p.locator('.gv-table-word').count(),0);
   assert.ok(await p.locator('#content button.option').count()>1);
   assert.deepEqual(e,[]);
 }finally{await ctx.close();await browser.close();server.close();}
});
