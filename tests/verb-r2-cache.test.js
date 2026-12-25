import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync,existsSync} from 'node:fs';
import path from 'node:path';
const root=new URL('../',import.meta.url);
const fixture=JSON.parse(readFileSync(new URL('verb-r2-cache-baselines.json',import.meta.url),'utf8'));
// URL keys are path AND query. Walk only the root public page and its reachable
// production JS; the older grammatik-test/tabellen-test deployments are
// independent pages with their own modules and intentionally untouched.
function graph(){
 const pending=['index.html'],seen=new Set(),incoming=new Map();
 while(pending.length){
  const source=pending.pop();
  if(seen.has(source))continue;seen.add(source);
  const text=readFileSync(new URL(source,root),'utf8');
  for(const match of text.matchAll(/(['"])(\.?\.?\/[^'"> ]+?\.js(?:\?[^'"> ]*)?)\1/g)){
   const [pathname,query]=match[2].split('?',2);
   const target=path.posix.normalize(path.posix.join(path.posix.dirname(source),pathname));
   if(!existsSync(new URL(target,root)))continue;
   const key=target+(query?'?'+query:'');
   if(!incoming.has(target))incoming.set(target,new Set());
   incoming.get(target).add(key);pending.push(target);
  }
 }
 return incoming;
}
test('R2 standalone cache: each changed source and its transitive importers have one fresh runtime URL',()=>{
 const actual=graph(),allKeys=new Set();
 assert.equal(fixture.changedSources.length,20);
 assert.equal(fixture.requiredTargets.length,24);
 for(const target of fixture.requiredTargets){
  const current=actual.get(target);
  assert.equal(current?.size,1,target+' missing or imported under multiple module identities');
  const [key]=current;
  assert.ok(key.includes('?v='),target+' has no cache version');
  allKeys.add(key.split('?')[1]);
  for(const old of fixture.baselines){
    const preserved=old.targets[target];
    if(!preserved)continue; // not yet reached in that old release
    assert.match(preserved.blob,/^[a-f0-9]{40}$/);
    assert.ok(!preserved.urls.includes(key),old.label+' could supply cached stale '+key);
  }
 }
 assert.equal(allKeys.size,1,'changed production graph must share one consistent version token');
 // All root runtime importers of a changed module were included, not only
 // the top-level entry. This prevents a stale intermediate from requesting
 // old dependency URLs even with the newest index.
 for(const src of actual.keys()){
  const text=readFileSync(new URL(src,root),'utf8');
  for(const match of text.matchAll(/(['"])(\.?\.?\/[^'"> ]+?\.js(?:\?[^'"> ]*)?)\1/g)){
   const target=path.posix.normalize(path.posix.join(path.posix.dirname(src),match[2].split('?')[0]));
   if(fixture.requiredTargets.includes(target))assert.ok(fixture.requiredTargets.includes(src),src+' needs a fresh entry too');
  }
 }
});
test('R2 standalone cache: mixed R11/R1 cache cannot replace the new required ordinary progress export',async()=>{
 assert.deepEqual(fixture.baselines.map(x=>x.commit),['02f08722c1e38aaf7f9553a30e03fc3d988fa34f','5a82ad6ab56f7311cf139eb71bde3c0607045380']);
 const target='modules/v18-progress-store.js';
 const old=fixture.baselines.flatMap(x=>x.targets[target].urls);
 assert.ok(old.includes(target+'?v=31-levels'),'preserved old failing cache key');
 const actual=[...graph().get(target)];
 assert.equal(actual.length,1);assert.ok(!old.includes(actual[0]));
 const controller=readFileSync(new URL('modules/learning-ui.js',root),'utf8');
 const specifier=actual[0].slice('modules/'.length);
 assert.ok(controller.includes("import {createProgressTransfer,ordinaryProgressReadable} from './"+specifier+"';"));
 // Link the exact current import URL so a missing new named export also fails.
 const module=await import(new URL(actual[0],root));
 assert.equal(typeof module.ordinaryProgressReadable,'function');
 assert.equal(typeof module.createProgressTransfer,'function');
});
