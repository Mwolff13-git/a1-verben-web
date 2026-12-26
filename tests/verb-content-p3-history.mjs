// Invert only the independently reviewable Package 3 leaves for strict historical tests.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {restoreBeforeContentP6} from './verb-content-p6-history.mjs';
const sha=x=>createHash('sha256').update(x).digest('hex');
const raw=readFileSync(new URL('./verb-content-p3-delta.json',import.meta.url),'utf8');
assert.equal(sha(raw), 'ba0fc2e7485dc0e230d127b6fbaed9d4126ab46970d5a9f051ecd627ad22645a', 'exact package 3 delta');
const {typing,delta}=JSON.parse(raw);
export function restoreBeforeContentP3(candidate,scope){
 if(!['levels','extra'].includes(scope))return candidate;
 candidate=restoreBeforeContentP6(candidate,scope);
 const {before,after,leaves}=delta[scope];
 assert.equal(sha(candidate),after,scope+' exact Package 3 source');
 const obj=JSON.parse(candidate),seen=new Set();
 if(scope==='levels'){
  assert.equal(typing.anchors.length,616);
  for(const [verb,index,id] of typing.anchors){
   const row=obj.verbs[verb][3][index],key=verb+'/'+id;
   assert.equal(row.id,id);assert.equal(row.kind,'writing');
   assert.ok(!seen.has(key),key);seen.add(key);
   assert.equal(row.why.de,typing.next,key);row.why.de=typing.old;
  }
 }
 for(const {path,old,next,id} of leaves){
  const identity=path.join('/');
  assert.ok(!seen.has(identity),identity);seen.add(identity);
  const row=path.slice(0,-1).reduce((v,k)=>v[k],obj),key=path.at(-1);
  assert.equal(row[key],next,id+' '+identity);row[key]=old;
 }
 const prior=JSON.stringify(obj)+'\n';
 assert.equal(sha(prior),before,scope+' exactly restores accepted Package 2');
 return prior;
}
