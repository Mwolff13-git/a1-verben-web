import test from 'node:test';
import assert from 'node:assert/strict';
import {homeDueMarkup,progressInsightsMarkup} from '../modules/verb-insight-ui.js';
import {createVerbInsights,INSIGHTS_KEY} from '../modules/verb-insights-store.js';

test('an accepted review record at the end of year 9999 renders without a false date or due action',()=>{
 const verb={id:'sein',de:'sein',zh:'是',group:'grundlagen'};
 const groups=[{id:'grundlagen',de:'Grundlagen',zh:'共同基础'}];
 const data=new Map(), storage={getItem:key=>data.get(key)??null,setItem:(key,value)=>data.set(key,value)};
 const insights=createVerbInsights({storage,verbs:[verb],groups,clock:()=>new Date('9999-12-31T12:00:00.000Z')});
 const imported=insights.validate({version:1,cutoff:null,rounds:[],schedule:{sein:[['9999-12-31',true]]}});
 assert.ok(imported,'valid date in an imported backup');
 storage.setItem(...insights.importedWrite(imported));
 assert.ok(data.has(INSIGHTS_KEY));
 const current=insights.summary(()=> 'learned',new Date(2026,11,22));
 assert.equal(current.scheduled[0].dueDay,null);
 assert.equal(current.due.length,0);
 const output=progressInsightsMarkup(current,new Map([[verb.id,verb]]),[]);
 assert.match(output,/Kein darstellbarer Wiederholungstermin/u);
 assert.match(output,/无法显示复习日期/u);
 assert.doesNotMatch(output,/data-action="insightDue"|Nächste Wiederholung:|9999/u);
 assert.equal(homeDueMarkup(current.due),'');
});
