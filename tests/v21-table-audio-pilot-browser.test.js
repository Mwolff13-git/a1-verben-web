
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright');
const dir=process.cwd(),prefix='/a1-verben-web/tabellen-test/';
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.wav':'audio/wav','.mp3':'audio/mpeg','.txt':'text/plain; charset=utf-8'};
const server=http.createServer(async(req,res)=>{
 try{
  const u=new URL(req.url,'http://localhost');
  if(!u.pathname.startsWith(prefix))throw Error();
  const f=path.resolve(dir,decodeURIComponent(u.pathname.slice(prefix.length))||'index.html');
  if(!f.startsWith(dir+path.sep))throw Error();
  const bytes=await fs.readFile(f);
  res.writeHead(200,{'Content-Type':mime[path.extname(f)],'Content-Length':bytes.length}).end(bytes);
 }catch{if(!res.headersSent)res.writeHead(404);res.end();}
});
test('exact individual and independent phrase recordings for all three mobile table pilot examples',async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||undefined});
 try{
  const p=await b.newPage({viewport:{width:320,height:810},isMobile:true,hasTouch:true});
  p.setDefaultTimeout(10000);
  const go=process.env.V21_PILOT_LIVE||'http://127.0.0.1:'+server.address().port+prefix;
  await p.addInitScript(()=>{
    window.mediaSeen=[];
    window.Audio=new Proxy(window.Audio,{construct(target,args){
      const a=Reflect.construct(target,args);const entry={src:a.src,ended:false};window.mediaSeen.push(entry);
      a.addEventListener('ended',()=>{entry.ended=true});return a;
    }});
  });
  await p.goto(go);
  async function run(verb,form,phrase){
    await p.locator('.gv-nav [data-action=overview]').tap();
    await p.locator('#gv-query').fill(verb);
    await p.locator('[data-verb="'+verb+'"]').tap();
    const tokens=p.locator('.gv-conjugation .gv-table-word');
    const count=await tokens.count();
    assert.ok(count>=14);
    assert.equal(await tokens.locator('xpath=self::*[@data-exact-audio!=""]').count(),count);
    const formButton=tokens.locator('xpath=self::*[@data-spoken="'+form+'"]').first();
    const row=p.getByRole('button',{name:new RegExp('^'+phrase+' anhören')});
    for(const [which,term] of [[formButton,form],[row,phrase]]){
      const path=await p.evaluate(s=>window.A1_VERBEN_GOOGLE_AUDIO[s],term);
      assert.ok(path);
      const offset=await p.evaluate(()=>window.mediaSeen.length);
      await which.tap();
      await p.waitForFunction(({offset,path})=>window.mediaSeen.slice(offset).some(m=>m.src.endsWith(path)&&m.ended),{offset,path});
    }
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  }
  await run('treffen','triffst','du triffst dich');
  await run('anrufen','rufst','du rufst an');
  await run('sein','seid','ihr seid');
 }finally{await b.close();server.close();}
});
