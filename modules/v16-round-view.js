import {mediaKey,sentenceWithAnswer} from './verb-exercise-media.js?v=qa-content-p4-20261226';
import {persons,splitSlot} from './v16-round-model.js?v=qa-content-p4-20261226';
import {wrongFormExplanation} from './v19-form-feedback.js?v=qa-content-p4-20261226';
export function roundMarkup(verb, item, route, ui, manual){
  const {esc,words,title,note,action}=ui;
  const review=item.kind==='retry';
  const fb=route.feedback;
  const back=manual?action('backList','返回动词列表','Zur Liste'):action('roundPause','稍后继续','Später fortsetzen');
  if(item.kind==='done'){
    return '<article class="card">'+title('本轮完成','Übungsrunde beendet')+'<p lang="de" class="verb">'+esc(verb.de)+'</p>'+
      (ui.repeatPin?.(verb.id)??'')+note('第一轮答对 '+item.correct+' / 6 题。','In der ersten Runde: '+item.correct+' von 6 richtig.')+
      (item.correct<6?note(item.still?'仍有 '+item.still+' 个形式需要复习。':'错过的形式都已在复习中答对。',item.still?'Noch '+item.still+' Formen zum Wiederholen.':'Alle verfehlten Formen in der Wiederholung richtig.'): '')+
      '</article><div class="gv-actions">'+action('roundFinish',manual?'返回动词列表':'继续',''+(manual?'Zur Liste':'Weiter'),'',true)+'</div>';
  }
  const [before,after]=splitSlot(item.de);
  const id=mediaKey('round',verb.id,item.kind,item.person);
  const prompt=ui.exercise?.textMarkup(item.de,{id:mediaKey(id,'prompt'),verb:verb.id})??esc(item.de);
  const completed=fb?sentenceWithAnswer(item.de,item.answer):'';
  const shown=completed?ui.exercise?.textMarkup(completed,{id,verb:verb.id,highlight:item.answer,start:before.length}):null;
  const diagnosis=fb&&!fb.ok?wrongFormExplanation(verb,item,fb.choice):null;
  const followUp=diagnosis&&!review&&item.transferAvailable?'<p data-round-transfer>'+words('本轮结束后，用新句子练习同一个动词形式。','Am Ende der Runde übst du dieselbe Verbform in einem neuen Satz.')+'</p>':'';
  const feedback=fb?'<div class="feedback" role="status" tabindex="-1" data-round-feedback><strong>'+
    words(fb.ok?'正确':'还不正确',fb.ok?'Richtig':'Noch nicht richtig')+'</strong>'+
    '<p>'+(diagnosis?words(diagnosis.zh,diagnosis.de):words('这里的主语对应「'+persons[item.actualPerson??item.person]+'」，用 '+item.answer+'。','Das Subjekt steht hier für „'+persons[item.actualPerson??item.person]+'“. Dazu passt „'+item.answer+'“.') )+'</p>'+followUp+
    '<p lang="de">'+(shown??esc(before)+'<strong>'+esc(item.answer)+'</strong>'+esc(after))+'</p>'+
    (completed?ui.exercise?.audioMarkup(id,completed)??'':'')+'<p lang="zh-Hans" class="gv-translation">'+esc(item.zh)+'</p></div>':'';
  return '<article class="card">'+title(review?'错题复习':'练习',review?(item.reused?'Antwort noch einmal üben':'Mit einem neuen Satz wiederholen'):'Üben')+
    '<p class="verb" lang="de">'+esc(verb.de)+'</p><p class="gv-round-progress" aria-live="polite">'+
    words('第 '+item.count+' 题，共 '+item.total+' 题',item.count+' von '+item.total)+'</p>'+
    note('请选择合适的动词形式。','Wähle die passende Verbform.')+'<p class="gv-task" lang="de">'+prompt+'</p>'+
    (review&&/^Sie\b/u.test(item.de)?note((item.actualPerson??item.person)===2?'单数：她':(item.actualPerson??item.person)===5&&item.zh.includes('您')?'尊称：您 / 您们':'复数：他们 / 她们',(item.actualPerson??item.person)===2?'Eine Frau (sie)':(item.actualPerson??item.person)===5&&item.zh.includes('您')?'Höfliche Anrede (Sie)':'Mehrere Personen (sie)'):'')+
    (!fb?'<details><summary>'+words('查看中文提示','Chinesische Hilfe anzeigen')+'</summary><p lang="zh-Hans">'+esc(item.zh)+'</p></details>':'')+
    item.options.map((a,i)=>'<button type="button" class="option'+(fb?.choice===a?' '+(fb.ok?'correct':'wrong'):'')+
      '" data-action="roundAnswer" data-choice="'+i+'"'+(fb?' disabled':'')+' lang="de">'+esc(a)+'</button>').join('')+
    feedback+'</article><div class="gv-actions">'+(fb?action('roundNext','下一题','Weiter','',true):'')+back+'</div>';
}
