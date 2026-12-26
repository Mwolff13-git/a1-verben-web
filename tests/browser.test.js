import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright');
const dir=process.cwd(),root='/a1-verben-web/';
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.mp3':'audio/mpeg','.wav':'audio/wav','.txt':'text/plain; charset=utf-8'};
const server=http.createServer(async (req,res)=>{
 try {
  const url=new URL(req.url,'http://127.0.0.1');
  if(url.pathname==='/prior'){res.writeHead(200,{'Content-Type':'text/html'}).end('<h1>Prior neutral page</h1>');return;}
  const name=decodeURIComponent(url.pathname);
  if(!name.startsWith(root))throw Error('route');
  const p=path.resolve(dir,name.slice(root.length)||'index.html');
  if(!p.startsWith(dir+path.sep))throw Error('path');
  const b=await fs.readFile(p);res.writeHead(200,{'Content-Type':mime[path.extname(p)]||'application/octet-stream','Content-Length':b.length}).end(b);
 }catch{res.writeHead(404).end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const local='http://127.0.0.1:'+server.address().port, browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||undefined});
const P=(p,k)=>p.locator('#content '+k);
const go=(p,k)=>P(p,'[data-action='+k+']').first().click();
let errors=[],external=[];
const data=JSON.parse(await fs.readFile('data/v16-practice.json','utf8'));
const plus=JSON.parse(await fs.readFile('data/verb-vertiefung-v1.json','utf8'));
async function choosePlus(p,id){
 for(const item of plus.find(row=>row.verbId===id).items){
  const options=P(p,'[data-action=roundAnswer]');
  const i=(await options.allTextContents()).indexOf(item.choices[item.key]);
  assert.ok(i>=0);
  await options.nth(i).tap();await go(p,'roundNext');
 }
}
async function open(width,setup=null){
 const c=await browser.newContext({viewport:{width,height:850},hasTouch:true,isMobile:true});
 const p=await c.newPage();
 p.on('pageerror',e=>errors.push(e.message));
 p.on('request',r=>{if(!r.url().startsWith(local)&&!r.url().startsWith('blob:'))external.push(r.url());});
 if(setup)await p.addInitScript(d=>{if(!localStorage.getItem(d.key))localStorage.setItem(d.key,JSON.stringify(d.value));},setup);
 await p.addInitScript(()=>{
  window.myPlayed=[];window.myTts=0;
  const Native=window.Audio;
  if(window.speechSynthesis)window.speechSynthesis.speak=()=>{window.myTts++;throw Error('unexpected device speech');};
  window.Audio=new Proxy(Native,{construct(target,args){
   const a=Reflect.construct(target,args),v={url:a.src};window.myPlayed.push(v);
   for(const key of ['playing','ended','error'])a.addEventListener(key,()=>{v[key]=true;v.time=a.currentTime;v.duration=a.duration;});
   return a;
  }});
 });
 await p.goto(local+'/prior');await p.goto(local+root);await P(p,'[data-action=resume]').waitFor();
 return {p,c};
}
const nav=(p,k)=>p.locator('.gv-nav [data-action='+k+']');
const current=async(p,k)=>assert.equal(await nav(p,k).getAttribute('aria-current'),'page');
async function choose(p,id){
 await P(p,'#gv-query').fill(id);
 const b=P(p,'button[data-verb]').filter({has:p.getByText(id,{exact:true})});
 assert.equal(await b.count(),1);
 await b.click();
}
async function assertEnded(p,leaf){
 await p.waitForFunction(leaf=>window.myPlayed.some(v=>v.url.endsWith(leaf)&&v.ended&&v.duration>0&&v.time>=v.duration-0.1),leaf,{timeout:10000});
}
try{
 await test('responsive course design: four fixed tabs, real start, settings and category routes',async()=>{
  for(const width of [320,390,1280]){
   const {p,c}=await open(width);
   try{
    const visible=p.locator('.gv-nav button');
    assert.equal(await visible.count(),4);
    assert.equal(await p.locator('.tabs:visible').count(),0);
    assert.equal(await p.locator('.gv-design-hero progress').count(),0);
    assert.match(await P(p,'[data-action=resume]').innerText(),/Mit der Verbkarte starten/);
    await current(p,'home');
    const rects=await visible.evaluateAll(buttons=>buttons.map(b=>{const r=b.getBoundingClientRect();return {w:r.width,h:r.height,x:r.x,right:r.right,bottom:r.bottom};}));
    assert(rects.every(r=>r.w>=44&&r.h>=44&&r.x>=0&&r.right<=width+1&&r.bottom<=851),JSON.stringify(rects));
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    await nav(p,'progress').focus();
    await p.keyboard.press('Enter');
    await current(p,'progress');
    await P(p,'.gv-design-progress').waitFor();
    await go(p,'settings');
    assert.equal(await p.locator('#gv-settings').evaluate(e=>e.open),true);
    assert.equal(await p.getByRole('button',{name:/Lernstand exportieren/}).count(),1);
    assert.equal(await p.getByRole('button',{name:/Lernstand importieren/}).count(),1);
    await p.keyboard.press('Escape');
    assert.equal(await p.locator('#gv-settings').evaluate(e=>e.open),false);
    await go(p,'overviewReview');
    assert.equal(await P(p,'#gv-progress').inputValue(),'review');
    assert.match(await P(p,'#gv-results').innerText(),/Noch keine Verben zum Wiederholen/);
    await p.evaluate(()=>history.back());
    await P(p,'.gv-design-progress').waitFor();
    await current(p,'progress');
    await nav(p,'home').click();
    await go(p,'overviewAll');
    assert.equal(await P(p,'[data-action=launch]').count(),152);
    await P(p,'[data-verb=sein]').click();
    assert.match(await P(p,'.gv-card .gv-performance').innerText(),/Noch nicht bewertet/);
    assert.equal(await P(p,'.gv-card table tbody tr').count(),6);
    assert.equal(await P(p,'.gv-card [data-repeat-pin]').count(),1);
    const cta=P(p,'[data-action=task]');
    assert.match(await cta.innerText(),/11 Aufgaben starten/);
    await cta.scrollIntoViewIfNeeded();
    const tappable=await cta.evaluate(b=>{const r=b.getBoundingClientRect();return b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));});
    assert(tappable,'fixed nav obscures primary card action at '+width);
    await cta.click();
    await P(p,'.gv-round-progress').waitFor();
    assert.match(await P(p,'.gv-round-progress').innerText(),/1 von 11/);
   }finally{await c.close();}
  }
 });
 await test('mobile V16: direct title audio, six rows, inline tip position and no overflow',async()=>{
  const {p,c}=await open(320);
  try{
   await nav(p,'overview').click();await P(p,'#gv-query').fill('bezahlst');
   await P(p,'button[data-verb=bezahlen]').click();await current(p,'overview');
   assert.equal(await P(p,'.gv-conjugation tbody tr').count(),6);
   assert.equal(await P(p,'.gv-card > .gv-audio').count(),0);
   await P(p,'.gv-verb-head').tap();
   if(process.env.V16_REAL_AUDIO==='1')await assertEnded(p,'eca358bc9099fd0600ad281f.mp3');
   else await p.waitForFunction(()=>window.myPlayed.length>0);
   await go(p,'backList');await P(p,'#gv-query').waitFor();
   await choose(p,'aufstehen');
   const one=P(p,'.gv-word').first();await one.tap();
   const help=P(p,'.gv-word-tip');assert.equal(await help.count(),1);
   assert.equal(await one.getAttribute('aria-expanded'),'true');
   const a=await one.boundingBox(),b=await help.boundingBox();assert(a&&b&&b.y>=a.y+a.height-1&&b.y<a.y+a.height+26);
   assert(b.x>=0&&b.x+b.width<=321);
   await p.keyboard.press('Escape');assert.equal(await help.count(),0);
   await p.evaluate(()=>document.documentElement.style.fontSize='200%');
   await P(p,'.gv-word').first().tap();
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   await p.evaluate(()=>document.documentElement.style.fontSize='');
   await go(p,'backList');await P(p,'#gv-query').waitFor();await choose(p,'essen');
   const rice=P(p,'.gv-word[data-spoken=Reis]').first();await rice.tap();
   assert.match(await P(p,'.gv-word-tip').innerText(),/Reis.*米饭/su);
   if(process.env.V16_REAL_AUDIO==='1')await assertEnded(p,'037722e244d12a8bcba04d6c.mp3');
   assert.equal(await p.evaluate(()=>window.myTts),0);
  }finally{await c.close();}
 });
 await test('320px: filtered free navigation, focus restoration, real back/forward and no history trap',async()=>{
  const {p,c}=await open(320,{key:'a1-verben-v2',value:{sein:true}});
  try{
   assert.equal(await p.locator('#counter').innerText(),'1 / 152');
   await nav(p,'overview').click();await P(p,'#gv-query').fill('bezahlst');
   await P(p,'button[data-verb=bezahlen]').click();await current(p,'overview');
   await go(p,'task');await P(p,'.gv-round-progress').waitFor();
   await p.evaluate(()=>history.back());await P(p,'.gv-verb-head').waitFor();await current(p,'overview');
   await p.evaluate(()=>history.back());await P(p,'#gv-query').waitFor();
   assert.equal(await P(p,'#gv-query').inputValue(),'bezahlst');
   await p.waitForFunction(()=>document.activeElement?.dataset.verb==='bezahlen');
   await p.evaluate(()=>history.forward());await P(p,'.gv-verb-head').waitFor();
   await p.evaluate(()=>history.forward());await P(p,'.gv-round-progress').waitFor();
   await go(p,'backList');await P(p,'#gv-query').waitFor();await p.waitForFunction(()=>document.activeElement?.dataset.verb==='bezahlen');
   assert.equal(await P(p,'#gv-query').inputValue(),'bezahlst');
   await p.evaluate(()=>history.back());await P(p,'[data-action=resume]').waitFor();
   await p.evaluate(()=>history.back());await p.waitForURL(local+'/prior');
  }finally{await c.close();}
 });
 await test('390px guided six gaps and five advanced tasks, saved mid-round, fresh repeat and next verb',async()=>{
  const {p,c}=await open(390);
  const rounds=data.verbs.sein.round;
  try{
   await go(p,'resume');assert.equal(await P(p,'.gv-verb-head').getAttribute('data-spoken'),'sein');
   await go(p,'task');
   for(let i=0;i<6;i++){
    assert.match(await P(p,'.gv-round-progress').innerText(),new RegExp((i+1)+' von 11'));
    assert.equal(await P(p,'.gv-task').innerText(),rounds[i].de);
    const labels=await P(p,'[data-action=roundAnswer]').allTextContents();
    const value=i===1?labels.find(x=>x!==rounds[i].answer):rounds[i].answer;
    await P(p,'[data-action=roundAnswer]').filter({hasText:new RegExp('^'+value+'$')}).click();
    assert.equal(await P(p,'[data-round-feedback]').count(),1);
    await go(p,'roundNext');
    if(i===2){
     await p.reload();await P(p,'[data-action=resume]').waitFor();await go(p,'resume');
    }
   }
   await choosePlus(p,'sein');
   assert.match(await P(p,'.gv-round-progress').innerText(),/1 von 1/);
   assert.equal(await P(p,'.gv-task').innerText(),rounds[1].retry.de);
   assert.notEqual(rounds[1].retry.de,rounds[1].de);
   await P(p,'[data-action=roundAnswer]').filter({hasText:new RegExp('^'+rounds[1].retry.answer+'$')}).click();
   await go(p,'roundNext');
   assert.match(await P(p,'.card').innerText(),/10 von 11 richtig/);
   await go(p,'roundFinish');
   assert.equal(await P(p,'.gv-verb-head').getAttribute('data-spoken'),'haben');
   assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('a1-verben-guided-v15')).status.sein.passed),true);
   await go(p,'skip');assert.notEqual(await p.evaluate(()=>JSON.parse(localStorage.getItem('a1-verben-guided-v15')).status.haben.passed),true);
  }finally{await c.close();}
 });
 await test('320px verb list: first-pass stars update after list practice and persist on reload',async()=>{
  const {p,c}=await open(320,{key:'a1-verben-guided-v15',value:{urlVersion:1,status:{haben:{attempted:true}},performance:{sein:0}}});
  const ratings=id=>P(p,'button[data-verb="'+id+'"] .gv-performance');
  try {
   await nav(p,'overview').tap();
   assert.equal(await P(p,'.gv-performance').count(),152);
   assert((await ratings('sein').innerText()).includes('0/5 Sterne'));
   assert.match(await ratings('haben').innerText(),/Noch nicht bewertet/);
   assert.equal(await ratings('haben').locator('.gv-stars').innerText(),'☆☆☆☆☆');
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   await choose(p,'sein');await go(p,'task');
   for(const [i,row] of data.verbs.sein.round.entries()){
    const a=P(p,'[data-action=roundAnswer]');
    const chosen=i===0?(await a.allTextContents()).find(x=>x!==row.answer):row.answer;
    await a.filter({hasText:new RegExp('^'+chosen+'$')}).tap();await go(p,'roundNext');
   }
   await choosePlus(p,'sein');
   const a=P(p,'[data-action=roundAnswer]');
   const retry=data.verbs.sein.round[0].retry.answer;
   const idx=(await a.allTextContents()).indexOf(retry);
   assert.ok(idx>=0);await a.nth(idx).tap();await go(p,'roundNext');
   await P(p,'[data-eleven-phase=done]').waitFor();
   await go(p,'roundFinish');await P(p,'#gv-query').waitFor();
   assert.equal(await ratings('sein').getAttribute('data-stars'),'5');
   assert.match(await ratings('sein').innerText(),/10 von 11 richtig/);
   await p.reload();await nav(p,'overview').tap();
   assert.match(await ratings('sein').innerText(),/10 von 11 richtig/);
  }finally{await c.close();}
 });
 await test('152 cards listed, new card samples have six rows, and legacy targeted practice reachable',async()=>{
  const {p,c}=await open(390);
  try{
   await nav(p,'overview').click();
   const ids=await P(p,'button[data-verb]').evaluateAll(list=>list.map(x=>x.dataset.verb));assert.equal(new Set(ids).size,152);
   for(const id of ['sein','abgeben','rad-fahren','weh-tun','anziehen','regnen','schlafen','möchten','zahlen']){
    await P(p,'#gv-query').fill('');
    await P(p,'button[data-verb="'+id+'"]').click();
    assert.equal(await P(p,'.gv-conjugation tbody tr').count(),6,id);
    await go(p,'backList');await P(p,'#gv-query').waitFor();
   }
   await nav(p,'practice').click();
   await P(p,'[data-action=legacy][data-mode=conj]').click();
   assert.match(await P(p,'.card').first().innerText(),/动词变位|Konjugation|Verbformen/);
   await p.evaluate(()=>history.back());await P(p,'[data-action=legacy][data-mode=conj]').waitFor();
  }finally{await c.close();}
 });
 await test('V17 mobile grammar filters, compound lookup, audio and new prompt',async()=>{
  const {p,c}=await open(320);
  try{
   await nav(p,'overview').click();
   await P(p,'#gv-grammar').selectOption('irregular');
   await P(p,'#gv-query').fill('bringen');
   assert.equal(await P(p,'button[data-verb]').count(),2);
   await P(p,'button[data-verb=bringen]').tap();
   assert.match(await P(p,'.gv-card .gv-grammar-line').innerText(),/不规则动词.*unregelmäßig/su);
   assert.match(await P(p,'.gv-form-note').innerText(),/brachte.*gebracht/su);
   await go(p,'task');await P(p,'.gv-round-progress').waitFor();
   assert.match(await P(p,'.gv-task').innerText(),/ein Glas Wasser/u);
   await P(p,'[data-action=roundAnswer]').filter({hasText:/^bringe$/u}).tap();
   assert.match(await P(p,'[data-round-feedback]').innerText(),/Richtig/);
   await go(p,'backList');await P(p,'#gv-grammar').waitFor();
   assert.equal(await P(p,'#gv-grammar').inputValue(),'irregular');
   await P(p,'#gv-query').fill('zu sein');
   await P(p,'button[data-verb=sein]').tap();
   assert.equal(await P(p,'.gv-expressions dt').count(),5);
   await go(p,'backList');await P(p,'#gv-query').waitFor();
   await P(p,'#gv-query').fill('abgeben');
   await P(p,'button[data-verb=abgeben]').tap();
   if(process.env.V17_REAL_AUDIO==='1'){
    await P(p,'.gv-verb-head').tap();
    await p.waitForFunction(()=>window.myPlayed.some(v=>v.url.endsWith('.wav')&&v.ended&&v.duration>0),null,{timeout:12000});
   }
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  }finally{await c.close();}
 });
 await test('if V17 cannot load, Safari and WeChat fallback stays visible',async()=>{
  const c=await browser.newContext({viewport:{width:320,height:850},isMobile:true,hasTouch:true});
  try{
   const p=await c.newPage();
   await p.route(url=>url.pathname.endsWith('/data/v16-practice.json'),route=>route.fulfill({status:503,body:'not ready'}));
   await p.goto(local+root);
   await p.locator('#jsWarning:visible').waitFor();
   assert.match(await p.locator('#jsWarning').innerText(),/Safari/);
   assert.equal(await P(p,'[data-action=resume]').count(),0);
  }finally{await c.close();}
 });
 assert.deepEqual(errors,[]);
 assert.deepEqual(external,[]);
}finally{await browser.close();server.close();}
