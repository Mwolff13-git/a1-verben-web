import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {gradeLevelAnswer,levelScore} from '../modules/verb-level-model.js';
import {createLevelStore,LEVELS_KEY} from '../modules/verb-level-store.js';
import {createLevelBank,pickLevelRows} from '../modules/verb-level-model.js';
import {newInsightRoundId} from '../modules/verb-insights-model.js';
const data=JSON.parse(readFileSync(new URL('../data/verb-levels-v1.json',import.meta.url),'utf8')).verbs;
const level=(verb,id)=>data[verb][3].find(x=>x.id===id);
const grade=(row,input)=>gradeLevelAnswer(row,input,true,3);
const parts=task=>task.objective.model.de.split('|').map(s=>s.split(':').map(s=>s.trim()));
const render=items=>items.map(([label,value])=>label+': '+value).join(' | ');

test('all exact catalogue reports accept reordered subgroup names, not swapped or duplicated facts',()=>{
  const counts=new Map();let n=0,notes=0;
  const exactNumbers='null eins zwei drei vier fünf sechs sieben acht neun zehn elf zwölf dreizehn vierzehn fünfzehn sechzehn siebzehn achtzehn neunzehn zwanzig einundzwanzig zweiundzwanzig dreiundzwanzig vierundzwanzig'.split(' ');
  let changedNumbers=0;
  for(const [v,levels] of Object.entries(data))for(const task of levels[3]){
    if(task.id.endsWith('-notes')){
      notes++;
      for(const a of task.objective.answers)assert.equal(grade(task,a),'right');
      assert.equal(grade(task,'Eine unbekannte Angabe | Andere Angabe'),'wrong');
    }
    if(!task.id.endsWith('-report'))continue;
    n++;
    const [first,second]=parts(task),[a,b]=second[0].split(' und '),label=v+'/'+task.id;
    counts.set(second[0],1+(counts.get(second[0])??0));
    assert.ok(a&&b&&a!==b);
    assert.notEqual(first[1],second[1],label);
    for(const authored of task.objective.answers)assert.equal(grade(task,authored),'right',label);
    assert.equal(grade(task,render([first,[b+' und '+a,second[1]]])),'right',label);
    assert.equal(grade(task,render([[first[0],second[1]],[b+' und '+a,first[1]]])),'wrong',label);
    assert.equal(grade(task,render([[first[0],second[1]],second])),'wrong',label+' one wrong and one right');
    assert.equal(grade(task,render([[first[0],second[1]],[second[0],'eine freie, nicht sicher entscheidbare Angabe']])),'wrong',label+' conclusive contradiction wins');
    assert.equal(grade(task,render([first,[a+' und '+a,second[1]]])),'wrong',label);
    assert.equal(grade(task,render([first,[a+' und '+b+' und Kai',second[1]]])),'wrong',label);
    assert.equal(grade(task,render([second,first])),'unclear',label+' correct assignment but wrong order');
    assert.equal(grade(task,render([first,[b+' und '+a,'eine freie, nicht sicher entscheidbare Angabe']])),'unclear',label);
    assert.equal(grade(task,first.join(': ')+' | '+second.join(' ')),'format',label);
    assert.equal(grade(task,render([first,second])+': Zusatz'),'format',label);
    for(const [i,field] of [first,second].entries())for(const [j,token] of field[1].split(' ').entries()){
      const value=exactNumbers.indexOf(token);
      if(value<0)continue;
      const changed=[first,second].map(([name,fact],k)=>[name,k===i?
        fact.split(' ').map((word,m)=>m===j?String(value+1):word).join(' '):fact]);
      assert.equal(grade(task,render(changed)),'wrong',label+' numeric contradiction');
      changedNumbers++;
    }
    assert.equal(grade(task,render([first])),'format',label);
    assert.equal(grade(task,render([first,[second[0],'']])),'format',label);
  }
  assert.equal(n,240);assert.equal(notes,41);assert.ok(changedNumbers>=20,changedNumbers);
  assert.deepEqual(Object.fromEntries(counts),{'Emil und Tanja':126,'Nora und Amal':114});
});

test('specific report anchors retain ordering and keep unverified word-order and meanings neutral',()=>{
  const kaufen=level('kaufen','l3-s07-report');
  assert.equal(grade(kaufen,'Nora: frisches Brot | Tanja und Emil: morgen ein Busticket'),'right');
  assert.equal(grade(kaufen,'Nora: frisches Brot | Emil und Tanja: ein Busticket morgen'),'unclear');
  assert.equal(grade(kaufen,'Nora: morgen ein Busticket | Emil und Tanja: frisches Brot'),'wrong');
  assert.equal(grade(kaufen,'Emil und Tanja: morgen ein Busticket | Nora: frisches Brot'),'unclear');
  const kommen=level('kommen','l3-s07-report');
  assert.equal(grade(kommen,'Nora: morgen nach Berlin | Tanja und Emil: um neun Uhr zur Schule'),'wrong');
  assert.equal(grade(kommen,'Nora: morgen nach Berlin | Tanja und Emil: um 8 Uhr zur Schule'),'unclear');
  for(const [verb,id,old,next] of [
    ['ankreuzen','l3-s08-report','zwei Felder an','vier Felder an'],
    ['beginnen','l3-s07-report','heute mit Lektion zwei','heute mit Lektion vier'],
    ['sollen','l3-s07-report','um acht hier sein','um neun hier sein'],
    ['telefonieren','l3-s07-report','heute um sieben','heute um neun'],
    ['überweisen','l3-s08-report','mir zehn Euro','mir 100 Euro'],
  ]){
    const row=level(verb,id),model=row.objective.model.de;
    assert.ok(model.includes(old),verb+' '+id+' '+model);
    assert.equal(grade(row,model.replace(old,next)),'wrong',verb);
  }
  // Only labels are permuted. An ungated source/context never opts in.
  const fake=structuredClone(kaufen);
  fake.objective.answers=fake.objective.answers.map(s=>s.replace('frisches Brot','Brot und Brötchen'));
  fake.objective.model.de=fake.objective.model.de.replace('frisches Brot','Brot und Brötchen');
  assert.equal(grade(fake,'Nora: Brötchen und Brot | Tanja und Emil: morgen ein Busticket'),'unclear');
  fake.objective.context.de+=' Anderer Kontext.';
  assert.equal(grade(fake,'Nora: Brot und Brötchen | Tanja und Emil: morgen ein Busticket'),'wrong');
  assert.notEqual(gradeLevelAnswer(kaufen,'Nora: frisches Brot | Tanja und Emil: morgen ein Busticket',false,3),'right');
  assert.notEqual(gradeLevelAnswer(kaufen,'Nora: frisches Brot | Tanja und Emil: morgen ein Busticket',true,2),'right');
  const wrongAudio={...kaufen,audio:kaufen.audio.slice(0,1)};
  assert.equal(grade(wrongAudio,'Nora: frisches Brot | Tanja und Emil: morgen ein Busticket'),'wrong');
});

