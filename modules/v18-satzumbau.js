import {mediaKey} from './verb-exercise-media.js?v=qa-content-p4-20261226';
/** Optional, unscored assertion → yes/no question, for V17 separable verbs only. */
const rows = {
  abfahren: ['der Bus', 2, 'fährt', 'gleich', 'ab', '公交车马上发车。'],
  abfliegen: ['das Flugzeug', 2, 'fliegt', 'gleich', 'ab', '飞机马上起飞。'],
  abgeben: ['du', 1, 'gibst', 'das Formular', 'ab', '你交上表格。'],
  abholen: ['du', 1, 'holst', 'das Paket', 'ab', '你去取包裹。'],
  anbieten: ['wir', 3, 'bieten', 'einen Deutschkurs', 'an', '我们开设德语课。'],
  anfangen: ['der Film', 2, 'fängt', 'um acht Uhr', 'an', '电影八点开始。'],
  anklicken: ['du', 1, 'klickst', 'das Bild', 'an', '你点击图片。'],
  ankommen: ['der Zug', 2, 'kommt', 'gleich', 'an', '火车马上到站。'],
  ankreuzen: ['du', 1, 'kreuzt', 'das Feld', 'an', '你在方框里打勾。'],
  anmachen: ['du', 1, 'machst', 'das Licht', 'an', '你打开灯。'],
  anmelden: ['du', 1, 'meldest', 'dich', 'an', '你报名。'],
  anrufen: ['er', 2, 'ruft', 'mich', 'an', '他给我打电话。'],
  anziehen: ['du', 1, 'ziehst', 'deine Jacke', 'an', '你穿上夹克。'],
  aufhören: ['wir', 3, 'hören', 'jetzt', 'auf', '我们现在停下来。'],
  aufstehen: ['du', 1, 'stehst', 'um sechs Uhr', 'auf', '你六点起床。'],
  ausfüllen: ['du', 1, 'füllst', 'das Formular', 'aus', '你填写表格。'],
  ausmachen: ['du', 1, 'machst', 'den Fernseher', 'aus', '你关掉电视。'],
  aussehen: ['du', 1, 'siehst', 'müde', 'aus', '你看起来很累。'],
  aussteigen: ['wir', 3, 'steigen', 'hier', 'aus', '我们在这里下车。'],
  ausziehen: ['du', 1, 'ziehst', 'deine Jacke', 'aus', '你脱掉夹克。'],
  einkaufen: ['du', 1, 'kaufst', 'heute', 'ein', '你今天买东西。'],
  einladen: ['du', 1, 'lädst', 'mich', 'ein', '你邀请我。'],
  einsteigen: ['wir', 3, 'steigen', 'hier', 'ein', '我们在这里上车。'],
  fernsehen: ['du', 1, 'siehst', 'am Abend', 'fern', '你晚上看电视。'],
  mitbringen: ['du', 1, 'bringst', 'einen Kuchen', 'mit', '你带一个蛋糕来。'],
  mitkommen: ['du', 1, 'kommst', '', 'mit', '你一起来。'],
  mitmachen: ['du', 1, 'machst', 'beim Spiel', 'mit', '你参加游戏。'],
  mitnehmen: ['du', 1, 'nimmst', 'deinen Hund', 'mit', '你带上你的狗。'],
  umziehen: ['du', 1, 'ziehst', 'im Mai', 'um', '你五月搬家。'],
  vorstellen: ['du', 1, 'stellst', 'dich', 'vor', '你介绍自己。']
};
const cap = s => s.charAt(0).toLocaleUpperCase('de') + s.slice(1);
const pieces = ['verb', 'subject', 'middle', 'prefix'];
const validPick = (state, input) => state.bank.includes(input) && !state.selected.includes(input);

/** State belongs to the current round; do not store in learning progress or count attempts. */
export function createSatzumbau(verb) {
  if (verb?.separable !== true || !Object.prototype.hasOwnProperty.call(rows, verb.id)) return null;
  const [subject, person, finite, middle, prefix, zh] = rows[verb.id];
  const form = verb.forms?.[person];
  if (form !== finite && form !== finite + ' ' + prefix) return null;
  const shown = verb.showForms?.[person];
  if (shown !== undefined && (shown.split(' ')[0] !== finite || !shown.endsWith(' ' + prefix))) return null;
  const tokens = {subject, verb:finite, middle, prefix};
  // Keep the subject and each noun/PP chunk intact: this is practice of the verb bracket.
  const bank = ['prefix', 'subject', 'middle', 'verb'].filter(k => tokens[k]);
  const answer = pieces.filter(k => tokens[k]);
  return {id:verb.id, tokens, answer, bank, zh, status:'open', selected:[]};
}

