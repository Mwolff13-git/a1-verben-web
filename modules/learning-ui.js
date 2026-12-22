import {blank,normalizeState,status,markSeen,record,queueSkip,availableExtras,advance,finishExtra,search,solution,explain,afterExtras,verbPerformance,recordVerbPerformance} from './learning-model.js?v=22-repeat';
import {manualRepeatStatus,readRepeatPin,readRepeatPins,repeatPinKey,repeatPinWrites,reviewVerbIds,useRepeatPins,validRepeatPin} from './verb-repeat-pin.js';
import {corpus,spokenTexts,includeAlternates} from './verb-data.js';
import {createRouteHistory,ROUTE_HISTORY_SLOT} from './v16-history.js';
import {practiceCorpus,firstRound,phase,prompt,sanitizeRound,answerRound,advanceRound} from './v16-round-model.js?v=19';
import {cardMarkup} from './v16-card.js?v=22-repeat';
import {extendGoethe,grammarMarkup} from './v17-goethe.js?v=19';
import {roundMarkup} from './v16-round-view.js?v=22-repeat';
import {appendRules,openTraining} from './grammar-training.js?v=22-praep';
import {enhanceRules,practiceEntry,renderLesson} from './v20-grammar-view.js?v=22-praep';
import {pilot} from './v20-grammar-pilot.js?v=22-praep';
import {more} from './v20-grammar-more.js?v=20';
const newGrammar=[...pilot,...more];
import {wordTips} from './v16-wordtip.js?v=21';
import {attachBackup} from './v18-backup.js?v=18';
import {createProgressTransfer} from './v18-progress-store.js?v=22-repeat';
import {createSatzumbau,applySatzumbau,satzumbauMarkup} from './v18-satzumbau.js?v=18';
import {MIXED_KEY,blankMixed,validateMixed,nextMixed,scoreMixedMain} from './v18-mixed.js?v=18';
const key='a1-verben-guided-v15', roundKey='a1-verben-round-v16', epochKey='a1-verben-navigation-epoch-v16';
const roundModes=new Set(['task','feedback','review','reviewFeedback']);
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
function read(k=key){try{return JSON.parse(localStorage.getItem(k)||'null');}catch{return null;}}
export async function boot(legacy){
  const names=['verb-expansion.json','v16-practice.json','v17-catalogue.json',...[1,2,3,4].map(i=>'v17-source/batch-'+i+'.txt')];
  const [exp,legacyPractice,meta,...batches]=await Promise.all(names.map(async(name,i)=>{
    const response=await fetch(new URL('../data/'+name,import.meta.url));
    if(!response.ok)throw Error('Verb-Inhalte fehlen: '+name);
    return i<3?response.json():response.text();
  }));
  const original=corpus(legacy.base(),exp);
  const {verbs,groups,entries}=extendGoethe(original,meta,batches), byId=new Map(verbs.map(v=>[v.id,v]));
  const exercises=new Map([...practiceCorpus(legacyPractice,original.verbs),...entries]);
  legacy.extend(original.verbs.slice(20));
  const mount=legacy.mount, anchors=document.createElement('nav');
  anchors.className='gv-nav';anchors.setAttribute('aria-label','主菜单 · Hauptnavigation');
  mount.before(anchors);mount.setAttribute('aria-live','off');
  const legacyTabs=document.querySelector('.tabs');if(legacyTabs)legacyTabs.hidden=true;
  let s=normalizeState(read(),legacy.mastered(),verbs), view='home', manual=null, query={query:'',group:'',progress:'',grammar:''}, listScroll=0,lastVerb='';
  let guided=roundModes.has(s.cursor?.kind)?sanitizeRound(read(roundKey),s.cursor.id):null;
  const mixedIds=[...byId.keys()];
  let mixed=validateMixed(read(MIXED_KEY),mixedIds)??blankMixed(), mixedRoute=false;
  function newMixedCard(){
    return nextMixed(mixed,mixedIds,{review:reviewVerbIds(s),freshPriority:verbs.filter(v=>status(s,v.id)==='new').map(v=>v.id)});
  }
  const storage={getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v),removeItem:k=>localStorage.removeItem(k)};
  const pinKeys=new Map(mixedIds.map(id=>[repeatPinKey(id),id]));
  useRepeatPins(s,readRepeatPins(storage,mixedIds));
  let lastTargetedReview='';
  const save=()=>{try{localStorage.setItem(key,JSON.stringify(s));
    if(guided&&s.cursor?.id===guided.id&&roundModes.has(s.cursor.kind))localStorage.setItem(roundKey,JSON.stringify(guided));
    else localStorage.removeItem(roundKey);
    if(mixed.turn||mixed.normalScored.length)localStorage.setItem(MIXED_KEY,JSON.stringify(mixed));
    else localStorage.removeItem(MIXED_KEY);
  }catch{}};
  let exerciseView=null, pendingBack=0, epoch=Number(read(epochKey))||0;
  const grammarSessions=new Map(), grammarById=new Map(newGrammar.map(t=>[t.id,t]));
  let grammarFocus=null;
  const refreshGrammarZh=()=>translations(mount,legacy.zh());
  function openDepth(id){
    if(!grammarById.has(id))return;
    grammarFocus=id;rh.replace(snapshot());exerciseView='depth:'+id;go('legacy',true);
  }
  function backToGrammar(id){grammarFocus=id;exerciseView='grammar';go('legacy',true,'replace');}
  const tips=wordTips(mount), ui={esc,words,pair,title,note,action,audio,repeatPin:repeatPinMarkup,
    audioNames:Object.keys(window.A1_VERBEN_GOOGLE_AUDIO||{}),
    hasAudio:t=>Object.prototype.hasOwnProperty.call(window.A1_VERBEN_GOOGLE_AUDIO||{},t.trim().normalize('NFC'))};
  const rh=createRouteHistory(window,{onRestore:restore});
  function snapshot(){
    const k=manual?.cursor?.kind??s.cursor?.kind;
    return {view,manual,epoch,routeKey:view==='legacy'?'legacy:'+exerciseView:view==='flow'?
      (mixedRoute?'mixed':manual?'free:'+manual.cursor.id+':'+(k==='card'?'card':'task'):'guided'):view,
      query,listScroll,focusVerb:lastVerb,exerciseView,grammarFocus};
  }
  function restore(data){
    clearTimeout(pendingBack);pendingBack=0;
    if(!['home','overview','practice','legacy','flow'].includes(data?.view))return;
    legacy.stop();
    if(data.epoch!==epoch){view='home';mixedRoute=false;manual=null;exerciseView=null;render(true);return;}
    view=data.view;manual=data.manual&&byId.has(data.manual.cursor?.id)?data.manual:null;
    mixedRoute=view==='flow'&&data.routeKey==='mixed';
    if(mixedRoute){manual=null;if(!mixed.cursor){mixedRoute=false;view='home';}}
    else if(view==='flow'&&!manual&&!s.cursor)view='home';
    exerciseView=data.exerciseView;grammarFocus=grammarById.has(data.grammarFocus)?data.grammarFocus:null;
    query={query:String(data.query?.query??'').slice(0,150),group:String(data.query?.group??''),progress:String(data.query?.progress??''),grammar:['regular','irregular'].includes(data.query?.grammar)?data.query.grammar:''};
    listScroll=Number.isFinite(data.listScroll)?Math.max(0,data.listScroll):0;
    lastVerb=byId.has(data.focusVerb)?data.focusVerb:'';
    if(view==='overview'){render(false);restoreList();}else render(true);
  }
  function restoreList(){
    const scroll=listScroll, id=lastVerb;
    requestAnimationFrame(()=>{
      if(view!=='overview')return;
      window.scrollTo(0,scroll);
      const target=Array.from(mount.querySelectorAll('button[data-verb]')).find(b=>b.dataset.verb===id);
      (target??mount.querySelector('#gv-query'))?.focus({preventScroll:true});
    });
  }
  const transformRounds=new Map();
  const transformKey=r=>[epoch,mixedRoute?'mixed':manual?'manual':'guided',r.id,r.seed].join(':');
  const transformState=(v,r)=>{
    if(phase(r).kind!=='done')return null;
    const k=transformKey(r);
    if(!transformRounds.has(k)){
      if(transformRounds.size>=500)transformRounds.delete(transformRounds.keys().next().value);
      transformRounds.set(k,createSatzumbau(v));
    }
    return transformRounds.get(k);
  };
  const reset=()=>{
    const cleared=[];
    try{
      for(const [slot] of repeatPinWrites(mixedIds)){
        const old=storage.getItem(slot);
        if(old===null)continue;
        storage.removeItem(slot);cleared.push([slot,old]);
      }
    }catch{
      for(const [slot,old] of cleared.reverse())try{if(storage.getItem(slot)===null)storage.setItem(slot,old);}catch{}
      window.alert('Wiederholungsmarkierungen konnten nicht zurückgesetzt werden. · 无法重置复习标记。');
      return;
    }
    transformRounds.clear();grammarSessions.clear();grammarFocus=null;epoch++;
    s=blank();useRepeatPins(s,{});lastTargetedReview='';guided=null;mixed=blankMixed();mixedRoute=false;manual=null;listScroll=0;lastVerb='';
    query={query:'',group:'',progress:'',grammar:''};save();
    try{localStorage.setItem(epochKey,JSON.stringify(epoch));}catch{}
    go('home',true,'replace');
  };
  function launch(id){
    if(!byId.has(id)||view!=='overview')return;
    listScroll=window.scrollY;lastVerb=id;rh.replace(snapshot());
    manual={cursor:{kind:'card',id},feedback:null,origin:'overview',navDepth:1};
    if(!go('flow',true)){manual.navDepth=0;rh.replace(snapshot());}
  }
  function roundFor(owner,c){
    if(owner===s){
      if(!guided||guided.id!==c.id)guided=firstRound(c.id);
      return guided;
    }
    if(!owner.round||owner.round.id!==c.id)owner.round=firstRound(c.id);
    return owner.round;
  }
  function current(){
    if(mixedRoute)return mixed;
    if(manual)return manual;
    if(!s.cursor){s.cursor={kind:'card',id:verbs[0].id};save();}
    return s;
  }
  function go(next,focus=false,mode='push'){
    if(pendingBack){clearTimeout(pendingBack);pendingBack=0;}
    legacy.stop();view=next;if(view!=='flow')mixedRoute=false;if(view!=='legacy')exerciseView=null;render(focus);
    return mode==='replace'?rh.replace(snapshot()):rh.push(snapshot());
  }
  function nav(){
    anchors.innerHTML=action('home','首页','Start')+action('overview','所有动词','Alle Verben')+action('practice','专项练习','Gezielt üben');
    const b=anchors.querySelector('[data-action="'+(view==='flow'?(manual?.origin==='overview'?'overview':manual?'practice':'home'):view==='legacy'?'practice':view)+'"]');
    if(b)b.setAttribute('aria-current','page');
  }
  function finish(nextView='overview'){
    const depth=nextView==='overview'&&manual?.origin==='overview'?manual.navDepth:0;
    const toList=()=>{manual=null;go(nextView,false,'replace');if(nextView==='overview')restoreList();};
    if(depth===1||depth===2){
      if(pendingBack)return;
      try{pendingBack=setTimeout(toList,450);window.history.go(-depth);return;}catch{clearTimeout(pendingBack);pendingBack=0;}
    }
    toList();
  }
  function clicked(root,event){
    const el=event.target.closest('button[data-action]');
    if(!el||!root.contains(el))return;
    const kind=el.dataset.action;
    if(kind==='audio'){legacy.play(el.dataset.spoken);return;}
    if(kind==='tableWord'){
      const w=el.dataset.spoken, clip=el.dataset.exactAudio;
      if(!w)return;
      const opened=tips.open(el,w,el.dataset.tableMeaning,{audio:!!clip});
      if(opened&&clip)legacy.play(clip);else legacy.stop();
      return;
    }
    if(kind==='word'){
      const w=el.dataset.spoken, v=byId.get(current().cursor.id);
      if(!w||!v)return;
      legacy.play(w);
      const k=el.dataset.wordSentence;
      const meaning=(v.newGoethe&&v.forms.some(f=>f.toLocaleLowerCase('de-DE')===w.toLocaleLowerCase('de-DE'))?v.zh:null)||legacy.wordMeaning(w,k)||verbs.find(x=>[x.de,...x.forms].some(f=>f.toLocaleLowerCase('de-DE')===w.toLocaleLowerCase('de-DE')))?.zh;
      tips.open(el,w,meaning);
      return;
    }
    if(kind==='home'){manual=null;go('home',true);return;}
    if(kind==='overview'){manual=null;go('overview',true);return;}
    if(kind==='practice'){manual=null;go('practice',true);return;}
    if(kind==='launch'){launch(el.dataset.verb);return;}
    if(kind==='backList'){finish();return;}
    if(kind==='resetFilters'){query={query:'',group:'',progress:'',grammar:''};render(false);rh.replace(snapshot());mount.querySelector('#gv-query')?.focus();return;}
    if(kind==='legacy'){exerciseView=el.dataset.mode;go('legacy',true);return;}
    if(kind==='resume'){mixedRoute=false;manual=null;if(s.cursor?.kind==='complete'){s.cursor={kind:'card',id:(verbs.find(v=>!s.done[v.id]&&status(s,v.id)!=='learned')||verbs[0]).id};s.feedback=null;save();}go('flow',true);return;}
    if(kind==='resumeMixed'){
      if(!mixed.cursor&&!newMixedCard())return;
      manual=null;mixedRoute=true;save();go('flow',true);return;
    }
    if(kind==='retryExtra'){
      const e=availableExtras(s,groups,true).find(x=>x.key===el.dataset.extra&&s.extras[x.key]==='deferred');
      if(e){manual={cursor:{kind:e.kind,id:e.g.verbIds[0],extra:e.key},feedback:null};go('flow',true);}
      return;
    }
    if(kind==='reviewJump'){
      const choices=reviewVerbIds(s);
      if(!choices.length)return;
      const id=choices[(choices.indexOf(lastTargetedReview)+1)%choices.length];
      if(id){lastTargetedReview=id;manual={cursor:{kind:'review',id},feedback:null};go('flow',true);}
      return;
    }
    if(view!=='flow')return;
    const owner=current(),c=owner.cursor,v=byId.get(c.id);
    if(!v)return;
    if(kind.startsWith('umbau')&&roundModes.has(c.kind)){
      const r=roundFor(owner,c),prior=transformState(v,r);
      if(!prior)return;
      const next=applySatzumbau(prior,kind,el.dataset.choice);
      if(next===prior)return;
      transformRounds.set(transformKey(r),next);
      const ended=next.status==='finished'||next.status==='skipped';
      render(ended);
      if(!ended){
        const nextTarget=next.status==='correct'||next.status==='wrong'?mount.querySelector('[data-umbau-feedback]'):
          mount.querySelector('[data-umbau-token]:not([disabled])')||mount.querySelector('[data-action=umbauCheck]');
        nextTarget?.focus({preventScroll:true});
      }
      return;
    }
    if(kind==='task'&&c.kind==='card'){
      markSeen(s,v.id);owner.cursor={kind:'task',id:v.id};owner.feedback=null;
      if(owner!==s)owner.round=firstRound(v.id);
      else if(!guided||guided.id!==v.id)guided=firstRound(v.id);
      legacy.stop();save();render(true);
      if(manual?.origin==='overview'&&manual.navDepth===1){
        manual.navDepth=2;
        if(!rh.push(snapshot())){manual.navDepth=0;rh.replace(snapshot());}
      }else rh.replace(snapshot());
      return;
    }else if(kind==='roundAnswer'&&roundModes.has(c.kind)){
      const r=roundFor(owner,c), item=prompt(r,v,exercises.get(v.id));
      if(!answerRound(r,item,Number(el.dataset.choice)))return;
      save();render(false);rh.replace(snapshot());
      mount.querySelector('[data-round-feedback]')?.focus();
      return;
    }else if(kind==='roundNext'&&roundModes.has(c.kind)){
      const r=roundFor(owner,c), completingMain=r.main.length===5;
      if(!advanceRound(r))return;
      if(completingMain)recordVerbPerformance(s,v.id,r.main);
      if(completingMain&&owner===mixed)scoreMixedMain(mixed,c.id,r.main,'mixed');
      if(completingMain&&owner===s&&c.kind==='task')scoreMixedMain(mixed,c.id,r.main,'normal');
    }else if(kind==='roundPause'&&roundModes.has(c.kind)){
      save();manual=null;go('home',true);return;
    }else if(kind==='roundFinish'&&roundModes.has(c.kind)){
      const r=roundFor(owner,c),end=phase(r);
      if(end.kind!=='done')return;
      if(!r.settled){r.settled=true;record(s,v.id,end.still===0);}
      if(manual){save();rh.replace(snapshot());finish();return;}
      if(owner===mixed)newMixedCard();
      else {
      guided=null;
      if(c.kind==='review'||c.kind==='reviewFeedback'){
        s.cursor=c.next?{kind:'card',id:c.next}:{kind:'complete',id:c.id};s.feedback=null;
      }else advance(s,verbs,groups,v.id,false);
      }
    }else if(kind==='skip'&&c.kind==='card'){
      if(manual){queueSkip(s,v.id);save();finish();return;}
      if(owner===mixed){queueSkip(s,v.id);newMixedCard();}
      else {guided=null;advance(s,verbs,groups,v.id,true);}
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
    legacy.stop();save();render(true);rh.replace(snapshot());
  }
  anchors.addEventListener('click',e=>clicked(anchors,e));mount.addEventListener('click',e=>clicked(mount,e));
  function statusCopy(id){
    const pin=manualRepeatStatus(s,id);
    return pin==='review'?words('已手动加入复习列表。','Manuell auf der Wiederholen-Liste.'):
      pin==='learned'?words('已手动标记为学会。','Manuell als gelernt markiert.'):
      words('根据练习结果自动归类。','Automatische Einstufung nach Übungsergebnis.');
  }
  function repeatPinMarkup(id){
    return '<label class="gv-repeat-pin"><input type="checkbox" data-repeat-pin="'+esc(id)+'" aria-describedby="gv-repeat-pin-status"'+
      (manualRepeatStatus(s,id)==='review'?' checked':'')+'><span>'+words('继续复习','Weiter wiederholen')+'</span></label>'+
      '<p class="hint gv-repeat-pin-status" id="gv-repeat-pin-status" role="status">'+statusCopy(id)+'</p>';
  }
  function updateRepeatControl(error=false){
    const box=mount.querySelector('[data-repeat-pin]');
    if(!box)return;
    const id=box.dataset.repeatPin;
    box.checked=manualRepeatStatus(s,id)==='review';
    const info=mount.querySelector('#gv-repeat-pin-status');
    if(info)info.innerHTML=error?words('无法保存复习标记，请重试。','Wiederholungsmarkierung konnte nicht gespeichert werden. Bitte erneut versuchen.'):statusCopy(id);
  }
  function refreshPinFromStorage(id){
    try {
      const old=manualRepeatStatus(s,id), next=readRepeatPin(storage,id);
      if(old===(validRepeatPin(next)?next:null))return false;
      if(validRepeatPin(next))Object.defineProperty(s.repeatPins,id,{value:next,enumerable:true,writable:true,configurable:true});
      else delete s.repeatPins[id];
      return true;
    }catch{return false;}
  }
  mount.addEventListener('change',e=>{
    const box=e.target;
    const id=box.dataset?.repeatPin;
    if(view!=='flow'||!byId.has(id)||box!==mount.querySelector('[data-repeat-pin]'))return;
    if(document.body.hasAttribute('data-exam-blocked')){updateRepeatControl();return;}
    if((Number(read(epochKey))||0)!==epoch){window.location.reload();return;}
    const enabled=box.checked;
    try {
      const prior=readRepeatPin(storage,id);
      if(!enabled&&prior!=='review'){refreshPinFromStorage(id);updateRepeatControl();return;}
      const value=enabled?'review':'learned';
      storage.setItem(repeatPinKey(id),value);
      Object.defineProperty(s.repeatPins,id,{value,enumerable:true,writable:true,configurable:true});
    }catch{updateRepeatControl(true);return;}
    updateRepeatControl();
  });
  function updatePinView(){
    if(view==='legacy')return;
    if(view==='overview'){
      const focused=mount.contains(document.activeElement)?document.activeElement?.dataset?.verb:null;
      overviewRows();
      if(focused)([...mount.querySelectorAll('[data-verb]')].find(el=>el.dataset.verb===focused)??mount.querySelector('#gv-query'))?.focus({preventScroll:true});
      legacy.header(verbs.filter(v=>status(s,v.id)==='learned').length,verbs.length);
    }else if(view==='flow')updateRepeatControl();
    else render(false);
  }
  const syncAllPins=()=>{
    const next=readRepeatPins(storage,mixedIds);
    if(mixedIds.every(id=>manualRepeatStatus(s,id)===(next[id]??null)))return;
    useRepeatPins(s,next);updatePinView();
  };
  const verbStoragePrefix='';
  window.addEventListener('storage',e=>{
    if(e.key===null){syncAllPins();return;}
    if(!e.key?.startsWith(verbStoragePrefix))return;
    const id=pinKeys.get(e.key.slice(verbStoragePrefix.length));
    if(id&&refreshPinFromStorage(id))updatePinView();
  });
  window.addEventListener('pageshow',e=>{if(e.persisted)syncAllPins();});
  function performanceMarkup(id){
    const {correct,total,stars}=verbPerformance(s,id,mixed.scores);
    const label=correct===null?words('尚未测评','Noch nicht bewertet'):
      words(stars+'／5 星 · '+correct+'／'+total+' 题答对',stars+'/5 Sterne · '+correct+' von '+total+' richtig');
    return '<small class="gv-performance" data-stars="'+stars+'" data-scored="'+(correct!==null)+'"><span class="gv-stars" aria-hidden="true"><span class="gv-stars-filled">'+'★'.repeat(stars)+'</span>'+'☆'.repeat(5-stars)+'</span><span>'+label+'</span></small>';
  }
  function overviewRows(){
    const found=search(verbs,s,query), label=mount.querySelector('#gv-count'), list=mount.querySelector('#gv-results');
    if(!list||!label)return;
    label.textContent=found.length+' 个动词 · '+found.length+' Verben';
    list.innerHTML=found.length?found.map(v=>'<li class="gv-result"><button class="gv-name" data-action="launch" data-verb="'+esc(v.id)+'"><strong lang="de">'+esc(v.de)+'</strong><span lang="zh-Hans"> '+esc(v.zh)+'</span>'+(v.disambiguationZh?'<small lang="zh-Hans">'+esc(v.disambiguationZh)+'</small>':'')+'<small class="gv-state">'+words(...msg[status(s,v.id)])+(manualRepeatStatus(s,v.id)?' · '+words('手动','Manuell'):'')+'</small>'+performanceMarkup(v.id)+'<small class="gv-grammar-line">'+grammarMarkup(v,words)+'</small></button>'+(ui.hasAudio(v.spokenLemma||v.de)?audio(v.spokenLemma||v.de):'')+'</li>').join(''):'<li>'+note('没有找到动词。请换个词或清除筛选。','Kein Treffer. Suche ändern oder Filter löschen.')+'</li>';
  }
  function home(){
    const learned=verbs.filter(v=>status(s,v.id)==='learned').length;
    const resume=s.cursor?.kind!=='complete'&&byId.get(s.cursor?.id);
    return '<article class="card gv-home">'+title('日常动词','Verben im Alltag')+note('先学一个动词，再做六道配套填空题。','Erst ein Verb lernen, dann sechs passende Lückensätze üben.')+
      '<p>'+learned+' / '+verbs.length+' '+words('已学会','gelernt')+'</p>'+
      action('resume','继续学习','Weiterlernen','',true)+(resume?'<p>'+words('继续：','Weiter mit:')+' <strong lang="de">'+esc(resume.de)+'</strong></p>':'')+
      '<div class="gv-actions"><button type="button" data-action="resumeMixed"><span lang="de">Gemischt lernen</span> · <span lang="zh-Hans">随机学习</span></button>'+ 
      (mixed.cursor?'<p>'+words('随机学习继续：','Gemischt weiter mit:')+' <strong lang="de">'+esc(byId.get(mixed.cursor.id).de)+'</strong></p>':'')+'</div>'+
      action('practice','专项练习','Gezielt üben')+action('overview','所有动词','Alle Verben')+
      (reviewVerbIds(s).length?action('reviewJump','复习薄弱动词','Schwieriges wiederholen'):'')+'</article>';
  }
  function overview(){
    const opts=groups.map(g=>'<option value="'+esc(g.id)+'"'+selected(query.group,g.id)+'>'+esc(g.zh+' · '+g.de)+'</option>').join('');
    const prog=Object.entries(msg).map(([k,a])=>'<option value="'+k+'"'+selected(query.progress,k)+'>'+esc(a.join(' · '))+'</option>').join('');
    return '<article class="card">'+title('所有动词','Alle Verben')+
      '<label for="gv-query">'+words('搜索原形、变位或中文','Grundform, Verbform oder Chinesisch suchen')+'</label>'+
      '<input type="search" enterkeyhint="search" id="gv-query" value="'+esc(query.query)+'" placeholder="付款 / bezahlst" autocomplete="off">'+
      '<div class="gv-filters"><label>'+words('主题','Thema')+' <select id="gv-group"><option value="">所有主题 · Alle Themen</option>'+opts+'</select></label>'+
      '<label>'+words('进度','Lernstand')+' <select id="gv-progress"><option value="">全部 · Alle</option>'+prog+'</select></label><label>'+words('动词类型','Verbtyp')+' <select id="gv-grammar"><option value="">全部类型 · Alle Verbtypen</option><option value="regular"'+selected(query.grammar,'regular')+'>规则动词 · regelmäßig</option><option value="irregular"'+selected(query.grammar,'irregular')+'>不规则动词 · unregelmäßig</option></select></label></div>'+
      action('resetFilters','清除筛选','Filter löschen')+'<p id="gv-count" aria-live="polite"></p>'+
      note('星级取决于该动词最近一轮的六道题中首次答对的题数。重试不计分。','Die Sterne entsprechen den richtigen Erstantworten der letzten Runde mit sechs Aufgaben. Wiederholungen innerhalb der Runde zählen nicht.')+'<ul id="gv-results" class="gv-results"></ul></article>';
  }
  function practice(){
    const list=[['conj','动词变位','Verbformen'],['gap','填空','Lücken'],['order','排列句子','Satzbau'],
      ['grammar','语法规则','Grammatikregeln'],['practice','语法训练','Grammatiktraining'],['test','综合测试','Abschlusstest']];
    const deferred=availableExtras(s,groups,true).filter(x=>s.extras[x.key]==='deferred');
    return '<article class="card">'+title('专项练习','Gezielt üben')+
      note('在这里可以单独练习。综合测试只在最后显示答案。','Übe einzelne Fertigkeiten. Im Test kommen Lösungen erst am Ende.')+
      '<div class="gv-actions">'+list.map(([mode,z,d])=>action('legacy',z,d,'data-mode="'+mode+'"')).join('')+
      (reviewVerbIds(s).length?action('reviewJump','复习薄弱动词','Schwieriges wiederholen'):'')+'</div>'+
      (deferred.length?'<h3>'+words('稍后练习','Zurückgestellte Übungen')+'</h3><div class="gv-actions">'+deferred.map(e=>action('retryExtra',e.g.zh+' · '+(e.kind==='dialogue'?'迷你对话':'辨别动词'),e.g.de+' · '+(e.kind==='dialogue'?'Dialog':'Verben unterscheiden'),'data-extra="'+esc(e.key)+'"')).join('')+'</div>':'')+'</article>';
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
    const mixedLabel=mixedRoute?'<p class="hint"><span lang="de">Gemischt lernen</span> · <span lang="zh-Hans">随机学习</span></p>':'';
    if(c.kind==='card')return mixedLabel+cardMarkup(v,exercises.get(v.id),groups.find(g=>g.id===v.group),verbs.indexOf(v)+1,verbs.length,ui,!!manual,includeAlternates);
    if(roundModes.has(c.kind)){
      const r=roundFor(current(),c);
      const bonus=satzumbauMarkup(transformState(v,r),ui,!!manual);
      return mixedLabel+(bonus||roundMarkup(v,prompt(r,v,exercises.get(v.id)),r,ui,!!manual));
    }
    return extra(c,feedback);
  }
  function render(focus){
    tips.close();nav();
    mount.classList.toggle('gv-content',view!=='legacy');
    if(view==='legacy'){
      if(exerciseView?.startsWith('depth:')){
        const t=grammarById.get(exerciseView.slice(6));
        if(t){legacy.open('grammar');if(focus)scrollToTop();renderLesson(mount,t,grammarSessions,{onBack:backToGrammar,onZh:refreshGrammarZh,focus});return;}
        exerciseView='grammar';
      }
      if(exerciseView==='practice' || exerciseView?.startsWith('grammar:')){
        legacy.open('grammar');
        openTraining(mount,legacy.grammarQuestions(),exerciseView.split(':')[1],legacy.zh,()=>{exerciseView='practice-v17';go('legacy',true);},focus,()=>practiceEntry(mount,newGrammar,openDepth));
        if(focus)scrollToTop();return;
      }
      legacy.open(exerciseView==='practice-v17'?'practice':exerciseView);
      if(exerciseView==='grammar'){
        appendRules(mount,id=>{exerciseView='grammar:'+id;go('legacy',true);});
        enhanceRules(mount,newGrammar,{open:openDepth,onZh:refreshGrammarZh,restoreId:focus?grammarFocus:null});
      }
      if(focus){mount.querySelector('h2')?.setAttribute('tabindex','-1');mount.querySelector('h2')?.focus();scrollToTop();}return;
    }
    mount.innerHTML=view==='home'?home():view==='overview'?overview():view==='practice'?practice():screen();
    if(view==='overview'){
      for(const [id,k,type] of [['gv-query','query','input'],['gv-group','group','change'],['gv-progress','progress','change'],['gv-grammar','grammar','change']]){
        mount.querySelector('#'+id).addEventListener(type,e=>{query[k]=e.target.value;overviewRows();rh.replace(snapshot());});
      }
      overviewRows();
    }
    translations(mount,legacy.zh());
    legacy.header(view==='flow'&&current().cursor.kind!=='complete'?verbs.findIndex(v=>v.id===current().cursor.id)+1:verbs.filter(v=>status(s,v.id)==='learned').length,verbs.length);
    if(focus){scrollToTop();mount.querySelector('[data-gv-focus]')?.focus();}
  }
  const backupSlot=document.createElement('div');
  backupSlot.className='gv-learner-backup';
  const toolbar=document.getElementById('reset')?.closest('.toolbar');
  if(toolbar)toolbar.after(backupSlot);else anchors.before(backupSlot);
  const transfer=createProgressTransfer({storage:localStorage,verbs,groups,exercises,live:()=>({
    guided:s,round:guided&&s.cursor?.id===guided.id&&roundModes.has(s.cursor.kind)?guided:null,mixed
  })});
  attachBackup({mount:backupSlot,...transfer,after:()=>setTimeout(()=>window.location.reload(),120)});
  window.A1Flow={isActive:()=>view!=='legacy',onZh:()=>translations(mount,legacy.zh()),reset,learned:id=>status(s,id)==='learned',repeatStatus:id=>manualRepeatStatus(s,id),
    audioInventory:()=>spokenTexts(verbs,groups,true)};
  const refreshImportedProgress=()=>{if((Number(read(epochKey))||0)!==epoch)window.location.reload();};
  window.addEventListener('storage',e=>{if(e.key===epochKey)refreshImportedProgress();});
  window.addEventListener('pageshow',e=>{if(e.persisted)refreshImportedProgress();});
  const previous=window.history.state?.[ROUTE_HISTORY_SLOT];
  if(previous?.version===1&&previous.page===window.location.href&&previous.snapshot?.routeKey==='mixed'&&
     previous.snapshot.view==='flow'&&previous.snapshot.epoch===epoch&&mixed.cursor)restore(previous.snapshot);
  else render(false);
  rh.init(snapshot());document.querySelector('#jsWarning')?.setAttribute('hidden','');
}
if(window.A1Legacy)boot(window.A1Legacy).catch(e=>console.error('Lernpfad nicht geladen:',e));