test('exact semantic equivalences are pinned by source; numbers, roles, times and opposite facts stay strict',()=>{
  const proofs=[
    ['sein','l3-s07-a','Mona | Telefonnummer vom Büro | 0304872',[
      'Mona | Telefonnummer vom Büro | 0304873','Hans | Telefonnummer vom Büro | 0304872',
      'Mona | Telefonnummer vom Privatanschluss | 0304872','Mona | Bürotelefon vielleicht | 0304873'],
      'Mona | Bürotelefon vielleicht | 0304872'],
    ['rad-fahren','l3-s07-course','Fahrrad fahren | Lea | Schwimmbad ist geschlossen',[
      'Fahrrad fahren | Lea | Bad ist offen','Fahrrad fahren | Lea | Bad war gestern geschlossen',
      'Fahrrad fahren | Max | Schwimmbad ist geschlossen'],
      'Fahrrad fahren | Lea | Bad hat noch nicht geöffnet'],
    ['regnen','l3-s07-course','sonnig | 12 Grad | windig und regnerisch',[
      'sonnig | 15 Grad | windig und regnerisch','sonnig | 12 Grad | morgens regnerisch',
      'regnerisch | 12 Grad | windig und regnerisch'],
      'sonnig | 12 Grad | Schauer mit Wind'],
  ];
  for(const [v,id,yes,no,uncertain] of proofs){
    const task=level(v,id);
    assert.equal(grade(task,yes),'right',v);
    for(const wrong of no)assert.equal(grade(task,wrong),'wrong',v+' '+wrong);
    assert.equal(grade(task,uncertain),'unclear',v);
    assert.equal(grade(task,yes.split('|').slice(1).join('|')),'format',v);
    for(const changed of [
      {...task,id:'not-reviewed'},
      {...task,objective:{...task.objective,context:{...task.objective.context,de:task.objective.context.de+' abweichend'}}},
      {...task,audio:task.audio.map(a=>a.role==='prompt'?{...a,text:a.text+' Abweichung.'}:a)},
      {...task,objective:{...task.objective,model:{...task.objective.model,de:task.objective.model.de+' abweichend'}}},
    ])assert.equal(grade(changed,yes),'wrong',v+' incorrect signature');
  }
  const buy=level('einkaufen','l3-s07-a');
  assert.equal(grade(buy,'Tomaten | Äpfel | fünf Euro'),'right');
  assert.equal(grade(buy,'Äpfel | Äpfel | fünf Euro'),'wrong');
  assert.equal(grade(buy,'Tomaten | Äpfel | sechs Euro'),'wrong');
});

test('ungraded results do not award stars/unlocks or create a mistake; a definite wrong does',()=>{
  const vocab=['kaufen'], bank=createLevelBank({version:1,verbs:data},vocab);
  const entries=new Map();
  const storage={getItem:k=>entries.get(k)??null,setItem:(k,v)=>entries.set(k,v),removeItem:k=>entries.delete(k)};
  const st=createLevelStore({storage,ids:vocab});
  assert.ok(st.earnL1(vocab));
  function run(level,hit,value){
    const slots=bank.get('kaufen')[level].slots;
    const picked=pickLevelRows({slots:slots.map((x,i)=>i+1===hit?x.filter(t=>t.id.endsWith('-report')):x)});
    assert.ok(st.start({id:'kaufen',level,token:newInsightRoundId(),i:0,picked,objective:false,feedback:false,results:[],day:20300}));
    for(let i=0;i<12;i++){
      const r=st.read().active, feedback={...r,feedback:true,results:[...r.results,i+1===hit?value:1]};
      assert.ok(st.transition(r,feedback));
      assert.ok(st.transition(feedback,{...feedback,feedback:false,objective:false,i:i+1}));
    }
  }
  run(2,0,1);
  run(3,7,null);
  assert.equal(st.read().verbs.kaufen[3].latest,null);
  assert.equal(st.read().verbs.kaufen[3].best,null);
  assert.deepEqual(st.read().verbs.kaufen[3].errors,[]);
  run(3,7,0);
  assert.equal(st.read().verbs.kaufen[3].latest,11);
  assert.deepEqual(st.read().verbs.kaufen[3].errors,['l3-s07-report']);
  assert.ok(!storage.getItem(LEVELS_KEY).includes('ein Busticket'));
  assert.equal(levelScore(Array(11).fill(1).concat(null)),null);
});