export function applySatzumbau(state, kind, dataChoice) {
  if (!state) return state;
  if (kind === 'umbauSkip' && (state.status === 'open' || state.status === 'wrong')) return {...state,status:'skipped'};
  if (kind === 'umbauFinish' && state.status === 'correct') return {...state,status:'finished'};
  if (kind === 'umbauRetry' && state.status === 'wrong') return {...state,status:'open',selected:[]};
  if (state.status !== 'open') return state;
  const chosen = state.selected;
  if (kind === 'umbauPick' && validPick(state, dataChoice)) return {...state,selected:[...chosen,dataChoice]};
  if (kind === 'umbauUndo' && chosen.length) return {...state,selected:chosen.slice(0,-1)};
  if (kind === 'umbauReset' && chosen.length) return {...state,selected:[]};
  if (kind === 'umbauCheck' && chosen.length === state.answer.length) {
    return {...state,status:state.answer.every((k,i) => k === chosen[i]) ? 'correct' : 'wrong'};
  }
  return state;
}

export function correctQuestion(state) {
  if(state?.status!=='correct')return '';
  return state.answer.map((k,i)=>i===0?cap(state.tokens[k]):state.tokens[k]).join(' ')+'?';
}
export function satzumbauMarkup(state, ui, manual) {
  if (!state || state.status === 'finished' || state.status === 'skipped') return '';
  const {esc,words,title,note,action}=ui;
  const {tokens,selected,bank,answer,status}=state;
  const assertion=[cap(tokens.subject),tokens.verb,tokens.middle,tokens.prefix].filter(Boolean).join(' ')+'.';
  const build = keys => keys.map((k,i)=>i===0?cap(tokens[k]):tokens[k]).join(' ');
  const assertionId=mediaKey('satzumbau',state.id,'assertion'), answerId=mediaKey('satzumbau',state.id,'question');
  const complete=correctQuestion(state);
  const text=(de,id)=>ui.exercise?.textMarkup(de,{id,verb:state.id})??esc(de);
  const audio=(id,de)=>ui.exercise?.audioMarkup(id,de)??'';
  const open=status==='open', correct=status==='correct', checked=!open;
  const button=(kind, z, d, enabled=true, attrs='') =>
    '<button type="button" data-action="'+kind+'"'+attrs+(enabled?'':' disabled')+'>'+words(z,d)+'</button>';
  const tokenButton=k=>'<button type="button" data-umbau-token data-action="umbauPick" data-choice="'+k+'" lang="de"'+
    (open&&!selected.includes(k)?'':' disabled')+'>'+esc(tokens[k])+'</button>';
  let feedback='';
  if(checked){
    const finiteOk=selected[0]==='verb', prefixOk=selected[selected.length-1]==='prefix';
    const rule=(correct||(!finiteOk&&!prefixOk))?
      ['Die gebeugte Verbform steht ganz vorn, der abgetrennte Verbteil ganz hinten.',
        '变位动词放在句首，可分前缀放在句末。']:
      !finiteOk?['Setze die gebeugte Verbform an den Anfang der Frage.','把变位动词放在问句的开头。']:
      !prefixOk?['Setze den abgetrennten Verbteil ans Ende der Frage.','把可分前缀放在问句的末尾。']:
      ['Hier steht das Subjekt direkt hinter der gebeugten Verbform.','这里的主语紧跟在变位动词后面。'];
    feedback='<div class="feedback" role="status" data-umbau-feedback tabindex="-1"><strong>'+
      words(correct?'正确':'顺序还不对',correct?'Richtig':'Noch nicht richtig')+'</strong>'+
      '<p>'+words(rule[1],rule[0])+'</p>'+
      (correct?'<p lang="de"><strong>'+text(complete,answerId)+'</strong></p>'+audio(answerId,complete):'')+'</div>';
  }
  return '<article class="card">'+title('选做：改成一般疑问句','Freiwillig: eine Ja/Nein-Frage bilden')+
    note('按顺序点击词块，把陈述句改成一般疑问句。','Tippe die Wortgruppen in der richtigen Reihenfolge an. Mach aus dem Aussagesatz eine Ja/Nein-Frage.')+
    '<p class="gv-task" lang="de">'+text(assertion,assertionId)+'</p>'+audio(assertionId,assertion)+
    '<details><summary>'+words('查看陈述句的中文意思','Chinesische Bedeutung anzeigen')+
    '</summary><p lang="zh-Hans">'+esc(state.zh)+'</p></details>'+
    '<p class="gv-task" aria-live="polite">'+(selected.length?
      '<span lang="de">'+esc(build(selected))+(selected.length===bank.length?'?':'')+'</span>':
      words('问句将显示在这里。','Hier erscheint deine Frage.'))+'</p>'+
    (open?'<div class="gv-actions" role="group" aria-label="词块 · Wortgruppen">'+bank.map(tokenButton).join('')+'</div>'+
      '<div class="gv-actions">'+
      button('umbauUndo','撤销上一步','Letztes zurücknehmen',selected.length>0)+
      button('umbauReset','清空词序','Leeren',selected.length>0)+
      button('umbauCheck','检查','Prüfen',selected.length===bank.length)+'</div>':'')+
    feedback+'</article><div class="gv-actions">'+
    (status==='wrong'?action('umbauRetry','再试一次','Noch einmal','',true):'')+
    (correct?action('umbauFinish','继续','Weiter','',true):action('umbauSkip','跳过','Überspringen',''))+
    (manual?action('backList','返回动词列表','Zur Liste'):action('roundPause','稍后继续','Später fortsetzen'))+
    '</div>';
}
