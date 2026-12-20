import test from 'node:test';
import assert from 'node:assert/strict';
import {pilot} from '../modules/v20-grammar-pilot.js';

test('A/B: four rule cards with fresh practice, bounded closed choices, and unique task IDs', () => {
  const ids=new Set(), prompts=new Set(), norm=s=>s.replace(/[.!?]$/,'');
  const bilingual=x=>{assert.ok(x.de.trim());assert.match(x.zh,/[\p{Script=Han}]/u);};
  const check=d=>{
    assert.ok(!ids.has(d.id),d.id);ids.add(d.id);
    assert.ok(!prompts.has(d.prompt.de),d.prompt.de);prompts.add(d.prompt.de);
    bilingual(d.prompt);bilingual(d.explain);
    if(d.hint)bilingual(d.hint);
    if(d.kind==='choose'){
      assert.ok(d.choices.length>=2&&d.choices.length<=3,d.id);
      assert.ok(Number.isInteger(d.correct)&&d.correct>=0&&d.correct<d.choices.length,d.id);
      assert.equal(d.choices.length,d.wrong.length,d.id);
      assert.equal(new Set(d.choices.map(c=>c.de)).size,d.choices.length,d.id);
      for(const [i,reason] of d.wrong.entries()){
        if(i===d.correct){assert.equal(reason,null,d.id);continue;}
        bilingual(reason);
      }
      if(d.follow){assert.equal(d.follow.kind,'choose');assert.ok(!d.follow.follow);check(d.follow);}
    }else{
      assert.ok(d.answers.length>0,d.id);
      if(d.kind==='order'){
        assert.equal(new Set(d.tokens).size,d.tokens.length,d.id);
        for(const answer of d.answers){
          let rest=norm(answer);
          const unused=d.tokens.map(norm);
          while(rest){
            const hit=unused.findIndex(t=>rest===t||rest.startsWith(t+' '));
            assert.ok(hit>=0, d.id+': '+rest);
            const [token]=unused.splice(hit,1);
            rest=rest.slice(token.length).trimStart();
          }
          assert.equal(unused.length,0,d.id);
          assert.notEqual(norm(d.tokens.join(' ')),norm(answer),d.id);
        }
      }
    }
  };
  assert.deepEqual(pilot.map(t=>t.id),['aussage','ja-nein','w-fragen','ort-zeit']);
  for(const t of pilot){
    bilingual(t.lead); bilingual(t.summary); bilingual(t.why); bilingual(t.trap);
    assert.equal(t.contrast.length,2,t.id);
    for(const s of t.contrast){bilingual(s);assert.ok(s.de.includes(s.focus));assert.ok(s.zh.includes(s.focusZh));}
    assert.ok(t.drills.filter(d=>d.kind==='choose').length>=3,t.id);
    assert.ok(t.drills.some(d=>d.kind==='order'),t.id);
    assert.ok(t.drills.some(d=>d.kind==='write'),t.id);
    assert.ok(t.drills.some(d=>d.follow),t.id);
    t.drills.forEach(check);
  }
  assert.deepEqual(pilot[3].drills.slice(-3).map(d=>d.choices[d.correct].de),['am','um','im']);
});
