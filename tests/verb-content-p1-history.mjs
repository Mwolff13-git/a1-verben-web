// Tests only: undo exactly the new Chinese leaf edits before running historic
// content gates. The shipping bytes and all older pins remain strict.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const sha=x=>createHash('sha256').update(x).digest('hex');
const raw=readFileSync(new URL('./verb-content-p1-delta.json',import.meta.url),'utf8');
assert.equal(sha(raw),'5fa90fbd7cfbadae0b4b6088c81eb3ddbe203a1856a208da66e6ab0061679111','exact content package 1 contract');
const {delta}=JSON.parse(raw);
export function restoreBeforeContentP1(candidate,scope){
 const {before,after,leaves}=delta[scope];
 assert.equal(sha(candidate),after,'exact changed corpus required');
 const obj=JSON.parse(candidate);
 for(const {path,old,new:next} of leaves){
  const row=path.slice(0,-1).reduce((x,k)=>x[k],obj), leaf=path.at(-1);
  assert.equal(row[leaf],next,path.join('/'));
  row[leaf]=old;
 }
 const previous=JSON.stringify(obj)+'\n';
 assert.equal(sha(previous),before,'exact R3 corpus identity after undo');
 return previous;
}
