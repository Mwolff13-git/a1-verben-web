import {conjugationRows} from './v21-conjugation.js?v=21';
import {grammarMarkup} from './v17-goethe.js?v=qa-content-p3-20261226';
import {designIcon,designLabel} from './verb-design-shell.js?v=qa-content-p3-20261226';
export function cardMarkup(v,entry,g,i,total,ui,manual,includeAlternates){
  const {esc,words,pair,action,audio,hasAudio=()=>true}=ui;
  const notes=entry.notes;
  const rows=conjugationRows(v,notes,ui);
  return '<p class="gv-card-heading">'+designLabel('Verbkarte','动词卡')+'</p>'+
    '<article class="card gv-card" aria-labelledby="gv-card-title">'+
    '<h2 lang="de" id="gv-card-title">'+(hasAudio(v.spokenLemma||v.de)?'<button type="button" class="gv-verb-head" data-gv-focus data-action="audio" data-spoken="'+esc(v.spokenLemma||v.de)+'" aria-label="'+esc(v.de+' anhören · 听动词 '+v.de)+'">'+
      '<strong>'+esc(v.de)+'</strong><span class="gv-card-voice" aria-hidden="true">'+designIcon('audio')+'</span></button>':'<span tabindex="-1" data-gv-focus>'+esc(v.de)+'</span>')+'</h2><p class="zh gv-translation" lang="zh-Hans">'+esc(v.zh)+'</p>'+
    '<p class="gv-grammar-line">'+grammarMarkup(v,words)+'</p>'+
    (ui.performance?.(v.id)??'')+
    (ui.repeatPin?.(v.id)??'')+
    (ui.grammarLinks?.(v.id)??'')+
    (v.newGoethe&&!hasAudio(v.spokenLemma||v.de)?'<p class="hint">'+words('这个动词还没有录音。','Für dieses Verb fehlt noch eine Aufnahme.')+'</p>':'')+
    (v.id==='möchten'?'<p class="hint">'+words('mögen 的礼貌愿望形式。','Höfliche Wunschform von mögen.')+'</p>':'')+
    (v.disambiguationZh?'<p class="zh gv-translation" lang="zh-Hans">'+esc(v.disambiguationZh)+'</p>':'')+
    '<table class="conj gv-conjugation"><caption>'+words('现在时变位','Konjugation im Präsens')+'</caption><thead><tr><th scope="col">'+words('人称','Person')+'</th><th scope="col">'+words('形式','Verbform')+
    '</th></tr></thead><tbody>'+rows+'</tbody></table>'+
    (notes?'<p class="hint gv-form-note">'+words(notes.zh,notes.de)+'</p>':'')+
    (v.expressions?'<details class="gv-expressions" open><summary>'+words('sein 的常用搭配','Häufige Ausdrücke mit sein')+'</summary><dl>'+v.expressions.map(([d,z,ex,t])=>'<dt>'+words(z,d)+'</dt><dd>'+pair(ex,t)+'</dd>').join('')+'</dl></details>':'')+
    (v.frame?'<h3>'+words('常用搭配','Satzbaustein')+'</h3>'+pair(v.frame.de,v.frame.zh):'')+
    '<h3>'+words('例句','Beispiele')+'</h3>'+
    v.examples.slice(0,2).map(([d,z])=>'<div class="sentence"><p lang="de">'+d.split(/(\s+)/).map(p=>{
      const w=includeAlternates(p)[0];
      return w?'<span class="gv-tip-shell"><button type="button" class="word gv-word" data-action="word" data-spoken="'+esc(w)+'" data-word-sentence="'+esc(d)+'" aria-expanded="false">'+esc(p)+'</button></span>':esc(p);
    }).join('')+'</p><p class="zh gv-translation" lang="zh-Hans">'+esc(z)+'</p>'+(hasAudio(d)?audio(d,'sentence'):'')+'</div>').join('')+
    '<p class="hint gv-card-notice">'+designLabel('Tippe auf Wörter für Erklärungen und Lautschrift, sofern verfügbar.','点按单词可查看词义和已核对的音标。')+'</p>'+
    '<small>'+designLabel('Verb '+i+' von '+total+' im Katalog','词表第 '+i+'／'+total+' 项')+' · '+words(g.zh,g.de)+'</small>'+
    '</article><div class="gv-actions gv-card-actions">'+action('task','开始 11 道练习','11 Aufgaben starten','',true)+
    action('skip','稍后学习','Überspringen')+(manual?action('backList','返回动词列表','Zur Liste'):'')+'</div>';
}
