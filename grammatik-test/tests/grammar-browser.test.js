import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import {createRequire} from 'node:module';
import {groupQuestions} from '../modules/grammar-training.js';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright');
const folder=process.cwd();
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.txt':'text/plain; charset=utf-8'};
const server=http.createServer(async(req,res)=>{
 try{
  const f=path.resolve(folder,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));
  const file=f===folder?path.join(folder,'index.html'):f;
  if(!file.startsWith(folder+path.sep))throw Error('path');
  res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'}).end(await fs.readFile(file));
 }catch{if(!res.headersSent)res.writeHead(404);res.end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||undefined});
const qs=(await fs.readFile('modules/legacy.js','utf8')).match(/const grammarQuestions=\[[\s\S]+?\n\];/)[0];
const rows=groupQuestions(Function(qs+'return grammarQuestions;')()).flatMap(g=>g.items);
test('320px: Regelkarte, 36 Antworten im Gesamtdurchlauf und unveränderter Abschlusstest',async()=>{
 const ctx=await browser.newContext({viewport:{width:320,height:850},isMobile:true,hasTouch:true});
 try{
  const p=await ctx.newPage();p.setDefaultTimeout(6000);const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto('http://127.0.0.1:'+server.address().port+'/');
  await p.locator('.gv-nav [data-action=practice]').tap();
  await p.locator('[data-mode=grammar]').tap();
  const card=p.locator('#content .card').filter({has:p.getByText('Artikel: Nominativ und Akkusativ',{exact:true})});
  await card.getByRole('button',{name:/Dieses Thema üben/}).tap();
  await p.locator('#content .choices button').nth(1).tap();
  await p.locator('#content [role=status]').getByText(/ist das Subjekt/).waitFor();
  assert.match(await p.locator('#content [role=status]').innerText(),/第一格/u);
  await p.locator('#content').getByRole('button',{name:/Zur Themenwahl/}).tap();
  await p.locator('#content').getByRole('button',{name:/Alle Themen/}).tap();
  for(const item of rows){
   await p.locator('#content .choices button').nth(item.correct).click();
   await p.locator('#content [role=status] strong').getByText('Richtig',{exact:true}).waitFor();
   await p.locator('#content .grammar-next button').click();
  }
  await p.getByText('36 von 36 richtig',{exact:true}).waitFor();
  await p.evaluate(()=>{document.documentElement.style.fontSize='200%';});
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  await p.locator('.gv-nav [data-action=practice]').tap();
  await p.locator('[data-mode=test]').tap();
  assert.equal(await p.locator('#content .grammar-next').count(),0);
  assert.deepEqual(errors,[]);
 }finally{await ctx.close();await browser.close();server.close();}
});
