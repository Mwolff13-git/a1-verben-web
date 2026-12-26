
import {begin,item,ready,act} from './v20-grammar-model.js?v=qa-content-p3-20261226';

const E=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pair=(o,hide=false)=>'<span lang="de">'+E(o?.de)+'</span>'+(o?.zh?' <span lang="zh-Hans"'+(hide?' class="zh gv-translation"':'')+'>· '+E(o.zh)+'</span>':'');
const bi=(de,zh)=>pair({de,zh});
const p=(o,hide=false)=>o?'<p>'+pair(o,hide)+'</p>':'';
const b=(de,zh,key,attrs='')=>'<button type="button" data-v20="'+E(key)+'" '+attrs+'>'+bi(de,zh)+'</button>';
const pass='class="primary"';
const fmt=(s,f)=>{
  if(typeof f!=='string'||!f)return E(s);
  const i=s.indexOf(f);
  return i<0?E(s):E(s.slice(0,i))+'<strong>'+E(f)+'</strong>'+E(s.slice(i+f.length));
};
const head=(de,zh,kind='h2')=>'<'+kind+' class="gv20-head" tabindex="-1">'+bi(de,zh)+'</'+kind+'>';

function grammarLinkBlock(items,key,label,zh){
  if(!items.length)return '';
  return '<nav class="gv20-links" aria-label="'+E(label+' · '+zh)+'"><strong>'+bi(label,zh)+'</strong><ul>'+
    items.map(item=>'<li><a href="?'+key+'='+encodeURIComponent(item.id)+'">'+pair(item)+'</a></li>').join('')+'</ul></nav>';
}
export const grammarTopicLinks=items=>grammarLinkBlock(items,'grammatik','Passende Grammatik','相关语法');
export const grammarVerbLinks=items=>grammarLinkBlock(items,'verb','Passende Verbkarten','相关动词卡片');
function exampleMarkup(o,id,{text,exampleAudio,hideTranslation=true}={}){
  if(!text)return pair(o,hideTranslation);
  const f=o.focus??'';
  return '<span lang="de">'+text(o.de,id,{highlight:f,start:f?o.de.indexOf(f):-1})+'</span>'+
    (o.zh?' <span lang="zh-Hans"'+(hideTranslation?' class="zh gv-translation"':'')+'>· '+fmt(o.zh,o.focusZh)+'</span>':'')+
    (exampleAudio?.(o.de)??'');
}
function sectionMarkup(group,options={}){
  return '<section><h4>'+pair(group)+'</h4>'+p(group.rule,true)+'<ul>'+
    (group.examples??[]).map((ex,i)=>'<li>'+exampleMarkup(ex,group.id+'-ex'+i,options)+'</li>').join('')+'</ul></section>';
}
function caseTableMarkup(t){
  const {caseTable:c}=t;
  if(!c)return '';
  return '<div class="gv20-table-scroll" role="region" aria-label="'+E(c.title.de+' · '+c.title.zh)+'" tabindex="0">'+
    '<table class="gv20-case-table"><caption>'+pair(c.title)+'</caption><thead><tr>'+
    c.columns.map(column=>'<th scope="col">'+pair(column,true)+'</th>').join('')+'</tr></thead><tbody>'+
    c.rows.map(row=>'<tr><th scope="row">'+pair(row.person,true)+'</th>'+
      ['nom','akk','dat'].map(key=>'<td lang="de">'+E(row[key])+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
}
const groupCopy=t=>t.id==='ort-zeit'?['Präpositionen gezielt üben','分主题练习介词']:['Teilthemen gezielt üben','分主题深入练习'];
const groupBack=t=>t.id==='ort-zeit'?['Zurück zur Präpositionen-Übersicht','返回介词总览']:['Zurück zu den Teilthemen','返回子主题总览'];

export function ruleMarkup(t,options={}) {
  return '<div class="gv20-content">'+p(t.lead)+
    '<div class="gv20-contrast">'+t.contrast.map((x,i)=>'<div>'+(
      t.standalone===true&&options.text?'<p>'+exampleMarkup(x,t.id+'-contrast'+i,options)+'</p>':
      '<p lang="de">'+fmt(x.de,x.focus)+'</p><p lang="zh-Hans" class="zh gv-translation">'+fmt(x.zh,x.focusZh)+'</p>')+'</div>').join('')+'</div>'+
    p(t.summary)+caseTableMarkup(t)+'<details'+(t.standalone===true?' open':'')+'><summary>'+
    (t.practiceSections?.length&&t.id==='ort-zeit'?bi('Präpositionen im Detail','介词详解'):bi('Warum?','为什么？'))+'</summary>'+p(t.why)+
    '<p><strong>'+bi('Achtung:','注意：')+'</strong> '+pair(t.trap)+'</p>'+[...(t.ruleSections??[]),...(t.lessonSections??[]),...(t.practiceSections??[])].map(g=>sectionMarkup(g,t.standalone===true?options:{})).join('')+'</details>'+
    (options.related?.(t)??'')+'</div>';
}

export function enhanceRules(mount,topics,{open,onZh,restoreId=null,...options}={}) {
  const ids=['regelmaessig','unregelmaessig','aussage','ja-nein','w-fragen','negation','modal','artikel','ort-zeit','pronomen','bitten'];
  const cards=[...mount.querySelectorAll('article.card')].filter(n=>n.querySelector(':scope > h3'));
  if(cards.length!==ids.length)return []; // Do not attach a lesson to an unrecognised legacy layout.
  const entries=cards.map((card,i)=>({
    id:ids[i],card,legacyText:[...card.querySelectorAll(':scope > h3, :scope > p, :scope > .tip, :scope > .zh-guide')].map(el=>el.textContent)
  }));
  for(const t of topics){
    let n=cards[ids.indexOf(t.id)];
    if(!n&&(t.id==='wuensche'||t.standalone===true)){
      n=document.createElement('article');n.className='card';n.innerHTML='<h3>'+pair(t)+'</h3>';mount.append(n);
      entries.push({id:t.id,card:n});
    }
    if(!n)continue;
    entries.find(entry=>entry.id===t.id).lesson=t;
    // The original text and its existing shortcut remain exactly as they were.
    const section=document.createElement('section');section.dataset.v20Rule=t.id;
    section.innerHTML=ruleMarkup(t,options)+b('Thema vertiefen','深入练习','start',pass);
    n.querySelector(':scope > h3')?.after(section);
    const button=section.querySelector('[data-v20=start]');button.onclick=()=>open(t.id);
    if(restoreId===t.id)requestAnimationFrame(()=>{if(button.isConnected)button.focus();});
  }
  onZh();
  return entries;
}

export function practiceEntry(mount,topics,open) {
  const n=document.createElement('article');n.className='card gv20-content';
  n.innerHTML=head('Thema vertiefen','深入练习','h3')+
    '<p>'+bi('Lies die Regel; setze und schreibe dann einen neuen Satz.','先看规则，再排列句子，最后写一个新句子。')+'</p>'+
    '<div class="gv20-actions">'+topics.map(t=>b(t.de,t.zh,'start','data-topic="'+E(t.id)+'"')).join('')+'</div>';
  n.querySelectorAll('button').forEach(el=>el.onclick=()=>open(el.dataset.topic));mount.append(n);
}

function taskMarkup(d,s,t,{heard=false,...options}={}) {
  const answered=!!s.feedback;
  const label=d.listen?['Hörübung','听力练习']:{choose:['Auswählen','选择'],order:['Satz ordnen','排列句子'],write:['Satz selbst schreiben','自己写句子']}[d.kind];
  const selected=s.feedback?.selected;
  const chips=d.kind==='order'?'<div class="gv20-construction" aria-live="polite">'+
    (s.order.length?'<span lang="de">'+E(s.order.map(i=>d.tokens[i]).join(' ').replace(/\s+([,.?!])/g,'$1'))+'</span>':bi('Dein Satz erscheint hier.','你排列的句子会显示在这里。'))+'</div>'+
    '<div class="gv20-tokens" aria-label="Satzbausteine · 句子成分">'+d.tokens.map((x,i)=>'<button type="button" lang="de" data-v20="pick" data-v20-index="'+i+'" '+(answered||s.order.includes(i)?'disabled':'')+'>'+E(x)+'</button>').join('')+'</div>':'';
  const box=d.kind==='write'?'<label for="gv20-write">'+bi('Dein Satz','你写的句子')+'</label>'+
    '<textarea id="gv20-write" lang="de" rows="3" maxlength="240" autocomplete="off" autocapitalize="sentences" '+(answered?'readonly':'')+'>'+E(s.draft)+'</textarea>':'';
  const choices=d.kind==='choose'?'<div class="gv20-choices">'+d.choices.map((x,i)=>b(x.de,x.zh,'choose','data-v20-index="'+i+'" '+(selected===i?'data-v20-pick="true" ':'')+(answered||d.listen&&!heard?'disabled':''))).join('')+'</div>':'';
  const feedback=()=>{
    if(!answered)return '';
    const ok=s.feedback.result==='yes', uncertain=s.feedback.result==='compare';
    const answer=d.kind==='choose'?d.choices[d.correct]:{de:d.answers[0],zh:''};
    const why=!ok&&selected!==null&&d.wrong?.[selected]?p(d.wrong[selected]):'';
    const model=d.listen?{de:d.listen.text,zh:d.model?.zh??''}:d.model;
    // The separable-verb drills have existing exact, sentence-bound word tips
    // on their authored explanations and accepted answers. Expose those only
    // in a separate post-answer region, never inside the answer buttons.
    const contextual=t.id==='trennbare-verben'&&typeof options.text==='function';
    const explanation=contextual&&d.explain?
      '<p>'+exampleMarkup(d.explain,d.id+'-explanation',{...options,hideTranslation:false})+'</p>':p(d.explain);
    let solutions='';
    if(contextual){
      const rows=d.kind==='choose'?[answer]:d.answers.map(de=>({de,zh:''}));
      const seen=new Set(model?[model.de]:[]);
      const unique=[];
      for(const row of rows){
        if(!row?.de||seen.has(row.de))continue;
        seen.add(row.de);unique.push(row);
      }
      if(unique.length){
        const label=d.kind==='choose'?bi('Richtige Antwort','正确答案'):
          unique.length===1?bi('Mögliche Lösung','参考答案'):bi('Mögliche Lösungen','参考答案（多种）');
        solutions='<div class="gv20-feedback-solutions"><strong>'+label+'</strong>'+
          '<ul>'+unique.map((row,i)=>'<li>'+exampleMarkup(row,d.id+'-solution-'+i,{...options,hideTranslation:false})+'</li>').join('')+'</ul></div>';
      }
    }
    return '<div class="gv20-result" role="status" tabindex="-1"><strong>'+
      (ok?bi('Richtig','正确'):uncertain?bi('Vergleiche deinen Satz mit dem Beispiel.','请把你的句子与例句比较。'):bi('So passt es.','正确形式是：'))+'</strong>'+
      why+explanation+(contextual?solutions:(!ok&&(!model||d.listen)?p(answer):''))+(model?'<p>'+exampleMarkup(model,d.id+'-model',options)+'</p>':'')+'</div>';
  };
  const controls=answered?b(!s.alternate&&s.feedback.result!=='yes'&&d.follow?'Ähnlichen Satz üben':'Weiter',!s.alternate&&s.feedback.result!=='yes'&&d.follow?'再练一个类似的句子':'下一步','next',pass):
    (d.kind==='order'?b('Letztes Wort zurück','撤回最后一项','undo',s.order.length?'':'disabled')+
     b('Leeren','清空','clear',s.order.length?'':'disabled'):'')+
    (d.kind!=='choose'?b(d.kind==='write'?'Satz vergleichen':'Satz prüfen',d.kind==='write'?'对照句子':'检查句子','check',pass+(ready(d,s)?'':' disabled')):'')+b('Überspringen','跳过','skip');
  return '<small class="gv20-beats">'+bi(label[0],label[1])+' · '+(s.alternate?bi('Wiederholung','再练一次'):''+(s.i+1)+' / '+t.drills.length)+'</small>'+
   '<h3 tabindex="-1" class="gv20-task-heading">'+pair(d.prompt,true)+'</h3>'+
   (!answered&&d.hint?'<details><summary>'+bi('Hinweis','提示')+'</summary>'+p(d.hint)+'</details>':'')+
   (d.listen&&!answered?'<div class="gv20-listening">'+b('Aufnahme anhören','听录音','listen')+
      '<p class="hint" role="status" aria-live="polite">'+bi(heard?'Du kannst jetzt antworten.':'Höre die Aufnahme vor der Antwort.','请先听录音，再作答。')+'</p></div>':'')+
   choices+chips+box+feedback()+'<div class="gv20-actions">'+controls+'</div>';
}

export function renderLesson(mount,t,sessions,{onBack,onZh,focus=true,newSessionId,onObjective,playRecording,stopRecording,allowed=()=>true,...options}={}) {
  const groups=t.practiceSections??[], groupKey=t.id+':section';
  let group=groups.find(g=>g.id===sessions.get(groupKey));
  const key=()=>group?t.id+':practice:'+group.id:t.id;
  let s=sessions.get(key()), heard=null;
  const stopListening=()=>{stopRecording?.();heard=null;};
  const menu=()=>groups.length&&!group?'<h3>'+bi(...groupCopy(t))+'</h3><div class="gv20-actions">'+
    groups.map(g=>b(g.de+' ('+g.drills.length+' Aufgaben)',g.zh+'（'+g.drills.length+' 题）','pick-section','data-v20-section="'+E(g.id)+'"')).join('')+'</div>':'';
  const render=(move=false,position=0)=>{
    const active=group??t, d=item(active,s);
    mount.innerHTML='<article class="card gv20-content">'+head(active.de,active.zh)+
      '<div class="gv20-actions">'+b('Zurück zur Regel','返回这条规则','back')+(group?b(...groupBack(t),'section-menu'):'')+'</div>'+
      (!s?(group?sectionMarkup(group):ruleMarkup(t,options))+b('Übung beginnen','开始练习','begin',pass):
        !d?'<p>'+bi('Vertiefung abgeschlossen.','本主题的深入练习已完成。')+'</p>'+
          '<p>'+bi('Die Originalrunden und Sterne bleiben unverändert. Objektive Erstantworten fließen in die Auswertung ein.','原版练习轮次和星级不变。可判定对错的首次作答会纳入统计。')+'</p>'+
          b('Noch einmal üben','再练一次','begin',pass):taskMarkup(d,s,active,{...options,heard:heard===d.id}))+menu()+'</article>';
    const textarea=mount.querySelector('textarea');
    if(textarea&&!s?.feedback)textarea.addEventListener('input',()=>{
       if(!allowed())return;
       s=act(active,s,'draft',textarea.value);sessions.set(key(),s);
       const check=mount.querySelector('[data-v20=check]');if(check)check.disabled=!ready(item(active,s),s);
    });
    mount.querySelectorAll('button[data-v20]').forEach(el=>el.onclick=()=>{
      if(!allowed())return;
      const k=el.dataset.v20,idx=Number(el.dataset.v20Index);
      if(k==='back'){stopListening();onBack(t.id);return;}
      if(k==='listen'&&d?.listen&&!s?.feedback){
        const status=mount.querySelector('.gv20-listening [role=status]');
        const set=(de,zh)=>{if(status?.isConnected)status.innerHTML=bi(de,zh);};
        heard=null;
        mount.querySelectorAll('[data-v20=choose]').forEach(button=>{button.disabled=true;});
        set('Aufnahme lädt …','录音加载中…');
        const report=state=>{
          if(!el.isConnected||!allowed()||item(active,s)!==d)return;
          if(state==='playing')set('Höre bis zum Ende.','请听完录音。');
          if(state==='missing'||state==='error')set('Die Aufnahme konnte nicht abgespielt werden. Versuche es erneut oder überspringe die Aufgabe.','录音无法播放。请重试或跳过本题。');
          if(state==='ended'){
            heard=d.id;set('Du kannst jetzt antworten.','现在可以作答。');
            mount.querySelectorAll('[data-v20=choose]').forEach(button=>{button.disabled=false;});
          }
        };
        if(!playRecording?.(d.listen,report))report('missing');
        return;
      }
      if(k==='choose'&&d?.listen&&heard!==d.id)return;
      if(k==='pick-section'||k==='section-menu'){
        stopListening();
        group=k==='section-menu'?undefined:groups.find(g=>g.id===el.dataset.v20Section);
        if(group)sessions.set(groupKey,group.id);else sessions.delete(groupKey);
        s=sessions.get(key());render('head');return;
      }
      if(k==='begin'){stopListening();s=begin(active);if(s&&newSessionId)s.insightId=newSessionId();sessions.set(key(),s);render('task');return;}
      if(!s)return;
      const next=act(active,s,k,idx);
      if(next===s)return;
      stopListening();
      if(!s.alternate&&!s.feedback&&d?.kind!=='write'&&['choose','check'].includes(k)&&
         ['yes','no'].includes(next.feedback?.result))onObjective?.(active,s,next.feedback.result);
      s=next;sessions.set(key(),s);
      render(s.feedback?'result':k==='pick'?k:(['undo','clear'].includes(k)?'tokens':'task'),idx);
    });
    onZh();
    if(move){
      const next=move==='result'?mount.querySelector('[role=status]'):
        move==='task'?mount.querySelector('.gv20-task-heading')??mount.querySelector('h2'):
        ['pick','tokens'].includes(move)?[...mount.querySelectorAll('.gv20-tokens button:not(:disabled)')].find(e=>Number(e.dataset.v20Index)>position)??mount.querySelector('.gv20-tokens button:not(:disabled), [data-v20=check]:not(:disabled)'):
        mount.querySelector('h2');
      next?.focus();
    }
  };
  render(focus?'head':false);
}
