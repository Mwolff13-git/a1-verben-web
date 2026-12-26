// Exact Paket 2 inverse for historical tests; verification of the shipping bytes is separate.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const sha=x=>createHash('sha256').update(x).digest('hex');
const raw=readFileSync(new URL('./verb-content-p2-delta.json',import.meta.url),'utf8');
assert.equal(sha(raw),'a08fbe9f51e4e51f3da8e1bc1081445e87ed9b54c6401e8c629e879aba741b70','exact content package 2 contract');
const {delta}=JSON.parse(raw);
export function restoreBeforeContentP2(candidate,scope){
 const {before,after,leaves,space}=delta[scope];
 assert.equal(sha(candidate),after,scope+' exact Paket 2 source');
 let historical;
 if(scope==='batch2'){
  const lines=candidate.split('\n');
  for(const {row,field,offset,old,new:next} of leaves){
   const fields=lines[row].split('|'), values=fields[field].split('§');
   assert.equal(values[offset],next);
   values[offset]=old;fields[field]=values.join('§');lines[row]=fields.join('|');
  }
  historical=lines.join('\n');
 }else{
  const obj=JSON.parse(candidate),seen=new Set();
  for(const {path,old,new:next} of leaves){
   assert.equal(path.at(-1)==='zh'||path.at(-1)==='modelZh',true);
   const identity=path.join('/');
   assert.ok(!seen.has(identity),identity);seen.add(identity);
   const entry=path.slice(0,-1).reduce((value,key)=>value[key],obj),key=path.at(-1);
   assert.equal(entry[key],next,identity);entry[key]=old;
  }
  historical=JSON.stringify(obj,null,space)+'\n';
 }
 assert.equal(sha(historical),before,scope+' exact Paket 1 bytes after inverse');
 return historical;
}
