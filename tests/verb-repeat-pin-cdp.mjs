#!/usr/bin/env node
// Node 22+ and Chromium/Edge, no dependencies or real user profile:
// EDGE_PATH=/path/to/edge node tests/verb-repeat-pin-cdp.mjs /path/to/site [--embedded]
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import * as fs from 'node:fs/promises';
import {createServer} from 'node:http';
import os from 'node:os';
import path from 'node:path';
import {setTimeout as delay} from 'node:timers/promises';

const dir=path.resolve(process.argv[2]??'.');
const integrated=process.argv.includes('--embedded');
const executable=process.env.EDGE_PATH??process.env.CHROMIUM??(process.platform==='win32'?
 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe':'chromium');
const base=integrated?'/deutsch-a1-kurs-web/':'/a1-verben-web/';
const keyPrefix=integrated?'a1-kurs:verben:':'';
const slot=keyPrefix+'a1-verben-repeat-pin-v1:sein';
const guided=keyPrefix+'a1-verben-guided-v15';
const Q=JSON.stringify;
const query=s=>'document.querySelector('+Q(s)+')';
const nav=x=>'.gv-nav [data-action="'+x+'"]';
const result='button[data-action=launch][data-verb=sein]';
const box='input[data-repeat-pin=sein]';
const label='.gv-repeat-pin';
const details='#gv-repeat-pin-status';
const filter='#gv-progress';
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8',
 '.css':'text/css','.json':'application/json','.txt':'text/plain; charset=utf-8'};
