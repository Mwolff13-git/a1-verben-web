/** Extra application practice; the regular eleven-task flow has its own screen/state. */
import {wrongFormExplanation} from './v19-form-feedback.js?v=qa-content-p6-20261226';
import {mediaKey} from './verb-exercise-media.js?v=qa-content-p6-20261226';
import {designLabel as bi,tile} from './verb-design-shell.js?v=qa-content-p6-20261226';

const statusLabels={
  new:['Neu','新动词'],working:['In Arbeit','学习中'],review:['Wiederholen','待复习'],learned:['Gelernt','已学会']
};
export function applicationSelectionRows(verbs,statusFor,selected,ui){
  const {esc}=ui;
  return verbs.length?verbs.map(v=>{
    const status=statusFor(v.id),label=statusLabels[status]??['Lernstand nicht verfügbar','学习进度不可用'];
    return '<label class="gv-application-choice"><input type="checkbox" data-application-choice="'+esc(v.id)+'"'+
      (selected.has(v.id)?' checked':'')+'><span><strong lang="de">'+esc(v.de)+'</strong><span lang="zh-Hans">'+esc(v.zh)+'</span>'+
      (v.disambiguationZh?'<small lang="zh-Hans">'+esc(v.disambiguationZh)+'</small>':'')+
      '<small class="gv-state" data-state="'+esc(status)+'">'+bi(...label)+'</small></span></label>';
  }).join(''):'<p class="hint">'+bi('Keine Verben gefunden. Ändere die Filter.','未找到动词。请调整筛选条件。')+'</p>';
}
export function applicationSelectionCount(count,total,visibleSelected){
  const hidden=count-visibleSelected;
  return bi(total+' Treffer · '+count+' ausgewählt · '+(6*count)+' Aufgaben',
    total+' 个结果 · 已选 '+count+' 个 · '+(6*count)+' 道题')+
    (hidden?' <small>'+bi(hidden+' ausgewählte Verben außerhalb der aktuellen Anzeige',hidden+' 个已选动词不在当前列表中')+'</small>':'');
}
export function applicationDifficultyNote(difficult,available=true){
  if(!available)return bi('Lernstatistik nicht verfügbar.','学习统计不可用。');
  return difficult.length?bi('Bis zu fünf Verben nach dokumentierten Fehlern in Erstantworten.','根据首次作答的错误记录，最多添加五个动词。'):bi('Noch keine Fehler in Erstantworten erfasst.','目前还没有首次作答的错误记录。');
}
function selectionMarkup({verbs,groups=[],statusFor=()=> 'new',selected=new Set(),filters={},difficult=[],statisticsAvailable=true},ui){
  const {esc}=ui;
  const option=(id,de,zh,value)=>'<option value="'+esc(id)+'"'+(id===value?' selected':'')+'>'+esc(de+' · '+zh)+'</option>';
  return '<div data-application-selection>'+
    '<label for="gv-application-query">'+bi('Grundform, Verbform oder Chinesisch suchen','搜索原形、变位或中文')+'</label>'+
    '<input id="gv-application-query" type="search" value="'+esc(filters.query??'')+'" placeholder="fahren / fährst / 乘车" autocomplete="off">'+
    '<div class="gv-filters"><label for="gv-application-group">'+bi('Thema','主题')+'<select id="gv-application-group">'+
      option('','Alle Themen','所有主题',filters.group??'')+groups.map(g=>option(g.id,g.de,g.zh,filters.group)).join('')+'</select></label>'+
      '<label for="gv-application-progress">'+bi('Lernstand','进度')+'<select id="gv-application-progress">'+
      option('','Alle Lernstände','所有进度',filters.progress??'')+Object.entries(statusLabels).map(([id,label])=>option(id,...label,filters.progress)).join('')+'</select></label></div>'+
    '<div class="gv-application-selection-actions">'+
    '<button type="button" data-action="applicationDifficult"'+(!difficult.length?' disabled':'')+'>'+bi('Schwierige Verben hinzufügen','添加易错动词')+'</button>'+
    '<button type="button" data-action="applicationResetFilters">'+bi('Filter löschen','清除筛选')+'</button></div>'+
    '<p class="hint" data-application-difficult-note>'+ applicationDifficultyNote(difficult,statisticsAvailable)+'</p>'+
    '<label class="gv-application-selected-only"><input type="checkbox" id="gv-application-selected-only"'+(filters.selectedOnly?' checked':'')+'>'+bi('Nur ausgewählte anzeigen','仅显示已选动词')+'</label>'+
    '<p data-application-selection-count role="status">'+applicationSelectionCount(selected.size,verbs.length,verbs.filter(v=>selected.has(v.id)).length)+'</p>'+
    '<div class="gv-application-selection-actions"><button type="button" data-action="applicationTyped" class="primary"'+(selected.size?'':' disabled')+'>'+bi('Eingabetraining starten','开始输入练习')+'</button>'+
    '<button type="button" data-action="applicationClear"'+(selected.size?'':' disabled')+'>'+bi('Auswahl aufheben','取消所有选择')+'</button></div>'+
    '<div class="gv-application-choices" data-application-choices role="group" aria-label="Verben auswählen · 选择动词">'+applicationSelectionRows(verbs,statusFor,selected,ui)+'</div></div>';
}

