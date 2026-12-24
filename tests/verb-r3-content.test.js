import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {createLevelBank,gradeLevelAnswer} from '../modules/verb-level-model.js';

const read=path=>fs.readFileSync(new URL('../data/'+path,import.meta.url),'utf8');
const digest=s=>createHash('sha256').update(s).digest('hex');
const bank=JSON.parse(read('verb-levels-v1.json'));
const row=(v,l,id)=>bank.verbs[v][l].find(r=>r.id===id);
const examples={
  kosten:{'l3-s07-course':['3 € | 2 €']},
  einkaufen:{'l3-s07-a':['Äpfel | Tomaten | 5 €','Tomaten | Äpfel | 5 €'],'l3-s08-a':['Äpfel | 1 kg | 2 €','Äpfel | 1 Kilo | 2 €','Äpfel | ein Kilo | 2 €']},
  fahren:{'l3-s08-a':['Bonn | 12.05. | 14.05.','Bonn | 12.5. | 14.5.']}
};
test('R3 reviewed translations and all original German, identities, clips and answers are preserved',()=>{
  const L2=Object.values(bank.verbs).flatMap(v=>v[2]),L3=Object.values(bank.verbs).flatMap(v=>v[3]);
  assert.equal(L2.length+L3.length,6504);
  assert.equal(createLevelBank(bank,Object.keys(bank.verbs)).size,152);
  // Revert only the reviewed exact aliases before comparing the original non-Chinese data.
  const r2=JSON.parse(JSON.stringify(bank));
  let count=0;
  for(const [v,rows] of Object.entries(examples))for(const [id,aliases] of Object.entries(rows)){
    const a=r2.verbs[v][3].find(r=>r.id===id).objective.answers;
    assert.deepEqual(a.slice(-aliases.length),aliases);
    a.splice(-aliases.length);
    count+=aliases.length;
  }
  assert.equal(count,8);
  assert.equal(digest(JSON.stringify(r2,(k,v)=>k==='zh'?undefined:v)),'c6975a09b11e58b071a73befe4663b46d455da8175a449df4f1c5b32a604f42e');
  for(const [n,reviewed,oldDE] of [
    [2,'5468206824c7b175d7655b500ddbf4fc28f361d19eee4eae6114ecfa0f87a5de','a80e13af3cb2c4fdd5427409837ac4d87f90035c2b92c457c505937564198e27'],
    [3,'07cebc7f605d593a57ce5b9ae00837f1d22e5866af9363c522424a359eea7ac4','81e9c4e063d661222477699443dede0e6b1a4b04dc7523c567073070ed4a3415']
  ]){
    const raw=read('v17-source/batch-'+n+'.txt');
    assert.equal(digest(raw),reviewed);
    assert.equal(digest(raw.split('\n').map(l=>l.split('|').slice(0,4).join('|')).join('\n')),oldDE);
  }
  assert.equal(digest(read('verb-levels-v1.json')),'6fdc1ca9681dc8b9aaad068196ff40ce06e624034cb863714dcdfac980e28435');
});
test('reviewed person, indirect object and possessive cues appear in both prompt and feedback',()=>{
  for(const [v,id,zh] of [
    ['erklären','l2-s05-b','我给你解释这个词。'],
    ['erlauben','l2-s05-b','我允许你休息一下。'],
    ['mitnehmen','l2-s05-a','你带上自己的雨伞。'],
    ['sagen','l2-s06-a','你告诉我你的名字。']
  ]){
    const r=row(v,2,id);
    assert.equal(r.context.zh,zh);
    assert.equal(r.model.zh,zh);
  }
  for(const [v,id,role,expected] of [
    ['erlauben','l3-s06-a','main','老师允许课上拍照。 / 你们允许我们在此停车。'],
    ['erzählen','l3-s11-a','objective','我等会儿跟你讲我第一天上班的事。 / 我给你讲故事。'],
    ['gratulieren','l3-s06-a','main','你们祝我们新婚快乐。 / 朋友祝新人新婚快乐。'],
    ['schicken','l3-s06-a','main','你们把地址发给我们。 / 孩子们给自己的奶奶寄一张卡片。']
  ]){
    const r=row(v,3,id),q=role==='objective'?r.objective:r;
    assert.equal(q.model.zh,expected);
    assert.ok(q.context.zh.endsWith(expected));
  }
});
test('exact price and date aliases grade correctly; wrong amounts, goods or dates remain wrong',()=>{
  for(const [v,rows] of Object.entries(examples))for(const [id,answers] of Object.entries(rows)){
    const r=row(v,3,id);
    for(const a of answers){
      assert.equal(gradeLevelAnswer(r,a,true,3),'right',v+' '+id+' '+a);
      assert.equal(gradeLevelAnswer(r,a.replaceAll(' | ','|'),true,3),'right',v+' '+id+' '+a);
    }
  }
  for(const [v,id,wrong] of [
    ['kosten','l3-s07-course','2 € | 3 €'],
    ['kosten','l3-s07-course','3 € | 4 €'],
    ['einkaufen','l3-s07-a','Äpfel | Äpfel | 5 €'],
    ['einkaufen','l3-s07-a','Äpfel | Tomaten | 6 €'],
    ['einkaufen','l3-s08-a','Äpfel | 2 kg | 2 €'],
    ['einkaufen','l3-s08-a','Äpfel | 1 kg | 3 €'],
    ['fahren','l3-s08-a','Bonn | 14.05. | 12.05.'],
    ['fahren','l3-s08-a','Bonn | 12.05. | 15.05.']
  ])assert.equal(gradeLevelAnswer(row(v,3,id),wrong,true,3),'wrong',wrong);
});