assert.equal(typeof WebSocket,'function','Node 22+ with WebSocket required');
const profile=await fs.mkdtemp(path.join(os.tmpdir(),'verben-repeat-cdp-'));
const server=createServer(async(req,res)=>{
 try{
  const url=new URL(req.url,'http://127.0.0.1');
  if(url.pathname===base+'fixture')return res.writeHead(200,{'Content-Type':mime['.html']}).end('<!doctype html><title>Disposable test origin</title>');
  if(!url.pathname.startsWith(base))throw Error('path');
  const rel=decodeURIComponent(url.pathname.slice(base.length));
  const f=path.resolve(dir,(!rel||rel.endsWith('/'))?rel+'index.html':rel);
  if(!f.startsWith(dir+path.sep))throw Error('path');
  const bytes=await fs.readFile(f);
  res.writeHead(200,{'Content-Type':mime[path.extname(f)]??'application/octet-stream','Cache-Control':'no-store'}).end(bytes);
 }catch{if(!res.headersSent)res.writeHead(404);res.end();}
});
let browser,ws;
try{
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve);});
 const home='http://127.0.0.1:'+server.address().port+base;
 browser=spawn(executable,['--headless=new','--disable-gpu','--no-first-run','--disable-extensions',
  '--disable-background-networking','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],
  {stdio:['ignore','ignore','pipe'],windowsHide:true});
 let launchError,stderr='';
 browser.once('error',e=>{launchError=e;});
 browser.stderr.on('data',c=>{stderr=(stderr+String(c)).slice(-1250);});
 let target;
 for(let i=0;i<120&&!target;i++){
  if(launchError)throw Error('Edge/Chromium executable unavailable: '+executable,{cause:launchError});
  if(browser.exitCode!==null)throw Error('Browser exited '+browser.exitCode+': '+stderr);
  try{
   const [port]=(await fs.readFile(path.join(profile,'DevToolsActivePort'),'utf8')).split(/\r?\n/);
   target=(await (await fetch('http://127.0.0.1:'+port+'/json/list',{signal:AbortSignal.timeout(1000)})).json()).find(t=>t.type==='page');
  }catch{}
  if(!target)await delay(100);
 }
 assert.ok(target,'No browser CDP target: '+stderr);
 ws=new WebSocket(target.webSocketDebuggerUrl);
 await new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>reject(Error('CDP connection timeout')),5000);
  ws.addEventListener('open',()=>{clearTimeout(timer);resolve();},{once:true});
  ws.addEventListener('error',e=>{clearTimeout(timer);reject(e);},{once:true});
 });
 let seq=0, dialogMessage;
 const pending=new Map(), errors=[];
 ws.addEventListener('message',e=>{
  const m=JSON.parse(e.data);
  if(pending.has(m.id)){
   const {resolve,reject,timer}=pending.get(m.id);
   pending.delete(m.id);clearTimeout(timer);
   if(m.error)reject(Error(JSON.stringify(m.error)));else resolve(m.result);
  }
  if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.exception?.description??m.params.exceptionDetails.text);
  if(m.method==='Page.javascriptDialogOpening'){
   dialogMessage=m.params.message;
   void cdp('Page.handleJavaScriptDialog',{accept:true}).catch(error=>errors.push(String(error)));
  }
 });
 const cdp=(method,params={})=>new Promise((resolve,reject)=>{
  const id=++seq;
  pending.set(id,{resolve,reject,timer:setTimeout(()=>{pending.delete(id);reject(Error('CDP '+method+' timeout'));},10000)});
  ws.send(Q({id,method,params}));
 });
 const ev=async expression=>{
  const r=await cdp('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true,userGesture:true});
  if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description??r.exceptionDetails.text);
  return r.result.value;
 };
 async function waitFor(expression,message){
  const end=Date.now()+12000;
  let last;
  while(Date.now()<end){
   try{if(await ev(expression))return;}catch(e){last=e.message;}
   await delay(70);
  }
  assert.fail(message+(last?' ('+last+')':''));
 }
 async function visit(relative,check){
  const nav=await cdp('Page.navigate',{url:home+relative});
  assert.ok(!nav.errorText,nav.errorText);
  await waitFor('location.href==='+Q(home+relative)+'&&document.readyState!=="loading"'+(check?'&&('+check+')':''),'page not ready: '+relative);
 }
 async function width(w){
  await cdp('Emulation.setDeviceMetricsOverride',{width:w,height:800,deviceScaleFactor:1,mobile:true});
  await cdp('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:2});
 }
 async function click(s){
  await waitFor('!!'+query(s),'missing '+s);
  await ev(query(s)+'.click()');
 }
 async function tapLabel(){
  await waitFor('!!'+query(label),'missing touch target');
  const rect=await ev(`(()=>{const n=${query(label)};n.scrollIntoView({block:'center',behavior:'instant'});
   const r=n.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2,height:r.height};})()`);
  assert.ok(rect.height>=44,'44 px minimum touch target');
  await cdp('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:rect.x,y:rect.y}]});
  await cdp('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 }
 async function list(value,present=true){
  await click(nav('overview'));
  await waitFor('!!'+query(filter),'missing progress filter');
  await ev(query(filter)+'.value='+Q(value)+';'+query(filter)+".dispatchEvent(new Event('change',{bubbles:true}));");
  const star=query(result+' [data-stars]');
  await waitFor(present?star+"?.getAttribute('data-stars')==='5'":'!'+query(result),
   'expected '+(present?'five-star ':'no ')+'sein in '+value);
 }
 const entry=suffix=>integrated?'verben/?verb=sein&test='+suffix:'?test='+suffix;
 const ready='!!'+query(nav('overview'));
 const persisted=value=>'localStorage.getItem('+Q(slot)+')==='+Q(value);
 async function openCard(suffix,listFilter){
  await visit(entry(suffix),ready);
  if(!integrated){await list(listFilter);await click(result);}
  await waitFor('!!'+query(box),'verb card did not open');
  assert.match(await ev(query(label)+'.textContent'),/Weiter wiederholen/);
  assert.match(await ev(query(label)+'.textContent'),/继续复习/);
  assert.ok(await ev('document.documentElement.scrollWidth<=innerWidth+2'),'horizontal overflow');
 }
 await cdp('Runtime.enable');
 await cdp('Page.enable');
 await width(320);
 await visit('fixture');
 const fixture={urlVersion:1,cursor:null,done:{},status:{sein:{passed:true,attempted:true,seen:true}},
  count:0,review:[],reviewBlock:0,extras:{},feedback:null,performance:{sein:6}};
 await ev('localStorage.setItem('+Q(guided)+','+Q(Q(fixture))+')');
 await openCard('fresh','learned');
 assert.equal(await ev(query(box)+'.checked'),false);
 await tapLabel();
 await waitFor(persisted('review')+'&&'+query(details)+"?.textContent.includes('Manuell auf der Wiederholen-Liste')",'check did not save');
 await list('review');
 await click(nav('practice'));
 await click('[data-action=reviewJump]');
 await waitFor(query('.gv-card [data-gv-focus]')+'!=null','targeted repetition card did not open');
 await click('#content [data-action=task]');
 await waitFor(query('.gv-round-progress')+"?.textContent.includes('1 von 11')",'targeted repetition did not start');
 assert.equal((await ev(query('p.verb')+'.textContent')).trim(),'sein');
 console.log('PASS 320 px: mark by native touch, keep 5 stars, targeted repetition');
 await width(390);
 await openCard('new-document','review');
 assert.equal(await ev(query(box)+'.checked'),true);
 await tapLabel();
 await waitFor(persisted('learned')+'&&'+query(details)+"?.textContent.includes('Manuell als gelernt')",'uncheck did not save');
 await list('review',false);
 await list('learned');
 await openCard('unmarked','learned');
 assert.equal(await ev(query(box)+'.checked'),false);
 assert.match(await ev(query(details)+'.textContent'),/Manuell als gelernt/);
 assert.equal(await ev('JSON.parse(localStorage.getItem('+Q(guided)+')).performance.sein'),6);
 console.log('PASS 390 px: reload, uncheck by native touch, manual learned and 5 stars persist');
 if(integrated)await click('.verb-progress-settings summary');
 if(!integrated&&await ev("Boolean(document.querySelector('#gv-settings > summary'))"))await click('#gv-settings > summary');
 await click('#reset');
 await waitFor(persisted(null),'reset did not clear mark');
 assert.ok(dialogMessage,'missing destructive-action confirmation in disposable profile');
 assert.deepEqual(errors,[]);
 console.log('PASS reset and no uncaught page errors');
}finally{
 ws?.close();
 browser?.kill();
 if(browser?.pid&&browser.exitCode===null)await Promise.race([new Promise(r=>browser.once('exit',r)),delay(2600)]);
 server.closeAllConnections?.();
 if(server.listening)await new Promise(r=>server.close(r));
 await fs.rm(profile,{recursive:true,force:true,maxRetries:4,retryDelay:300}).catch(()=>{});
}
