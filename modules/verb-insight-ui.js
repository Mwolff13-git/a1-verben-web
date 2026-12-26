import {formPromptAt} from './v16-round-model.js?v=qa-content-p6-20261226';
import {mediaKey,sentenceWithAnswer} from './verb-exercise-media.js?v=qa-content-p6-20261226';
import {wrongFormExplanation} from './v19-form-feedback.js?v=qa-content-p6-20261226';
import {designIcon,designLabel as bi} from './verb-design-shell.js?v=qa-content-p6-20261226';

const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const date=(value,lang)=>new Intl.DateTimeFormat(lang,{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'})
  .format(new Date(value+'T00:00:00Z'));
const skills={
  form:['Verbform im Satz','句中的动词形式'],
  order:['Satzbau','语序'],
  complement:['Ergänzungen und Präpositionen','补语和介词'],
  correction:['Fehler erkennen und korrigieren','找错与改错'],
  transfer:['In neuen Situationen anwenden','在新情境中运用'],
};
const persons={
  ich:['ich','我'],du:['du','你'],'er/sie/es':['er / sie / es','他／她／它'],
  wir:['wir','我们'],ihr:['ihr','你们'],'sie/Sie':['sie / Sie','他们／您'],
};
const modes={
  choice:['Auswahlaufgaben (Lernrunde / gezielte Übung)','选择题（常规练习／专项练习）'],
  typed:['Verbformen selbst eingeben','自己输入动词形式'],
  dialogue:['Verben im Dialog anwenden','在对话中运用动词'],
};
export function insightName(stat,actualGrammar=[]){
  if(stat.kind==='mode')return modes[stat.key]??['Weitere Übungen','其他练习'];
  if(stat.kind==='person')return persons[stat.key];
  if(stat.kind==='skill')return skills[stat.key];
  if(stat.kind==='type')return ['Trennbare Verben','可分动词'];
  const t=actualGrammar.flatMap(topic=>[topic,...(topic.practiceSections??[])]).find(t=>t.id===stat.key);
  return t?[t.de,t.zh]:['Grammatik','语法'];
}
const correct=(attempts,wrong)=>attempts?bi((attempts-wrong)+' / '+attempts+' beim ersten Versuch richtig','首次答对 '+(attempts-wrong)+'／'+attempts+' 题'):bi('Noch keine Antworten','还没有答题记录');
const misses=(attempts,wrong)=>bi(wrong+' von '+attempts+' Erstantworten waren falsch.','首次作答共 '+attempts+' 题，其中 '+wrong+' 题答错。');
const button=(action,label,attrs='')=>'<button type="button" data-action="'+action+'" '+attrs+'>'+label+'</button>';
const heading=(id,de,zh)=>'<h3 id="'+id+'">'+bi(de,zh)+'</h3>';
const hint=(de,zh)=>'<p class="hint">'+bi(de,zh)+'</p>';
const dueButton=(entry,cls='')=>button('insightDue',designIcon('repeat')+'<span>'+bi(entry.de+' wiederholen','复习 '+entry.de+'（'+entry.zh+'）')+'</span>',
  'data-insight-verb="'+esc(entry.id)+'" class="gv-insight-inline '+cls+'"');
export function homeDueMarkup(due=[]){
  if(!due.length)return '';
  const n=due.length;
  return '<article class="card gv-insight-home" data-verb-accent="review"><h3>'+
    bi(n===1?'1 Verb zur Wiederholung fällig':n+' Verben zur Wiederholung fällig','有 '+n+' 个动词到了复习时间')+
    '</h3>'+dueButton(due[0],'primary')+'</article>';
}
export function progressInsightsMarkup(summary,verbs,grammar){
  const {totals,person,skill,grammar:grammarRows,types=[],recommendation:rec,scheduled,due,topics,sampleLimited,byMode=[]}=summary;
  const target=verbs.get(rec.verbId), specific=rec.kind==='grammar'||!!target;
  const top=rec.kind==='continue'||!specific?
    hint(totals.attempts?'Noch keine klare Schwäche. Übe weiter, damit die Empfehlung aussagekräftiger wird.':'Nach deinen ersten Übungen findest du hier passende Empfehlungen.',
      totals.attempts?'目前还没有明显薄弱项。继续练习后，推荐会更准确。':'做过练习后，这里会推荐适合你的练习。')+
    button('resume',bi('Lernpfad öffnen','打开学习路径')):
    '<p><strong>'+bi(...insightName(rec,grammar))+'</strong> '+(target?bi('mit „'+target.de+'“','用「'+target.de+'」练习'):'')+'</p><p class="hint">'+misses(rec.attempts,rec.wrong)+'</p>'+
    button('insightRecommend',bi('Gezielte Übung öffnen','打开专项练习'),'class="primary"');
  const list=(rows)=>'<ul class="gv-insight-stats">'+rows.map(row=>'<li data-insight-kind="'+esc(row.kind)+'" data-insight-key="'+esc(row.key)+'" data-attempts="'+row.attempts+'" data-wrong="'+row.wrong+'"><strong>'+bi(...insightName(row,grammar))+'</strong><small>'+correct(row.attempts,row.wrong)+'</small></li>').join('')+'</ul>';
  const modeRows=Object.keys(modes).map(key=>byMode.find(x=>x.key===key)??{kind:'mode',key,attempts:0,wrong:0});
  const applicationAnalysis='<h4>'+bi('Nach Trainingsform','按训练方式')+'</h4>'+list(modeRows)+
    hint('Die Trainingsformen sind getrennt. Ältere oder andere Antworten erscheinen nur in der Gesamtauswertung, wenn ihre Trainingsform nicht eindeutig ist.','各训练方式单独统计。训练方式不明确的旧答案或其他答案只计入总体分析。');
  const analysis=totals.attempts?'<details class="gv-insight-details"><summary>'+bi('Auswertung ansehen','查看答题分析')+'</summary>'+
    applicationAnalysis+'<h4>'+bi('Konjugation: nach Person','动词变位：按人称')+'</h4>'+list(person)+
    '<h4>'+bi('Satzbau und weitere Fertigkeiten','语序及其他技能')+'</h4>'+list(skill)+
    '<h4>'+bi('Grammatik-Vertiefungen','语法进阶练习')+'</h4>'+
    (grammarRows.length?list(grammarRows):hint('Noch keine ausgewerteten Grammatikaufgaben.','还没有可统计的语法练习。'))+
    (types.length?'<h4>'+bi('Typische Stolperstellen','常见难点')+'</h4>'+list(types):'')+
    '</details>':hint('Noch keine auswertbaren Erstantworten. Ältere Bewertungen werden nicht nachträglich als Antworten gezählt.',
      '还没有可统计的首次作答。旧评分不会换算成答题记录。')+applicationAnalysis;
  const reviewRows=scheduled.map(entry=>{
    // A validated civil date near 9999-12-31 can have a review interval
    // that runs beyond the supported calendar. Do not format or offer it.
    const label=entry.dueDay===null?bi('Kein darstellbarer Wiederholungstermin','无法显示复习日期'):
      bi(entry.due?'Fällig seit '+date(entry.dueDay,'de-DE'):'Nächste Wiederholung: '+date(entry.dueDay,'de-DE'),
        entry.due?date(entry.dueDay,'zh-CN')+'起可复习':'下次复习：'+date(entry.dueDay,'zh-CN'));
    return '<li><div><strong>'+bi(entry.de,entry.zh)+'</strong><small>'+label+'</small></div>'+
      (entry.due&&entry.dueDay!==null?dueButton(entry):'')+'</li>';
  }).join('');
  const review=scheduled.length?
    '<p><strong>'+bi(due.length?due.length+' fällig':'Heute nichts fällig','待复习 '+due.length+' 个')+'</strong></p>'+
    (due.length?dueButton(due[0],'primary'):'')+
    '<details class="gv-insight-details"><summary>'+bi('Alle '+scheduled.length+' geplanten Wiederholungen','查看全部 '+scheduled.length+' 项复习计划')+'</summary><ul class="gv-insight-stats">'+reviewRows+'</ul></details>':
    hint('Der Wiederholungsplan beginnt nach deiner ersten vollständig beantworteten Runde.','完成第一个完整练习轮次后，这里会生成复习计划。');
  return '<section class="card gv-insight" data-verb-accent="grammar" aria-labelledby="gv-insight-recommend">'+
    heading('gv-insight-recommend','Als Nächstes üben','下一步练习')+top+'</section>'+
    '<section class="card gv-insight" aria-labelledby="gv-insight-analysis">'+
    heading('gv-insight-analysis','Stärken und Schwächen','掌握情况与薄弱项')+
    hint('Hier zählen bewertbare Erstantworten aus Level 1, Konjugation, Lückensätzen, Satzbau, Abschlusstest, Anwenden und Grammatik-Vertiefungen. Die älteren Grammatik-Basisübungen sind nicht enthalten. Reguläre Runden in Level 2 und 3 stehen separat unter „Fortschritt je Level“ und sind in dieser Analyse nicht enthalten. Wiederholungsversuche und alte Sterne zählen nicht.','此处统计第 1 级、动词变位、填空、语序、小测验、运用和语法进阶练习的可评分首次作答。旧版语法基础练习不计入。第 2、3 级常规练习另见“各级学习进度”，不计入此处分析。重试和旧星级不计入。')+
    (totals.attempts?'<p>'+correct(totals.attempts,totals.wrong)+'</p>':'')+
    (sampleLimited?hint('Die Auswertung umfasst die zuletzt erfassten Übungsrunden.','此处仅统计最近记录的练习轮次。'):'')+analysis+'</section>'+
    '<section class="card gv-insight" data-verb-accent="review" aria-labelledby="gv-insight-repeat">'+
    heading('gv-insight-repeat','Wiederholungsplan','复习计划')+review+
    hint('Schwierige Verben kommen früher wieder. Sichere Runden an verschiedenen Tagen verlängern den Abstand. Deine Markierung „Weiter wiederholen“ bleibt davon unabhängig.',
      '较难的动词会更早安排复习。不同日期多次答得好，复习间隔会延长。“继续复习”的手动标记不受影响。')+'</section>'+
    '<section class="card gv-insight" data-verb-accent="vocab" aria-labelledby="gv-insight-topics">'+
    heading('gv-insight-topics','Fortschritt nach Themen','各主题学习进度')+
    '<ul class="gv-insight-topics">'+topics.filter(t=>t.total>0).map(t=>'<li>'+button('overviewTopic',
      '<strong>'+bi(t.de,t.zh)+'</strong><small>'+bi(t.learned+' / '+t.total+' gelernt','已掌握 '+t.learned+'／'+t.total+' 个')+'</small>'+
      '<progress aria-hidden="true" max="'+t.total+'" value="'+t.learned+'"></progress>'+
      '<small>'+bi(t.working+' in Arbeit · '+t.review+' wiederholen · '+t.new+' neu','学习中 '+t.working+' · 待复习 '+t.review+' · 新动词 '+t.new)+'</small>',
      'data-insight-topic="'+esc(t.id)+'"')+'</li>').join('')+'</ul></section>';
}

/** Pick a matching item in the real corpus; a recommendation never overwrites a paused full round. */
export function coachingItem(coach,v,entry,plus){
  if(!v||coach.verbId!==v.id||!['person','skill'].includes(coach.kind))return null;
  const seed=Number.parseInt(coach.insightId.slice(-8),16);
  if(coach.kind==='person'){
    const p=Object.keys(persons).indexOf(coach.key);
    const matching=(entry?.rounds??[]).flatMap((r,i)=>r.person===p?[i]:[]);
    if(!matching.length)return null;
    const position=matching[seed%matching.length], raw=formPromptAt(v,entry,position,seed);
    return {...raw,options:raw.options,correct:raw.options.indexOf(raw.answer),prompt:raw.de,cue:raw.zh,
      model:sentenceWithAnswer(raw.de,raw.answer),modelZh:raw.zh,media:mediaKey('round',v.id,'main',position)};
  }
  const raw=plus?.[Object.keys(skills).indexOf(coach.key)];
  if(!raw)return null;
  const offset=seed%raw.choices.length, order=raw.choices.map((_,i)=>(i+offset)%raw.choices.length);
  return {...raw,options:order.map(i=>raw.choices[i]),correct:order.indexOf(raw.key),prompt:raw.stemDe,cue:raw.cueZh,
    model:raw.modelDe,modelZh:raw.modelZh,media:mediaKey('plus',v.id,raw.slot,'model')};
}
export function coachingMarkup(coach,v,item,ui){
  const {title,esc,note,action,exercise}=ui, answered=Number.isInteger(coach.choice);
  if(!item)return '<article class="card">'+title('专项练习暂不可用','Gezielte Übung gerade nicht verfügbar')+
    note('你已保存的进度不会丢失。','Dein gespeicherter Lernstand bleibt erhalten.')+
    action('retryPlusData','重新加载练习','Übungen erneut laden')+'</article>';
  const label=insightName(coach), correct=answered&&coach.choice===item.correct;
  const promptId=coach.kind==='skill'?mediaKey('plus',v.id,item.slot,'prompt'):mediaKey(item.media,'prompt');
  const why=coach.kind==='skill'?{de:item.whyDe,zh:item.whyZh}:
    !correct&&answered?wrongFormExplanation(v,{...item,person:item.actualPerson},item.options[coach.choice]):null;
  const feedback=!answered?'':'<div class="feedback" role="status" tabindex="-1" data-round-feedback><strong>'+
    bi(correct?'Richtig':'Noch nicht richtig',correct?'正确':'还不正确')+'</strong>'+
    (why?'<p>'+bi(why.de,why.zh)+'</p>':'')+
    '<p lang="de">'+exercise.textMarkup(item.model,{id:item.media,verb:v.id})+'</p>'+
    exercise.audioMarkup(item.media,item.model)+'<p lang="zh-Hans" class="gv-translation">'+esc(item.modelZh)+'</p></div>';
  return '<article class="card" data-insight-coaching="'+esc(coach.kind)+'">'+title('专项练习','Gezielte Übung')+
    '<p><strong>'+bi(...label)+'</strong> · '+bi(v.de,v.zh)+'</p>'+
    note('这个单题练习不改变星级或复习标记。','Diese Einzelaufgabe ändert weder Sterne noch Wiederholungsmarkierungen.')+
    '<h3 class="gv-task" lang="de">'+exercise.textMarkup(item.prompt,{id:promptId,verb:v.id})+'</h3>'+
    (!answered?'<details><summary>'+bi('Chinesische Hilfe anzeigen','查看中文提示')+'</summary><p lang="zh-Hans">'+esc(item.cue)+'</p></details>':'')+
    item.options.map((a,i)=>'<button type="button" class="option'+(answered&&coach.choice===i?' '+(correct?'correct':'wrong'):'')+
      '" data-action="insightAnswer" data-choice="'+i+'" lang="de"'+(answered?' disabled':'')+'>'+esc(a)+'</button>').join('')+
    feedback+'</article>';
}
