// Exact independently reviewable inverse for the new QA pass. Prior R3-R11
// tests retain their original immutable hashes and assertions. New tests
// check the actual current file, not this historical projection.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
const sha=s=>createHash('sha256').update(s).digest('hex');
const fixture=new URL('./qa-20261226-verb-level-delta.json',import.meta.url);
import {restoreBeforeContentP1} from './verb-content-p1-history.mjs';
import {restoreBeforeContentP2} from './verb-content-p2-history.mjs';
import {restoreBeforeContentP3} from './verb-content-p3-history.mjs';
export function restoreR11(raw){
 raw=restoreBeforeContentP1(restoreBeforeContentP2(restoreBeforeContentP3(raw,'levels'),'levels'),'levels');
 const fixtureRaw=readFileSync(fixture,'utf8');
 assert.equal(sha(fixtureRaw), 'e2b82da1225df9fe2cddf82742dce64c08a772187158b0fb27011cbc1539cf51');
 const manifest=JSON.parse(fixtureRaw);
 assert.equal(manifest.version,1);
 assert.equal(sha(raw),manifest.afterSha256,'actual QA bank must match reviewed current bytes');
 const bank=JSON.parse(raw);const seen=new Set();
 assert.equal(manifest.changes.length,manifest.rowCount);
 for(const change of manifest.changes){
  const row=bank.verbs[change.verb][change.level][change.index];
  assert.equal(row.id,change.id);
  const identity=[change.verb,change.level,change.id].join('/');
  assert.ok(!seen.has(identity),identity);seen.add(identity);
  for(const field of change.fields){
   assert.ok(Object.hasOwn(row,field.key),identity+'/'+field.key);
   assert.equal(sha(JSON.stringify(row[field.key])),field.newSha256,identity+'/'+field.key);
   if(field.add)delete row[field.key];else row[field.key]=field.before;
  }
 }
 // This is the independently pinned R11 byte identity present before QA.
 assert.equal(manifest.beforeSha256,'c224627d727f028f48b4a1d46ab4c1a531135e8c5e94e103d4c248d56855be3c');
 assert.equal(sha(JSON.stringify(bank)+'\n'),manifest.beforeSha256);
 return bank;
}
