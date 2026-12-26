import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync,existsSync} from 'node:fs';
import path from 'node:path';
const root=new URL('../',import.meta.url);
const fixture=JSON.parse(readFileSync(new URL('verb-r3-cache-baselines.json',import.meta.url),'utf8'));
const old=JSON.parse(readFileSync(new URL('verb-r2-cache-baselines.json',import.meta.url),'utf8'));
const p1=JSON.parse(readFileSync(new URL('verb-content-p1-cache.json',import.meta.url),'utf8'));
const p2=JSON.parse(readFileSync(new URL('verb-content-p2-cache.json',import.meta.url),'utf8'));
const p3=JSON.parse(readFileSync(new URL('verb-content-p3-cache.json',import.meta.url),'utf8'));
const p4=JSON.parse(readFileSync(new URL('verb-content-p4-cache.json',import.meta.url),'utf8'));
const current=JSON.parse(readFileSync(new URL('verb-content-p6-cache.json',import.meta.url),'utf8'));
const pattern=/(['"])(\.?\.?\/[^'"> ]+?\.js(?:\?[^'"> ]*)?)\1/g;
function graph(){
 const pending=['index.html'],seen=new Set(),incoming=new Map(),edges=[];
 while(pending.length){const src=pending.pop();if(seen.has(src))continue;seen.add(src);
  const body=readFileSync(new URL(src,root),'utf8');
  for(const m of body.matchAll(pattern)){const [file,q]=m[2].split('?',2);const target=path.posix.normalize(path.posix.join(path.posix.dirname(src),file));if(!existsSync(new URL(target,root)))continue;
   const key=target+(q?'?'+q:'');if(!incoming.has(target))incoming.set(target,new Set());incoming.get(target).add(key);edges.push({src,target});pending.push(target);
  }
 }return {seen,incoming,edges};
}
test('Content package 6 preserves R2/R3/P1/P2/P3/P4 coverage and adds one fresh exact URL across changed sources and all transitive parents',()=>{
 const {seen,incoming,edges}=graph(),required=new Set(current.requiredTargets);
 assert.equal(p1.base,'ef5d438abed6708fe23fa9f5b6cc18a2d34a754b');
 assert.equal(p1.token,'v=qa-content-p1-20261226');
 assert.equal(p2.base,'361c3343f53d04815b89a92b26f7e814e1c920eb');
 assert.equal(p2.token,'v=qa-content-p2-20261226');
 assert.equal(p3.base,'763a615ded85f8cc10cbca0d8444e23709e04ca1');
 assert.equal(p3.token,'v=qa-content-p3-20261226');
 assert.equal(p4.base,'9956cdfdc5bc73bd64a115f3b0d22cb8f0fc14f0');
 assert.equal(p4.token,'v=qa-content-p4-20261226');
 assert.equal(current.base,'1f6f40cffc3ac763c87df1fc715a7a6bb7eb11a9');
 assert.equal(current.token,'v=qa-content-p6-20261226');
 assert.equal(current.reachableSourceCount,seen.size);
 for(const p of [...current.changedSources,...fixture.requiredTargets,...p1.requiredTargets,...p2.requiredTargets,...p3.requiredTargets,...p4.requiredTargets])assert.ok(required.has(p),p+' missing from carried-forward cache closure');
 assert.equal(seen.size,fixture.reachableSourceCount);
 assert.equal(fixture.base,'fba735bf3c6878c3e156fa0faa15f49599c0dc33');
 assert.equal(fixture.token,'v=qa20261226-r3');
 assert.deepEqual(fixture.baselines.map(x=>x.commit),['02f08722c1e38aaf7f9553a30e03fc3d988fa34f','5a82ad6ab56f7311cf139eb71bde3c0607045380',fixture.base]);
 for(const p of [...fixture.changedSources,...old.requiredTargets])assert.ok(required.has(p),p+' missing in required cache closure');
 assert.ok(required.has('modules/v20-grammar-view.js'));
 assert.ok(required.has('modules/learning-ui.js'));
 for(const target of required){
  assert.deepEqual([...incoming.get(target)??[]],[target+'?'+current.token]);
  assert.ok(!current.priorP4Queries[target].includes(current.token));
  if(p4.requiredTargets.includes(target))assert.deepEqual(current.priorP4Queries[target],[p4.token]);
  if(p3.requiredTargets.includes(target))assert.deepEqual(p4.priorP3Queries[target],[p3.token]);
  if(p2.requiredTargets.includes(target))assert.deepEqual(p3.priorP2Queries[target],[p2.token]);
  if(p1.requiredTargets.includes(target))assert.deepEqual(p2.priorP1Queries[target],[p1.token]);
  for(const baseline of fixture.baselines){const row=baseline.targets[target];if(!row)continue;assert.match(row.blob,/^[a-f0-9]{40}$/);assert.ok(!row.urls.includes(target+'?'+current.token));}
 }
 for(const {src,target} of edges)if(required.has(target)&&src!=='index.html')assert.ok(required.has(src),src+' stale ancestor');
});
test('Exact standalone module identity provides actual progress and grammar exports',async()=>{
 const u='?'+current.token;
 const p=await import(new URL('modules/v18-progress-store.js'+u,root));
 const g=await import(new URL('modules/v20-grammar-view.js'+u,root));
 assert.equal(typeof p.createProgressTransfer,'function');assert.equal(typeof p.ordinaryProgressReadable,'function');assert.equal(typeof g.renderLesson,'function');
});
