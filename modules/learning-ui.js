import {blank,normalizeState,status,markSeen,record,queueSkip,availableExtras,advance,finishExtra,search,solution,explain,afterExtras} from './learning-model.js';
import {corpus,spokenTexts,includeAlternates} from './verb-data.js';
const key='a1-verben-guided-v15';
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const words=(z,d)=>'<span lang="zh-Hans">'+esc(z)+'</span> <span lang="de">'+esc(d)+'</span>';
const msg={new:['新动词','Neu'],working:['学习中','In Arbeit'],review:['待复习','Wiederholen'],learned:['已学会','Gelernt']};
const speaker={Service:'服务员',Gast:'顾客',A:'甲',B:'乙',Anna:'安娜',Ben:'本',Tom:'汤姆',Lina:'莉娜',Lena:'莱娜',Mia:'米娅',Max:'马克斯',Fahrgast:'乘客',Mitarbeiter:'工作人员',Kollegin:'同事',Kunde:'顾客',Verkäuferin:'售货员'};
function action(kind,zh,de,extra='',primary=false){return '<button type="button" data-action="'+kind+'" '+extra+(primary?' class="primary"':'')+'>'+words(zh,de)+'</button>';}
function audio(t,kind='verb',reference=false,position=0) {
  const zh=reference?'播放第 '+position+' 句':kind==='verb'?'听动词':'听句子',de=reference?'Dialogzeile '+position+' anhören':kind==='verb'?'Verb anhören':'Satz anhören';
  return '<button type="button" class="gv-audio" data-action="audio" data-spoken="'+esc(t)+'" aria-label="'+esc(reference?zh+' · '+de:zh+' '+t+' · '+de)+'"><span aria-hidden="true">🔊</span><span class="gv-audio-label">'+words(zh,de)+'</span></button>';
}
const title=(z,d)=>'<h2 tabindex="-1" data-gv-focus>'+words(z,d)+'</h2>';
const note=(z,d)=>'<p class="hint">'+words(z,d)+'</p>';
const pair=(d,z)=>'<p lang="de">'+esc(d)+'</p>'+(z?'<p class="zh gv-translation" lang="zh-Hans">'+esc(z)+'</p>':'');
const selected=(x,y)=>x===y?' selected':'';
const scrollToTop=()=>window.scrollTo(0,0);
function translations(mount,zh) {mount.querySelectorAll('.gv-translation').forEach(el=>{el.hidden=!zh;});}
function read(){try{return JSON.parse(localStorage.getItem(key)||'null');}catch{return null;}}
export async function boot(legacy){
  const res=await fetch(new URL('../data/verb-expansion.json',import.meta.url));
  if(!res.ok)throw Error('Verb-Inhalte fehlen');
  const {verbs,groups}=corpus(legacy.base(),await res.json()), byId=new Map(verbs.map(v=>[v.id,v]));
  legacy.extend(verbs.slice(20));
  const mount=legacy.mount, anchors=document.createElement('nav');
  anchors.className='gv-nav';anchors.setAttribute('aria-label','主菜单 · Hauptnavigation');
  mount.before(anchors);mount.setAttribute('aria-live','off');
  const legacyTabs=document.querySelector('.tabs');if(legacyTabs)legacyTabs.hidden=true;
  let s=normalizeState(read(),legacy.mastered(),verbs), view='home', manual=null, query={query:'',group:'',progress:''}, listScroll=0;
  const save=()=>{try{localStorage.setItem(key,JSON.stringify(s));}catch{}};
  let exerciseView=null;
  const reset=()=>{s=blank();manual=null;listScroll=0;query={query:'',group:'',progress:''};save();go('home',true);};
  function launch(id){
    if(!byId.has(id))return;
    listScroll=window.scrollY;
    manual={cursor:{kind:'card',id},feedback:null};
    go('flow',true);
  }
  function current(){
    if(manual)return manual;
    if(!s.cursor){s.cursor={kind:'card',id:verbs[0].id};save();}
    return s;
  }
  function go(next,focus=false){legacy.stop();view=next;if(view!=='legacy')exerciseView=null;render(focus);}
  function nav(){
    anchors.innerHTML=action('home','首页','Start')+action('overview','所有动词','Alle Verben')+action('practice','专项练习','Gezielt üben');
    const b=anchors.querySelector('[data-action="'+(view==='flow'?'home':view==='legacy'?'practice':view)+'"]');
    if(b)b.setAttribute('aria-current','page');
  }
  function finish(nextView='overview'){
    manual=null;
    go(nextView,false);
    if(nextView==='overview')requestAnimationFrame(()=>window.scrollTo(0,listScroll));
  }
  function clicked(root,event){
    const el=event.target.closest('button[data-action]');
    if(!el||!root.contains(el))return;
    const kind=el.dataset.action;
    if(kind==='audio'){legacy.play(el.dataset.spoken);return;}
    if(kind==='word'){
      const w=el.dataset.spoken, v=byId.get(current().cursor.id);
      if(!w||!v)return;
      legacy.play(w);
      const h=mount.querySelector('[data-word-help]'),k=el.dataset.wordSentence;
      const meaning=legacy.wordMeaning(w,k)||verbs.find(x=>[x.de,...x.forms].some(f=>f.toLocaleLowerCase('de-DE')===w.toLocaleLowerCase('de-DE')))?.zh;
      const full=v?.examples.find(([d])=>d===k)?.[1];
      if(h){h.textContent=w+' · '+(meaning||('完整例句：'+(full||'')));h.hidden=false;}
      return;
    }
    if(kind==='home'){manual=null;go('home',true);return;}
    if(kind==='overview'){manual=null;go('overview',true);return;}
    if(kind==='practice'){manual=null;go('practice',true);return;}
    if(kind==='launch'){launch(el.dataset.verb);return;}
    if(kind==='backList'){finish();return;}
    if(kind==='resetFilters'){query={query:'',group:'',progress:''};render(false);mount.querySelector('#gv-query')?.focus();return;}
    if(kind==='legacy'){view='legacy';exerciseView=el.dataset.mode;render(true);return;}
    if(kind==='resume'){manual=null;if(s.cursor?.kind==='complete'){s.cursor={kind:'card',id:verbs[0].id};s.feedback=null;save();}go('flow',true);return;}
    if(kind==='retryExtra'){
      const e=availableExtras(s,groups,true).find(x=>x.key===el.dataset.extra&&s.extras[x.key]==='deferred');
      if(e){manual={cursor:{kind:e.kind,id:e.g.verbIds[0],extra:e.key},feedback:null};go('flow',true);}
      return;
    }
    if(kind==='reviewJump'){
      const id=s.review.find(x=>byId.has(x));
      if(id){manual={cursor:{kind:'review',id},feedback:null};go('flow',true);}
      return;
    }
    if(view!=='flow')return;
    const owner=current(),c=owner.cursor,v=byId.get(c.id);
    if(!v)return;
    if(kind==='task'&&c.kind==='card'){
      markSeen(s,v.id);owner.cursor={kind:'task',id:v.id};owner.feedback=null;
    }else if(kind==='answer'&&['task','review'].includes(c.kind)){
      const which=Number(el.dataset.choice);
      if(!Number.isInteger(which)||which<0||which>=v.task.options.length)return;
      const ok=which===v.task.correct;record(s,v.id,ok);
      owner.feedback={ok,which};
      owner.cursor={...c,kind:c.kind==='review'?'reviewFeedback':'feedback'};
    }else if(kind==='reveal'&&['feedback','reviewFeedback'].includes(c.kind)&&owner.feedback&&!owner.feedback.ok){
      owner.feedback.show=true;
    }else if(kind==='retry'&&['feedback','reviewFeedback'].includes(c.kind)){
      owner.cursor={...c,kind:c.kind==='feedback'?'task':'review'};
      owner.feedback=null;
    }else if(kind==='skip'&&['card','task','feedback','review','reviewFeedback'].includes(c.kind)){
      if(c.kind==='feedback'&&owner.feedback?.ok)return;
      if(manual){queueSkip(s,v.id);save();finish();return;}
      if(c.kind==='review'||c.kind==='reviewFeedback'){
        s.cursor=c.next?{kind:'card',id:c.next}:{kind:'complete',id:c.id};s.feedback=null;
      }else advance(s,verbs,groups,v.id,true);
    }else if(kind==='next'&&['feedback','reviewFeedback'].includes(c.kind)){
      if(manual){save();finish();return;}
      if(c.kind==='reviewFeedback'){
        s.cursor=c.next?{kind:'card',id:c.next}:{kind:'complete',id:c.id};s.feedback=null;
      }else advance(s,verbs,groups,v.id,false);
    }else if(kind==='extraAnswer'&&['contrast','dialogue'].includes(c.kind)){
      const e=availableExtras(s,groups,!!manual).find(x=>x.key===c.extra);
      const which=Number(el.dataset.choice);
      if(!e||!Number.isInteger(which)||which<0||which>=e.x.options.length)return;
      owner.feedback={ok:which===e.x.correct,which};
      owner.cursor={...c,kind:c.kind+'Feedback'};
    }else if(kind==='finishExtra'&&['contrast','dialogue','contrastFeedback','dialogueFeedback'].includes(c.kind)){
      const skipped=!c.kind.endsWith('Feedback');
      if(manual){s.extras[c.extra]=skipped?'deferred':'done';save();finish('practice');return;}
      finishExtra(s,groups,skipped);
    }else return;
    legacy.stop();save();render(true);
  }
  anchors.addEventListener('click',e=>clicked(anchors,e));mount.addEventListener('click',e=>clicked(mount,e));
  function overviewRows(){
    const found=search(verbs,s,query), label=mount.querySelector('#gv-count'), list=mount.querySelector('#gv-results');
    if(!list||!label)return;
    label.textContent=found.length+' 个动词 · '+found.length+' Verben';
    list.innerHTML=found.length?found.map(v=>'<li class="gv-result"><button class="gv-name" data-action="launch" data-verb="'+esc(v.id)+'"><strong lang="de">'+esc(v.de)+'</strong><span lang="zh-Hans"> '+esc(v.zh)+'</span>'+(v.disambiguationZh?'<small lang="zh-Hans">'+esc(v.disambiguationZh)+'</small>':'')+'<small class="gv-state">'+words(...msg[status(s,v.id)])+'</small></button>'+audio(v.de)+'</li>').join(''):'<li>'+note('没有找到动词。请换个词或清除筛选。','Kein Treffer. Suche ändern oder Filter löschen.')+'</li>';
  }
  function home(){
    const learned=verbs.filter(v=>status(s,v.id)==='learned').length;
    const resume=s.cursor?.kind!=='complete'&&byId.get(s.cursor?.id);
    return '<article class="card gv-home">'+title('日常动词','Verben im Alltag')+note('先学一个动词，再做一道对应的练习。','Erst ein Verb lernen, dann genau dazu üben.')+
      '<p>'+learned+' / '+verbs.length+' '+words('已学会','gelernt')+'</p>'+
      action('resume','继续学习','Weiterlernen','',true)+(resume?'<p>'+words('继续：','Weiter mit:')+' <strong lang="de">'+esc(resume.de)+'</strong></p>':'')+
      action('practice','专项练习','Gezielt üben')+action('overview','所有动词','Alle Verben')+
      (s.review.length?action('reviewJump','复习薄弱动词','Schwieriges wiederholen'):'')+'</article>';
  }
  function overview(){
    const opts=groups.map(g=>'<option value="'+esc(g.id)+'"'+selected(query.group,g.id)+'>'+esc(g.zh+' · '+g.de)+'</option>').join('');
    const prog=Object.entries(msg).map(([k,a])=>'<option value="'+k+'"'+selected(query.progress,k)+'>'+esc(a.join(' · '))+'</option>').join('');
    return '<article class="card">'+title('所有动词','Alle Verben')+
      '<label for="gv-query">'+words('搜索原形、变位或中文','Grundform, Verbform oder Chinesisch suchen')+'</label>'+
      '<input type="search" enterkeyhint="search" id="gv-query" value="'+esc(query.query)+'" placeholder="付款 / bezahlst" autocomplete="off">'+
      '<div class="gv-filters"><label>'+words('主题','Thema')+' <select id="gv-group"><option value="">所有主题 · Alle Themen</option>'+opts+'</select></label>'+
      '<label>'+words('进度','Lernstand')+' <select id="gv-progress"><option value="">全部 · Alle</option>'+prog+'</select></label></div>'+
      action('resetFilters','清除筛选','Filter löschen')+'<p id="gv-count" aria-live="polite"></p>'+
      '<ul id="gv-results" class="gv-results"></ul></article>';
  }
  function practice(){
    const list=[['conj','动词变位','Verbformen'],['gap','填空','Lücken'],['order','排列句子','Satzbau'],
      ['grammar','语法规则','Grammatikregeln'],['practice','语法训练','Grammatiktraining'],['test','综合测试','Abschlusstest']];
    const deferred=availableExtras(s,groups,true).filter(x=>s.extras[x.key]==='deferred');
    return '<article class="card">'+title('专项练习','Gezielt üben')+
      note('在这里可以单独练习。综合测试只在最后显示答案。','Übe einzelne Fertigkeiten. Im Test kommen Lösungen erst am Ende.')+
      '<div class="gv-actions">'+list.map(([mode,z,d])=>action('legacy',z,d,'data-mode="'+mode+'"')).join('')+
      (s.review.length?action('reviewJump','复习薄弱动词','Schwieriges wiederholen'):'')+'</div>'+
      (deferred.length?'<h3>'+words('稍后练习','Zurückgestellte Übungen')+'</h3><div class="gv-actions">'+deferred.map(e=>action('retryExtra',e.g.zh+' · '+(e.kind==='dialogue'?'迷你对话':'辨别动词'),e.g.de+' · '+(e.kind==='dialogue'?'Dialog':'Verben unterscheiden'),'data-extra="'+esc(e.key)+'"')).join('')+'</div>':'')+'</article>';
  }
  function card(v){
    const g=groups.find(g=>g.id===v.group);
    const i=verbs.indexOf(v)+1;
    return '<article class="card gv-card"><small>'+i+' / '+verbs.length+' · '+words(g.zh,g.de)+'</small>'+
      '<h2 tabindex="-1" data-gv-focus lang="de">'+esc(v.de)+'</h2><p class="zh" lang="zh-Hans">'+esc(v.zh)+'</p>'+audio(v.de)+
      (v.disambiguationZh?'<p class="zh gv-translation" lang="zh-Hans">'+esc(v.disambiguationZh)+'</p>':'')+
      (v.frame?'<h3>'+words('常用搭配','Satzbaustein')+'</h3>'+pair(v.frame.de,v.frame.zh):'')+
      '<h3>'+words('常用形式','Wichtige Formen')+'</h3><p lang="de">ich '+esc(v.forms[0])+' · du '+esc(v.forms[1])+'</p>'+
      '<h3>'+words('例句','Beispiele')+'</h3>'+
      v.examples.slice(0,2).map(([d,z])=>'<div class="sentence"><p lang="de">'+d.split(/(\s+)/).map(p=>{
        const w=includeAlternates(p)[0];
        return w?'<button type="button" class="word gv-word" data-action="word" data-spoken="'+esc(w)+'" data-word-sentence="'+esc(d)+'">'+esc(p)+'</button>':esc(p);
      }).join('')+'</p><p class="zh gv-translation" lang="zh-Hans">'+esc(z)+'</p>'+audio(d,'sentence')+'</div>').join('')+
      '<div class="word-help" data-word-help role="status" hidden></div>'+
      '</article><div class="gv-actions">'+action('task','现在练习这个动词','Dieses Verb üben','',true)+
      action('skip','稍后学习','Überspringen')+(manual?action('backList','返回动词列表','Zur Liste'):'')+'</div>';
  }
  function task(v,c,fb){
    const reviewing=c.kind.startsWith('review'), t=v.task, done=fb&&c.kind.toLowerCase().includes('feedback');
    const reviewText=reviewing?['复习','Wiederholen']:['练习','Üben'];
    let feedback='';
    if(done){
      const f=explain(t,fb.which,v);
      feedback='<div class="feedback" role="status"><strong>'+words(fb.ok?'正确':'还不正确',fb.ok?'Richtig':'Noch nicht richtig')+'</strong>'+
        '<p lang="zh-Hans">'+esc(f.zh)+'</p><p lang="de">'+esc(f.de)+'</p></div>';
      if(fb.ok||fb.show)feedback+='<div class="tip">'+pair(solution(t),t.solution?.zh)+audio(solution(t),'sentence')+'</div>';
      else feedback+=action('reveal','查看正确句子','Lösungssatz zeigen');
    }
    return '<article class="card">'+title(...reviewText)+'<p class="verb" lang="de">'+esc(v.de)+'</p>'+
      note('请选择合适的动词形式。','Wähle die passende Verbform.')+
      '<p class="gv-task" lang="de">'+esc(t.de)+'</p>'+
      (!done?'<details><summary>'+words('查看中文提示','Chinesische Hilfe anzeigen')+'</summary><p lang="zh-Hans">'+esc(t.zh)+'</p></details>':'')+
      t.options.map((x,i)=>'<button type="button" class="option'+(done&&fb.which===i?' '+(fb.ok?'correct':'wrong'):'')+'" data-action="answer" data-choice="'+i+'" '+(done?'disabled':'')+' lang="de">'+esc(x)+'</button>').join('')+feedback+'</article><div class="gv-actions">'+
      (done?(fb.ok?'':action('retry','再试一次','Noch einmal versuchen'))+action('next',manual?'返回列表':'继续',manual?'Zur Liste':'Weiter','',true):action('skip','跳过','Überspringen'))+
      (manual?action('backList','返回动词列表','Zur Liste'):'')+'</div>';
  }
  function extra(c,fb){
    const e=availableExtras(s,groups,!!manual).find(x=>x.key===c.extra);
    if(!e&&manual){manual=null;return practice();}
    if(!e){const {id,next}=c;s.cursor=afterExtras(s,id,next);s.feedback=null;save();return screen();}
    const d=e.kind==='dialogue', finished=c.kind.endsWith('Feedback')&&fb;
    const x=e.x;
    const options=d?x.options:x.options.map(id=>{const v=byId.get(id);return {de:v.de,zh:v.zh};});
    return '<article class="card">'+title(...(d?['迷你对话','Mini-Dialog']:['辨别容易混淆的动词','Ähnliche Verben unterscheiden']))+
      '<p>'+words(e.g.zh,e.g.de)+'</p>'+
      (d?note('先听对话，再回答。','Erst den Dialog hören, dann antworten.')+
        '<ol aria-label="听对话 · Dialog hören">'+e.g.dialogue.map((l,i)=>'<li class="sentence">'+audio(l.de,'sentence',true,i+1)+'</li>').join('')+'</ol>'+
        (finished?'<div class="tip">'+e.g.dialogue.map(l=>'<div>'+(l.speaker?'<small>'+words(speaker[l.speaker]??'对话者',l.speaker)+'</small>':'')+pair(l.de,l.zh)+'</div>').join('')+'</div>':
         '<details><summary>'+words('切换到阅读模式（显示原文）','Zum Lesemodus wechseln (Text anzeigen)')+'</summary>'+e.g.dialogue.map(l=>pair(l.de,l.zh)).join('')+'</details>'):'')+
      '<p lang="de">'+esc(x.de)+'</p><p lang="zh-Hans">'+esc(x.zh)+'</p>'+
      options.map((o,i)=>'<button type="button" class="option'+(finished&&fb.which===i?' '+(fb.ok?'correct':'wrong'):'')+'" data-action="extraAnswer" data-choice="'+i+'" '+(finished?'disabled':'')+'><span lang="de">'+esc(o.de)+'</span>'+(d?'<span lang="zh-Hans"> · '+esc(o.zh)+'</span>':'')+'</button>').join('')+
      (finished?'<div class="feedback" role="status">'+words(fb.ok?'正确':'正确答案',fb.ok?'Richtig':'Richtige Antwort')+' <strong lang="de">'+esc(options[x.correct].de)+'</strong> <span lang="zh-Hans">'+esc(options[x.correct].zh)+'</span></div>':'')+'</article>'+
      action('finishExtra',finished?'继续':'跳过',finished?'Weiter':'Überspringen','',!!finished);
  }
  function screen(){
    const {cursor:c,feedback}=current(),v=byId.get(c.id);
    if(c.kind==='complete')return '<article class="card">'+title('本轮已完成','Lernrunde beendet')+note('可通过专项练习或动词列表继续。','Weiter über „Gezielt üben“ oder die Verbliste.')+action('home','返回首页','Zur Startseite','',true)+'</article>';
    if(c.kind==='card')return card(v);
    if(['task','feedback','review','reviewFeedback'].includes(c.kind))return task(v,c,feedback);
    return extra(c,feedback);
  }
  function render(focus){
    nav();
    mount.classList.toggle('gv-content',view!=='legacy');
    if(view==='legacy'){legacy.open(exerciseView);if(focus){mount.querySelector('h2')?.setAttribute('tabindex','-1');mount.querySelector('h2')?.focus();scrollToTop();}return;}
    mount.innerHTML=view==='home'?home():view==='overview'?overview():view==='practice'?practice():screen();
    if(view==='overview'){
      for(const [id,k,type] of [['gv-query','query','input'],['gv-group','group','change'],['gv-progress','progress','change']]){
        mount.querySelector('#'+id).addEventListener(type,e=>{query[k]=e.target.value;overviewRows();});
      }
      overviewRows();
    }
    translations(mount,legacy.zh());
    legacy.header(view==='flow'&&current().cursor.kind!=='complete'?verbs.findIndex(v=>v.id===current().cursor.id)+1:verbs.filter(v=>status(s,v.id)==='learned').length,verbs.length);
    if(focus){scrollToTop();mount.querySelector('[data-gv-focus]')?.focus();}
  }
  window.A1Flow={isActive:()=>view!=='legacy',onZh:()=>translations(mount,legacy.zh()),reset,learned:id=>status(s,id)==='learned',
    audioInventory:()=>spokenTexts(verbs,groups,true)};
  render(false);
}
if(window.A1Legacy)boot(window.A1Legacy).catch(e=>console.error('Lernpfad nicht geladen:',e));
