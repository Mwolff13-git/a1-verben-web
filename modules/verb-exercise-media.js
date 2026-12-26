import courseDetails from './verb-exercise-word-details.js?v=qa-content-p6-20261226';
import editorialDetails from './verb-exercise-editorial-details.js?v=qa-content-p6-20261226';

/** Exact, already recorded speech only. The UI never uses a completed sentence for a gap prompt. */
export const mediaKey=(...parts)=>JSON.stringify(parts);
export const exactText=text=>typeof text==='string'?text.trim().normalize('NFC'):'';
const clipPattern=/^audio\/[a-f0-9]{24}\.(?:wav|mp3)$/;
const validClip=path=>typeof path==='string'&&path===path.trim()&&clipPattern.test(path);
const lexeme=/[\p{L}\p{M}]+(?:[-’'][\p{L}\p{M}]+)*/gu;
const gapPattern=/_{2,}|\[…\]/u;
export const exerciseTokens=text=>Array.from(String(text||'').matchAll(lexeme),m=>m[0].normalize('NFC'));
export function sentenceWithAnswer(text, answer){
  if(typeof text!=='string'||typeof answer!=='string'||!answer.trim()||text.match(/_{2,}/g)?.length!==1)return '';
  return text.replace(/_{2,}/,()=>answer);
}
const entry=(records,id)=>records&&Object.hasOwn(records,id)?records[id]:null;

/** v1 supplemental catalogue. A missing, mismatched, or unaudited entry must not play. */
export function createExerciseMedia(payload, existing, baseMap){
  const data=payload?.version===1?payload:null;
  const reviewed=(kind,id,key)=>{
    const row=entry(data?.[kind],id);
    return row?.voice===27&&exactText(row.text)===key&&validClip(row.clip)?{text:key,clip:row.clip}:null;
  };
  // Existing text-indexed Google recordings are already part of the verb trainer.
  const old=key=>existing?.(key)&&validClip(entry(baseMap,key))?{text:key}:null;
  const listenable=key=>!!key&&!gapPattern.test(key);
  return {
    sentence(id,text){
      const key=exactText(text);
      return listenable(key)?reviewed('sentences',id,key)??old(key):null;
    },
    word(id,text){
      const key=exactText(text);
      if(!listenable(key))return null;
      const direct=reviewed('words',id,key)??reviewed('words',key,key)??old(key);
      if(direct)return direct;
      const alias=entry(data?.existingWordAliases,key);
      return typeof alias==='string'&&alias!==key&&alias.toLocaleLowerCase('de-DE')===key.toLocaleLowerCase('de-DE')?old(alias):null;
    }
  };
}

export function createExerciseMarkup(ui,resolveMedia,registerSentence){
  const {esc,words}=ui;
  function textMarkup(text,{id='',verb='',highlight='',start=-1}={}){
    let offset=0, result='';
    const end=start+highlight.length;
    const isHighlighted=index=>!!highlight&&index>=start&&index<end;
    const plain=(s,at)=>s.split('').map((ch,i)=>({ch,mark:isHighlighted(at+i)})).reduce((out,{ch,mark})=>{
      if(out.length&&out.at(-1).mark===mark)out.at(-1).s+=ch;
      else out.push({s:ch,mark});
      return out;
    },[]).map(({s,mark})=>mark?'<strong>'+esc(s)+'</strong>':esc(s)).join('');
    for(const match of String(text).matchAll(lexeme)){
      const spoken=exactText(match[0]);
      result+=plain(text.slice(offset,match.index),offset);
      const token='<span class="gv-tip-shell"><button type="button" class="word gv-word gv-exercise-word" lang="de" data-action="exerciseWord" data-spoken="'+esc(spoken)+'" data-word-sentence="'+esc(text)+'" data-word-id="'+esc(mediaKey(id,match.index))+'" data-word-verb="'+esc(verb)+'" aria-expanded="false">'+esc(match[0])+'</button></span>';
      result+=(isHighlighted(match.index)?'<strong>'+token+'</strong>':token);
      offset=match.index+match[0].length;
    }
    return result+plain(text.slice(offset),offset);
  }
  function audioMarkup(id,text,reference=0){
    const recording=resolveMedia.sentence(id,text);
    if(!recording)return '<span class="gv-exercise-audio-missing">'+words('暂无整句录音。','Für diesen Satz gibt es noch keine Aufnahme.')+'</span>';
    const zh=reference?'播放第 '+reference+' 句':'听整句',de=reference?'Dialogzeile '+reference+' anhören':'Ganzen Satz anhören';
    registerSentence(id,recording);
    return '<button type="button" class="gv-audio gv-exercise-audio" data-action="exerciseSentence" data-exercise-id="'+esc(id)+'"><span aria-hidden="true">🔊</span> '+words(zh,de)+'</button>';
  }
  return {textMarkup,audioMarkup};
}

/** Supplement exact, non-conflicting details from existing course cards. */
export function exerciseWordDetail(word,sentence){
  const exact=exactText(word);
  const contextId=mediaKey(exactText(sentence),exact);
  const contextual={...entry(courseDetails.byContext,contextId),...entry(editorialDetails.byContext,contextId)};
  return {...entry(courseDetails.byWord,exact),...entry(editorialDetails.byWord,exact),...contextual,contextualZh:contextual.zh};
}

/** Context is strictly the displayed sentence, never a hidden solution. */
export function exerciseMeaning(verb,word,sentence,wordId){
  if(!verb||typeof word!=='string'||typeof sentence!=='string')return null;
  const token=word.toLocaleLowerCase('de-DE');
  const forms=(verb.showForms||verb.forms||[]).map(form=>form.toLocaleLowerCase('de-DE').split(/\s+/));
  const parts=[...new Set(forms.filter(form=>form.length>1).map(form=>form.at(-1)))];
  const remaining=sentence.match(/([\p{L}\p{M}]+)[.!?]?\s*$/u)?.[1].toLocaleLowerCase('de-DE');
  const separable=verb.separable===true&&parts.includes(remaining);
  if(separable&&parts.includes(token)){
    const tokens=[...sentence.matchAll(lexeme)];
    const occurrences=tokens.filter(m=>exactText(m[0]).toLocaleLowerCase('de-DE')===token);
    let offset;
    try{const id=JSON.parse(wordId);if(Array.isArray(id))offset=id.at(-1);}catch{}
    const occurrence=Number.isSafeInteger(offset)?occurrences.find(m=>m.index===offset):occurrences.length===1?occurrences[0]:null;
    if(!occurrence)return null;
    const n=tokens.indexOf(occurrence), next=tokens[n+1]?.[0].toLocaleLowerCase('de-DE');
    const tail=sentence.slice(occurrence.index+occurrence[0].length,next?tokens[n+1].index:undefined);
    if(n===tokens.length-1)return '可分动词的前缀（句末）';
    // A repeated particle can genuinely terminate the previous coordinate
    // clause. Only use this reading when a matching finite verb occurs.
    if((/[,;.!?]/u.test(tail)||['und','oder','aber','denn','sondern'].includes(next))&&
       tokens.slice(0,n).some(m=>forms.some(form=>form.length>1&&form[0]===m[0].toLocaleLowerCase('de-DE'))))
      return '可分动词的前缀（分句末尾）';
    if(token==='aus'&&['dem','der','den','einem','einer'].includes(next))return '从……里出来（介词，接第三格）';
    if(token==='an'&&['dem','der','den','einem','einer'].includes(next))return '在……处（介词，这里表示位置）';
    if(token==='vor'&&['dem','der','den','einem','einer'].includes(next))return '在……之前（介词，接第三格）';
    if(token==='ein'&&next==='kilo')return '一个（不定冠词）';
    // Leave ambiguous non-final occurrences to the existing contextual tips.
    return null;
  }
  if(separable&&forms.some(form=>form[0]===token))return verb.zh;
  return null;
}