export function applicationMenuMarkup({verbs,eligible,active,paused=false,groups,statusFor,selected,filters,difficult,statisticsAvailable=true,progressAvailable=true},ui){
  const {title,note,esc,action}=ui;
  return '<article class="card gv-application" data-application="menu">'+title('运用动词','Anwenden')+
    note('独立练习：只统计首次作答，不改变原有星级和复习计划。','Eigenständiges Training: Nur Erstantworten werden ausgewertet. Sterne und Wiederholungsplan bleiben unverändert.')+
    (paused?'<p class="hint" data-application-paused-note>'+bi('Dein begonnener Dialog wartet, bis alle nötigen Verben wieder als gelernt gelten.','已开始的对话会保留，直到所需动词重新标记为已掌握。')+'</p>':'')+
    (active?action('applicationResume','继续本页的未完成练习','Aktuelle Anwendung fortsetzen','',true):'')+
    '<section aria-labelledby="gv-typed-title"><h3 id="gv-typed-title">'+bi('Verbformen selbst eingeben','自己输入动词形式')+'</h3>'+
    note('选择一个或多个动词，自行输入句子缺少的动词形式。每个动词六道题。','Wähle ein oder mehrere Verben und tippe die fehlenden Formen selbst. Pro Verb gibt es sechs Aufgaben.')+
    selectionMarkup({verbs,groups,statusFor,selected,filters,difficult,statisticsAvailable},ui)+'</section>'+
    '<section aria-labelledby="gv-dialogue-title"><h3 id="gv-dialogue-title">'+bi('Verben im Dialog anwenden','在对话中运用动词')+'</h3>'+
    note('在一个真实的日常情景中，练习多个已学会的动词。','Übe mehrere bereits gelernte Verben gemeinsam in einer Alltagssituation.')+
    (eligible.length?'<p class="hint">'+bi(eligible.length+' passende Dialoge','有 '+eligible.length+' 个适合的对话')+'</p>'+
      '<label for="gv-application-scene">'+bi('Situation wählen','选择情景')+'</label><select id="gv-application-scene">'+eligible.map(d=>'<option value="'+esc(d.id)+'">'+esc(d.de+' · '+d.zh)+'</option>').join('')+'</select>'+
      action('applicationDialogue','开始对话','Dialog starten','',true):
      '<p class="hint" data-application-empty="dialogue">'+(progressAvailable?bi('Noch kein Dialog passt zu deinen gelernten Verben. Lerne zunächst mehrere Verben in einer normalen Lernrunde.','目前没有与已掌握动词相匹配的对话。请先在常规练习中学会多个动词。'):bi('Lernstand nicht verfügbar. Dialoge können nicht ausgewählt werden.','学习进度不可用，无法选择对话。'))+'</p>'+tile('overview','list','Alle Verben','所有动词','vocab'))+
    '</section>'+action('applicationBack','返回专项练习','Zurück zu Üben')+'</article>';
}

