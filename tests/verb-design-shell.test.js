import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {designLabel,homeMarkup,navMarkup,practiceModes,progressMarkup,resumeInfo,tile} from '../modules/verb-design-shell.js';
import {verbScore} from '../modules/verb-eleven-score.js';
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const base={total:152,learned:0,mixedVerb:null};
const v={id:'sein',de:'sein',zh:'是'};
test('new standalone design keeps four bilingual routes and all six prior modes',()=>{
  const routes=['home','overview','practice','progress'];
  for(const active of routes){
    const html=navMarkup(active);
    assert.deepEqual([...html.matchAll(/data-action="(\w+)"/g)].map(m=>m[1]),routes);
    assert.equal((html.match(/aria-current="page"/g)??[]).length,1);
    assert.match(html,new RegExp('data-action="'+active+'" [^>]*aria-current="page"'));
    for(const word of ['Start','Verben','Üben','Fortschritt','首页','动词','练习','进度'])assert.ok(html.includes(word));
    assert.equal((html.match(/aria-hidden="true"/g)??[]).length,4);
  }
  assert.deepEqual(practiceModes.map(x=>x[0]),['conj','gap','order','grammar','practice','test']);
  assert.match(tile('legacy',...practiceModes[2].slice(1),practiceModes[2][0]),/data-verb-accent="syntax" data-mode="order"/);
  assert.match(designLabel('<strong>','引号 "'),/&lt;strong&gt;.*&quot;/);
});
test('fresh, valid card, six- and eleven-item states are presented without fabricated progress',()=>{
  assert.equal(resumeInfo(v,{id:'anderes',kind:'card'},null),null);
  assert.equal(resumeInfo(v,{id:'sein',kind:'complete'},null),null);
  const fresh=homeMarkup({...base,resume:null});
  assert.match(fresh,/Lernen starten/);
  assert.doesNotMatch(fresh,/Weiterlernen|data-resume-count|<progress/);
  assert.match(fresh,/data-action="overviewAll"/);
  assert.match(fresh,/data-action="overviewReview"/);
  const c={id:'sein',kind:'task'}, r={id:'sein',main:[true,false,true]};
  const legacy=homeMarkup({...base,resume:resumeInfo(v,c,r)});
  assert.match(legacy,/Weiterlernen/);
  assert.match(legacy,/data-resume-count="3" data-resume-total="6"/);
  const modern=homeMarkup({...base,resume:resumeInfo(v,c,{...r,main:Array(6).fill(true),plus:{first:[true,false]}})});
  assert.match(modern,/data-resume-count="8" data-resume-total="11"/);
  const pending=homeMarkup({...base,resume:resumeInfo(v,c,{...r,plus:{cardPending:true,first:[]}})});
  assert.doesNotMatch(pending,/data-resume-count|<progress/);
  const settled=homeMarkup({...base,resume:resumeInfo(v,c,{...r,settled:true,main:Array(6).fill(true),plus:{first:Array(5).fill(true)}})});
  assert.match(settled,/Zur Auswertung/);
});
test('progress preserves category counts and never treats a zero score as unscored',()=>{
  const html=progressMarkup({total:152,learned:1,working:2,review:3,new:146,rated:1});
  assert.match(html,/max="152" value="1"/);
  assert.match(html,/1 bewertetes Verb/);
  assert.match(html,/data-action="overviewReview"/);
  assert.match(html,/data-action="settings"/);
  assert.equal(verbScore(Array(6).fill(false)),0);
});
test('one settings panel hosts persistent existing controls, plus course palette and safe nav',()=>{
  const index=read('index.html'),css=read('modules/course-verbs-theme.css');
  const settings=index.match(/<details class="gv-settings"[^>]*>([\s\S]*?)<\/details>/)?.[1];
  assert.ok(settings);
  assert.match(settings,/<summary aria-label="Einstellungen · 设置"/);
  assert.match(settings,/id="showZh"/);
  assert.match(settings,/id="reset"/);
  assert.equal((index.match(/id="showZh"/g)??[]).length,1);
  assert.equal((index.match(/id="reset"/g)??[]).length,1);
  assert.match(index,/<nav class="tabs"/);
  assert.match(css,/repeat\(4,minmax\(0,1fr\)\)/);
  assert.match(css,/env\(safe-area-inset-bottom/);
  assert.match(css,/scroll-padding-block-end:calc\(var\(--verb-nav-height\)/);
  assert.match(css,/\.gv-nav button\[data-action\]:focus-visible/);
  for(const t of ['verb','vocab','audio','syntax','grammar','review','error'])assert.match(css,new RegExp('data-verb-accent='+t));
  for(const rgb of ['080a0b','181b1f','00ef94','00d9ff','5295ff','ff934d','b66cff','ffe34d','ff5269'])assert.ok(css.includes('#'+rgb),rgb);
});
