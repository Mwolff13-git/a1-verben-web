import {norm,solution} from './learning-model.js';

const baseSeed=[
 ['sein','Du ___ heute früh hier.','你今天很早就到了。',1,0,2],
 ['haben','Wir ___ heute Besuch.','我们今天有客人来。',3,0,1],
 ['heißen','Unser Lehrer ___ Paul.','我们的老师叫保罗。',2,0,3],
 ['kommen','Ihr ___ am Montag.','你们周一来。',4,0,1],
 ['wohnen','Ich ___ jetzt in Bonn.','我现在住在波恩。',0,1,2],
 ['lernen','Wir ___ heute neue Wörter.','我们今天学新单词。',3,1,2],
 ['sprechen','Du ___ sehr gut Deutsch.','你的德语说得很好。',1,0,2],
 ['machen','Er ___ das Fenster zu.','他把窗户关上。',2,0,1],
 ['gehen','Ich ___ zu Fuß zum Bahnhof.','我走路去火车站。',0,1,2],
 ['fahren','Ich ___ mit dem Zug nach Köln.','我乘火车去科隆。',0,1,2],
 ['essen','Du ___ einen Apfel.','你在吃一个苹果。',1,0,3],
 ['trinken','Ihr ___ Tee.','你们喝茶。',4,0,1],
 ['kaufen','Er ___ zwei Brötchen.','他买两个小面包。',2,0,1],
 ['brauchen','Ich ___ heute Hilfe.','我今天需要帮助。',0,1,2],
 ['möchten','Wir ___ einen Tisch am Fenster.','我们想要靠窗的一张桌子。',3,0,1],
 ['können','Du ___ hier gut schwimmen.','你可以在这里好好游泳。',1,0,3],
 ['müssen','Ihr ___ früh aufstehen.','你们必须早起。',4,1,3],
 ['arbeiten','Du ___ morgen im Büro.','你明天在办公室工作。',1,0,2],
 ['lesen','Sie ___ gerade die Speisekarte.','她正在看菜单。',2,0,1],
 ['schreiben','Er ___ einen Brief.','他写一封信。',2,0,1]
];
const pronouns=['ich','du','er/sie/es','wir','ihr','sie/Sie'];
const irregular={
  sein:['Sein ist unregelmäßig: du bist.','sein 不规则：du bist。'],
  haben:['Haben ist unregelmäßig: wir haben.','haben 的 wir 形式是 haben。'],
  sprechen:['Bei du wechselt e zu i: du sprichst.','du 形式的词干元音由 e 变为 i：du sprichst。'],
  essen:['Bei du wechselt e zu i: du isst.','du 形式的词干元音由 e 变为 i：du isst。'],
  lesen:['Sie bedeutet hier „她“: sie liest; e wechselt zu ie.','此处 Sie 指“她”：sie liest，词干元音从 e 变为 ie。'],
  müssen:['Bei ihr: ihr müsst; man verwendet den Stamm müss-.','ihr 的形式是 müsst，使用词干 müss-。'],
  können:['Bei du: du kannst, mit Stammwechsel.','du 的形式是 kannst，词干有变化。'],
  arbeiten:['Bei du steht ein zusätzliches e: du arbeitest.','du 形式在词尾 -st 前加 e：arbeitest。']
};
const context={gehen:'步行（去某地）',fahren:'乘车（去某地）',kommen:'朝说话者这边来',machen:'做具体事情',kaufen:'买某一件东西'};
export const includeAlternates = s=>String(s||'').trim().split(/\s+/).map(x=>x.replace(/^[^A-Za-zÄÖÜäöüß]+|[^A-Za-zÄÖÜäöüß]+$/g,'')).filter(Boolean);
const baseGroups=[{id:'basis-kontakt',de:'Kontakt und Einstieg',zh:'初次交流'},{id:'basis-alltag',de:'Alltag und Bewegung',zh:'日常与出行'},{id:'basis-bedarf',de:'Essen und Bedürfnisse',zh:'饮食与需求'},{id:'basis-lernen',de:'Lernen, Arbeit und Wünsche',zh:'学习、工作与愿望'}];
const gindex=i=>i<6?0:i<10?1:i<14?2:3;
export function baseData(raw){
  if(raw.length!==baseSeed.length)throw Error('Unerwartete Basiskarten');
  return raw.map(([de,zh,forms,examples],i)=>{
    const [id,prompt,translation,person,a,b]=baseSeed[i];
    if(id!==de)throw Error('Basis-ID passt nicht: '+de);
    const opts=[...new Set([forms[person],forms[a],forms[b],de,...forms])].slice(0,3);
    opts.sort((x,y)=>x.localeCompare(y,'de'));
    const [hintDe,hintZh]=irregular[id]||[
      'Hier passt die Form zu „'+pronouns[person]+'“: '+forms[person]+'.',
      '根据主语 '+pronouns[person]+' 选择变位：'+forms[person]+'。'
    ];
    return {id,de,zh,forms,examples,group:baseGroups[gindex(i)].id,disambiguationZh:context[id],
      task:{de:prompt,zh:translation,options:opts,correct:opts.indexOf(forms[person]),hintDe,hintZh}};
  });
}
export function validate(data){
  if(!data||!Array.isArray(data.verbs)||!Array.isArray(data.groups)||data.groups.length!==5||data.verbs.length!==20)throw Error('Keine vollständigen 20 Erweiterungsverben');
  const ids=new Set(),knownGroups=new Set(data.groups.map(g=>g.id));
  const tx=x=>typeof x==='string'&&x.trim().length>0;
  for(const v of data.verbs){
    if(!tx(v.id)||v.id!==norm(v.de)||ids.has(v.id)||!knownGroups.has(v.group)||!tx(v.zh)||v.forms?.length!==6||!v.forms.every(tx)||!v.examples?.length||!v.examples.every(p=>Array.isArray(p)&&p.length===2&&p.every(tx)))throw Error('Ungültiger Verbeintrag: '+v.id);
    ids.add(v.id);
    const t=v.task;
    if(!tx(t?.de)||!tx(t.zh)||!tx(t.hintDe)||!tx(t.hintZh)||t.options.length<2||new Set(t.options).size!==t.options.length||!t.options?.[t.correct])throw Error('Ungültige Verbaufgabe: '+v.id);
  }
  const allIds=new Set([...ids,...baseSeed.map(v=>v[0])]);
  for(const g of data.groups) {
    if(!tx(g.id)||!tx(g.de)||!tx(g.zh)||data.verbs.filter(v=>v.group===g.id).length!==4||
       !g.dialogue?.length||!g.dialogue.every(l=>tx(l.de)&&tx(l.zh))||
       !tx(g.dialogueTask?.de)||!tx(g.dialogueTask.zh)||!g.dialogueTask.options?.[g.dialogueTask.correct]||
       !g.dialogueTask.options.every(o=>tx(o.de)&&tx(o.zh)))throw Error('Ungültiger Dialogblock: '+g.id);
    for(const x of g.contrast||[]) if(!tx(x.de)||!tx(x.zh)||!x.options?.[x.correct]||!x.options.every(id=>allIds.has(id)))throw Error('Ungültiger Kontrast '+g.id);
  }
  return data;
}
export function corpus(raw,expanded){
  const data=validate(expanded), verbs=[...baseData(raw),...data.verbs], all=[...baseGroups,...data.groups];
  const groups=all.map(g=>({...g,verbIds:verbs.filter(v=>v.group===g.id).map(v=>v.id)}));
  return {verbs,groups};
}
export function spokenTexts(verbs,groups,legacyWords=true){
  const all=new Set();
  for(const v of verbs) {
    all.add(v.spokenLemma||v.de);
    for(const [s] of v.examples){all.add(s);if(legacyWords)for(const word of includeAlternates(s))all.add(word);}
    all.add(solution(v.task));
  }
  for(const g of groups)for(const d of g.dialogue||[])all.add(d.de);
  return [...all].sort((a,b)=>a.localeCompare(b,'de'));
}
