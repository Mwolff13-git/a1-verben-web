// Index only the teaching material displayed on the rules overview. Exercise
// prompts, choices, answers, feedback and learner state are not search fields.
const tags={
  regelmaessig:'Konjugation Präsens Endungen 变位 现在时 词尾',
  unregelmaessig:'Konjugation Stammvokal Vokalwechsel 变位 词干变化',
  aussage:'Satzbau Wortstellung Verbzweitstellung 语序 第二位',
  'ja-nein':'Satzbau Entscheidungsfrage Verbposition 语序 是非问句',
  'w-fragen':'Satzbau Fragewörter Wortstellung 语序 疑问词',
  negation:'Verneinung nicht kein keine 否定',
  modal:'Modalverb Infinitiv Satzklammer 情态动词 动词原形',
  artikel:'Kasus Fälle Nominativ Akkusativ 冠词 第一格 第四格',
  'ort-zeit':'Präposition Ort Richtung Zeit Kasus Wechselpräpositionen 介词 地点 方向 时间',
  pronomen:'Personalpronomen Possessivpronomen Akkusativ Dativ 人称代词 物主代词 第四格 第三格',
  bitten:'Imperativ Aufforderung Höflichkeit 祈使句 礼貌请求',
  wuensche:'Höflichkeit Wunsch Bitte 礼貌 愿望 请求',
  personalpronomen:'ich mich mir du dich dir Personalpronomen Reflexivpronomen Nominativ Akkusativ Dativ 人称代词 反身代词 第一格 第四格 第三格',
  'trennbare-verben':'trennbar untrennbar Präfix Vorsilbe Verbzusatz Satzklammer 可分动词 不可分动词 前缀 动词框架'
};
const umlauts={ä:'ae',ö:'oe',ü:'ue'};
const raw=value=>String(value??'').normalize('NFKC').toLocaleLowerCase('de-DE').replaceAll('ß','ss');
const words=value=>value.match(/[\p{L}\p{N}]+/gu)??[];
const plain=value=>value.normalize('NFD').replace(/\p{M}/gu,'');
const german=value=>plain(value.replace(/[äöü]/g,ch=>umlauts[ch]));
const bilingual=o=>[o?.de,o?.zh];
const limit=120;
export const grammarSearchValue=value=>typeof value==='string'?value.slice(0,limit):'';

export function grammarRuleIndex({id,legacyText=[],lesson}){
  const fields=[...legacyText,tags[id],...bilingual(lesson),
    ...['lead','summary','why','trap'].flatMap(key=>bilingual(lesson?.[key])),
    ...(lesson?.contrast??[]).flatMap(bilingual),
    ...(lesson?.searchTerms??[]).filter(word=>typeof word==='string'),
    ...bilingual(lesson?.caseTable?.title),...(lesson?.caseTable?.columns??[]).flatMap(bilingual),
    ...(lesson?.caseTable?.rows??[]).flatMap(row=>[...bilingual(row.person),row.nom,row.akk,row.dat]),
    ...[...(lesson?.ruleSections??[]),...(lesson?.lessonSections??[]),...(lesson?.practiceSections??[])].flatMap(section=>[
      ...bilingual(section),...bilingual(section.rule),...(section.examples??[]).flatMap(bilingual)
    ])];
  const text=raw(fields.join(' '));
  return new Set([...words(plain(text)),...words(german(text))]);
}

export function grammarSearchTerms(value){
  return words(raw(grammarSearchValue(value))).map(term=>[plain(term),german(term)]);
}

export function matchesGrammarRule(index,terms){
  return terms.every(variants=>variants.some(term=>{
    if(index.has(term))return true;
    const containsHan=/\p{Script=Han}/u.test(term);
    for(const word of index){
      if(containsHan?word.includes(term):word.startsWith(term))return true;
    }
    return false;
  }));
}

export function mountGrammarSearch(entries,{value='',onQuery=()=>{}}={}){
  if(!entries.length)return;
  const search=entries[0].card.ownerDocument.createElement('form');
  search.className='card gv20-search';
  search.setAttribute('role','search');
  search.setAttribute('aria-label','Grammatik durchsuchen · 搜索语法');
  search.innerHTML=
    '<label for="gv20-search"><span lang="de">Grammatik durchsuchen</span> · <span lang="zh-Hans">搜索语法</span></label>'+
    '<div class="gv20-search-controls"><input id="gv20-search" type="search" maxlength="'+limit+'" enterkeyhint="search" autocomplete="off" placeholder="z. B. Dativ / 第三格">'+
    '<button type="button"><span lang="de">Suche leeren</span> · <span lang="zh-Hans">清除搜索</span></button></div>'+
    '<p class="hint" role="status" aria-atomic="true"><span lang="de"></span> · <span lang="zh-Hans"></span></p>';
  const input=search.querySelector('input'),clear=search.querySelector('button');
  const [de,zh]=search.querySelectorAll('[role=status] span');
  const prepared=entries.map(entry=>({...entry,index:grammarRuleIndex(entry)}));
  function update(){
    const terms=grammarSearchTerms(input.value);
    let count=0;
    for(const {card,index} of prepared){
      const show=matchesGrammarRule(index,terms);
      card.hidden=!show;
      if(show)count++;
    }
    de.textContent=count?count+(count===1?' Grammatikthema':' Grammatikthemen'):'Keine passenden Themen. Suche ändern oder leeren.';
    zh.textContent=count?count+' 个语法主题':'没有匹配的主题。请修改或清除搜索。';
    clear.disabled=!input.value;
  }
  input.value=grammarSearchValue(value);
  const change=()=>{update();onQuery(grammarSearchValue(input.value));};
  input.addEventListener('input',change);
  search.addEventListener('submit',event=>event.preventDefault());
  clear.addEventListener('click',()=>{input.value='';change();input.focus();});
  entries[0].card.before(search);
  update();
}