export function applicationExplanation(verb,item,raw,feedback){
  if(feedback.caseOnly)return {de:'Die Verbform stimmt. Achte auf die Groß- und Kleinschreibung im Satz.',zh:'动词形式正确，请注意句中大小写。'};
  if(feedback.ok)return null;
  // Limit what is displayed from an arbitrary input; it is escaped at render time
  // and never written to storage or navigation history.
  const bounded=String(raw).replace(/[\p{Cc}\p{Cf}]/gu,'').slice(0,80);
  return wrongFormExplanation(verb,item,bounded)||{de:'Hier passt „'+item.answer+'“. Vergleiche die Form mit dem Subjekt.',zh:'这里应填“'+item.answer+'”。请对照句子的主语。'};
}
function speakerLabel(item){
  return item.speaker?'<p class="gv-application-speaker"><strong>'+bi(item.speaker.de,item.speaker.zh)+'</strong></p>':'';
}
function line(item,ui,{complete=false}={}){
  const {exercise,esc}=ui,text=complete?item.model:item.de,id=complete?item.audioId:mediaKey('application-prompt',item.verbId,item.index);
  return speakerLabel(item)+'<p class="gv-task" lang="de">'+exercise.textMarkup(text,{id,verb:item.verbId})+'</p>'+
    (complete?exercise.audioMarkup(item.audioId,item.model)+'<p class="gv-translation zh" lang="zh-Hans">'+esc(item.zh)+'</p>':'');
}
function dialogueContext(rows,ui,item,role,answered=false){
  return (rows??[]).map((r,i)=>{
    const id=mediaKey('application-context',item.index,role,i);
    return '<div class="gv-application-line">'+speakerLabel(r)+
      '<p lang="de">'+ui.exercise.textMarkup(r.de,{id,verb:item.verbId})+'</p>'+
      // Context lines, too, may carry an indirect hint. Audio is therefore
      // available only after the associated scored answer and only by the
      // existing exact-text resolver, never by a synthesized or nearby clip.
      (answered?ui.exercise.audioMarkup(r.audioId??id,r.de):'')+
      '<p class="gv-translation" lang="zh-Hans">'+ui.esc(r.zh)+'</p></div>';
  }).join('');
}
export function applicationSessionMarkup({session,scene,byId,why,unsaved,blocked=false},ui){
  const {title,note,action,esc}=ui;
  const mode=session.mode, dialogue=mode==='dialogue';
  const head=title(dialogue?'在对话中运用动词':'自己输入动词形式',dialogue?'Verben im Dialog anwenden':'Verbformen selbst eingeben');
  const total=session.items.length;
  const container=(markup)=>'<article class="card gv-application" data-application="'+mode+'">'+head+
    (scene?'<p><strong>'+bi(scene.de,scene.zh)+'</strong></p>':'')+markup+'</article>';
  const leave=action('applicationBack','返回运用练习','Zurück zu Anwenden');
  if(blocked)return '<article class="card gv-application" data-application="paused">'+head+
    '<p role="status">'+bi('Dieser Dialog pausiert, weil mindestens ein benötigtes Verb nicht mehr als gelernt gilt. Deine bisherigen Antworten bleiben erhalten.','此对话已暂停，因为至少有一个所需动词不再标记为已掌握。已作答的记录仍会保留。')+'</p>'+leave+'</article>';
  const warning=unsaved?note('至少一次首次作答无法保存。你仍可继续练习。','Mindestens eine Erstantwort konnte nicht gespeichert werden. Du kannst dennoch weiterüben.'):'';
  if(session.i>=total){
    const right=session.first.filter(Boolean).length;
    return container('<section data-application-result><h3>'+bi('Training beendet','练习结束')+'</h3><p>'+bi(right+' von '+total+' beim ersten Versuch richtig','首次答对 '+right+'／'+total+' 题')+'</p>'+
      note('此结果只进入运用练习的答题分析，不影响星级。','Dieses Ergebnis gehört zur Anwendungsauswertung, nicht zur Sternbewertung.')+warning+
      action('applicationAgain','再练一次','Noch einmal üben','',true)+leave+'</section>');
  }
  const item=session.items[session.i],v=byId.get(item.verbId),fb=session.feedback;
  const prior=dialogue&&session.i>0?'<section class="gv-application-context" aria-label="Bisheriger Dialog · 已完成对话">'+session.items.slice(0,session.i).map(x=>'<div>'+dialogueContext(x.leadIn,ui,x,'lead',true)+line(x,ui,{complete:true})+dialogueContext(x.closing,ui,x,'close',true)+'</div>').join('')+'</section>':'';
  const prompt='<section aria-label="Aktuelle Aufgabe · 当前题目"><p class="hint">'+bi((session.i+1)+' von '+total,'第 '+(session.i+1)+' 题，共 '+total+' 题')+'</p>'+
    '<progress aria-label="Bearbeitete Aufgaben · 已完成题数" max="'+total+'" value="'+session.first.length+'"></progress>'+
    dialogueContext(item.leadIn,ui,item,'lead',!!fb)+'<p>'+bi('Grundform: '+v.de,'动词原形：'+v.zh)+'</p>'+line(item,ui)+
    (!fb?'<details class="gv-translation"><summary>'+bi('Chinesische Hilfe anzeigen','查看中文提示')+'</summary><p lang="zh-Hans">'+esc(item.zh)+'</p></details>':'')+'</section>';
  const feedback=fb?'<section class="feedback gv-application-feedback" role="status" tabindex="-1" data-application-feedback>'+
    '<h4>'+bi(fb.ok?'Richtig':'Noch nicht richtig',fb.ok?'正确':'还不正确')+'</h4>'+
    (why?'<p>'+bi(why.de,why.zh)+'</p>':'')+line(item,ui,{complete:true})+dialogueContext(item.closing,ui,item,'close',true)+'</section>':'';
  const form=(!fb||!fb.ok)?'<form data-application-form autocomplete="off"><label for="gv-application-answer">'+bi(fb?'Noch einmal ohne Wertung eingeben':'Fehlende Verbform eingeben',fb?'再次输入（不计分）':'输入缺少的动词形式')+'</label>'+
    '<input id="gv-application-answer" name="answer" type="text" lang="de" inputmode="text" enterkeyhint="done" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="80" required aria-describedby="gv-application-input-note">'+
    '<p id="gv-application-input-note" class="hint">'+bi(fb?'Die erste Antwort bleibt unverändert.':'Tippe die Form, die in die Lücke passt.',fb?'首次作答记录保持不变。':'请输入适合此空缺的动词形式。')+'</p>'+
    '<button type="submit" class="primary">'+bi(fb?'Erneut prüfen':'Antwort prüfen',fb?'再次检查':'检查答案')+'</button></form>':'';
  return container(prior+prompt+feedback+form+(fb?action('applicationNext','继续','Weiter','',true):'')+warning+leave);
}
