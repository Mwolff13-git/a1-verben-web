
/** Data-only description of the existing present-tense table, shared by renderer and inventory. */
export const people=Object.freeze(['ich','du','er/sie/es','wir','ihr','sie/Sie']);
const personsZh=Object.freeze({
  ich:'我',du:'你（熟人、单数）',er:'他',es:'它；也可作形式主语',wir:'我们',ihr:'你们（熟人、复数）',
  Sie:'您／您几位（礼貌称呼）'
});
const reflexives=Object.freeze({mich:'和 ich 搭配，动作涉及我自己',dich:'和 du 搭配，动作涉及你自己',sich:'和第三人称或礼貌称呼 Sie 搭配，指该句的主语本身',uns:'和 wir 搭配，指我们自己',euch:'和 ihr 搭配，指你们自己'});
const labelFor=['ich','du','er/sie/es','wir','ihr','sie/Sie'];
const unsafeFold=new Set(['weg']);
export const audioKeyFor=token=>token.normalize('NFC')==='Sie'?'sie':token.normalize('NFC');
export function exactTableAudio(token,hasAudio,audioNames=[]) {
  const key=token.normalize('NFC');
  if(hasAudio(key))return key;
  const term=key.toLocaleLowerCase('de-DE');
  if(unsafeFold.has(term))return '';
  const variants=audioNames.filter(n=>n!==key&&n.normalize('NFC').toLocaleLowerCase('de-DE')===term&&hasAudio(n));
  if(variants.length===1)return variants[0];
  return '';
}
export const tableParts=text=>[...text.matchAll(/[\p{L}\p{M}]+|[^\p{L}\p{M}]+/gu)].map(x=>({
  text:x[0],start:x.index,isWord:/^\p{L}/u.test(x[0])
}));
export const tableRows=v=>people.map((person,i)=>({person,form:(v.showForms||v.forms)[i],main:v.forms[i],i}));
export function tableInventory(verbs) {
  return [...new Set(verbs.flatMap(v=>tableRows(v).flatMap(r=>[r.person,r.form].flatMap(s=>tableParts(s)
    .filter(t=>t.isWord).map(t=>audioKeyFor(t.text))))))].sort((a,b)=>a.localeCompare(b,'de'));
}
const pilot=new Set(['treffen','anrufen','sein']);
const highlights=(r,notes)=>{
  if(notes?.highlightRows?.includes(r.i))return [0,r.main.length];
  const choice=[...(notes?.highlights??[])].filter(x=>x&&r.form.includes(x)).sort((a,b)=>b.length-a.length)[0];
  return choice?[r.form.indexOf(choice),r.form.indexOf(choice)+choice.length]:null;
};
function marked(t,range,esc){
  if(!range||range[1]<=t.start||range[0]>=t.start+t.text.length)return esc(t.text);
  const start=Math.max(0,range[0]-t.start),end=Math.min(t.text.length,range[1]-t.start);
  return esc(t.text.slice(0,start))+'<mark>'+esc(t.text.slice(start,end))+'</mark>'+esc(t.text.slice(end));
}
function meaning(t,v,r,person,index) {
  if(person)return t==='sie'?(r.i===2?'她（单数）':'他们／她们（复数）'):personsZh[t];
  if(index===0)return v.zh+'（'+labelFor[r.i]+' 的现在时形式）';
  if(v.reflexive&&Object.hasOwn(reflexives,t))return reflexives[t]+'。';
  if(v.id==='rad-fahren'&&t==='Rad')return '自行车；Rad fahren 表示骑自行车。';
  if(v.id==='weh-tun'&&t==='weh')return '与 tun 搭配，表示疼或使人疼。';
  return '句末的动词组成部分；这里是 '+v.de+'（'+v.zh+'）。';
}
export function conjugationRows(v,notes,{esc,hasAudio=()=>false,tableAudio=hasAudio,audioNames=[]}){
  const renderParts=(value,r,person)=>{
    let index=0;
    return tableParts(value).map(t=>{
      if(!t.isWord)return esc(t.text);
      const preferred=exactTableAudio(t.text,tableAudio,audioNames);
      const gloss=meaning(t.text,v,r,person,index++);
      return '<span class="gv-tip-shell"><button type="button" class="word gv-table-word" data-action="tableWord" data-spoken="'+esc(t.text)+'" data-exact-audio="'+esc(preferred)+'" data-table-meaning="'+esc(gloss)+'" aria-expanded="false">'+
        marked(t,person?null:highlights(r,notes),esc)+'</button></span>';
    }).join('');
  };
  return tableRows(v).map(r=>{
    const phrases=pilot.has(v.id)&&r.form!=='—'?r.person.split('/').map(p=>p+' '+r.form).filter(hasAudio):[];
    return '<tr><th scope="row" lang="de">'+renderParts(r.person,r,true)+'</th><td lang="de">'+renderParts(r.form,r,false)+
      (phrases.length?'<span class="gv-table-rows-audio">'+phrases.map(phrase=>'<button type="button" class="gv-row-audio" data-action="audio" data-spoken="'+esc(phrase)+'" aria-label="'+esc(phrase+' anhören · 听整行：'+phrase)+'">🔊</button>').join('')+'</span>':'')+'</td></tr>';
  }).join('');
}
