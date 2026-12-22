import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import {createRequire} from 'node:module';
import {repeatPinKey} from '../modules/verb-repeat-pin.js';

const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(process.env.VERB_TEST_ROOT??process.cwd());
const integrated=process.env.VERB_TEST_MODE==='embedded';
const prefix=integrated?'a1-kurs:verben:':'';
const base='/preview/';
const pagePath=base+(integrated?'verben/?verb=sein':'');
const slot=id=>prefix+repeatPinKey(id);
const mime={'.js':'text/javascript','.css':'text/css','.html':'text/html','.json':'application/json','.txt':'text/plain; charset=utf-8'};
const listen=server=>new Promise(r=>server.listen(0,'127.0.0.1',r));

test('real verb pages: pin a five-star verb, repeat it, unpin across tabs, reset; embedded deep link',async()=>{
 const server=http.createServer(async(req,res)=>{
   try{
     const url=new URL(req.url,'http://127.0.0.1');
     if(!url.pathname.startsWith(base))throw Error('path');
     const relative=decodeURIComponent(url.pathname.slice(base.length));
     const file=path.resolve(root,relative+(relative===''||relative.endsWith('/')?'index.html':''));
     if(!file.startsWith(root+path.sep))throw Error('path');
     const bytes=await readFile(file);
     res.writeHead(200,{'Content-Type':mime[path.extname(file)]??'application/octet-stream'}).end(bytes);
   }catch{res.writeHead(404).end('not found');}
 });
 await listen(server);
 let browser;
 try{
   browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||undefined});
   const ctx=await browser.newContext({viewport:{width:320,height:790},isMobile:true,hasTouch:true,acceptDownloads:true});
   const origin='http://127.0.0.1:'+server.address().port;
   const p=await ctx.newPage();const second=await ctx.newPage();
   await second.setViewportSize({width:390,height:815});
   const errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   second.on('pageerror',e=>errors.push(e.message));
   await ctx.addInitScript(prefix=>{
     if(localStorage.getItem('synthetic-repeat-pin-fixture'))return;
     localStorage.setItem('synthetic-repeat-pin-fixture','1');
     localStorage.setItem(prefix+'a1-verben-guided-v15',JSON.stringify({
       urlVersion:1,cursor:null,done:{},status:{sein:{passed:true,attempted:true,seen:true}},count:0,
       review:[],reviewBlock:0,extras:{},feedback:null,performance:{sein:6}
     }));
   },prefix);
   await p.goto(origin+pagePath);
   const nav=(p,part)=>p.locator('.gv-nav [data-action="'+part+'"]');
   const box=(p,id='sein')=>p.locator('input[data-repeat-pin="'+id+'"]');
   const result=(p,id='sein')=>p.locator('button[data-action=launch][data-verb="'+id+'"]');
   const bounds=async p=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
   const select=async(p,value)=>{await nav(p,'overview').tap();await p.locator('#gv-progress').selectOption(value);};
   if(integrated)await box(p).waitFor();
   else{
     await select(p,'learned');
     assert.equal(await result(p).locator('[data-stars]').getAttribute('data-stars'),'5');
     await result(p).tap();
   }
   const label=p.locator('.gv-repeat-pin');
   assert.match(await label.innerText(),/Weiter wiederholen/u);
   assert.match(await label.innerText(),/继续复习/u);
   assert.ok((await label.boundingBox()).height>=44);
   await bounds(p);
   assert.equal(await box(p).isChecked(),false);
   await box(p).check();
   assert.match(await p.locator('#gv-repeat-pin-status').innerText(),/Manuell auf der Wiederholen-Liste/);
   assert.equal(await p.evaluate(k=>localStorage.getItem(k),slot('sein')),'review');
   await select(p,'review');
   assert.equal(await result(p).locator('[data-stars]').getAttribute('data-stars'),'5');
   await nav(p,'practice').tap();
   await p.locator('[data-action=reviewJump]').tap();
   await p.locator('.gv-card [data-gv-focus]').waitFor();
   await p.locator('#content [data-action=task]').tap();
   assert.match(await p.locator('.gv-round-progress').innerText(),/1 von 11/);
   assert.equal((await p.locator('p.verb').innerText()).trim(),'sein');
   await select(p,'review');

   await second.goto(origin+pagePath);
   if(!integrated){await select(second,'review');await result(second).tap();}
   assert.equal(await box(second).isChecked(),true);
   await bounds(second);
   await box(second).uncheck();
   assert.match(await second.locator('#gv-repeat-pin-status').innerText(),/Manuell als gelernt/);
   await result(p).waitFor({state:'hidden'});
   await p.locator('#gv-progress').selectOption('learned');
   assert.equal(await result(p).locator('[data-stars]').getAttribute('data-stars'),'5');
   await result(p).tap();
   if(integrated){
     assert.equal(await box(p).isChecked(),false);
     assert.match(await p.locator('#gv-repeat-pin-status').innerText(),/Manuell als gelernt/);
   }else{
     // Standalone list routing resumes the already-started manual round.
     // The other tab already verified the unpinned verb card; verify that the
     // change reached this tab without discarding or restarting its round.
     assert.match(await p.locator('.gv-round-progress').innerText(),/1 von 11/);
     assert.equal(await p.evaluate(k=>localStorage.getItem(k),slot('sein')),'learned');
   }

   if(!integrated){
     await p.locator('#gv-settings > summary').click();
     const exportButton=p.getByRole('button',{name:/Lernstand exportieren/});
     const [download]=await Promise.all([p.waitForEvent('download'),exportButton.click()]);
     const downloaded=await readFile(await download.path());
     const doc=JSON.parse(downloaded);
     assert.equal(doc.payload.guided.repeatPins.sein,'learned');
     assert.equal(doc.payload.guided.performance.sein,6);
     await p.locator('#gv-settings > summary').click();
   }
   if(integrated)await p.locator('.verb-progress-settings summary').click();
   p.once('dialog',d=>d.accept());
   await p.locator('#gv-settings > summary').click();
   await p.locator('#reset').click();
   await p.waitForFunction(k=>localStorage.getItem(k)===null,slot('sein'));
   await select(p,'review');
   await p.locator('#gv-count').waitFor();
   assert.equal(await result(p).count(),0);
   assert.deepEqual(errors,[]);
 }finally{await browser?.close();await new Promise(r=>server.close(r));}
});
