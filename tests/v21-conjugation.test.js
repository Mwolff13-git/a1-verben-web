
import test from 'node:test';
import assert from 'node:assert/strict';
import {audioKeyFor,exactTableAudio,conjugationRows,tableInventory} from '../modules/v21-conjugation.js';
const v={id:'treffen',de:'(sich) treffen',zh:'见面',forms:['treffe','triffst','trifft','treffen','trefft','treffen'],showForms:['treffe mich','triffst dich','trifft sich','treffen uns','trefft euch','treffen sich'],reflexive:true};
const audioNames=['Sie','du triffst dich','dich','Triffst','Weg','treffen'];
const hasAudio=x=>audioNames.includes(x);
test('token inventory separates roles and excludes punctuation and unavailable forms',()=>{
 assert.equal(tableInventory([v]).length,17);
 assert.equal(audioKeyFor('Sie'),'sie');
 assert.equal(exactTableAudio('triffst',hasAudio,audioNames),'Triffst');
 assert.equal(exactTableAudio('trefft',hasAudio,audioNames),'');
 assert.equal(exactTableAudio('weg',hasAudio,audioNames),'');
 const mark=conjugationRows(v,{highlightRows:[1,2]},{esc:x=>x,hasAudio,audioNames});
 assert.match(mark,/data-spoken="triffst" data-exact-audio="Triffst"[^>]*><mark>triffst<\/mark>/);
 assert.equal((mark.match(/data-spoken="sie"/g)||[]).length,2);
 assert.match(mark,/她（单数）/);
 assert.match(mark,/他们／她们（复数）/);
 assert.match(mark,/您／您几位/);
 assert.match(mark,/data-spoken="du triffst dich"/);
 assert.doesNotMatch(mark,/data-spoken="trefft" data-exact-audio="treffen"/);
});
