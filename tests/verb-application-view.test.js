import test from 'node:test';
import assert from 'node:assert/strict';
import {applicationMenuMarkup,applicationSessionMarkup,applicationExplanation} from '../modules/verb-application-view.js';
import {progressInsightsMarkup} from '../modules/verb-insight-ui.js';
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
const ui={esc,title:(z,d)=>'<h2>'+esc(z)+esc(d)+'</h2>',note:(z,d)=>'<p>'+esc(z)+esc(d)+'</p>',action:(a,z,d)=>'<button data-action="'+a+'">'+esc(z)+esc(d)+'</button>',
  exercise:{textMarkup:esc,audioMarkup:(id,text)=>'<button data-audio="'+esc(id)+'">'+esc(text)+'</button>'}};
const v={id:'fahren',de:'fahren',zh:'乘车',forms:['fahre','fährst','fährt','fahren','fahrt','fahren']};
const item={verbId:'fahren',index:0,person:1,de:'Du ___ morgen.',zh:'你明天乘车。',answer:'fährst',model:'Du fährst morgen.',audioId:'exact-audio'};
const byId=new Map([[v.id,v]]);
const session={mode:'typed',items:[item],i:0,first:[],feedback:null};
test('application render does not expose the German solution, options or full audio until a meaningful first answer',()=>{
  const before=applicationSessionMarkup({session,byId},ui);
  assert.ok(before.includes('Du ___ morgen.'));
  assert.ok(before.includes('fahren'));
  assert.ok(!before.includes('fährst'));
  assert.ok(!before.includes('exact-audio'));
  assert.ok(before.includes('type="submit"'));
  assert.ok(before.includes('<details class="gv-translation">'));
  const fb={ok:false,caseOnly:false};
  const why=applicationExplanation(v,item,'<script>alert(1)</script>',fb);
  const after=applicationSessionMarkup({session:{...session,first:[false],feedback:fb},byId,why},ui);
  assert.ok(after.includes('Du fährst morgen.'));
  assert.ok(after.includes('exact-audio'));
  assert.ok(after.includes('&lt;script&gt;'));
  assert.ok(!after.includes('<script>'));
});
test('application menu honestly describes absent eligible dialogues and visibly separates typed practice',()=>{
  const markup=applicationMenuMarkup({verbs:[v],eligible:[],active:false},ui);
  assert.match(markup,/Noch kein Dialog passt/);
  assert.match(markup,/Verbformen selbst eingeben/);
  assert.doesNotMatch(markup,/data-action="applicationDialogue"/);
});
test('only earlier completed dialogue lines and current unscored lead-ins appear; future answer remains absent',()=>{
  const second={...item,verbId:'wohnen',index:1,answer:'wohnst',model:'Du wohnst morgen.',audioId:'second-audio',leadIn:[{de:'Guten Tag.',zh:'您好。'}]};
  const map=new Map([...byId,['wohnen',{id:'wohnen',de:'wohnen',zh:'居住'}]]);
  const markup=applicationSessionMarkup({session:{...session,mode:'dialogue',items:[item,second]},scene:{de:'Test',zh:'测试'},byId:map},ui);
  assert.doesNotMatch(markup,/wohnst|second-audio|Guten Tag/);
  const next=applicationSessionMarkup({session:{...session,mode:'dialogue',items:[item,second],i:1,first:[true]},byId:map},ui);
  assert.match(next,/Du fährst morgen/);
  assert.match(next,/Guten Tag/);
  assert.doesNotMatch(next,/wohnst|second-audio/);
});
test('progress presents known choice, typed and dialogue evidence separately',()=>{
  const summary={totals:{attempts:3,wrong:1},person:[],skill:[],grammar:[],recommendation:{kind:'continue'},scheduled:[],due:[],topics:[],sampleLimited:false,byMode:[{kind:'mode',key:'typed',attempts:2,wrong:1}]};
  const html=progressInsightsMarkup(summary,byId,[]);
  assert.match(html,/data-insight-kind="mode" data-insight-key="choice" data-attempts="0"/);
  assert.match(html,/data-insight-kind="mode" data-insight-key="typed" data-attempts="2" data-wrong="1"/);
  assert.match(html,/data-insight-kind="mode" data-insight-key="dialogue" data-attempts="0"/);
});

test('ineligible retained dialogues show a pause screen, not a new answer or lost scores',()=>{
  const markup=applicationSessionMarkup({session:{...session,mode:'dialogue'},scene:{de:'Test',zh:'测试'},byId,blocked:true},ui);
  assert.match(markup,/data-application="paused"/);
  assert.match(markup,/bisherigen Antworten bleiben erhalten/);
  assert.doesNotMatch(markup,/data-application-form|exact-audio|fährst/);
  const menu=applicationMenuMarkup({verbs:[v],eligible:[],active:false,paused:true},ui);
  assert.match(menu,/data-application-paused-note/);
  assert.doesNotMatch(menu,/data-action="applicationResume"/);
});
