import {mediaKey} from './verb-exercise-media.js?v=qa-content-p4-20261226';

const backAction=(ui,manual)=>manual?ui.action('backList','返回动词列表','Zur Liste'):
  ui.action('roundPause','稍后继续','Später fortsetzen');

export function unavailableRoundMarkup(ui,manual){
  return '<article class="card">'+ui.title('练习暂不可用','Übungen gerade nicht verfügbar')+
    ui.note('未能加载全部练习。你已保存的进度不会丢失。','Die vollständige Runde konnte nicht geladen werden. Dein gespeicherter Stand bleibt erhalten.')+
    '</article><div class="gv-actions">'+ui.action('retryPlusData','重新加载练习','Übungen erneut laden','',true)+backAction(ui,manual)+'</div>';
}

export function plusMarkup(v,item,r,ui,manual){
  const {esc,title,words,action}=ui, retry=item.kind==='plusRetry';
  const id=mediaKey('plus',v.id,item.slot,'model');
  const chosen=r.plus.choice, has=chosen!==null, ok=has&&chosen===item.key;
  const solved=has?'<div class="feedback" role="status" tabindex="-1" data-round-feedback>'+
    '<strong>'+words(ok?'正确':'还不正确',ok?'Richtig':'Noch nicht richtig')+'</strong>'+
    '<p>'+words(item.whyZh,item.whyDe)+'</p>'+
    '<p lang="de">'+(ui.exercise?.textMarkup(item.modelDe,{id,verb:v.id})??esc(item.modelDe))+'</p>'+
    (ui.exercise?.audioMarkup(id,item.modelDe)??'')+
    '<p class="gv-translation" lang="zh-Hans">'+esc(item.modelZh)+'</p></div>':'';
  const stem=ui.exercise?.textMarkup(item.stemDe,{id:mediaKey('plus',v.id,item.slot,'prompt'),verb:v.id})??esc(item.stemDe);
  return '<article class="card" data-eleven-phase="'+item.kind+'">'+title(retry?'错题复习':'进阶练习',retry?'Vertiefung wiederholen':'Vertiefung')+
    '<p class="verb" lang="de">'+esc(v.de)+'</p><p class="gv-round-progress" aria-live="polite">'+
    words('第 '+item.count+' 题，共 '+item.total+' 题',item.count+' von '+item.total)+'</p>'+
    '<p class="gv-task" lang="de">'+stem+'</p>'+
    (!has?'<details><summary>'+words('查看中文提示','Chinesische Hilfe anzeigen')+'</summary><p lang="zh-Hans">'+esc(item.cueZh)+'</p></details>':'')+
    item.shown.map((label,i)=>'<button type="button" class="option'+(chosen===item.order[i]?' '+(ok?'correct':'wrong'):'')+
      '" data-action="roundAnswer" data-choice="'+i+'"'+(has?' disabled':'')+' lang="de">'+esc(label)+'</button>').join('')+solved+
    '</article><div class="gv-actions">'+(has?action('roundNext','继续','Weiter','',true):'')+backAction(ui,manual)+'</div>';
}

export function elevenResultMarkup(v,end,ui,manual,hasBonus){
  const {esc,title,note,action}=ui;
  const stars=Math.round(5*end.correct/end.total);
  return '<article class="card" data-eleven-phase="done">'+title('本轮完成','Übungsrunde beendet')+'<p class="verb" lang="de">'+esc(v.de)+'</p>'+
    (ui.repeatPin?.(v.id)??'')+
    note('首次答对 '+end.correct+' / '+end.total+' 题 · '+stars+' / 5 星',
      'Beim ersten Versuch: '+end.correct+' von '+end.total+' richtig · '+stars+'/5 Sterne')+
    (end.reviewed||end.still?note('复习中答对 '+end.reviewed+' 题，仍需复习 '+end.still+' 题。复习不计分。',
      'In der Wiederholung: '+end.reviewed+' richtig, '+end.still+' noch offen. Wiederholungen zählen nicht zur Bewertung.'):'')+
    '</article><div class="gv-actions">'+action('roundFinish',manual?'返回动词列表':'继续',manual?'Zur Liste':'Weiter','',true)+
    (hasBonus?action('openRoundBonus','额外练习：转换句子','Zusatzübung: Satzumbau'):'')+'</div>';
}
