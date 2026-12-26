import test from 'node:test';
import vm from 'node:vm';
import {readFileSync as read} from 'node:fs';
import assert from 'node:assert/strict';
import {corpus} from '../modules/verb-data.js';
import {extendGoethe,grammarMarkup} from '../modules/v17-goethe.js';
import {restoreBeforeContentP2} from './verb-content-p2-history.mjs';
import {restoreBeforeContentP3} from './verb-content-p3-history.mjs';
const source=p=>read(new URL('../'+p,import.meta.url),'utf8');
const json=p=>JSON.parse(source(p));
test('the standalone cards show the reviewed reflexive and separable use, not unrelated word-tail constructions',()=>{
 const legacy=vm.runInNewContext('('+source('modules/legacy.js').match(/const verbs=(\[[\s\S]+?\n\]);/)[1]+')').slice(0,20);
 const base=corpus(legacy,json('data/verb-expansion.json'));
 const actual=extendGoethe(base,json('data/v17-catalogue.json'),[1,2,3,4].map(n=>source('data/v17-source/batch-'+n+'.txt')));
 const byId=new Map(actual.verbs.map(x=>[x.id,x]));
 const refl=byId.get('entschuldigen'),sep=byId.get('kennenlernen');
 assert.equal(actual.verbs.length,152);
 assert.equal(refl.reflexive,true);assert.match(refl.showForms[0],/entschuldige mich/);
 assert.match(grammarMarkup(refl,(_zh,de)=>de),/reflexiv/);
 assert.equal(sep.separable,true);assert.equal(sep.showForms[0],'lerne kennen');
 assert.match(grammarMarkup(sep,(_zh,de)=>de),/trennbar/);
 assert.equal(byId.get('rad-fahren').separable,false);
 assert.equal(byId.get('weh-tun').separable,false);
 assert.equal(byId.get('kennen').separable,false);
 assert.match(actual.entries.get('erklären').rounds[5].first.zh,/家长向孩子们解释规则/);
});
test('language-only changes leave all shipped keys, German expressions and audio identical to P1',()=>{
 for(const [scope,p] of Object.entries({levels:'verb-levels-v1.json',extra:'verb-vertiefung-v1.json',practice:'v16-practice.json',batch2:'v17-source/batch-2.txt'}))
  assert.ok(restoreBeforeContentP2(restoreBeforeContentP3(source('data/'+p),scope),scope));
});
