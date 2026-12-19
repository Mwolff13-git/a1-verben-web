import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import {createRequire} from 'node:module';
const Require=createRequire(import.meta.url);
const {chromium}=Require(process.env.PLAYWRIGHT_MODULE||'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const cwd=process.cwd(), root='/a1-verben-web/';
const audioPath='audio/12345678901234567890abcd.mp3';
const audio404=[];
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.mp3':'audio/mpeg'};
const server=http.createServer(async (req,res)=>{
 const url=new URL(req.url,'http://localhost');
 let relative=url.pathname.startsWith(root)?decodeURIComponent(url.pathname.slice(root.length)):null;
 if(relative===null||relative.split('/').includes('..')){res.writeHead(404).end();return}
 if(!relative)relative='index.html';
 if(relative===audioPath){audio404.push(req.url);res.writeHead(404).end();return;}
 try{const b=await fs.readFile(path.join(cwd,relative));res.writeHead(200,{'Content-Type':(mime[path.extname(relative)]||'text/plain')+'; charset=utf-8'}).end(b);}
 catch{res.writeHead(404).end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+server.address().port+root;
const fail=[];
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||undefined,args:['--no-sandbox']});
const main=(p,selector)=>p.locator('#content '+selector);
const click=(p,kind)=>main(p,'[data-action="'+kind+'"]').first().click();
const thought=p=>main(p,'h2').first().innerText();
const goHome=async p=>{await p.goto(origin);await main(p,'[data-action=resume]').waitFor({timeout:8000});};
async function open(width,initial=null,args={}){
 const c=await browser.newContext({viewport:{width,height:850},hasTouch:true,isMobile:true});
 const p=await c.newPage();
 p.on('pageerror',e=>fail.push(e.message));
 if(initial) await p.addInitScript(x=>{if(!localStorage.getItem(x.key))localStorage.setItem(x.key,JSON.stringify(x.value));},initial);
 await p.route('**/audio-manifest.js',r=>r.fulfill({contentType:'text/javascript',body:args.missingFile?'window.A1_VERBEN_GOOGLE_AUDIO={"bezahlen":"'+audioPath+'"};':'window.A1_VERBEN_GOOGLE_AUDIO={};'}));
 await goHome(p);return {p,c};
}
try {
await test('320px: Chinese heading, old progress, search, standalone audio and return position',async()=>{
 const {p,c}=await open(320,{key:'a1-verben-v2',value:{sein:true}});
 assert.equal(await p.locator('#counter').innerText(),'1 / 40');
 await click(p,'overview');
 await main(p,'#gv-query').fill('付款');
 assert.equal(await main(p,'button[data-verb=bezahlen]').count(),1);
 await main(p,'#gv-query').fill('bezahlst');
 assert.equal(await main(p,'button[data-verb=bezahlen]').count(),1);
 await main(p,'#gv-query').fill('去');
 assert.match(await main(p,'button[data-verb=gehen]').innerText(),/步行/);
 assert.match(await main(p,'button[data-verb=fahren]').innerText(),/乘车/);
 await main(p,'#gv-query').fill('oeffnen');
 assert.equal(await main(p,'button[data-verb="öffnen"]').count(),1);
 await main(p,'#gv-query').fill('bezahlst');
 const speaker=main(p,'.gv-result [data-action=audio]');
 const size=await speaker.boundingBox();assert(size.width>=44&&size.height>=44);
 await speaker.click();
 assert.match(await p.locator('#mediaStatus').innerText(),/尚不可用/);
 await main(p,'[data-verb=bezahlen]').click();
 assert.equal(await thought(p),'bezahlen');
 await click(p,'task');
 assert.equal(await main(p,'.gv-task').innerText(),'Du ___ den Kaffee.');
 assert.equal(await main(p,'[data-action=audio]').count(),0);
 await main(p,'[data-action=answer]').filter({hasText:/^bezahlt$/}).click();
 assert.match(await main(p,'.feedback').innerText(),/er\/sie\/es/);
 assert.equal(await main(p,'[data-action=audio]').count(),0);
 await click(p,'reveal');
 assert.match(await main(p,'.tip').innerText(),/bezahlst/);
 await click(p,'retry');await main(p,'[data-action=answer]').filter({hasText:/^bezahlen$/}).click();
 assert.match(await main(p,'.feedback').innerText(),/原形/);
 await click(p,'backList');
 assert.equal(await main(p,'#gv-query').inputValue(),'bezahlst');
 assert.equal(await main(p,'[data-verb=bezahlen]').count(),1);
 await p.evaluate(()=>document.documentElement.style.fontSize='200%');
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 await c.close();
});
await test('390px: card/task checkpoint, wrong+retry, skip is not mastered, bounded recall after three',async()=>{
 const {p,c}=await open(390);
 await click(p,'resume');assert.equal(await thought(p),'sein');
 await click(p,'task');
 await goHome(p);await click(p,'resume');
 assert.match(await thought(p),/练习/);
 assert.match(await main(p,'.gv-task').innerText(),/Du ___ heute früh hier/);
 await click(p,'skip');
 assert.equal(await thought(p),'haben');
 await click(p,'task');await main(p,'[data-action=answer]').filter({hasText:/^haben$/}).click();await click(p,'next');
 assert.equal(await thought(p),'heißen');
 await click(p,'task');await main(p,'[data-action=answer]').filter({hasText:/^heißt$/}).click();await click(p,'next');
 assert.match(await thought(p),/复习/);
 const x=await p.evaluate(()=>JSON.parse(localStorage.getItem('a1-verben-guided-v15')));
 assert.equal(x.cursor.id,'sein');assert.notEqual(x.status.sein.passed,true);
 await click(p,'skip');assert.equal(await thought(p),'kommen');
 await p.reload();await main(p,'[data-action=resume]').waitFor();await click(p,'resume');assert.equal(await thought(p),'kommen');
 await c.close();
});
await test('390px: pilot four matched tasks, contrast, deferred dialogue/menu, generic audio and no transcript at first',async()=>{
 const {p,c}=await open(390,{key:'a1-verben-guided-v15',value:{urlVersion:1,cursor:{kind:'card',id:'bestellen'}}});
 await click(p,'resume');
 for(const [v,a] of [['bestellen','bestellst'],['bezahlen','bezahlst'],['kosten','kostet'],['suchen','suchen']]){
   assert.equal(await thought(p),v);await click(p,'task');
   const b=main(p,'[data-action=answer]').filter({hasText:new RegExp('^'+a+'$')});
   if(!await b.count())await main(p,'[data-action=answer]').first().click();else await b.click();
   await click(p,'next');
 }
 assert.match(await thought(p),/辨别/);
 await main(p,'[data-action=extraAnswer]').filter({hasText:/^bezahlen$/}).click();await click(p,'finishExtra');
 assert.match(await thought(p),/迷你对话/);
 const first=main(p,'[data-action=audio]').first();
 assert.match(await first.getAttribute('aria-label'),/^播放第 1 句/);
 assert.doesNotMatch(await first.getAttribute('aria-label'),/Guten Tag/);
 assert.equal(await main(p,'details').evaluate(x=>x.open),false);
 await click(p,'finishExtra');
 assert.equal(await thought(p),'fragen');
 await p.locator('.gv-nav [data-action=practice]').click();
 const retry=main(p,'[data-action=retryExtra]').first();assert.equal(await retry.count(),1);await retry.click();
 await main(p,'[data-action=extraAnswer]').filter({hasText:/Sechs Euro/}).click();
 assert.match(await main(p,'.feedback').innerText(),/正确/);
 await click(p,'finishExtra');assert.equal(await main(p,'[data-action=retryExtra]').count(),0);
 await c.close();
});
await test('No unsafe audio fallback; wrong independent test response is not revealed until end',async()=>{
 const {p,c}=await open(390,{key:'a1-verben-v2',value:{sein:true}},{missingFile:true});
 await click(p,'overview');await main(p,'#gv-query').fill('bezahlst');await click(p,'audio');
 await p.waitForFunction(()=>document.querySelector('#mediaStatus').textContent.includes('无法播放'));
 assert(audio404.includes(root+audioPath));
 await p.locator('.gv-nav [data-action=practice]').click();
 await main(p,'[data-mode=test]').click();
 const firstHead=await main(p,'small').first().innerText();assert.match(firstHead,/1 \/ 1/);
 const opts=main(p,'.option');assert((await opts.count())>=2);await opts.first().click();
 assert.match(await p.locator('#feedback').innerText(),/答案已记录/);
 assert.equal(await main(p,'.correct,.wrong,[data-spoken]').count(),0);
 await p.locator('#advance').click();
 assert.match(await thought(p),/完成/);
 await c.close();
});
assert.deepEqual(fail,[]);
}finally{await browser.close();await new Promise(r=>server.close(r));}
