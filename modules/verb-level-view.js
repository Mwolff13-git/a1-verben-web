import {LEVEL_MIN_FIVE, LEVEL_SIZE, canStartLevel, displayLevel, isBankRound, levelStars, unlockedLevel} from './verb-level-model.js?v=qa-content-p3-20261226';

const label={
  1:['基础','Grundlagen','verb'], 2:['深入练习','Vertiefung','audio'], 3:['迁移运用','Transfer','grammar']
};
const skills={
  form:['写出动词变位','Verbform selbst schreiben'],transform:['变换句式','Satz umformen'],
  case:['介词与格','Präposition und Kasus'],correct:['改正句子','Satz korrigieren'],
  translate:['翻译成德语','Ins Deutsche übersetzen'],listen:['听后作答','Hören und antworten'],
  dialogue:['完成对话','Dialog fortsetzen'],writing:['写一条短消息','Kurze Nachricht schreiben']
};
const starMarkup=(n,ui)=>'<span class="gv-level-stars" aria-hidden="true">'+
  '<span class="gv-stars-filled">'+'★'.repeat(n)+'</span>'+'☆'.repeat(5-n)+'</span> '+
  ui.words(n+'／5 星',n+' / 5 Sterne');
export function levelName(level,ui){
  return ui.words('第 '+level+' 级 · '+label[level][0],'Level '+level+' · '+label[level][1]);
}
export function levelBadge(row,ui){
  const open=unlockedLevel(row), best=displayLevel(row);
  return '<small class="gv-level-badge" data-level="'+open+'">'+(best?
    ui.words('已掌握第 '+best+' 级','Level '+best+' gemeistert'):
    ui.words('第 1 级','Level 1'))+'</small>';
}
export function levelFilters(value,ui){
  const sel=i=>String(i)===value?' selected':'';
  return '<label>'+ui.words('学习级别','Lernlevel')+' <select id="gv-level-filter">'+
    '<option value="">所有级别 · Alle Level</option>'+
    [1,2,3].map(n=>'<option value="'+n+'"'+sel(n)+'>第 '+n+' 级可练习 · Level '+n+' verfügbar</option>').join('')+
    [1,2,3].map(n=>'<option value="done-'+n+'"'+sel('done-'+n)+'>第 '+n+' 级已掌握 · Level '+n+' gemeistert</option>').join('')+
    '</select></label>';
}
export function levelOptionMatch(progress,bank,id,value){
  if(!value)return true;
  if(/^done-[123]$/.test(value))return displayLevel(progress.verbs[id])>=Number(value.slice(-1));
  return value==='1'||canStartLevel(bank,progress,id,Number(value));
}
export function levelsProgressMarkup(verbs,progress,ui){
  return '<article class="card gv-level-progress" aria-labelledby="gv-level-progress-title"><h3 id="gv-level-progress-title">'+
    ui.words('各级学习进度','Fortschritt je Level')+'</h3>'+
    [1,2,3].map(n=>{
      const count=verbs.filter(v=>displayLevel(progress.verbs[v.id])>=n).length, fraction=count+' / '+verbs.length;
      return '<div class="gv-level-progress-row" data-verb-accent="'+label[n][2]+'">'+
        ui.action('levelFilter','第 '+n+' 级：已掌握 '+fraction,'Level '+n+': '+fraction+' gemeistert','data-level="done-'+n+'"')+
        '<progress aria-label="'+ui.esc('Level '+n+' gemeistert · 已掌握第 '+n+' 级')+'" max="'+verbs.length+'" value="'+count+'"></progress></div>';
    }).join('')+'</article>';
}
const rowRecord=(n,row,perf,ui)=>{
  if(n===1){
    if(perf===null)return ui.note('学习进度不可用。','Lernstand nicht verfügbar.');
    if(perf.correct===null)return ui.note('尚未评分。','Noch nicht bewertet.');
    return '<p>'+starMarkup(perf.stars,ui)+'</p>';
  }
  const s=row?.[n];if(!s)return ui.note('尚未练习。','Noch nicht geübt.');
  return '<p>'+(s.latest===null?ui.words('最近一轮有未判定答案','Letzte Runde nicht vollständig bewertbar'):
    ui.words('上次成绩','Zuletzt')+' '+starMarkup(levelStars(s.latest),ui))+'</p>'+
    (s.best===null?'':'<p>'+ui.words('最高成绩','Bestleistung')+' '+starMarkup(levelStars(s.best),ui)+'</p>');
};
export function verbLevelMenu({verb,progress,bank,performance,loading,failed,l1Mistakes},ui){
  const row=progress.verbs[verb.id], open=unlockedLevel(row), resume=progress.active?.id===verb.id&&isBankRound(bank,progress.active)?progress.active:null;
  const errors=[2,3].filter(n=>row?.[n]?.errors.length&&canStartLevel(bank,progress,verb.id,n));
  const next=[2,3].find(n=>n<=open&&displayLevel(row)<n&&canStartLevel(bank,progress,verb.id,n));
  return '<article class="card gv-level-menu" data-level-verb="'+ui.esc(verb.id)+'">'+ui.title(verb.zh,verb.de)+
    (resume||next?ui.action('levelStart','继续学习','Weiterlernen','data-level="'+(resume?.level??next)+'"',true):'')+
    '<div class="gv-actions">'+ui.action('levelCard','动词卡片','Verbkarte')+ui.action('levelBack','返回动词列表','Zurück zur Verbliste')+'</div>'+
    '<ul class="gv-level-menu-rows">'+[1,2,3].map(n=>{
      const available=n===1||canStartLevel(bank,progress,verb.id,n);
      const locked=n>open;
      return '<li data-verb-accent="'+label[n][2]+'"><h3>'+levelName(n,ui)+'</h3>'+
        (locked?ui.note('🔒 在第 '+(n-1)+' 级获得 5 星后解锁。','🔒 Nach 5 Sternen in Level '+(n-1)+' freigeschaltet.'):
         available?rowRecord(n,row,performance,ui):loading?ui.note('正在加载练习。','Aufgaben werden geladen.'):failed?ui.action('levelRetry','重新加载练习','Aufgaben erneut laden'):ui.note('此级练习暂未提供。','Für dieses Verb sind noch keine Aufgaben für dieses Level verfügbar.'))+
        (available&&n>1?ui.note('12 题首次作答至少答对 11 题，即可获得 5 星。','5 Sterne ab 11 von 12 richtigen Erstantworten.'):'')+
        (available?ui.action('levelStart','开始第 '+n+' 级','Level '+n+' üben','data-level="'+n+'"'):'')+
        (errors.includes(n)||n===1&&l1Mistakes?ui.action('levelErrors','练习本级错题','Fehler aus Level '+n+' üben','data-level="'+n+'"'):'')+
        '</li>';
    }).join('')+'</ul>'+ui.repeatPin(verb.id)+'</article>';
}
export function levelsPracticeMarkup(ui){
  return '<section class="gv-level-practice"><h3>'+ui.words('按级别练习','Nach Lernlevel üben')+'</h3>'+
    '<div class="gv-design-grid">'+[1,2,3].map(n=>ui.action('levelFilter','第 '+n+' 级','Level '+n,'data-level="'+n+'"')).join('')+'</div></section>';
}
const bipair=(pair,ui,task,verb,field='context',requiredSource=false)=>!pair?'':(pair.de?'<p lang="de">'+ui.exercise.textMarkup(pair.de,{id:'level:'+verb.id+':'+task.id+':'+field,verb:verb.id})+'</p>':'')+
  '<p '+(requiredSource?'class="gv-required-source" ':pair.de?'class="gv-translation" ':'')+'lang="zh-Hans">'+ui.esc(pair.zh)+'</p>';
