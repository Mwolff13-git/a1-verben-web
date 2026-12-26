import {examStorageCoordinator} from './verb-storage-coordination.js?v=qa-content-p6-20261226';
import {createLevelListeningGate} from './verb-level-listening.js?v=qa-content-p6-20261226';
import {createLevelBank,assessedL1History,canStartLevel,gradeLevelAnswer,isBankRound,levelAudioPath,pickLevelRows,planVerbDay,matchesDailyCompletion} from './verb-level-model.js?v=qa-content-p6-20261226';
import {createLevelStore,LEVELS_KEY} from './verb-level-store.js?v=qa-content-p6-20261226';
import {levelBadge,levelFilters,levelName,levelOptionMatch,levelResultMarkup,levelsPracticeMarkup,levelsProgressMarkup,levelTaskMarkup,verbLevelMenu} from './verb-level-view.js?v=qa-content-p6-20261226';
import {scoreParts,verbScore} from './verb-eleven-score.js';
import {createApplicationCorpus,eligibleDialogues,newApplicationSession,answerApplication,retryApplication,advanceApplication} from './verb-application-model.js?v=qa-content-p6-20261226';
import {applicationMenuMarkup,applicationSessionMarkup,applicationExplanation,applicationSelectionRows,applicationSelectionCount,applicationDifficultyNote} from './verb-application-view.js?v=qa-content-p6-20261226';
import {filterApplicationVerbs,difficultApplicationVerbs,selectedApplicationItems} from './verb-application-selection.js?v=30-selection';
import {INSIGHTS_KEY,createVerbInsights,insightResetWrite} from './verb-insights-store.js?v=qa-content-p6-20261226';
import {INSIGHT_PERSONS,INSIGHT_SKILLS,newInsightRoundId,validInsightRoundId} from './verb-insights-model.js?v=qa-content-p6-20261226';
import {homeDueMarkup,progressInsightsMarkup,coachingItem,coachingMarkup} from './verb-insight-ui.js?v=qa-content-p6-20261226';
import exerciseRecordings from './verb-exercise-recordings.js';
import {createExerciseMarkup,createExerciseMedia,exerciseMeaning,exerciseWordDetail,exerciseTokens,mediaKey} from './verb-exercise-media.js?v=qa-content-p6-20261226';
import {blank,normalizeState,status,markSeen,record,queueSkip,availableExtras,advance,finishExtra,search,solution,explain,afterExtras,verbPerformance,recordVerbPerformance} from './learning-model.js?v=24-eleven';
import {manualRepeatStatus,readRepeatPin,readRepeatPins,repeatPinKey,repeatPinWrites,reviewVerbIds,useRepeatPins,validRepeatPin} from './verb-repeat-pin.js';
import {corpus,spokenTexts,includeAlternates} from './verb-data.js';
import {createRouteHistory,ROUTE_HISTORY_SLOT} from './v16-history.js';
import {practiceCorpus} from './v16-round-model.js?v=qa-content-p6-20261226';
import {plusCorpus,firstPracticeRound,sanitizePracticeRound,matchesPracticeSnapshot,practicePhase,practicePrompt,answerPracticeRound,advancePracticeRound,settleElevenRound} from './verb-eleven-round.js?v=qa-content-p6-20261226';
import {plusMarkup,elevenResultMarkup,unavailableRoundMarkup} from './verb-eleven-view.js?v=qa-content-p6-20261226';
import {cardMarkup} from './v16-card.js?v=qa-content-p6-20261226';
import {designIcon,homeMarkup,navMarkup,practiceModes,progressMarkup,resumeInfo,tile} from './verb-design-shell.js?v=qa-content-p6-20261226';
import {extendGoethe,grammarMarkup} from './v17-goethe.js?v=qa-content-p6-20261226';
import {roundMarkup} from './v16-round-view.js?v=qa-content-p6-20261226';
import {appendRules,openTraining} from './grammar-training.js?v=22-praep';
import {enhanceRules,practiceEntry,renderLesson} from './v20-grammar-view.js?v=qa-content-p6-20261226';
import {grammarSearchValue,mountGrammarSearch} from './grammar-search.js?v=32-topics';
import {resolveCourseEntry} from './course-entry.js';
import {grammarTopics as newGrammar,newGrammarTopics} from './v20-grammar-registry.js?v=qa-content-p6-20261226';
import {grammarTopicLinks,grammarVerbLinks} from './v20-grammar-view.js?v=qa-content-p6-20261226';
import {exactGrammarRecordings,grammarWordMeaning} from './v20-grammar-exact-media.js?v=2-zeitformen';
import {wordTips} from './v16-wordtip.js?v=qa-content-p6-20261226';
import {attachBackup} from './v18-backup.js?v=qa-content-p6-20261226';
import {createProgressTransfer,ordinaryProgressReadable} from './v18-progress-store.js?v=qa-content-p6-20261226';
import {createSatzumbau,applySatzumbau,satzumbauMarkup} from './v18-satzumbau.js?v=qa-content-p6-20261226';
import {MIXED_KEY,blankMixed,validateMixed,nextMixed,scoreMixedMain,scoreMixedEleven} from './v18-mixed.js?v=qa-content-p6-20261226';
const key='a1-verben-guided-v15', roundKey='a1-verben-round-v16', epochKey='a1-verben-navigation-epoch-v16';
const roundModes=new Set(['task','feedback','review','reviewFeedback']);
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const words=(z,d)=>'<span lang="zh-Hans">'+esc(z)+'</span> <span lang="de">'+esc(d)+'</span>';
const msg={new:['新动词','Neu'],working:['学习中','In Arbeit'],review:['待复习','Wiederholen'],learned:['已学会','Gelernt']};
const speaker={Service:'服务员',Gast:'顾客',A:'甲',B:'乙',Anna:'安娜',Ben:'本',Tom:'汤姆',Lina:'莉娜',Lena:'莱娜',Mia:'米娅',Max:'马克斯',Fahrgast:'乘客',Mitarbeiter:'工作人员',Kollegin:'同事',Kunde:'顾客',Verkäuferin:'售货员'};
function action(kind,zh,de,extra='',primary=false){return '<button type="button" data-action="'+kind+'" '+extra+(primary?' class="primary"':'')+'>'+words(zh,de)+'</button>';}
function audio(t,kind='verb',reference=false,position=0) {
  const zh=reference?'播放第 '+position+' 句':kind==='verb'?'听动词':'听句子',de=reference?'Dialogzeile '+position+' anhören':kind==='verb'?'Verb anhören':'Satz anhören';
  return '<button type="button" class="gv-audio" data-action="audio" data-spoken="'+esc(t)+'" aria-label="'+esc(reference?zh+' · '+de:zh+' '+t+' · '+de)+'">'+designIcon('audio')+'<span class="gv-audio-label">'+words(zh,de)+'</span></button>';
}
const title=(z,d)=>'<h2 tabindex="-1" data-gv-focus>'+words(z,d)+'</h2>';
const note=(z,d)=>'<p class="hint">'+words(z,d)+'</p>';
const pair=(d,z)=>'<p lang="de">'+esc(d)+'</p>'+(z?'<p class="zh gv-translation" lang="zh-Hans">'+esc(z)+'</p>':'');
const selected=(x,y)=>x===y?' selected':'';
const scrollToTop=()=>window.scrollTo(0,0);
function translations(mount,zh) {mount.querySelectorAll('.gv-translation').forEach(el=>{el.hidden=!zh;});}
function read(k=key){try{return JSON.parse(localStorage.getItem(k)||'null');}catch{return null;}}
// One deadline covers headers and parsing the response body, even if a
// mocked/old transport ignores AbortSignal. Never synthesize a shorter round.
export function readOptionalJSON(url,{timeout=10000,request=globalThis.fetch}={}){
  const controller=new AbortController();let timer;
  return Promise.race([
    new Promise((resolve,reject)=>{try{resolve(request(url,{cache:'no-cache',signal:controller.signal}));}catch(error){reject(error);}}).then(response=>{
      if(!response.ok)throw Error('Verb catalogue unavailable');return response.json();
    }),
    new Promise((_,reject)=>{timer=setTimeout(()=>{controller.abort();reject(Error('Verb catalogue timeout'));},timeout);})
  ]).finally(()=>clearTimeout(timer));
}
export async function boot(legacy){
  const getPlus=()=>readOptionalJSON(new URL('../data/verb-vertiefung-v1.json?v=qa-content-p6-20261226',import.meta.url));
  const firstPlusLoad=getPlus().catch(()=>null);
  const names=['verb-expansion.json','v16-practice.json','v17-catalogue.json',...[1,2,3,4].map(i=>'v17-source/batch-'+i+'.txt')];
  const [exp,legacyPractice,meta,...batches]=await Promise.all(names.map(async(name,i)=>{
    const versioned=name==='v16-practice.json'||name==='v17-source/batch-2.txt';
    const url=new URL('../data/'+name,import.meta.url);
    if(versioned)url.searchParams.set('v','qa-content-p6-20261226');
    const response=await fetch(url, /^v17-source\/batch-[1-4]\.txt$/.test(name)?{cache:'no-cache'}:undefined);
    if(!response.ok)throw Error('Verb-Inhalte fehlen: '+name);
    return i<3?response.json():response.text();
  }));
  const original=corpus(legacy.base(),exp);
  const {verbs,groups,entries}=extendGoethe(original,meta,batches), byId=new Map(verbs.map(v=>[v.id,v]));
  const exercises=new Map([...practiceCorpus(legacyPractice,original.verbs),...entries]);
  const decodePlus=rows=>{try{return plusCorpus(rows,byId.keys());}catch{return null;}};
  let plus=decodePlus(await firstPlusLoad), plusLoading=false;
  const recoverPlus=async()=>{
    if(plus||plusLoading)return;
    plusLoading=true;
    try{plus=decodePlus(await getPlus());}catch{}
    finally{plusLoading=false;if(view==='flow'||view==='insight')render(true);}
  };
  legacy.extend(original.verbs.slice(20));
  const mount=legacy.mount, anchors=document.createElement('nav');
  anchors.className='gv-nav';anchors.setAttribute('aria-label','Hauptnavigation · 主菜单');
  mount.after(anchors);mount.setAttribute('aria-live','off');
  const settings=document.getElementById('gv-settings');
  if(window.ResizeObserver){
    new window.ResizeObserver(()=>{
      const h=Math.ceil(anchors.getBoundingClientRect().height);
      if(h>0)document.documentElement.style.setProperty('--verb-nav-height',h+'px');
    }).observe(anchors);
  }
  const closeSettings=()=>{if(settings?.open)settings.open=false;};
  document.addEventListener?.('keydown',e=>{
    if(e.key==='Escape'&&settings?.open&&settings.contains(document.activeElement)){
      closeSettings();settings.querySelector('summary')?.focus();
    }
  });
  document.addEventListener?.('click',e=>{if(settings?.open&&e.target instanceof Node&&!settings.contains(e.target)&&!e.target.closest?.('[data-action=settings]'))closeSettings();});
  const legacyTabs=document.querySelector('.tabs');if(legacyTabs)legacyTabs.hidden=true;
  const initialRaw=new Map();
  const initialRead=k=>{try{const value=localStorage.getItem(k);initialRaw.set(k,value);return value===null?null:JSON.parse(value);}catch{return null;}};
  const initialEpoch=Number(initialRead(epochKey))||0;
  let s=normalizeState(initialRead(key),legacy.mastered(),verbs), view='home', manual=null, query={query:'',group:'',progress:'',grammar:'',level:''}, listScroll=0,lastVerb='';
  const pendingCard=c=>({cardPending:c.kind==='review'||c.kind==='reviewFeedback'});
  const savedGuided=initialRead(roundKey);
  let guided=roundModes.has(s.cursor?.kind)?sanitizePracticeRound(savedGuided,s.cursor.id,pendingCard(s.cursor)):null;
  let guidedResumable=!!guided&&matchesPracticeSnapshot(savedGuided,guided);
  // Single-verb rounds already live in app history, not the saved learning data.
  // Keep them available from the list for the lifetime of this page as well.
  const manualRounds=new Map();
  // Older history entries can outlive the resumed session that scored them.
  const finishedManualRounds=new Set();
  const manualRoundKey=round=>round.id+':'+round.seed;
  const mixedIds=[...byId.keys()];
  let mixed=validateMixed(initialRead(MIXED_KEY),mixedIds)??blankMixed(), mixedRoute=false;
  // Recheck the persisted ordinary slots inside the coordinator before mutation.
  function ordinaryReadable(){
    if(!ordinaryLocked&&!ordinaryProgressReadable(storage,verbs,groups,exercises))ordinaryLocked=true;
    return !ordinaryLocked;
  }
  function newMixedCard(){
    return nextMixed(mixed,mixedIds,{review:reviewVerbIds(s),latestScores:s.performance,scheduledDue:insightSummary().due.map(row=>row.id),freshPriority:verbs.filter(v=>status(s,v.id)==='new').map(v=>v.id)});
  }
  const storage={getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v),removeItem:k=>localStorage.removeItem(k)};
  // Validate the exact bytes used during boot, not a later recovered read.
  let ordinaryLocked=!ordinaryProgressReadable({getItem:k=>{if(!initialRaw.has(k))throw Error('Unreadable progress');return initialRaw.get(k);}},verbs,groups,exercises);
  const insights=createVerbInsights({storage,verbs,groups,exercises,grammarTopics:newGrammar});
  const unknownProgress=()=>note('学习进度不可用。请在设置中检查或导入有效备份。','Lernstand nicht verfügbar. Prüfe deine Sicherung in den Einstellungen.');
  function passiveProgress(){
    try{
      if(ordinaryLocked)return null;
      const values=new Map(), snapshot={getItem:k=>{if(!values.has(k))values.set(k,storage.getItem(k));return values.get(k);}};
      if(!ordinaryProgressReadable(snapshot,verbs,groups,exercises))return null;
      const parsed=k=>JSON.parse(snapshot.getItem(k)??'null');
      const legacyState=parsed('a1-verben-v2');
      if(snapshot.getItem('a1-verben-v2')!==null&&(!legacyState||typeof legacyState!=='object'||Array.isArray(legacyState)||
         Object.entries(legacyState).some(([id,v])=>typeof v!=='boolean'||!mixedIds.includes(id)&&!verbs.some(x=>x.de===id))))return null;
      const state=normalizeState(parsed(key),legacyState??{},verbs);
      useRepeatPins(state,readRepeatPins(snapshot,mixedIds,{strict:true}));
      const mix=validateMixed(parsed(MIXED_KEY),mixedIds)??blankMixed();
      return {state,mix};
    }catch{return null;}
  }
  function analyticsReadable(){try{insights.read({strict:true});return true;}catch{return false;}}
  const insightSummary=()=>{const data=passiveProgress();return insights.summary(id=>data?status(data.state,id):'unknown');};

  let coaching=null;
  const levelViews=new Set(['levelMenu','levelSession','levelResult','levelDay']);
  const levelBankUrl=new URL('../data/verb-levels-v1.json?v=qa-content-p6-20261226',import.meta.url);
  let levelBank=new Map(), levelLoad='idle', levelVerb='', levelToken=null, levelError=null, levelResult=null,
    levelQueue=[], dailyIndex=-1, dailyCompletedIndex=-1, dailyAttempt=null, levelUnsaved=false, levelAudio=null, levelAudioGeneration=0, levelRendered=null;
  function resetDay(){levelQueue=[];dailyIndex=dailyCompletedIndex=-1;dailyAttempt=null;if(levelResult)levelResult={...levelResult,daily:false};}
  function completeDay(round){
    if(!matchesDailyCompletion(levelQueue,dailyIndex,dailyCompletedIndex,dailyAttempt,round))return false;
    dailyCompletedIndex=dailyIndex;dailyAttempt=null;return true;
  }
  let levelSubmitted=null;
  const listeningGate=createLevelListeningGate();
  let levelStore;
  const levelState=()=>levelStore.read();
  function levelsReadable(){try{levelStore.read({strict:true});return true;}catch{return false;}}
  const liveLevelFilter=value=>value==='2'||value==='3';
  const dayUsesLevelBank=()=>Object.keys(levelState().verbs).length>0;
  const dayBankPending=()=>!levelQueue.length&&dayUsesLevelBank()&&levelLoad!=='ready';
  const routeUsesLevelBank=()=>view==='levelMenu'||view==='levelSession'||(view==='levelDay'&&dayUsesLevelBank());
  function clearLevelSubmitted(){
    levelSubmitted=null;mount.querySelector('[data-level-own-answer]')?.remove();
  }
  const freshAllowed=()=>true;
  const levelGuard=()=>{
    const allowed=!document.body.hasAttribute?.('data-exam-blocked')&&(Number(read(epochKey))||0)===epoch;
    if(!allowed)clearLevelSubmitted();
    return allowed;
  };
  function currentLevelSubmitted(round,task){
    const saved=levelSubmitted;
    if(!levelGuard()||!round?.feedback||!task||!saved||saved.token!==round.token||
       saved.i!==round.i||saved.id!==task.id||saved.objective!==round.objective){
      clearLevelSubmitted();return null;
    }
    return saved.raw;
  }
  const localDay=()=>{const d=new Date();return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86_400_000);};
  let levelLoadingPromise=null;
  function fetchLevels(){
    if(levelLoadingPromise)return levelLoadingPromise;
    if(!levelGuard()||levelLoad==='ready')return Promise.resolve();
    levelLoad='loading';
    levelLoadingPromise=(async()=>{
    try{
      const data=await readOptionalJSON(levelBankUrl);
      if(!levelGuard()){levelLoad='idle';return;}
      if(data?.version!==1)throw Error('level catalogue version');
      const candidate=createLevelBank(data,mixedIds);
      if(candidate.size!==mixedIds.length||!mixedIds.every(id=>candidate.get(id)?.[2]&&candidate.get(id)?.[3]))
        throw Error('incomplete level catalogue');
      levelBank=candidate;
      levelLoad='ready';
    }catch{levelLoad='failed';}
    if(view==='overview')overviewRows();
    if(view==='levelSession'&&!activeLevelRound()&&levelState().verbs[levelVerb]?.l1){view='levelMenu';rh.replace(snapshot());}
    if(view==='levelMenu'||view==='levelDay'||view==='levelSession')render(false);
    })().finally(()=>{levelLoadingPromise=null;});
    return levelLoadingPromise;
  }
  function rememberedL1(){
    const scored=mixedIds.filter(id=>[s.performance?.[id],mixed.scores?.[id]].some(raw=>{
      const score=scoreParts(raw);
      return score&&Math.round(5*score.correct/score.total)===5;
    }));
    const historical=assessedL1History(insights.read());
    if(scored.length||historical.size)levelStore.earnL1([...scored,...historical]);
  }
  function captureL1(id,first){
    const raw=verbScore(first),score=scoreParts(raw);
    if(score&&Math.round(5*score.correct/score.total)===5&&!levelStore.earnL1([id]))storageWarning.hidden=false;
  }
  function menuLevel(id,{history='push',inDaily=false}={}){
    if(!byId.has(id)||!levelState().verbs[id]?.l1||!levelGuard())return;
    if(!inDaily)resetDay();
    levelVerb=id;levelToken=null;levelError=null;levelUnsaved=false;
    void fetchLevels();
    go('levelMenu',true,history);
  }
  function launchLevel1(id,origin='levelMenu',{card=false,dailyReview=false,dailyToken=null}={}){
    if(!byId.has(id)||!levelGuard())return false;
    const previous=manualRounds.get(id);
    manual=!card&&!dailyReview&&!previous?.dailyReview&&activeRound(previous?.cursor,previous?.round,id)?{...previous,origin,navDepth:1,dailyToken}:
      {cursor:{kind:'card',id},feedback:null,origin,navDepth:1,dailyReview,dailyToken};
    mixedRoute=false;
    if(!go('flow',true)){manual.navDepth=0;rh.replace(snapshot());}
    return true;
  }
  function startVerbLevel(n,errorMode=false,history='push',{dailyReview=false}={}){
    if(!levelGuard()||!levelVerb)return false;
    const state=levelState();
    if(n===1&&!errorMode)return launchLevel1(levelVerb);
    if(!canStartLevel(levelBank,state,levelVerb,n))return false;
    const entry=levelBank.get(levelVerb)[n], row=state.verbs[levelVerb]?.[n];
    const token=newInsightRoundId();
    levelUnsaved=false;
    if(errorMode){
      const picked=(row?.errors??[]).filter(id=>entry.byId.has(id));
      if(!picked.length)return false;
      levelError={id:levelVerb,level:n,token,picked,results:[],i:0,feedback:false,objective:false,errors:true,dailyReview};
      levelToken=token;go('levelSession',true,history);return true;
    }
    if(state.active?.id===levelVerb&&state.active.level===n&&isBankRound(levelBank,state.active)){
      levelError=null;levelToken=state.active.token;go('levelSession',true,history);return true;
    }
    if(state.active&&!window.confirm('Eine andere Levelrunde ist noch offen. Soll sie durch diese Runde ersetzt werden? · 已有一轮练习尚未完成。要开始新的一轮并替换它吗？'))return false;
    const picked=pickLevelRows(entry,row?.picked);
    if(!picked){levelUnsaved=true;render(false);return false;}
    const next={id:levelVerb,level:n,token,picked,results:[],i:0,feedback:false,objective:false,day:localDay()};
    if(!levelStore.start(next,state.active?.token??null)){levelUnsaved=true;render(false);return false;}
    levelError=null;levelToken=token;go('levelSession',true,history);return true;
  }
  const activeLevelRound=()=>{
    const r=levelError?.token===levelToken?levelError:levelState().active;
    return r?.token===levelToken&&r.id===levelVerb&&(levelLoad!=='ready'||isBankRound(levelBank,r))?r:null;
  };
  const levelTask=r=>levelBank.get(r?.id)?.[r?.level]?.byId.get(r.picked[r.i]);
  function displayedLevelRound(){
    const current=activeLevelRound(), shown=levelRendered;
    if(shown&&current&&current.token===shown.token&&current.i===shown.i&&
       current.feedback===shown.feedback&&current.objective===shown.objective&&
       current.picked[current.i]===shown.picked[shown.i]&&current.results.every((r,i)=>r===shown.results[i]))return current;
    // Never evaluate text typed for an old card against a peer tab's newer
    // card. Show the newly authoritative task without recording that input.
    render(true);
    rh.replace(snapshot());
    const p=document.createElement('p');p.setAttribute('role','status');
    p.className='hint';p.innerHTML=words('练习已在另一个页面中更新。这次输入没有评分。','Die Runde wurde in einem anderen Tab geändert. Diese Eingabe wurde nicht bewertet.');
    mount.querySelector('article')?.prepend(p);
    return null;
  }
  function levelTransition(round,next){
    if(!levelGuard())return false;
    if(round.errors){
      if(round!==levelError)return false;
      levelError=next;
    }else if(!levelStore.transition(round,next)){
      levelUnsaved=true;
      const active=document.activeElement;
      if(!mount.querySelector('[data-level-save-error]')){
        const message=document.createElement('p');
        message.dataset.levelSaveError='';message.setAttribute('role','alert');
        message.innerHTML=words('保存失败。请重试或返回动词菜单。','Nicht gespeichert. Bitte versuche es erneut oder gehe zum Verbmenü zurück.');
        mount.querySelector('.gv-level-task')?.append(message);
      }
      active?.focus?.({preventScroll:true});
      return false;
    }
    levelUnsaved=false;return true;
  }
  function levelAnswer(raw,{skip=false}={}){
    if(!levelGuard())return;
    const r=displayedLevelRound(), task=levelTask(r);
    if(!r||!task||r.feedback)return;
    if(!skip&&!listeningGate.complete(r,task)){syncLevelListening(r,task);return;}
    const outcome=skip?'skip':gradeLevelAnswer(task,raw,r.objective,r.level);
    if(outcome===null)return;
    // A not-yet-assessable listening alternative is not an attempt.
    // Keep the learner on this task with no model revealed. The existing
    // explicit skip action remains the only way to finish it unscored.
    const retry=outcome==='unclear'&&r.objective&&r.level===3&&task.kind==='listen';
    if(outcome==='format'||retry){
      const form=mount.querySelector('[data-level-form]'),input=form?.querySelector('#gv-level-answer');
      if(!form||!input)return;
      let hint=form.querySelector('[data-level-format-error]');
      if(!hint){
        hint=document.createElement('p');hint.id='gv-level-format-error';hint.dataset.levelFormatError='';
        hint.className='hint';hint.setAttribute('role','alert');form.append(hint);
      }
      hint.innerHTML=retry?
        words('暂时无法判断这种写法。请检查录音顺序，并试着写得更明确；也可跳过此题，不评分。','Diese Formulierung ist nicht eindeutig bewertbar. Prüfe die Reihenfolge der Aufnahmen und formuliere genauer, oder überspringe die Aufgabe ohne Wertung.'):
        words('请按题目顺序填写所有信息，用 | 分隔各项，并保留要求的姓名冒号。','Fülle alle Angaben in der geforderten Reihenfolge aus; trenne die Felder mit | und verwende die geforderten Namens-Doppelpunkte.');
      if(retry)input.removeAttribute('aria-invalid');else input.setAttribute('aria-invalid','true');
      input.setAttribute('aria-describedby',hint.id);
      input.focus({preventScroll:true});return;
    }
    // Unknown free-form answers can still earn evidence through a different,
    // constrained task. Do not reveal either model before the alternative.
    const objective=outcome==='unclear'&&!r.objective&&!!task.objective;
    const next=objective?{...r,objective:true}:{...r,feedback:true,results:[...r.results,outcome==='right'?1:outcome==='wrong'?0:null]};
    if(levelTransition(r,next)){
      clearLevelSubmitted();
      if(next.feedback&&!skip&&typeof raw==='string')
        levelSubmitted={token:next.token,i:next.i,id:task.id,objective:next.objective,raw};
      render(objective);rh.replace(snapshot());
      mount.querySelector(objective?'#gv-level-answer':'[data-level-feedback]')?.focus({preventScroll:true});
    }
  }
  function advanceVerbLevel(){
    if(!levelGuard())return;
    const r=displayedLevelRound();
    if(!r?.feedback)return;
    const next={...r,i:r.i+1,feedback:false,objective:false};
    let dailyReviewOutcome;
    if(next.i===r.picked.length&&r.errors&&r.dailyReview){
      if(next.results.some(v=>v!==0&&v!==1))dailyReviewOutcome='ungraded';
      else if(insights.recordDailyLevelReview(next,levelBank.get(r.id)?.[r.level]))dailyReviewOutcome='saved';
      else{
        levelUnsaved=true;
        if(!mount.querySelector('[data-level-save-error]')){
          const message=document.createElement('p');message.dataset.levelSaveError='';message.setAttribute('role','alert');
          message.innerHTML=words('无法保存复习日期。请再次点击查看结果。','Wiederholungstermin nicht gespeichert. Bitte versuche das Auswerten erneut.');
          mount.querySelector('.gv-level-task')?.append(message);
        }
        return;
      }
    }
    if(!levelTransition(r,next))return;
    clearLevelSubmitted();
    if(next.i===r.picked.length){
      const daily=completeDay({id:r.id,level:r.level,token:r.token,lane:r.errors?(r.dailyReview?'due':null):'open'});
      levelResult={id:r.id,level:r.level,results:next.results,errorMode:!!r.errors,dailyReviewOutcome,daily};
      levelError=null;go('levelResult',true,'replace');return;
    }
    render(true);rh.replace(snapshot());
  }
  function stopCourseLevelAudio(){
    listeningGate.cancel();
    levelAudioGeneration++;
    if(levelAudio){levelAudio.pause();levelAudio=null;}
  }
  function syncLevelListening(round,task){
    const complete=listeningGate.complete(round,task);
    const status=mount.querySelector('[data-level-listening-status]');
    if(status)status.innerHTML=complete?
      words('录音已全部听完。现在可以检查答案。','Alle Aufnahmen sind vollständig gehört. Du kannst die Antwort prüfen.'):
      words('请先完整听完本题的所有录音。','Höre zuerst alle Aufnahmen dieser Aufgabe vollständig an.');
    const submit=mount.querySelector('[data-level-form] button[type=submit]');
    if(submit)submit.disabled=!complete;
  }
  function playLevelAudio(index){
    if(!levelGuard())return;
    const r=displayedLevelRound(), row=levelTask(r);
    const clip=row?.audio?.[index];
    if(!levelGuard()||!clip||!Number.isInteger(index)||!levelAudioPath(clip.repo,clip.clip)||
       (clip.role==='model'&&!r.feedback)||
       (clip.role==='prompt'&&row.kind!=='listen'))return;
    stopCourseLevelAudio();
    tips.close();legacy.stop();
    const evidence=listeningGate.start(r,row,index);
    const serial=levelAudioGeneration;
    const report=event=>{
      if(serial!==levelAudioGeneration||document.hidden||!levelGuard()||view!=='levelSession')return;
      const current=activeLevelRound();
      if(current?.token!==r.token||current.i!==r.i||current.feedback!==r.feedback||
         levelTask(current)?.id!==row.id)return;
      if(evidence(event))syncLevelListening(current,row);
    };
    if(legacy.playLevelClip)return legacy.playLevelClip(clip,report);
    if(clip.repo==='verben')return legacy.play(clip.text,clip.clip,report);
    const statusEl=document.getElementById('mediaStatus'), version=levelAudioGeneration;
    const announce=(z,d)=>{if(version===levelAudioGeneration&&statusEl)statusEl.textContent=z+' · '+d;};
    const fail=()=>{if(version!==levelAudioGeneration)return;listeningGate.cancel();announce('音频播放失败。','Audio konnte nicht abgespielt werden.');};
    try {
      const uri=new URL(clip.clip,'https://mwolff13-git.github.io/deutsch-a1-kurs-web/');
      const p=levelAudio=new Audio(uri.href);
      let interrupted=false;
      p.addEventListener('seeking',()=>{interrupted=true;});
      p.addEventListener('pause',()=>{if(!p.ended)interrupted=true;});
      p.addEventListener('error',()=>{interrupted=true;fail();},{once:true});
      p.addEventListener('ended',()=>{if(levelAudio===p&&version===levelAudioGeneration){levelAudio=null;
        if(!interrupted){report('ended');announce('播放完毕。','Wiedergabe beendet.');}
      }},{once:true});
      const played=p.play();
      if(played?.then)played.then(()=>announce('正在播放。','Wiedergabe läuft.'),fail);
      return true;
    }catch{fail();return false;}
  }
  function dayPlan(){
    return planVerbDay(verbs,levelState(),levelBank,{
      due:[...insightSummary().due.map(row=>row.id),...reviewVerbIds(s)],
      fresh:verbs.filter(v=>status(s,v.id)==='new').map(v=>v.id),day:localDay()
    });
  }
  function beginDay(index,expected){
    if(!levelGuard())return;
    if(dayBankPending()){
      if(levelLoad==='idle')void fetchLevels();
      render(false);return;
    }
    const previousQueue=levelQueue, queue=levelQueue.length?levelQueue:dayPlan();
    const item=queue[index];
    if(index!==dailyCompletedIndex+1||!item||!expected||item.id!==expected.id||item.level!==expected.level||item.lane!==expected.lane){
      render(false);return;
    }
    const before={dailyIndex,dailyAttempt,levelVerb,levelUnsaved,levelToken,levelError,levelResult,manual,mixedRoute};
    levelQueue=queue;dailyIndex=index;levelVerb=item.id;levelUnsaved=false;
    const dailyToken=newInsightRoundId();
    const started=item.level===1?
      launchLevel1(item.id,'levelDay',{dailyReview:item.lane==='due',dailyToken}):
      startVerbLevel(item.level,item.lane==='due','push',{dailyReview:item.lane==='due'});
    if(started){dailyAttempt={...item,index,token:item.level===1?dailyToken:levelToken};return;}
    const failed=levelUnsaved;
    ({dailyIndex,dailyAttempt,levelVerb,levelUnsaved,levelToken,levelError,levelResult,manual,mixedRoute}=before);
    levelQueue=previousQueue;
    render(false);
    if(failed)mount.querySelector('article')?.insertAdjacentHTML('afterbegin',note('未能开始练习。请重试。','Die Runde konnte nicht gestartet werden. Bitte versuche es erneut.'));
  }
  function dayMarkup(){
    if(!passiveProgress()||!levelsReadable()||!analyticsReadable())return '<article class="card">'+title('今日练习','Tagesrunde')+unknownProgress()+'</article>';
    if(dayBankPending()){
      if(levelLoad==='idle')void fetchLevels();
      return '<article class="card">'+title('今日练习','Tagesrunde')+
        (levelLoad==='failed'?note('未能加载完整的动词等级练习。请重试。','Die vollständigen Level-Aufgaben konnten nicht geladen werden. Bitte versuche es erneut.')+
          ui.action('levelRetry','重新加载练习','Aufgaben erneut laden'):
          note('正在加载练习。','Aufgaben werden geladen.'))+'</article>';
    }
    const queue=dailyIndex>=0?levelQueue:dayPlan();
    const names={due:['到期复习','Fällig zur Wiederholung'],new:['新动词','Neues Verb'],open:['继续下一等级','Offenes Level']};
    return '<article class="card">'+title('今日练习','Tagesrunde')+
      note('混合练习新动词、待复习的动词和已解锁的较高级别。','Eine Runde mit neuen Verben, fälligen Wiederholungen und freigeschalteten höheren Leveln.')+
      (queue.length?'<ol class="gv-level-day-rows">'+queue.map((item,i)=>'<li>'+
        '<strong>'+words(byId.get(item.id).zh,byId.get(item.id).de)+'</strong><br>'+words(...names[item.lane])+' · '+levelName(item.level,ui)+
        (i===dailyCompletedIndex+1?' '+ui.action('levelDayRun',i===dailyIndex?'继续或重新开始':'开始',i===dailyIndex?'Fortsetzen oder neu starten':'Starten','data-level-index="'+i+'" data-day-id="'+esc(item.id)+'" data-day-level="'+item.level+'" data-day-lane="'+item.lane+'"',true):'')+'</li>').join('')+'</ol>':
        note('目前没有建议的练习。','Heute sind keine Übungen für diese Runde vorgemerkt.'))+
      (dailyIndex>=0?ui.action('levelDayReset','重新安排今日练习','Tagesrunde neu zusammenstellen'):'')+'</article>';
  }

  const applicationCorpus=createApplicationCorpus({verbs,exercises});
  const applicationSessions=new Map();
  let applicationSession=null, applicationLast=null;
  let applicationFilters={query:'',group:'',progress:'',selectedOnly:false};
  const applicationSelected=new Set();
  // Evaluate eligibility against the current stored learner state, including
  // changes made in another tab. Never merge it into this tab's paused guided
  // rounds or overwrite the original first-answer evidence.
  const applicationStatuses=()=>{
    const data=passiveProgress();
    return id=>data?status(data.state,id):'unknown';
  };
  const applicationVerbs=verbs.filter(v=>applicationCorpus.typed.has(v.id));
  const applicationFiltered=(statusFor=applicationStatuses())=>filterApplicationVerbs(applicationVerbs,statusFor,applicationFilters,applicationSelected);
  const applicationDifficult=()=>difficultApplicationVerbs(applicationVerbs,insights.read());
  function refreshApplicationDifficult(){
    const button=mount.querySelector('[data-action=applicationDifficult]'),note=mount.querySelector('[data-application-difficult-note]');
    if(view!=='application'||!button||!note)return;
    const difficult=applicationDifficult();
    button.disabled=!difficult.length;
    note.innerHTML=applicationDifficultyNote(difficult,analyticsReadable());
  }
  function updateApplicationSelection({rows=true,resetScroll=false}={}){
    if(view!=='application')return;
    const list=mount.querySelector('[data-application-choices]');
    if(!list)return;
    const statusFor=applicationStatuses(),found=applicationFiltered(statusFor);
    if(rows){
      const previous=document.activeElement?.dataset?.applicationChoice,scroll=list.scrollTop;
      list.innerHTML=applicationSelectionRows(found,statusFor,applicationSelected,ui);
      list.scrollTop=resetScroll?0:scroll;
      if(previous) ([...list.querySelectorAll('[data-application-choice]')].find(el=>el.dataset.applicationChoice===previous)??mount.querySelector('#gv-application-selected-only'))?.focus({preventScroll:true});
    }
    mount.querySelector('[data-application-selection-count]').innerHTML=applicationSelectionCount(applicationSelected.size,found.length,found.filter(v=>applicationSelected.has(v.id)).length);
    for(const kind of ['applicationTyped','applicationClear'])mount.querySelector('[data-action='+kind+']').disabled=!applicationSelected.size;
  }
  const availableDialogues=()=>eligibleDialogues(applicationCorpus,applicationStatuses(),insightSummary());
  const applicationEligible=record=>{
    if(!record?.scene)return true;
    const state=applicationStatuses();
    return record.scene.turns.every(t=>state(t.verbId)==='learned');
  };
  const applicationBlocked=record=>!!record&&record.session.i<record.session.items.length&&!applicationEligible(record);
  const applicationRecord=()=>applicationSession&&applicationSessions.get(applicationSession);
  function startApplication(mode,items,scene=null,replace=false){
    if(!items?.length)return;
    const token=newInsightRoundId();
    const session=newApplicationSession(mode,items,token);if(!session)return;
    if(applicationSessions.size>=24)applicationSessions.delete(applicationSessions.keys().next().value);
    applicationSessions.set(token,{session,scene,why:null,unsaved:false});
    applicationLast=applicationSession=token;
    go('applicationSession',true,replace?'replace':'push');
  }
  function applicationWordTip(word,sentence,verbId){
    const record=applicationRecord();
    if(view!=='applicationSession'||!record)return null;
    const {session}=record;
    for(const item of session.items.slice(0,session.i+1)){
      if(item.verbId!==verbId)continue;
      if([item.de,item.model,...(item.leadIn??[]).map(x=>x.de),...(item.closing??[]).map(x=>x.de)].includes(sentence)){
        const details=item.contextTips?.[word]??item.contextTips?.[word.toLocaleLowerCase('de-DE')];
        if(details?.zh)return details.zh;
      }
    }
    return null;
  }
  function levelL1Mistake(id){
    const rows=insights.read().rounds;
    for(const [token,lane,verb,attempts,date] of rows.slice().reverse()){
      if(verb!==id||lane!=='verb'||date===null)continue;
      for(const [pos,detail,ok] of attempts){
        if(ok)continue;
        const kind=pos<6?'person':'skill', key=pos<6?INSIGHT_PERSONS[detail]:INSIGHT_SKILLS[detail-6];
        if(!key)continue;
        const c={kind,key,verbId:id,insightId:token,origin:'levelMenu',choice:null};
        if(coachingItem(c,byId.get(id),exercises.get(id),plus?.get(id)))return c;
      }
      // Use only the latest full first-answer round with reliable details.
      break;
    }
    return null;
  }
  const coachedQuestion=()=>coaching?coachingItem(coaching,byId.get(coaching.verbId),exercises.get(coaching.verbId),plus?.get(coaching.verbId)):null;
  const pinKeys=new Map(mixedIds.map(id=>[repeatPinKey(id),id]));
  useRepeatPins(s,readRepeatPins(storage,mixedIds));
  let lastTargetedReview='';
  const storageWarning=document.createElement('p');
  storageWarning.className='hint gv-storage-warning';storageWarning.setAttribute('role','status');storageWarning.hidden=true;
  storageWarning.innerHTML=words('无法保存进度。请不要关闭此页面。','Dein Lernstand konnte nicht gespeichert werden. Lass diese Seite geöffnet.');
  mount.before(storageWarning);
  const localSlots=()=>[
    [key,JSON.stringify(s)],
    [roundKey,guided&&s.cursor?.id===guided.id&&roundModes.has(s.cursor.kind)?JSON.stringify(guided):null],
    [MIXED_KEY,mixed.turn||mixed.normalScored.length?JSON.stringify(mixed):null]
  ];
  let coordinatedDepth=0;
  const peerSlots=new Set();
  let lastLocal=new Map(localSlots()), lastPersisted=new Map(initialRaw);
  const jsonEqual=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  const isRecord=o=>o&&typeof o==='object'&&!Array.isArray(o);
  function mergeChange(before,local,peer,path=[]){
    if(jsonEqual(before,local))return peer;
    if(jsonEqual(before,peer)||jsonEqual(local,peer))return local;
    if((before===undefined||isRecord(before))&&isRecord(local)&&isRecord(peer)){
      before=before??{};
      const out=Object.create(null);
      for(const k of new Set([...Object.keys(before),...Object.keys(local),...Object.keys(peer)])){
        const merged=mergeChange(before[k],local[k],peer[k],[...path,k]);if(merged!==undefined)out[k]=merged;
      }
      return out;
    }
    if(path.join('.')==='review'&&[before,local,peer].every(Array.isArray)){
      const removed=new Set(before.filter(v=>!local.includes(v)));
      return [...new Set([...peer.filter(v=>!removed.has(v)),...local.filter(v=>!before.includes(v))])];
    }
    throw Error('Concurrent progress change');
  }
  const save=()=>{
    if(!coordinatedDepth){void runCoordinated(()=>save());return false;}
    const slots=localSlots(), written=[];
    const write=(k,v)=>v===null?storage.removeItem(k):storage.setItem(k,v);
    const parse=t=>t===null?null:JSON.parse(t);
    try{
      if(!ordinaryReadable()){corruptWarning.hidden=false;throw Error('Invalid persisted progress');}
      if((Number(read(epochKey))||0)!==epoch)throw Error('Stale reset');
      const next=slots.map(([k,v])=>{
        const previous=storage.getItem(k), base=lastLocal.get(k), durable=lastPersisted.get(k);
        if(previous!==durable)peerSlots.add(k);
        if(!peerSlots.has(k))return [k,v,previous];
        if(v===base)return [k,previous,previous];
        const merged=mergeChange(parse(base),parse(v),parse(previous));
        return [k,merged===null?null:JSON.stringify(merged),previous];
      });
      // A merged set must itself be a valid cross-slot snapshot. Checking
      // only its inputs would still permit separately-valid peer/local
      // cursors and rounds to combine into an inconsistent saved record.
      const candidate=new Map(next.map(([k,v])=>[k,v]));
      if(!ordinaryProgressReadable({getItem:k=>candidate.has(k)?candidate.get(k):storage.getItem(k)},verbs,groups,exercises))
        throw Error('Invalid combined progress');

      for(const [k,v,previous] of next)if(v!==previous){write(k,v);written.push([k,v,previous]);}
      lastLocal=new Map(slots);lastPersisted=new Map(next.map(([k,v])=>[k,v]));
      storageWarning.hidden=true;return true;
    }catch{
      for(const [k,v,previous] of written.reverse())try{if(storage.getItem(k)===v)write(k,previous);}catch{}
      storageWarning.hidden=false;return false;
    }
  };
  let exerciseView=null, pendingBack=0, epoch=initialEpoch, routeRevision=0;
  levelStore=createLevelStore({storage,ids:mixedIds,epoch});
  const grammarSessions=new Map(), grammarById=new Map(newGrammar.map(t=>[t.id,t]));
  let grammarFocus=null, grammarQuery='';
  const refreshGrammarZh=()=>translations(mount,legacy.zh());
  function openDepth(id){
    if(!grammarById.has(id))return;
    grammarFocus=id;rh.replace(snapshot());exerciseView='depth:'+id;go('legacy',true);
  }
  function backToGrammar(id){grammarFocus=id;exerciseView='grammar';go('legacy',true,'replace');}
  const tips=wordTips(mount), ui={esc,words,pair,title,note,action,audio,repeatPin:repeatPinMarkup,
    performance:performanceMarkup,audioNames:Object.keys(window.A1_VERBEN_GOOGLE_AUDIO||{}),
    hasAudio:t=>Object.prototype.hasOwnProperty.call(window.A1_VERBEN_GOOGLE_AUDIO||{},t.trim().normalize('NFC'))};
  ui.grammarLinks=id=>grammarTopicLinks(newGrammarTopics.filter(t=>t.relatedVerbIds?.includes(id)));
  const grammarLinks=t=>grammarTopicLinks((t.relatedTopicIds??[]).map(id=>grammarById.get(id)).filter(Boolean))+
    grammarVerbLinks((t.relatedVerbIds??[]).map(id=>byId.get(id)).filter(Boolean));
  const grammarText=(text,id,opts={})=>ui.exercise.textMarkup(text,{id,...opts});
  const exactGrammarClip=clip=>clip;
  const playGrammar=(recording,report)=>legacy.play(recording.text,exactGrammarClip(recording.clip),report);
  const grammarAllowed=()=>view==='legacy'&&!document.body.hasAttribute('data-exam-blocked')&&ordinaryReadable();
  const exercisePlaybacks=new Map();
  const grammarListenRecordings=new Map(newGrammarTopics.flatMap(t=>t.drills.filter(d=>d.listen).map(d=>[d.listen.text,d.listen.clip])));
  const grammarExampleAudio=text=>{
    const clip=Object.hasOwn(exactGrammarRecordings,text)?exactGrammarRecordings[text]:grammarListenRecordings.get(text);
    if(typeof text!=='string'||typeof clip!=='string'||!/^audio\/[a-f0-9]{24}\.mp3$/.test(clip))return '';
    const id='grammar-example:'+text;
    exercisePlaybacks.set(id,{text,clip:exactGrammarClip(clip)});
    return action('exerciseSentence','听整句','Ganzen Satz anhören','data-exercise-id="'+esc(id)+'"');
  };
  const exerciseMedia=createExerciseMedia(exerciseRecordings,ui.hasAudio,window.A1_VERBEN_GOOGLE_AUDIO);
  ui.exercise=createExerciseMarkup(ui,exerciseMedia,(id,recording)=>exercisePlaybacks.set(id,recording));
  function clearExerciseMedia(){stopCourseLevelAudio();tips.close();exercisePlaybacks.clear();legacy.stop();}
  const rh=createRouteHistory(window,{onRestore:restore});
  function snapshot(){
    const k=manual?.cursor?.kind??s.cursor?.kind;
    return {view,manual,epoch,levelVerb,levelToken,applicationToken:view==='applicationSession'?applicationSession:null,coaching:view==='insight'?coaching:null,routeKey:view==='levelMenu'?'level-menu:'+levelVerb:view==='levelSession'?'level-session:'+levelToken:view==='applicationSession'?'application:'+applicationSession:view==='legacy'?'legacy:'+exerciseView:view==='flow'?
      (mixedRoute?'mixed':manual?'free:'+manual.cursor.id+':'+(k==='card'?'card':'task'):'guided'):view,
      query,listScroll,focusVerb:lastVerb,exerciseView,grammarFocus,grammarQuery};
  }
  function restore(data){
    routeRevision++;
    clearLevelSubmitted();listeningGate.reset();
    clearTimeout(pendingBack);pendingBack=0;
    if(!['home','overview','practice','progress','legacy','flow','insight','application','applicationSession',...levelViews].includes(data?.view))return;
    legacy.stop();
    if(data.epoch!==epoch){resetDay();view='home';mixedRoute=false;manual=null;exerciseView=null;render(true);return;}
    view=data.view;coaching=null;
    if(levelViews.has(view)){
      levelVerb=byId.has(data.levelVerb)?data.levelVerb:'';
      levelToken=typeof data.levelToken==='string'?data.levelToken:null;
      if(view==='levelMenu'&&!levelState().verbs[levelVerb]?.l1)view='overview';
      if(view==='levelSession'&&!activeLevelRound())view=levelState().verbs[levelVerb]?.l1?'levelMenu':'overview';
      if(view==='levelResult'&&levelResult?.id!==levelVerb)view=levelState().verbs[levelVerb]?.l1?'levelMenu':'overview';
      if(routeUsesLevelBank())void fetchLevels();
    }
    applicationSession=null;
    if(view==='applicationSession'){
      if(validInsightRoundId(data.applicationToken)&&applicationSessions.has(data.applicationToken))applicationSession=data.applicationToken;
      else view='application';
    }
    if(view==='insight'){
      const c=data.coaching;
      if(byId.has(c?.verbId)&&['person','skill'].includes(c.kind)&&typeof c.key==='string'&&validInsightRoundId(c.insightId)){
        coaching={kind:c.kind,key:c.key,verbId:c.verbId,insightId:c.insightId,choice:null,origin:c.origin==='levelMenu'?'levelMenu':null};
        const q=coachedQuestion();
        if(Number.isInteger(c.choice)&&c.choice>=0&&c.choice<(q?.options.length??0))coaching.choice=c.choice;
      }else view='progress';
    }
    manual=data.manual&&byId.has(data.manual.cursor?.id)?data.manual:null;
    if(manual?.round&&roundModes.has(manual.cursor.kind)){
      manual.round=sanitizePracticeRound(manual.round,manual.cursor.id,pendingCard(manual.cursor));
      if(finishedManualRounds.has(manualRoundKey(manual.round))&&!manual.round.settled){
        view=['practice','progress'].includes(manual.origin)?manual.origin:'overview';
        manual=null;
      }else{
        const recent=manualRounds.get(manual.cursor.id);
        if(recent?.round.seed===manual.round.seed)manual={...manual,round:recent.round};
        rememberManual();
      }
    }
    mixedRoute=view==='flow'&&data.routeKey==='mixed';
    if(mixedRoute){manual=null;if(!mixed.cursor){mixedRoute=false;view='home';}}
    else if(view==='flow'&&!manual&&!s.cursor)view='home';
    exerciseView=data.exerciseView;grammarFocus=grammarById.has(data.grammarFocus)?data.grammarFocus:null;
    grammarQuery=grammarSearchValue(data.grammarQuery);
    query={query:String(data.query?.query??'').slice(0,150),group:String(data.query?.group??''),progress:String(data.query?.progress??''),grammar:['regular','irregular'].includes(data.query?.grammar)?data.query.grammar:'',level:/^(?:done-)?[123]$/.test(data.query?.level)?data.query.level:''};
    listScroll=Number.isFinite(data.listScroll)?Math.max(0,data.listScroll):0;
    lastVerb=byId.has(data.focusVerb)?data.focusVerb:'';
    if(view==='overview'){if(liveLevelFilter(query.level))void fetchLevels();render(false);restoreList();}else render(true);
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
  let activeRoundBonus=null;
  const transformKey=r=>[epoch,mixedRoute?'mixed':manual?'manual':'guided',r.id,r.seed].join(':');
  const transformState=(v,r)=>{
    if(practicePhase(r).kind!=='done')return null;
    const k=transformKey(r);
    if(!transformRounds.has(k)){
      if(transformRounds.size>=500)transformRounds.delete(transformRounds.keys().next().value);
      transformRounds.set(k,createSatzumbau(v));
    }
    return transformRounds.get(k);
  };
  const reset=()=>{
    const next=blank(), cleared=[];
    const slots=[[key,JSON.stringify(next)],[roundKey,null],[MIXED_KEY,null],
      ...['a1-verben-v2','a1-verben-errors-v3','a1-verben-success-v1','a1-grammar-history-v1'].map(k=>[k,null]),
      ...repeatPinWrites(mixedIds),insightResetWrite(),[LEVELS_KEY,null],[epochKey,JSON.stringify(epoch+1)]];
    const write=(k,v)=>v===null?storage.removeItem(k):storage.setItem(k,v);
    try{
      const prior=slots.map(([k,v])=>[k,v,storage.getItem(k)]);
      for(const [k,v,old] of prior)if(v!==old){write(k,v);cleared.push([k,v,old]);}
    }catch{
      for(const [k,v,old] of cleared.reverse())try{if(storage.getItem(k)===v)write(k,old);}catch{}
      window.alert('Lernstand konnte nicht zurückgesetzt werden. · 无法清除学习记录。');
      return;
    }
    legacy.clearLocalProgress?.();storageWarning.hidden=true;
    transformRounds.clear();manualRounds.clear();finishedManualRounds.clear();activeRoundBonus=null;grammarSessions.clear();grammarFocus=null;grammarQuery='';coaching=null;applicationSessions.clear();applicationSession=applicationLast=null;applicationSelected.clear();applicationFilters={query:'',group:'',progress:'',selectedOnly:false};epoch++;
    clearLevelSubmitted();
    levelStore=createLevelStore({storage,ids:mixedIds,epoch});levelVerb='';levelToken=null;levelError=null;levelResult=null;resetDay();
    s=next;useRepeatPins(s,{});lastTargetedReview='';guided=null;guidedResumable=false;mixed=blankMixed();mixedRoute=false;manual=null;listScroll=0;lastVerb='';peerSlots.clear();lastLocal=new Map(localSlots());lastPersisted=new Map([...lastLocal.keys()].map(k=>[k,(()=>{try{return storage.getItem(k);}catch{return undefined;}})()]));
    query={query:'',group:'',progress:'',grammar:'',level:''};
    ordinaryLocked=false;corruptWarning.hidden=ordinaryReadable();go('home',true,'replace');
  };
  const resumeLabels={manual:['继续单独练习','Einzelrunde fortsetzen'],guided:['继续学习路径','Lernpfad fortsetzen'],mixed:['继续随机练习','Gemischte Runde fortsetzen']};
  const activeRound=(cursor,round,id)=>!!cursor&&cursor.id===id&&roundModes.has(cursor.kind)&&round?.id===id&&practicePhase(round).kind!=='done';
  function rememberManual(){
    const id=manual?.cursor.id;
    if(!manual?.dailyReview&&activeRound(manual?.cursor,manual?.round,id))manualRounds.set(id,manual);
  }
  function resumeModes(id){
    const local=manualRounds.get(id);
    return [
      ...(activeRound(local?.cursor,local?.round,id)?['manual']:[]),
      ...(guidedResumable&&activeRound(s.cursor,guided,id)?['guided']:[]),
      ...(activeRound(mixed.cursor,mixed.round,id)?['mixed']:[]),
    ];
  }
  function launch(id,requested){
    if(!byId.has(id)||view!=='overview')return;
    if(!requested&&levelState().verbs[id]?.l1){
      listScroll=window.scrollY;lastVerb=id;rh.replace(snapshot());menuLevel(id);return;
    }
    const modes=resumeModes(id);
    if(requested&&!modes.includes(requested))return;
    const mode=requested??modes[0];
    listScroll=window.scrollY;lastVerb=id;rh.replace(snapshot());
    if(mode==='guided'||mode==='mixed'){
      manual=null;mixedRoute=mode==='mixed';go('flow',true);return;
    }
    mixedRoute=false;
    manual=mode==='manual'?{...manualRounds.get(id),origin:'overview',navDepth:1}:
      {cursor:{kind:'card',id},feedback:null,origin:'overview',navDepth:1};
    if(!go('flow',true)){manual.navDepth=0;rh.replace(snapshot());}
  }
  function launchDue(id){
    if(!insightSummary().due.some(v=>v.id===id))return;
    if(view==='home')go('progress',false);
    const mode=resumeModes(id)[0];
    manual=null;mixedRoute=mode==='mixed';
    if(mode==='guided'||mode==='mixed'){go('flow',true);return;}
    manual=mode==='manual'?{...manualRounds.get(id),origin:'progress',navDepth:1}:
      {cursor:{kind:'card',id},feedback:null,origin:'progress',navDepth:1};
    if(!go('flow',true)){manual.navDepth=0;rh.replace(snapshot());}
  }
  function launchRecommended(){
    const rec=insightSummary().recommendation;
    if(rec.kind==='grammar'&&grammarById.has(rec.topicId)){
      const section=rec.sectionId;
      if(section)grammarSessions.set(rec.topicId+':section',section);
      else grammarSessions.delete(rec.topicId+':section');
      openDepth(rec.topicId);return;
    }
    if(!['person','skill'].includes(rec.kind)||!byId.has(rec.verbId))return;
    coaching={kind:rec.kind,key:rec.key,verbId:rec.verbId,insightId:newInsightRoundId(),choice:null};
    manual=null;go('insight',true);
  }
  function roundFor(owner,c){
    if(owner===s){
      if(!guided||guided.id!==c.id){guided=firstPracticeRound(c.id,pendingCard(c));guidedResumable=true;}
      return guided;
    }
    if(!owner.round||owner.round.id!==c.id)owner.round=firstPracticeRound(c.id,pendingCard(c));
    return owner.round;
  }
  function current(){
    if(mixedRoute)return mixed;
    if(manual)return manual;
    if(!s.cursor){s.cursor={kind:'card',id:verbs[0].id};save();}
    return s;
  }
  function go(next,focus=false,mode='push'){
    routeRevision++;
    clearLevelSubmitted();
    if(pendingBack){clearTimeout(pendingBack);pendingBack=0;}
    legacy.stop();closeSettings();view=next;if(view!=='flow')mixedRoute=false;if(view!=='legacy')exerciseView=null;if(view!=='insight')coaching=null;if(view!=='applicationSession')applicationSession=null;render(focus);
    return mode==='replace'?rh.replace(snapshot()):rh.push(snapshot());
  }
  function nav(){
    const active=view==='flow'?(['overview','progress'].includes(manual?.origin)?manual.origin:manual?.origin==='levelMenu'?'overview':manual?'practice':'home'):['legacy','application','applicationSession'].includes(view)?'practice':view==='insight'?'progress':view==='levelMenu'?'overview':levelViews.has(view)?'practice':view;
    if(!anchors.innerHTML)anchors.innerHTML=navMarkup(active);
    else for(const b of anchors.querySelectorAll('[data-action]')){
      if(b.dataset.action===active)b.setAttribute('aria-current','page');
      else b.removeAttribute('aria-current');
    }
  }
  function returnTo(nextView,depth){
    const toList=()=>{manual=null;go(nextView,nextView!=='overview','replace');if(nextView==='overview')restoreList();};
    if(depth===1||depth===2){
      if(pendingBack)return;
      try{pendingBack=setTimeout(toList,450);window.history.go(-depth);return;}catch{clearTimeout(pendingBack);pendingBack=0;}
    }
    toList();
  }
  function finish(nextView=['progress','levelMenu','levelDay'].includes(manual?.origin)?manual.origin:'overview'){
    if(nextView==='levelMenu'){
      manual=null;menuLevel(levelVerb,{history:'replace',inDaily:dailyIndex>=0});return;
    }
    if(nextView==='levelDay'){
      manual=null;go('levelDay',true,'replace');return;
    }
    const depth=nextView===manual?.origin?manual.navDepth:0;
    returnTo(nextView,depth);
  }
  function clicked(root,event){
    const el=event.target.closest('button[data-action]');
    if(!el||!root.contains(el))return;
    const kind=el.dataset.action;
    if(kind.startsWith('level')){
      if(!levelGuard())return;
      const n=Number(el.dataset.level);
      if(kind==='levelFilter'&&['practice','progress'].includes(view)){
        const filter=el.dataset.level;
        if(!/^(?:done-)?[123]$/.test(filter))return;
        query={query:'',group:'',progress:'',grammar:'',level:filter};
        listScroll=0;lastVerb='';manual=null;if(liveLevelFilter(filter))void fetchLevels();go('overview',true);return;
      }
      if(kind==='levelFromL1'&&view==='flow'){
        const id=current().cursor?.id;
        if(levelState().verbs[id]?.l1)menuLevel(id);
        return;
      }
      if(kind==='levelDay'&&['home','practice'].includes(view)){
        resetDay();if(dayUsesLevelBank())void fetchLevels();go('levelDay',true);return;
      }
      if(kind==='levelBack'&&view==='levelMenu'){manual=null;go('overview',true,'replace');restoreList();return;}
      if(kind==='levelRetry'&&view==='overview'&&liveLevelFilter(query.level)&&levelLoad==='failed'){
        void fetchLevels();overviewRows();mount.querySelector('#gv-count')?.focus({preventScroll:true});return;
      }
      if(kind==='levelRetry'&&(view==='levelMenu'||(view==='levelDay'&&dayBankPending()))){void fetchLevels();render(false);return;}
      if(kind==='levelCard'&&view==='levelMenu'){launchLevel1(levelVerb,'levelMenu',{card:true});return;}
      if(kind==='levelStart'&&view==='levelMenu'){startVerbLevel(n);return;}
      if(kind==='levelErrors'&&view==='levelMenu'){
        if(n===1){
          const c=levelL1Mistake(levelVerb);
          if(c){coaching={...c,insightId:newInsightRoundId()};go('insight',true);}
        }else startVerbLevel(n,true);
        return;
      }
      if(kind==='levelMenuPause'&&['levelSession','levelResult'].includes(view)){
        levelError=null;levelResult=null;menuLevel(levelVerb,{history:'replace',inDaily:dailyIndex>=0});return;
      }
      if(kind==='levelDayReset'&&view==='levelDay'){resetDay();render(true);return;}
      if(kind==='levelDayRun'&&view==='levelDay'&&Number(el.dataset.levelIndex)===dailyCompletedIndex+1){beginDay(dailyCompletedIndex+1,{id:el.dataset.dayId,level:Number(el.dataset.dayLevel),lane:el.dataset.dayLane});return;}
      if(kind==='levelDayNext'&&view==='levelResult'){go('levelDay',true,'replace');return;}
      if(view==='levelSession'){
        if(kind==='levelAudio')playLevelAudio(Number(el.dataset.levelAudio));
        if(kind==='levelSkip')levelAnswer('',{skip:true});
        if(kind==='levelNext')advanceVerbLevel();
      }
      return;
    }
    if(kind==='exerciseSentence'){
      stopCourseLevelAudio();
      const clip=exercisePlaybacks.get(el.dataset.exerciseId);
      tips.close();
      if(clip)legacy.play(clip.text,clip.clip);
      return;
    }
    if(kind==='exerciseWord'){
      stopCourseLevelAudio();
      const {spoken:w,wordSentence:sentence,wordId,wordVerb}=el.dataset;
      if(!w)return;
      const key=w.toLocaleLowerCase('de-DE');
      const v=byId.get(wordVerb);
      const detail=exerciseWordDetail(w,sentence);
      const grammarMeaning=view==='legacy'&&(exerciseView==='grammar'||exerciseView?.startsWith('depth:'))?
        grammarWordMeaning(sentence,w,wordId):null;
      const occurrenceMeaning=exerciseMeaning(v,w,sentence,wordId);
      const repeated=occurrenceMeaning&&exerciseTokens(sentence).filter(t=>t.toLocaleLowerCase('de-DE')===key).length>1;
      const meaning=grammarMeaning||(repeated?occurrenceMeaning:null)||applicationWordTip(w,sentence,wordVerb)||occurrenceMeaning||detail.contextualZh||
        (v?.newGoethe&&v.forms.some(f=>f.toLocaleLowerCase('de-DE')===key)?v.zh:null)||
        legacy.wordMeaning(w,sentence)||detail.zh||verbs.find(x=>[x.de,...x.forms].some(f=>f.toLocaleLowerCase('de-DE')===key))?.zh;
      const clip=exerciseMedia.word(wordId,w);
      const play=clip?()=>legacy.play(clip.text,clip.clip):undefined;
      if(tips.open(el,w,meaning,{exercise:true,preferMeaning:!!(grammarMeaning||repeated),pronunciation:detail.ipa,play,onClose:play?legacy.stop:undefined})){
        if(play)play();else legacy.stop();
      }
      return;
    }
    if(kind==='audio'){stopCourseLevelAudio();legacy.play(el.dataset.spoken);return;}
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
    if(kind==='progress'){manual=null;go('progress',true);return;}
    if(kind.startsWith('application')){
      if(document.body.hasAttribute('data-exam-blocked'))return;
      if((Number(read(epochKey))||0)!==epoch){window.location.reload();return;}
      if(kind==='application'&&view==='practice'){manual=null;go('application',true);return;}
      if(kind==='applicationBack'&&view==='application'){returnTo('practice',1);return;}
      if(kind==='applicationBack'&&view==='applicationSession'){returnTo('application',1);return;}
      if(kind==='applicationResume'&&view==='application'){
        const active=applicationSessions.get(applicationLast);
        if(active&&active.session.i<active.session.items.length&&!applicationBlocked(active)){applicationSession=applicationLast;go('applicationSession',true);}
        else render(true);
        return;
      }
      if(view==='application'&&['applicationDifficult','applicationResetFilters','applicationClear'].includes(kind)){
        if(kind==='applicationDifficult'){
          const difficult=applicationDifficult();
          if(!difficult.length)return;
          for(const {id} of difficult)applicationSelected.add(id);
          applicationFilters={query:'',group:'',progress:'',selectedOnly:true};
          render(false);mount.querySelector('#gv-application-selected-only')?.focus({preventScroll:true});
        }else if(kind==='applicationResetFilters'){
          applicationFilters={query:'',group:'',progress:'',selectedOnly:false};
          render(false);mount.querySelector('#gv-application-query')?.focus({preventScroll:true});
        }else{
          applicationSelected.clear();
          applicationFilters.selectedOnly=false;
          const only=mount.querySelector('#gv-application-selected-only');
          if(only)only.checked=false;
          updateApplicationSelection({resetScroll:true});
          mount.querySelector('#gv-application-query')?.focus({preventScroll:true});
        }
        return;
      }
      if(kind==='applicationTyped'&&view==='application'){
        startApplication('typed',selectedApplicationItems(applicationCorpus,applicationSelected));return;
      }
      if(kind==='applicationDialogue'&&view==='application'){
        const selected=mount.querySelector('#gv-application-scene')?.value;
        const scene=availableDialogues().find(d=>d.id===selected);
        if(scene)startApplication('dialogue',scene.turns,scene);
        return;
      }
      if(view!=='applicationSession')return;
      const active=applicationRecord();
      if(!active)return;
      if(applicationBlocked(active)){render(true);return;}
      if(kind==='applicationNext'){
        const next=advanceApplication(active.session);
        if(next!==active.session){active.session=next;active.why=null;render(true);rh.replace(snapshot());}
        return;
      }
      if(kind==='applicationAgain'&&active.session.i>=active.session.items.length){
        if(!applicationEligible(active)){go('application',true,'replace');return;}
        startApplication(active.session.mode,active.session.items,active.scene,true);return;
      }
      return;
    }
    if(kind==='overviewTopic'){
      if(view!=='progress'||!groups.some(g=>g.id===el.dataset.insightTopic))return;
      query={query:'',group:el.dataset.insightTopic,progress:'',grammar:''};listScroll=0;lastVerb='';manual=null;
      go('overview',true);return;
    }
    if(kind==='insightDue'&&['home','progress'].includes(view)){launchDue(el.dataset.insightVerb);return;}
    if(kind==='insightRecommend'&&view==='progress'){launchRecommended();return;}
    if(kind==='insightBack'&&view==='insight'){if(coaching?.origin==='levelMenu')returnTo('levelMenu',1);else returnTo('progress',1);return;}
    if(view==='insight'&&kind==='retryPlusData'){recoverPlus();return;}
    if(view==='insight'&&kind==='insightAnswer'){
      if(coaching?.origin==='levelMenu'&&!levelGuard())return;
      const item=coachedQuestion(), choice=Number(el.dataset.choice);
      if(!item||coaching.choice!==null||!Number.isInteger(choice)||choice<0||choice>=item.options.length)return;
      const {kind:keyKind,key,verbId,insightId}=coaching;
      coaching.choice=choice;
      insights.recordFocused(insightId,{verbId,kind:keyKind,key,ok:choice===item.correct});if(insights.storageFailed())insightWarning.hidden=false;
      legacy.stop();render(false);rh.replace(snapshot());mount.querySelector('[data-round-feedback]')?.focus();return;
    }
    if(kind==='overviewReview'||kind==='overviewAll'||kind==='overviewStatus'){
      if(kind==='overviewStatus'&&(view!=='progress'||!Object.prototype.hasOwnProperty.call(msg,el.dataset.status)))return;
      if(view==='overview')rh.replace(snapshot());
      const progress=kind==='overviewStatus'?el.dataset.status:kind==='overviewReview'?'review':'';
      query={query:'',group:'',progress,grammar:''};listScroll=0;lastVerb='';manual=null;
      go('overview',true);return;
    }
    if(kind==='settings'){
      if(settings){settings.open=true;settings.querySelector('summary')?.focus();}
      return;
    }
    if(kind==='launch'||kind==='resumeListed'){launch(el.dataset.verb??el.dataset.resumeVerb,el.dataset.resumeMode);return;}
    if(kind==='backList'){finish();return;}
    if(kind==='resetFilters'){query={query:'',group:'',progress:'',grammar:'',level:''};render(false);rh.replace(snapshot());mount.querySelector('#gv-query')?.focus();return;}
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
      if(id){lastTargetedReview=id;manual={cursor:{kind:'card',id},feedback:null,origin:'practice'};go('flow',true);}
      return;
    }
    if(view!=='flow')return;
    const owner=current(),c=owner.cursor,v=byId.get(c.id);
    if(!v)return;
    if(kind==='retryPlusData'&&roundModes.has(c.kind)){recoverPlus();return;}
    if(kind==='openRoundBonus'&&roundModes.has(c.kind)){
      const r=roundFor(owner,c);
      if(r.plus&&r.settled&&transformState(v,r)){
        activeRoundBonus=transformKey(r);render(true);
      }
      return;
    }
    if(kind.startsWith('umbau')&&roundModes.has(c.kind)){
      const r=roundFor(owner,c),prior=transformState(v,r);
      if(!prior||(r.plus&&activeRoundBonus!==transformKey(r)))return;
      const next=applySatzumbau(prior,kind,el.dataset.choice);
      if(next===prior)return;
      transformRounds.set(transformKey(r),next);
      const ended=next.status==='finished'||next.status==='skipped';
      if(ended)activeRoundBonus=null;
      render(ended);
      if(!ended){
        const nextTarget=next.status==='correct'||next.status==='wrong'?mount.querySelector('[data-umbau-feedback]'):
          mount.querySelector('[data-umbau-token]:not([disabled])')||mount.querySelector('[data-action=umbauCheck]');
        nextTarget?.focus({preventScroll:true});
      }
      return;
    }
    if(kind==='task'&&roundModes.has(c.kind)&&roundFor(owner,c).plus?.cardPending){
      roundFor(owner,c).plus.cardPending=false;
    }else if(kind==='task'&&c.kind==='card'){
      markSeen(s,v.id);owner.cursor={kind:'task',id:v.id};owner.feedback=null;
      if(owner!==s)owner.round=firstPracticeRound(v.id);
      else if(!guided||guided.id!==v.id){guided=firstPracticeRound(v.id);guidedResumable=true;}
      rememberManual();legacy.stop();save();render(true);
      if(manual?.origin==='overview'&&manual.navDepth===1){
        manual.navDepth=2;
        if(!rh.push(snapshot())){manual.navDepth=0;rh.replace(snapshot());}
      }else rh.replace(snapshot());
      return;
    }else if(kind==='roundAnswer'&&roundModes.has(c.kind)){
      const r=roundFor(owner,c);
      if(r.plus&&!plus)return;
      const item=practicePrompt(r,v,exercises.get(v.id),plus?.get(v.id));
      if(!answerPracticeRound(r,item,Number(el.dataset.choice)))return;
      if(!manual?.dailyReview&&(item.kind==='main'||item.kind==='plus')){
        if(!r.insightId)r.insightId=newInsightRoundId();
        insights.recordVerb(r,item,item.kind==='main'?r.feedback.ok:r.plus.choice===item.key);if(insights.storageFailed())insightWarning.hidden=false;
      }
      if(owner===s)guidedResumable=true;
      save();render(false);rh.replace(snapshot());
      mount.querySelector('[data-round-feedback]')?.focus();
      return;
    }else if(kind==='roundNext'&&roundModes.has(c.kind)){
      const r=roundFor(owner,c);
      if(r.plus&&!plus)return;
      const completingLegacyMain=!r.plus&&r.main.length===5;
      if(!advancePracticeRound(r,practicePrompt(r,v,exercises.get(v.id),plus?.get(v.id))))return;
      if(r.plus)settleElevenRound(r,(first,end)=>{
        if(manual)finishedManualRounds.add(manualRoundKey(r));
        if(!manual?.dailyReview){captureL1(v.id,first);recordVerbPerformance(s,v.id,first);}
        record(s,v.id,end.still===0);
        if(owner===mixed)scoreMixedEleven(mixed,v.id,r);
      });
      else if(completingLegacyMain){
        if(!manual?.dailyReview){captureL1(v.id,r.main);recordVerbPerformance(s,v.id,r.main);}
        if(owner===mixed)scoreMixedMain(mixed,c.id,r.main,'mixed');
        if(owner===s&&c.kind==='task')scoreMixedMain(mixed,c.id,r.main,'normal');
      }
      if(practicePhase(r).kind==='done'){
        if(manual?.dailyReview)manual.dailyReviewSaved=insights.recordDailyVerbReview(r);else {insights.completeVerb(r);if(insights.storageFailed())insightWarning.hidden=false;}
      }
    }else if(kind==='roundPause'&&roundModes.has(c.kind)){
      save();if(manual?.origin==='levelDay'){manual=null;go('levelDay',true,'replace');return;}manual=null;go('home',true);return;
    }else if(kind==='roundFinish'&&roundModes.has(c.kind)){
      const r=roundFor(owner,c),end=practicePhase(r);
      if(end.kind!=='done'||(r.plus&&!r.settled))return;
      activeRoundBonus=null;
      if(!r.settled){r.settled=true;record(s,v.id,end.still===0);}
      if(manual){
        const isDaily=manual.origin==='levelDay';
        if(isDaily){
          if(manual.dailyReview&&!manual.dailyReviewSaved){
            manual.dailyReviewSaved=insights.recordDailyVerbReview(r);
            if(!manual.dailyReviewSaved){
              if(!mount.querySelector('[data-day-review-save-error]')){
                const message=document.createElement('p');message.dataset.dayReviewSaveError='';message.setAttribute('role','alert');
                message.innerHTML=words('无法保存复习日期。请再次点击返回列表。','Wiederholungstermin nicht gespeichert. Bitte versuche erneut, zur Liste zurückzukehren.');
                mount.querySelector('article')?.append(message);
              }
              return;
            }
          }
          if(!save())return;
          completeDay({id:v.id,level:1,token:manual.dailyToken,lane:manual.dailyReview?'due':'new'});
        }
        finishedManualRounds.add(manualRoundKey(r));
        if(manualRounds.get(v.id)?.round.seed===r.seed)manualRounds.delete(v.id);
        if(!isDaily)save();rh.replace(snapshot());finish();return;
      }
      if(owner===mixed)newMixedCard();
      else {
      guided=null;
      if(c.kind==='review'||c.kind==='reviewFeedback'){
        s.cursor=c.next?{kind:'card',id:c.next}:{kind:'complete',id:c.id};s.feedback=null;
      }else advance(s,verbs,groups,v.id,false);
      }
    }else if(kind==='skip'&&roundModes.has(c.kind)&&roundFor(owner,c).plus?.cardPending){
      queueSkip(s,v.id);
      if(manual){save();finish();return;}
      guided=null;s.cursor=c.next?{kind:'card',id:c.next}:{kind:'complete',id:c.id};s.feedback=null;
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
  const coordinate=examStorageCoordinator();
  const coordinationWarning=document.createElement('p');
  coordinationWarning.hidden=true;coordinationWarning.className='hint';coordinationWarning.setAttribute('role','status');
  coordinationWarning.innerHTML=words('无法保存学习进度，请重新加载后再试。','Lernstand konnte nicht gespeichert werden. Lade die Seite neu und versuche es erneut.');
  mount.before(coordinationWarning);
  const corruptWarning=document.createElement('p');
  corruptWarning.className='hint gv-storage-warning';corruptWarning.setAttribute('role','alert');corruptWarning.setAttribute('data-invalid-verb-progress','');
  corruptWarning.innerHTML=words('保存的学习进度损坏或来自不支持的版本。为避免丢失，学习记录已设为只读。请重新加载，或在设置中导入有效备份。','Der gespeicherte Lernstand ist beschädigt oder stammt aus einer nicht unterstützten Version. Um Datenverlust zu vermeiden, ist der Lernstand schreibgeschützt. Lade neu oder importiere in den Einstellungen eine gültige Sicherung.');
  mount.before(corruptWarning);
  corruptWarning.hidden=ordinaryReadable();
  const insightWarning=document.createElement('p');
  insightWarning.hidden=true;insightWarning.className='hint';insightWarning.setAttribute('role','status');
  insightWarning.innerHTML=words('答案已记录，但未能保存学习统计。','Antwort erfasst, Lernstatistik konnte nicht gespeichert werden.');
  mount.before(insightWarning);
  const runCoordinated=(operation,{readOnly=false,resetRequested=false}={})=>coordinate(()=>{
    if(!freshAllowed()||(Number(read(epochKey))||0)!==epoch)return {ok:false};
    const readable=ordinaryReadable();
    corruptWarning.hidden=readable;
    if(!readable&&!readOnly&&!resetRequested)return {ok:false,reason:'invalid-progress'};
    coordinatedDepth++;try{operation();return {ok:true};}finally{coordinatedDepth--;}
  }).then(result=>{if(!result?.ok&&result?.reason!=='invalid-progress')coordinationWarning.hidden=false;return result?.ok===true;});
  if(Object.keys(s.performance??{}).length||Object.keys(mixed.scores??{}).length||insights.read().rounds.length)void runCoordinated(()=>rememberedL1());
  const dispatch=(root,event)=>{
    const button=event.target.closest('button[data-action]');if(!button||!root.contains(button))return;
    if(/audio|word/i.test(button.dataset.action)){clicked(root,event);return;}
    event.preventDefault();
    // Display-only navigation neither grades nor saves and must remain usable
    // when IndexedDB is unavailable. Every writable route still uses the
    // authoritative coordinator, including resume, launch, answer and reset.
    if(['home','overview','practice','progress','overviewAll','overviewReview','overviewStatus','overviewTopic','settings','resetFilters','levelBack','levelFilter'].includes(button.dataset.action)){
      const revision=routeRevision;
      const display=()=>{
        if(revision!==routeRevision||!root.contains(button)||!freshAllowed()||document.body.hasAttribute?.('data-exam-blocked')||
           (Number(read(epochKey))||0)!==epoch||button.disabled)return {ok:false};
        corruptWarning.hidden=ordinaryReadable();clicked(root,event);return {ok:true};
      };
      // In a healthy browser retain the usual ordering with pending actions
      // and Back. Only a denied/unavailable coordinator can fall back to the
      // same pure display operation, with fresh route/exam guards.
      void coordinate(display).then(result=>{if(result?.reason==='coordination')display();});
      return;
    }
    const revision=routeRevision;
    const readOnly=['home','overview','practice','progress','overviewAll','overviewReview','overviewStatus','overviewTopic','settings','resetFilters','launch','backList','levelBack'].includes(button.dataset.action);
    void runCoordinated(()=>{if(revision===routeRevision&&root.contains(button)&&!button.disabled)clicked(root,event);},{readOnly});
  };
  anchors.addEventListener('click',e=>dispatch(anchors,e));mount.addEventListener('click',e=>dispatch(mount,e));
  const pendingForms=new WeakSet();
  mount.addEventListener('submit',e=>{
    const form=e.target;
    if(!form.matches?.('[data-level-form],[data-application-form]'))return;
    e.preventDefault();
    if(pendingForms.has(form)||!freshAllowed()||document.body.hasAttribute?.('data-exam-blocked')||!mount.contains(form))return;
    const isLevel=form.matches('[data-level-form]'),input=form.querySelector(isLevel?'#gv-level-answer':'#gv-application-answer');
    if(!input||view!==(isLevel?'levelSession':'applicationSession'))return;
    const raw=input.value; // capture precisely what the learner submitted
    const revision=routeRevision,submittedLevel=levelRendered,record=applicationRecord(),submittedSession=record?.session;
    if(!raw.trim()){
      input.setCustomValidity?.('Bitte gib eine Antwort ein. · 请输入答案。');input.reportValidity?.();return;
    }
    if(isLevel&&!submittedLevel||!isLevel&&!submittedSession)return;
    const buttons=Array.from(form.querySelectorAll?.('button[type=submit]')??[]).map(b=>[b,b.disabled]);
    const wasReadOnly=input.readOnly;
    pendingForms.add(form);input.readOnly=true;for(const [b] of buttons)b.disabled=true;
    form.setAttribute?.('aria-busy','true');
    const waiting=document.createElement('p');waiting.setAttribute('role','status');waiting.className='hint';
    waiting.innerHTML=words('正在保存答案…','Antwort wird gespeichert …');form.append?.(waiting);
    void runCoordinated(()=>{
      if(revision!==routeRevision||!mount.contains(form)||document.body.hasAttribute?.('data-exam-blocked'))return;
      if(isLevel){
        // displayedLevelRound also checks the authoritative peer round (token,
        // task, feedback, objective and prior attempts) before any grading.
        if(view==='levelSession'&&levelRendered===submittedLevel&&levelGuard())levelAnswer(raw);
        return;
      }
      if(view!=='applicationSession'||applicationRecord()!==record||record?.session!==submittedSession)return;
      if(applicationBlocked(record)){render(true);return;}
      const session=submittedSession,item=session.items[session.i];
      if(!item)return;
      const next=session.feedback?retryApplication(session,raw):answerApplication(session,raw);
      if(next===session)return;
      if(!session.feedback&&!insights.recordApplication(session.token,{mode:session.mode,verbId:item.verbId,index:item.index,person:item.person,ok:next.feedback.ok}))record.unsaved=true;
      record.session=next;record.why=applicationExplanation(byId.get(item.verbId),item,raw,next.feedback);
      render(false);rh.replace(snapshot());mount.querySelector('[data-application-feedback]')?.focus();
    }).finally(()=>{
      pendingForms.delete(form);waiting.remove?.();form.removeAttribute?.('aria-busy');
      input.readOnly=wasReadOnly;for(const [b,disabled] of buttons)b.disabled=disabled;
      if(revision===routeRevision&&mount.contains(form))input.value=raw;
    });
  });
  mount.addEventListener('input',e=>{
    if(['gv-application-answer','gv-level-answer'].includes(e.target.id))e.target.setCustomValidity?.('');
    if(view==='application'&&e.target.id==='gv-application-query'){
      applicationFilters.query=e.target.value;
      updateApplicationSelection({resetScroll:true});
    }
  });
  mount.addEventListener('change',e=>{
    if(view!=='application'||document.body.hasAttribute?.('data-exam-blocked'))return;
    const el=e.target,id=el.dataset?.applicationChoice;
    if(applicationCorpus.typed.has(id)){
      if(el.checked)applicationSelected.add(id);else applicationSelected.delete(id);
      updateApplicationSelection({rows:applicationFilters.selectedOnly});return;
    }
    const field={'gv-application-group':'group','gv-application-progress':'progress','gv-application-selected-only':'selectedOnly'}[el.id];
    if(field){applicationFilters[field]=field==='selectedOnly'?el.checked:el.value;updateApplicationSelection({resetScroll:true});}
  });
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
    if(info){
      info.toggleAttribute?.('data-error',error);
      info.innerHTML=error?words('无法保存复习标记，请重试。','Wiederholungsmarkierung konnte nicht gespeichert werden. Bitte erneut versuchen.'):statusCopy(id);
    }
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
    if(!['flow','levelMenu'].includes(view)||!byId.has(id)||box!==mount.querySelector('[data-repeat-pin]'))return;
    if(document.body.hasAttribute?.('data-exam-blocked')){updateRepeatControl();return;}
    if((Number(read(epochKey))||0)!==epoch){window.location.reload();return;}
    const enabled=box.checked, revision=routeRevision;
    // Same-tab events are queued in order. Use the current stored pin inside
    // the exclusive transaction, not a stale DOM-derived value.
    box.disabled=true;
    void runCoordinated(()=>{
      if(revision!==routeRevision||box!==mount.querySelector('[data-repeat-pin]'))return;
      try {
        const prior=readRepeatPin(storage,id);
        if(prior!==null&&!validRepeatPin(prior))throw Error('Invalid pin');
        if(!enabled&&prior!=='review'){refreshPinFromStorage(id);updateRepeatControl();return;}
        const value=enabled?'review':'learned';
        storage.setItem(repeatPinKey(id),value);
        Object.defineProperty(s.repeatPins,id,{value,enumerable:true,writable:true,configurable:true});
        updateRepeatControl();
      }catch{updateRepeatControl(true);}
    }).then(ok=>{if(box===mount.querySelector('[data-repeat-pin]')){box.disabled=false;if(!ok){refreshPinFromStorage(id);updateRepeatControl(true);}}});
  });
  function refreshApplicationMenu(){
    const focused=mount.contains(document.activeElement)?document.activeElement:null;
    const choice=focused?.dataset?.applicationChoice,action=focused?.dataset?.action,id=focused?.id;
    const caret=id==='gv-application-query'?[focused.selectionStart,focused.selectionEnd]:null;
    const listScroll=mount.querySelector('[data-application-choices]')?.scrollTop??0;
    const pageScroll=window.scrollY,sceneId=mount.querySelector('#gv-application-scene')?.value;
    render(false);
    const list=mount.querySelector('[data-application-choices]'),scene=mount.querySelector('#gv-application-scene');
    if(list)list.scrollTop=listScroll;
    if(scene&&[...scene.options].some(o=>o.value===sceneId))scene.value=sceneId;
    if(focused){
      const target=(id?document.getElementById(id):choice?[...mount.querySelectorAll('[data-application-choice]')].find(el=>el.dataset.applicationChoice===choice):
        action?[...mount.querySelectorAll('[data-action]')].find(el=>el.dataset.action===action):null)??mount.querySelector('#gv-application-query');
      const safe=target?.disabled?mount.querySelector('#gv-application-query'):target;
      safe?.focus({preventScroll:true});
      if(caret&&safe?.id===id)safe.setSelectionRange(...caret);
    }
    window.scrollTo(0,pageScroll);
  }
  function updatePinView(){
    if(view==='legacy')return;
    if(view==='overview'){
      const focused=mount.contains(document.activeElement)?document.activeElement?.dataset?.verb:null;
      overviewRows();
      if(focused)([...mount.querySelectorAll('[data-verb]')].find(el=>el.dataset.verb===focused)??mount.querySelector('#gv-query'))?.focus({preventScroll:true});
      legacy.header(counts().learned,verbs.length);
    }else if(view==='flow'||view==='levelMenu')updateRepeatControl();
    else if(view==='application')refreshApplicationMenu();
    else if(view==='applicationSession'){
      // Preserve all scored answers and avoid replacing unrelated input drafts.
      const blocked=applicationBlocked(applicationRecord()),visible=!!mount.querySelector('[data-application=paused]');
      if(blocked!==visible)render(true);
    }else render(false);
  }
  const syncAllPins=()=>{
    const next=readRepeatPins(storage,mixedIds);
    if(mixedIds.every(id=>manualRepeatStatus(s,id)===(next[id]??null)))return;
    useRepeatPins(s,next);updatePinView();
  };
  const verbStoragePrefix='';
  function refreshPassiveInsights(){
    if(!['home','progress','levelMenu'].includes(view)||document.body.hasAttribute('data-exam-blocked'))return;
    const active=mount.contains(document.activeElement)?document.activeElement:null;
    const controls=[...mount.querySelectorAll('button,summary,a')];
    const signature=el=>JSON.stringify([el.tagName,el.textContent,el.getAttribute('href'),el.getAttribute('data-action'),el.getAttribute('data-verb'),el.getAttribute('data-status')]);
    const focusToken=active?signature(active):null;
    const position=active?controls.indexOf(active):-1;
    const details=[...mount.querySelectorAll('details')].filter(el=>el.open).map(el=>el.querySelector('summary')?.textContent);
    const scroll=window.scrollY;
    render(false);
    for(const el of mount.querySelectorAll('details'))if(details.includes(el.querySelector('summary')?.textContent))el.open=true;
    if(focusToken){
      const next=[...mount.querySelectorAll('button,summary,a')];
      const target=next.find(el=>signature(el)===focusToken)??next[position]??mount.querySelector('[data-gv-focus]');
      target?.focus({preventScroll:true});
    }
    window.scrollTo(0,scroll);
  }
  function refreshOrdinaryViews(){
    if(document.body.hasAttribute?.('data-exam-blocked')||!freshAllowed())return;
    if(view==='overview'||['application','applicationSession'].includes(view))updatePinView();
    else if(['home','progress','levelMenu'].includes(view))refreshPassiveInsights();
    else if(view!=='legacy')legacy.header(counts().learned,verbs.length,'learned');
  }
  function refreshOrdinaryViews(){
    if(document.body.hasAttribute?.('data-exam-blocked')||!freshAllowed())return;
    if(view==='overview'||['application','applicationSession'].includes(view))updatePinView();
    else if(['home','progress','levelMenu'].includes(view))refreshPassiveInsights();
    else if(view!=='legacy')legacy.header(counts().learned,verbs.length,'learned');
  }
  window.addEventListener('storage',e=>{
    if(e.key!==null&&!e.key?.startsWith(verbStoragePrefix))return;
    if(!freshAllowed())return;
    const name=e.key===null?null:e.key.slice(verbStoragePrefix.length);
    if(name===LEVELS_KEY){
      clearLevelSubmitted();
      if(view==='overview')overviewRows();
      else if(view==='levelMenu'||view==='progress')render(false);
      return;
    }
    if(name===null){clearLevelSubmitted();syncAllPins();refreshOrdinaryViews();return;}
    if(name===INSIGHTS_KEY){if(view==='application')refreshApplicationDifficult();else refreshPassiveInsights();return;}
    if([key,roundKey,MIXED_KEY,'a1-verben-v2'].includes(name)){refreshOrdinaryViews();return;}
    const id=pinKeys.get(name);
    if(id&&refreshPinFromStorage(id))updatePinView();
  });
  window.addEventListener('pageshow',e=>{if(e.persisted){syncAllPins();refreshOrdinaryViews();}});
  function performanceMarkup(id,data=passiveProgress()){
    if(!data)return '<small class="gv-performance">'+words('学习进度不可用','Lernstand nicht verfügbar')+'</small>';
    const {correct,total,stars}=verbPerformance(data.state,id,data.mix.scores);
    const label=correct===null?words('尚未测评','Noch nicht bewertet'):
      words(stars+'／5 星 · '+correct+'／'+total+' 题答对',stars+'/5 Sterne · '+correct+' von '+total+' richtig');
    return '<small class="gv-performance" data-stars="'+stars+'" data-scored="'+(correct!==null)+'"><span class="gv-stars" aria-hidden="true"><span class="gv-stars-filled">'+'★'.repeat(stars)+'</span>'+'☆'.repeat(5-stars)+'</span><span>'+label+'</span></small>';
  }
  function overviewRows(){
    const label=mount.querySelector('#gv-count'), list=mount.querySelector('#gv-results');
    if(!list||!label)return;
    // Only availability filters for Levels 2/3 depend on the bank. Never
    // announce zero hits before the complete release catalogue is loaded.
    if(liveLevelFilter(query.level)&&levelLoad!=='ready'){
      if(levelLoad==='idle')void fetchLevels();
      const failed=levelLoad==='failed';
      label.textContent=failed?'练习未能加载 · Aufgaben konnten nicht geladen werden':'正在加载练习 · Aufgaben werden geladen';
      list.innerHTML='<li>'+(failed?action('levelRetry','重新加载练习','Aufgaben erneut laden'):'')+'</li>';
      return;
    }
    const data=passiveProgress(), levelOk=levelsReadable(), display=data?.state??blank();
    if(query.progress&&!data||query.level&&!levelOk){
      label.textContent='学习进度不可用 · Lernstand nicht verfügbar';list.innerHTML='';return;
    }
    const progress=levelState();
    const found=search(verbs,display,query).filter(v=>levelOptionMatch(progress,levelBank,v.id,query.level));
    label.textContent=found.length+' 个动词 · '+found.length+' Verben';
    list.innerHTML=found.length?found.map(v=>{
      const modes=resumeModes(v.id), mastered=progress.verbs[v.id]?.l1;
      const first=mastered?undefined:modes[0], others=mastered?modes:modes.slice(1), id=esc(v.id), state=data?status(display,v.id):'unknown';
      return '<li class="gv-result"><button type="button" class="gv-name" data-action="launch" data-verb="'+id+'"'+
        (first?' data-resume-mode="'+first+'"':'')+'><strong lang="de">'+esc(v.de)+'</strong><span lang="zh-Hans"> '+esc(v.zh)+'</span>'+
        (v.disambiguationZh?'<small lang="zh-Hans">'+esc(v.disambiguationZh)+'</small>':'')+
        '<small class="gv-state" data-state="'+state+'">'+(msg[state]?words(...msg[state]):words('学习进度不可用','Lernstand nicht verfügbar'))+(data&&manualRepeatStatus(display,v.id)?' · '+words('手动','Manuell'):'')+'</small>'+(levelOk?levelBadge(progress.verbs[v.id],ui):'<small>'+words('等级不可用','Levelstand nicht verfügbar')+'</small>')+
        (first?'<small class="gv-resume-label">'+words(...resumeLabels[first])+'</small>':'')+performanceMarkup(v.id,data)+
        '<small class="gv-grammar-line">'+grammarMarkup(v,words)+'</small></button>'+
        (ui.hasAudio(v.spokenLemma||v.de)?audio(v.spokenLemma||v.de):'')+
        others.map(mode=>action('resumeListed',...resumeLabels[mode],'class="gv-resume-other" data-resume-verb="'+id+'" data-resume-mode="'+mode+'"')).join('')+'</li>';
    }).join(''):'<li>'+(query.progress==='review'&&!reviewVerbIds(display).length?
      note('目前没有待复习的动词。可在动词卡中勾选“继续复习”。','Noch keine Verben zum Wiederholen. Markiere sie auf einer Verbkarte mit „Weiter wiederholen“.'):
      note('没有找到动词。请换个词或清除筛选。','Kein Treffer. Suche ändern oder Filter löschen.'))+'</li>';
  }
  function counts(){
    const data=passiveProgress();
    if(!data)return {new:null,working:null,review:null,learned:null,rated:null,total:verbs.length};
    const out={new:0,working:0,review:0,learned:0,rated:0,total:verbs.length};
    for(const v of verbs){
      out[status(data.state,v.id)]++;
      if(verbPerformance(data.state,v.id,data.mix.scores).correct!==null)out.rated++;
    }
    return out;
  }
  function home(){
    const c=s.cursor, currentVerb=byId.get(c?.id);
    const liveExtra=c?.kind.startsWith('contrast')||c?.kind.startsWith('dialogue');
    const resume=liveExtra&&!availableExtras(s,groups).some(e=>e.key===c.extra)?null:resumeInfo(currentVerb,c,guided);
    return homeMarkup({resume,mixedVerb:byId.get(mixed.cursor?.id),learned:counts().learned,total:verbs.length,dueMarkup:(analyticsReadable()&&passiveProgress()?homeDueMarkup(insightSummary().due):unknownProgress())+tile('levelDay','mixed','Tagesrunde','今日练习','verb')});
  }
  function overview(){
    const opts=groups.map(g=>'<option value="'+esc(g.id)+'"'+selected(query.group,g.id)+'>'+esc(g.zh+' · '+g.de)+'</option>').join('');
    const prog=Object.entries(msg).map(([k,a])=>'<option value="'+k+'"'+selected(query.progress,k)+'>'+esc(a.join(' · '))+'</option>').join('');
    return '<article class="card gv-design-overview" data-verb-accent="'+(query.progress==='review'?'review':'vocab')+'">'+title('所有动词','Alle Verben')+
      '<label for="gv-query">'+words('搜索原形、变位或中文','Grundform, Verbform oder Chinesisch suchen')+'</label>'+
      '<input type="search" enterkeyhint="search" id="gv-query" value="'+esc(query.query)+'" placeholder="付款 / bezahlst" autocomplete="off">'+
      '<div class="gv-filters"><label>'+words('主题','Thema')+' <select id="gv-group"><option value="">所有主题 · Alle Themen</option>'+opts+'</select></label>'+
      '<label>'+words('进度','Lernstand')+' <select id="gv-progress"><option value="">全部 · Alle</option>'+prog+'</select></label><label>'+words('动词类型','Verbtyp')+' <select id="gv-grammar"><option value="">全部类型 · Alle Verbtypen</option><option value="regular"'+selected(query.grammar,'regular')+'>规则动词 · regelmäßig</option><option value="irregular"'+selected(query.grammar,'irregular')+'>不规则动词 · unregelmäßig</option></select></label>'+levelFilters(query.level,ui)+'</div>'+
      action('resetFilters','清除筛选','Filter löschen')+'<p id="gv-count" aria-live="polite" tabindex="-1"></p>'+
      note('星级按最近一轮 11 道题首次答对的比例计算。旧版 6 题的评分保留到下一轮完整练习。复习不计分。','Die Sterne zeigen die richtigen Erstantworten der letzten 11er-Runde. Eine alte Bewertung aus sechs Aufgaben bleibt bis zur nächsten vollständigen Runde erhalten. Wiederholungen zählen nicht.')+'<ul id="gv-results" class="gv-results"></ul></article>';
  }
  function practice(){
    const deferred=availableExtras(s,groups,true).filter(x=>s.extras[x.key]==='deferred');
    return '<article class="card">'+title('专项练习','Gezielt üben')+
      note('在这里可以单独练习。动词变位、填空、排列句子及综合测试使用基础的 40 个动词；如需练习全部 152 个，请使用动词列表或学习级别。综合测试只在最后显示答案。','Übe einzelne Fertigkeiten. Verbformen, Lücken, Satzbau und Abschlusstest verwenden die 40 Grundverben; für alle 152 Verben nutze die Verbliste oder Lernlevel. Im Test kommen Lösungen erst am Ende.')+
      '<div class="gv-design-grid">'+practiceModes.map(([mode,icon,de,zh,accent])=>tile('legacy',icon,de,zh,accent,mode)).join('')+
      tile('application','practice','Anwenden','运用动词','syntax')+
      tile('resumeMixed','mixed',mixed.cursor?'Gemischt weiterlernen':'Gemischt lernen','随机学习','verb')+
      (reviewVerbIds(s).length?tile('reviewJump','repeat','Schwieriges wiederholen','复习薄弱动词','review'):'')+'</div>'+levelsPracticeMarkup(ui)+
      (deferred.length?'<h3>'+words('稍后练习','Zurückgestellte Übungen')+'</h3><div class="gv-actions">'+deferred.map(e=>action('retryExtra',e.g.zh+' · '+(e.kind==='dialogue'?'迷你对话':'辨别动词'),e.g.de+' · '+(e.kind==='dialogue'?'Dialog':'Verben unterscheiden'),'data-extra="'+esc(e.key)+'"')).join('')+'</div>':'')+'</article>';
  }
  function extra(c,fb){
    const e=availableExtras(s,groups,!!manual).find(x=>x.key===c.extra);
    if(!e&&manual){manual=null;return practice();}
    if(!e){const {id,next}=c;s.cursor=afterExtras(s,id,next);s.feedback=null;save();return screen();}
    const d=e.kind==='dialogue', finished=c.kind.endsWith('Feedback')&&fb;
    const x=e.x;
    const text=(de,id)=>ui.exercise.textMarkup(de,{id});
    const lineId=i=>mediaKey('dialogue',e.key,'line',i);
    const dialogueLine=(l,i)=>'<p lang="de">'+text(l.de,lineId(i))+'</p>'+
      '<p class="zh gv-translation" lang="zh-Hans">'+esc(l.zh)+'</p>';
    const questionId=mediaKey(e.kind,e.key,'question'),answerId=mediaKey(e.kind,e.key,'answer');
    const options=d?x.options:x.options.map(id=>{const v=byId.get(id);return {de:v.de,zh:v.zh};});
    return '<article class="card">'+title(...(d?['迷你对话','Mini-Dialog']:['辨别容易混淆的动词','Ähnliche Verben unterscheiden']))+
      '<p>'+words(e.g.zh,e.g.de)+'</p>'+
      (d?note('先听对话，再回答。','Erst den Dialog hören, dann antworten.')+
        '<ol aria-label="听对话 · Dialog hören">'+e.g.dialogue.map((l,i)=>'<li class="sentence">'+ui.exercise.audioMarkup(lineId(i),l.de,i+1)+'</li>').join('')+'</ol>'+
        (finished?'<div class="tip">'+e.g.dialogue.map((l,i)=>'<div>'+(l.speaker?'<small>'+words(speaker[l.speaker]??'对话者',l.speaker)+'</small>':'')+dialogueLine(l,i)+'</div>').join('')+'</div>':
         '<details><summary>'+words('切换到阅读模式（显示原文）','Zum Lesemodus wechseln (Text anzeigen)')+'</summary>'+e.g.dialogue.map(dialogueLine).join('')+'</details>'):'')+
      '<p lang="de">'+text(x.de,questionId)+'</p>'+ui.exercise.audioMarkup(questionId,x.de)+'<p lang="zh-Hans" class="gv-translation">'+esc(x.zh)+'</p>'+
      options.map((o,i)=>'<button type="button" class="option'+(finished&&fb.which===i?' '+(fb.ok?'correct':'wrong'):'')+'" data-action="extraAnswer" data-choice="'+i+'" '+(finished?'disabled':'')+'><span lang="de">'+esc(o.de)+'</span>'+(d?'<span lang="zh-Hans" class="gv-translation"> · '+esc(o.zh)+'</span>':'')+'</button>').join('')+
      (finished?'<div class="feedback" role="status">'+words(fb.ok?'正确':'正确答案',fb.ok?'Richtig':'Richtige Antwort')+' <strong lang="de">'+text(options[x.correct].de,answerId)+'</strong>'+(d?ui.exercise.audioMarkup(answerId,options[x.correct].de):'')+' <span lang="zh-Hans" class="gv-translation">'+esc(options[x.correct].zh)+'</span></div>':'')+'</article>'+
      action('finishExtra',finished?'继续':'跳过',finished?'Weiter':'Überspringen','',!!finished);
  }
  function screen(){
    const {cursor:c,feedback}=current(),v=byId.get(c.id);
    if(c.kind==='complete')return '<article class="card">'+title('本轮已完成','Lernrunde beendet')+note('可通过专项练习或动词列表继续。','Weiter über „Gezielt üben“ oder die Verbliste.')+action('home','返回首页','Zur Startseite','',true)+'</article>';
    const mixedLabel=manual?.dailyReview?note('今日复习：本轮不会改变星级。','Tageswiederholung: Diese Runde verändert keine Sterne.'):mixedRoute?'<p class="hint"><span lang="de">Gemischt lernen</span> · <span lang="zh-Hans">随机学习</span></p>':'';
    const card=()=>cardMarkup(v,exercises.get(v.id),groups.find(g=>g.id===v.group),verbs.indexOf(v)+1,verbs.length,ui,!!manual,includeAlternates);
    if(c.kind==='card')return mixedLabel+card();
    if(roundModes.has(c.kind)){
      const r=roundFor(current(),c);
      if(r.plus&&!plus)return mixedLabel+unavailableRoundMarkup(ui,!!manual);
      const item=practicePrompt(r,v,exercises.get(v.id),plus?.get(v.id));
      if(item.kind==='start')return mixedLabel+card();
      if(item.kind==='plus'||item.kind==='plusRetry')return mixedLabel+plusMarkup(v,item,r,ui,!!manual);
      if(item.kind==='unavailable')return mixedLabel+unavailableRoundMarkup(ui,!!manual);
      const transform=transformState(v,r);
      const bonus=(!r.plus||activeRoundBonus===transformKey(r))?satzumbauMarkup(transform,ui,!!manual):null;
      if(r.plus&&item.kind==='done'&&!bonus)return mixedLabel+elevenResultMarkup(v,item,ui,!!manual,
        !!transform&&transform.status!=='finished'&&transform.status!=='skipped')+
        (levelState().verbs[v.id]?.l1&&dailyIndex<0?'<div class="gv-actions">'+action('levelFromL1','查看此动词的学习级别','Zu den Leveln dieses Verbs','',true)+'</div>':'');
      return mixedLabel+(bonus||roundMarkup(v,item,r,ui,!!manual));
    }
    return extra(c,feedback);
  }
  function render(focus){
    if(view!=='levelSession'||!levelGuard()){clearLevelSubmitted();listeningGate.reset();}
    levelRendered=null;clearExerciseMedia();nav();
    document.body.setAttribute('data-verben-view',view);
    mount.setAttribute('data-verb-accent',view==='legacy'?
      exerciseView==='order'?'syntax':/^(practice|grammar|depth)/.test(exerciseView??'')?'grammar':'verb':'verb');
    mount.classList.toggle('gv-content',view!=='legacy');
    if(view==='insight'){
      const v=byId.get(coaching?.verbId);
      mount.innerHTML=coachingMarkup(coaching,v,coachedQuestion(),ui)+
        '<div class="gv-actions">'+action('insightBack',...(coaching?.origin==='levelMenu'?['返回动词菜单','Zum Verbmenü']:['返回学习进度','Zurück zum Fortschritt']))+'</div>';
      translations(mount,legacy.zh());
      if(focus){scrollToTop();mount.querySelector('[data-gv-focus]')?.focus();}
      return;
    }
    if(view==='legacy'){
      if(exerciseView?.startsWith('depth:')){
        const t=grammarById.get(exerciseView.slice(6));
        if(t){legacy.open('grammar');if(focus)scrollToTop();renderLesson(mount,t,grammarSessions,{onBack:backToGrammar,onZh:refreshGrammarZh,focus,
          newSessionId:newInsightRoundId,onObjective:(topic,prior,result)=>runCoordinated(()=>{insights.recordGrammar(topic,prior,result);if(insights.storageFailed())insightWarning.hidden=false;}),
          related:grammarLinks,text:grammarText,exampleAudio:grammarExampleAudio,playRecording:playGrammar,stopRecording:legacy.stop,allowed:grammarAllowed});return;}
        exerciseView='grammar';
      }
      if(exerciseView==='practice' || exerciseView?.startsWith('grammar:')){
        legacy.open('grammar');
        openTraining(mount,legacy.grammarQuestions(),exerciseView.split(':')[1],legacy.zh,()=>{exerciseView='practice-v17';go('legacy',true);},focus,()=>practiceEntry(mount,newGrammar,openDepth));
        if(focus)scrollToTop();return;
      }
      legacy.open(exerciseView==='practice-v17'?'practice':exerciseView);
      if(exerciseView==='grammar'){
        appendRules(mount,id=>{grammarFocus=id;rh.replace(snapshot());exerciseView='grammar:'+id;go('legacy',true);});
        const entries=enhanceRules(mount,newGrammar,{open:openDepth,onZh:refreshGrammarZh,restoreId:focus?grammarFocus:null,related:grammarLinks,text:grammarText,exampleAudio:grammarExampleAudio});
        mountGrammarSearch(entries,{value:grammarQuery,onQuery:value=>{grammarQuery=value;rh.replace(snapshot());}});
      }
      if(focus){mount.querySelector('h2')?.setAttribute('tabindex','-1');mount.querySelector('h2')?.focus();scrollToTop();}return;
    }
    if(levelViews.has(view)){
      const id=levelVerb, verb=byId.get(id);
      if(view==='levelDay')mount.innerHTML=dayMarkup();
      else if(view==='levelMenu'&&verb&&levelState().verbs[id]?.l1){
        mount.innerHTML=verbLevelMenu({verb,progress:levelState(),bank:levelBank,l1Mistakes:!!levelL1Mistake(id),performance:(()=>{const data=passiveProgress();return data?verbPerformance(data.state,id,data.mix.scores):null;})(),loading:levelLoad==='loading',failed:levelLoad==='failed'},ui);
        if(levelUnsaved)mount.insertAdjacentHTML('beforeend',note('未能保存新的学习轮次。','Die neue Runde konnte nicht gespeichert werden.'));
      }else if(view==='levelResult'&&verb&&levelResult?.id===id)mount.innerHTML=levelResultMarkup({verb,...levelResult},ui);
      else {
        const round=activeLevelRound(), task=levelTask(round);
        if(view==='levelSession'&&verb&&round&&task){
          levelRendered=round;
          const submitted=currentLevelSubmitted(round,task);
          const heard=listeningGate.complete(round,task);
          mount.innerHTML=levelTaskMarkup({verb,round,task,unsaved:levelUnsaved,submitted,heard},ui);
        }
        else {clearLevelSubmitted();mount.innerHTML='<article class="card">'+title('练习暂不可用','Runde gerade nicht verfügbar')+
          (levelLoad==='loading'?note('正在加载练习。','Aufgaben werden geladen.'):action('levelMenuPause','返回动词菜单','Zum Verbmenü'))+'</article>';}
      }
      translations(mount,legacy.zh());
      if(focus){scrollToTop();mount.querySelector('[data-gv-focus]')?.focus();}
      return;
    }
    if(view==='application'||view==='applicationSession'){
      const active=applicationRecord(),last=applicationSessions.get(applicationLast);
      if(view==='applicationSession'&&active)mount.innerHTML=applicationSessionMarkup({...active,byId,blocked:applicationBlocked(active)},ui);
      else {
        const statusFor=applicationStatuses();
        mount.innerHTML=applicationMenuMarkup({verbs:applicationFiltered(statusFor),groups,statusFor,selected:applicationSelected,filters:applicationFilters,difficult:applicationDifficult(),statisticsAvailable:analyticsReadable(),progressAvailable:!!passiveProgress(),eligible:availableDialogues(),active:!!last&&last.session.i<last.session.items.length&&!applicationBlocked(last),paused:applicationBlocked(last)},ui);
      }
      translations(mount,legacy.zh());
      if(focus){scrollToTop();mount.querySelector('[data-gv-focus]')?.focus();}
      return;
    }
    mount.innerHTML=view==='home'?home():view==='overview'?overview():view==='practice'?practice():view==='progress'?progressMarkup(counts())+(levelsReadable()?levelsProgressMarkup(verbs,levelState(),ui):unknownProgress())+(analyticsReadable()&&passiveProgress()?progressInsightsMarkup(insightSummary(),byId,newGrammar):unknownProgress()):screen();
    if(view==='overview'){
      for(const [id,k,type] of [['gv-query','query','input'],['gv-group','group','change'],['gv-progress','progress','change'],['gv-grammar','grammar','change'],['gv-level-filter','level','change']]){
        mount.querySelector('#'+id).addEventListener(type,e=>{query[k]=e.target.value;if(k==='level'&&liveLevelFilter(query.level))void fetchLevels();
          mount.querySelector('.gv-design-overview')?.setAttribute('data-verb-accent',query.progress==='review'?'review':'vocab');
          overviewRows();rh.replace(snapshot());});
      }
      overviewRows();
    }
    translations(mount,legacy.zh());
    legacy.header(counts().learned,verbs.length);
    if(focus){scrollToTop();mount.querySelector('[data-gv-focus]')?.focus();}
  }
  const backupSlot=document.createElement('div');
  backupSlot.className='gv-learner-backup';
  const toolbar=document.getElementById('reset')?.closest('.toolbar');
  if(toolbar)toolbar.after(backupSlot);else anchors.before(backupSlot);
  const transfer=createProgressTransfer({storage:localStorage,verbs,groups,exercises,grammarTopics:newGrammar,getLevelBank:()=>levelLoad==='ready'?levelBank:null,live:()=>({
    guided:s,round:guided&&s.cursor?.id===guided.id&&roundModes.has(s.cursor.kind)?guided:null,mixed
  })});
  attachBackup({mount:backupSlot,...transfer,ensureBank:fetchLevels,coordinate,after:()=>setTimeout(()=>window.location.reload(),120)});
  window.A1Flow={coordinate:runCoordinated,isActive:()=>view!=='legacy',onZh:()=>translations(mount,legacy.zh()),reset,learned:id=>{const data=passiveProgress();return !!data&&status(data.state,id)==='learned';},repeatStatus:id=>manualRepeatStatus(s,id),
    exerciseMarkup:ui.exercise,clearExerciseMedia,
    newInsightId:newInsightRoundId,
    legacyInsight:(token,answer)=>{
      const v=byId.get(answer.verbId)??verbs.find(v=>v.de===answer.verbId);
      if(v){insights.recordLegacy(token,{...answer,verbId:v.id});if(insights.storageFailed())insightWarning.hidden=false;}
    },
    audioInventory:()=>spokenTexts(verbs,groups,true)};
  const refreshImportedProgress=()=>{if((Number(read(epochKey))||0)!==epoch)window.location.reload();};
  window.addEventListener('storage',e=>{if(e.key===epochKey)refreshImportedProgress();});
  window.addEventListener('pageshow',e=>{if(e.persisted)refreshImportedProgress();});
  const previous=window.history.state?.[ROUTE_HISTORY_SLOT];
  const linked=resolveCourseEntry(window.location.search,byId,grammarById);
  if(previous?.version===1&&previous.page===window.location.href&&previous.snapshot?.epoch===epoch&&
     ((previous.snapshot.view==='flow'&&((previous.snapshot.routeKey==='mixed'&&mixed.cursor)||
      (typeof previous.snapshot.routeKey==='string'&&previous.snapshot.routeKey.startsWith('free:')&&byId.has(previous.snapshot.manual?.cursor?.id))))||
      ['overview','progress','insight','application','applicationSession','levelMenu','levelSession'].includes(previous.snapshot.view)))restore(previous.snapshot);
  else if(linked?.type==='grammatik'){
    grammarFocus=linked.id;exerciseView='depth:'+linked.id;view='legacy';render(true);
  }else if(linked?.type==='basics'){
    exerciseView='grammar';view='legacy';render(true);
  }else if(linked?.type==='verb'){
    manual={cursor:{kind:'card',id:linked.id},feedback:null,origin:'overview',navDepth:0};
    lastVerb=linked.id;view='flow';render(true);
  }else render(false);
  rh.init(snapshot());
  window.addEventListener('pagehide',()=>{clearLevelSubmitted();stopCourseLevelAudio();listeningGate.reset();});
  document.addEventListener?.('visibilitychange',()=>{if(document.hidden){stopCourseLevelAudio();legacy.stop();}});
  if(typeof MutationObserver==='function')new MutationObserver(()=>{
    if(document.body.hasAttribute('data-exam-blocked')){clearLevelSubmitted();stopCourseLevelAudio();legacy.stop();listeningGate.reset();}
  }).observe(document.body,{attributes:true,attributeFilter:['data-exam-blocked']});
  document.querySelector('#jsWarning')?.setAttribute('hidden','');
}
if(window.A1Legacy)boot(window.A1Legacy).catch(e=>console.error('Lernpfad nicht geladen:',e));
