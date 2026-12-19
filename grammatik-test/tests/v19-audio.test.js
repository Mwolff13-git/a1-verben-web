import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import vm from 'node:vm';
const read=p=>readFileSync(new URL('../'+p,import.meta.url));
const json=p=>JSON.parse(read(p));
test('v19 adds exactly the 70 uncovered Google headwords with pinned static WAV bytes',()=>{
 const window={}; vm.runInNewContext(read('audio-manifest.js').toString(),{window});
 const map=window.A1_VERBEN_GOOGLE_AUDIO,old=json('data/v17-audio-coverage.json'),next=json('data/v19-audio-coverage.json');
 const reuse=Object.entries(json('data/v19-audio-reuse.json').reused).map(([spoken,r])=>({...r,spoken}));
 assert.equal(next.headwords,152);assert.equal(reuse.length,8);assert.equal(next.generated.length,62);
 const additions=[...reuse,...next.generated],key=k=>k.replace(/^\(sich\) /,'sich ');
 assert.deepEqual(additions.map(r=>r.spoken).sort(),old.missing.map(key).sort());
 for(const r of additions){
  assert.equal(map[r.spoken],r.path);
  assert.match(r.path,/^audio\/[0-9a-f]{24}\.wav$/);
  const bytes=read(r.path);assert.equal(bytes.length,r.bytes);
  assert.equal(bytes.subarray(0,4).toString(),'RIFF');
  assert.equal(bytes.subarray(8,12).toString(),'WAVE');
  assert.equal(createHash('sha256').update(bytes).digest('hex'),r.sha256);
 }
});