// These contexts are source material for the answer, not optional translations.
function requiredChineseSource(task,context){
  return !!context&&(task.kind==='translate'||/chinesisch/i.test(context.de??'')||
    context.de==='Beispiel aus dem Kurs; ändere nur die Person und den Satztyp.');
}
// Explicit task/model pairs with exact existing sentence recordings; never guess an
// audio match from a similar text. The media resolver rechecks both ID and text.
const objectiveAudioSources=[
  ['wohnen',['l2-s09-a','l2-s09-b'],'Ich wohne jetzt in Bonn.',null],
  ['aussteigen',['l2-s09-a','l2-s09-b'],'Ich steige am Bahnhof aus.',null],
  ['kosten',['l3-s09-b'],'Was kostet das Zimmer pro Nacht?',['plus','kosten',2,'model']],
  ['warten',['l2-s10-a','l2-s10-b'],'Der Zug kommt in zehn Minuten. Wir warten ab jetzt noch zehn Minuten.',['plus','warten',5,'model']],
  ['helfen',['l2-s10-a','l2-s10-b'],'Mein älterer Bruder hilft im Laden beim Tragen.',['round','helfen','retry',2]],
  ['öffnen',['l2-s10-a','l2-s10-b'],'Es ist zu warm im Zimmer. Öffne bitte das Fenster, dann kommt Luft herein.',['plus','öffnen',5,'model']],
  ['besuchen',['l3-s09-b'],'Wen besuchst du am Wochenende?',['plus','besuchen',2,'model']],
  ['duschen',['l3-s09-b'],'Wann duschst du heute?',['plus','duschen',2,'model']]
];
function objectiveAudioButtons(verb,task,ui){
  const text=task.objective?.model?.de;
  const source=objectiveAudioSources.find(([v,ids,t])=>v===verb.id&&ids.includes(task.id)&&t===text);
  if(!source)return '';
  const id=source[3]?JSON.stringify(source[3]):'level:'+verb.id+':'+task.id+':objective-model';
  return ui.exercise.audioMarkup?.(id,text)??'';
}
function audioButtons(task,role,ui){
  return (task.audio??[]).map((a,i)=>a.role===role?ui.action('levelAudio',
    role==='prompt'?'听录音 '+(i+1):'听示范答案',
    role==='prompt'?'Aufnahme '+(i+1)+' hören':'Musterantwort anhören','data-level-audio="'+i+'"'):'').join('');
}
export function levelTaskMarkup({verb,round,task,navAway,unsaved=false,submitted=null,heard=false},ui){
  const item=round.objective?task.objective:task, result=round.results[round.i];
  const cue=round.objective?null:({
    'dürfen/l2-s08-b':['尊称：您','Höfliche Anrede (Sie)'],
    'leben/l2-s08-b':['单数：她','Eine Frau (sie)'],
    'liegen/l2-s07-b':['复数：多张卡片','Mehrere Karten (sie)'],
    'mieten/l2-s08-b':['复数：几位女性','Mehrere Frauen (sie)'],
    'liegen/l2-s02-a':['复数：多张卡片','Mehrere Karten (sie)'],
    'mieten/l2-s02-a':['复数：几位女性','Mehrere Frauen (sie)'],
    'rauchen/l2-s02-a':['单数：她','Eine Frau (sie)'],
    'telefonieren/l2-s01-a':['复数：他们','Mehrere Personen (sie)'],
    'telefonieren/l2-s02-b':['复数：他们','Mehrere Personen (sie)'],
    'wollen/l2-s02-a':['复数：他们','Mehrere Personen (sie)'],
    'leben/l2-s01-a':['单数：她','Eine Frau (sie)'],
    'leben/l2-s07-b':['单数：她','Eine Frau (sie)'],
    'schwimmen/l2-s07-a':['复数：他们','Mehrere Personen (sie)'],
    'schwimmen/l2-s08-b':['复数：他们','Mehrere Personen (sie)'],
    'überweisen/l2-s01-a':['复数：他们','Mehrere Personen (sie)'],
    'überweisen/l2-s07-b':['复数：他们','Mehrere Personen (sie)'],
    'verkaufen/l2-s01-a':['复数：他们','Mehrere Personen (sie)'],
    'verkaufen/l2-s07-b':['复数：他们','Mehrere Personen (sie)'],
    'vermieten/l2-s08-a':['复数：他们','Mehrere Personen (sie)'],
    'vermieten/l2-s07-b':['复数：他们','Mehrere Personen (sie)'],
    'vorstellen/l2-s01-a':['复数：他们','Mehrere Personen (sie)'],
    'vorstellen/l2-s02-b':['复数：他们','Mehrere Personen (sie)'],
    'wiederholen/l2-s01-a':['复数：他们','Mehrere Personen (sie)'],
    'wiederholen/l2-s02-b':['复数：他们','Mehrere Personen (sie)']
  })[verb.id+'/'+task.id];
  const prompt=task.kind==='listen';
  const reportNote=!!(round.objective&&prompt&&task.id.endsWith('-report')&&item.prompt.de.includes('Name: Angabe'));
  const explain=(why,rubric)=>(why?'<p>'+ui.words(why.zh,why.de)+'</p>':'')+
    (rubric?.length?'<ul>'+rubric.map(r=>'<li>'+ui.words(r.zh,r.de)+'</li>').join('')+'</ul>':'');
  const reportWhy={de:'Vergleiche die beiden gehörten Ergänzungen und ihre Zuordnung zu den Namen. Die Notiz braucht keine angepasste Verbform.',zh:'核对两段录音中的补充信息及其对应的人名。听力笔记不需要调整动词形式。'};
  const reportRubric=[
    {de:'Nenne beide gehörten Zusatzangaben bei den richtigen Namen.',zh:'把两段录音中的补充信息分别写在对应人名后。'},
    {de:'Nutze das verlangte Format Name: Angabe | Name: Angabe.',zh:'使用要求的格式：人名: 补充信息 | 人名: 补充信息。'}
  ];
  const heading=round.errors?ui.words('错题练习','Fehlertraining')+' · ':'';
  return '<article class="card gv-level-task" data-level-task="'+ui.esc(task.id)+'">'+ui.title(verb.zh,verb.de)+
    '<p class="hint">'+heading+levelName(round.level,ui)+' · '+ui.words((round.i+1)+'／'+round.picked.length+' 题',(round.i+1)+' / '+round.picked.length+' Aufgaben')+'</p>'+
    '<progress aria-label="Aufgabenfortschritt · 练习进度" max="'+round.picked.length+'" value="'+(round.i+Number(round.feedback))+'"></progress>'+
    '<h3>'+ui.words(...skills[task.kind])+'</h3>'+
    (round.objective?ui.note('原答案可能还有其他正确写法。请做一道新的同类题来验证。','Deine erste Formulierung kann gültig sein. Zeige dieselbe Fertigkeit in einer neuen, eindeutig prüfbaren Aufgabe.'):
      '')+
    '<p>'+ui.words(item.prompt.zh,item.prompt.de)+'</p>'+(cue?ui.note(...cue):'')+bipair(item.context,ui,task,verb,round.objective?'objective':'context',requiredChineseSource(task,item.context))+
    (prompt?'<div class="gv-actions">'+audioButtons(task,'prompt',ui)+'</div>'+
      (round.feedback?'':'<p class="hint" role="status" data-level-listening-status>'+
       (heard?ui.words('录音已全部听完。现在可以检查答案。','Alle Aufnahmen sind vollständig gehört. Du kannst die Antwort prüfen.'):
        ui.words('请先完整听完本题的所有录音。','Höre zuerst alle Aufnahmen dieser Aufgabe vollständig an.'))+'</p>'):'')+
    (round.feedback?'<div class="feedback" tabindex="-1" data-level-feedback role="status"><strong>'+(
      result===1?ui.words('正确','Richtig'):result===0?ui.words('请看正确写法','Schau dir die richtige Form an'):
      ui.words('未评分：可能还有其他写法','Nicht bewertet: Weitere Formulierungen können richtig sein.'))+'</strong>'+
      (typeof submitted==='string'?'<div data-level-own-answer><strong>'+ui.words('你的答案','Deine Antwort')+'</strong><p lang="de" style="white-space:pre-wrap;overflow-wrap:anywhere">'+ui.esc(submitted)+'</p></div>':'')+
      bipair(item.model,ui,task,verb,round.objective?'objective-model':'model')+
      (!round.objective?audioButtons(task,'model',ui):
        objectiveAudioButtons(verb,task,ui)+'<details><summary>'+ui.words('查看原题示范答案','Musterantwort zur ursprünglichen Aufgabe')+'</summary>'+
        bipair(task.model,ui,task,verb,'model')+audioButtons(task,'model',ui)+(reportNote?explain(task.why,task.rubric):'')+'</details>')+
      (reportNote?explain(reportWhy,reportRubric):explain(task.why,task.rubric))+
      '</div>'+ui.action('levelNext',round.i+1===round.picked.length?'查看结果':'下一题',round.i+1===round.picked.length?'Auswerten':'Weiter','',true):
      '<form data-level-form class="gv-level-form"><label for="gv-level-answer">'+ui.words('用德语作答','Antwort auf Deutsch')+'</label>'+
      '<textarea id="gv-level-answer" name="answer" rows="3" required maxlength="450" autocapitalize="off" autocomplete="off" spellcheck="false"></textarea>'+
      '<button type="submit" class="primary"'+(prompt&&!heard?' disabled':'')+'>'+ui.words('检查答案','Antwort prüfen')+'</button></form>'+
      ui.action('levelSkip','跳过此题（未评分）','Aufgabe überspringen (ohne Wertung)'))+
    (unsaved?'<p role="alert" class="hint">'+ui.words('未能保存。请重试；如果在另一页面继续了练习，请先返回。','Nicht gespeichert. Versuche es erneut. Falls du in einem anderen Tab weitergeübt hast, gehe zuerst zurück.')+'</p>':'')+
    '<div class="gv-actions">'+ui.action('levelMenuPause','返回动词菜单','Zum Verbmenü')+(navAway??'')+'</div></article>';
}
export function levelResultMarkup({verb,level,results,daily,errorMode,dailyReviewOutcome},ui){
  const known=results.filter(r=>r===0||r===1).length, right=results.filter(r=>r===1).length;
  const complete=known===LEVEL_SIZE, stars=levelStars(right);
  return '<article class="card gv-level-result" data-level-result="'+level+'">'+ui.title('本轮结果','Rundenergebnis')+
    '<p>'+ui.words(verb.zh,verb.de)+' · '+levelName(level,ui)+'</p>'+
    '<p>'+ui.words(right+'／'+results.length+' 题答对',right+' / '+results.length+' richtig')+'</p>'+
    (errorMode?ui.note('错题练习不改变星级。','Fehlertraining verändert keine Sterne.'):
      complete?'<p>'+starMarkup(stars,ui)+'</p>'+
        (right>=LEVEL_MIN_FIVE&&level===2?ui.note('第 3 级已永久解锁。','Level 3 ist dauerhaft freigeschaltet.'):''):
        ui.note('含有未评分的答案。本轮不计星，已获得的星级和解锁不会丢失。','Diese Runde enthält unbewertete Antworten und gibt keine Sterne. Bisher erspielte Sterne und Freischaltungen bleiben erhalten.'))+
    (dailyReviewOutcome==='saved'?ui.note('复习日期已更新，星级不变。','Wiederholungstermin aktualisiert; Sterne bleiben unverändert.'):
      dailyReviewOutcome==='ungraded'?ui.note('还有未评分的答案，复习日期不变。','Unbewertete Antworten: Der Wiederholungstermin bleibt unverändert.'):'')+
    '<div class="gv-actions">'+
      (daily?ui.action('levelDayNext','继续今日练习','Tagesrunde fortsetzen','',true):'')+
      ui.action('levelMenuPause','返回动词菜单','Zum Verbmenü','',!daily)+'</div></article>';
}
