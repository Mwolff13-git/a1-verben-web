/** Standalone navigation and presentation. Learner state and route history stay in learning-ui. */
const paths={
  home:'<path d="M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z"/>',
  list:'<path d="M8 5h13M8 12h13M8 19h13M3 5h.01M3 12h.01M3 19h.01"/>',
  practice:'<path d="M3 21l5-1 13-13-4-4L4 16zM14 6l4 4"/>',
  progress:'<path d="M4 21h16M6 17v-4m6 4V8m6 9V3"/>',
  repeat:'<path d="M20 8a8 8 0 0 0-14-2L3 9m0-5v5h5m-4 7a8 8 0 0 0 14 2l3-3m0 5v-5h-5"/>',
  grammar:'<path d="m12 3 10 5-10 5-10-5 10-5Zm-10 9 10 5 10-5M2 16l10 5 10-5"/>',
  verb:'<path d="M3 4h6l3 2 3-2h6v15h-6l-3 2-3-2H3zM12 6v15"/>',
  audio:'<path d="M3 9v6h4l5 4V5L7 9zm13 0a4 4 0 0 1 0 6m2-8a7 7 0 0 1 0 10"/>',
  play:'<circle cx="12" cy="12" r="9"/><path d="m10 8 6 4-6 4z"/>',
  test:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="m8 13 3 3 5-6M9 7h6"/>',
  mixed:'<path d="M3 6h3l12 12h3m-4-4 4 4-4 4M3 18h3l4-4m4-4 4-4h3m-4-4 4 4-4 4"/>',
};
const navItems=[
  ['home','home','Start','首页','verb'],['overview','list','Verben','动词','vocab'],
  ['practice','practice','Üben','练习','syntax'],['progress','progress','Fortschritt','进度','review'],
];
export const practiceModes=[
  ['conj','verb','Verbformen','动词变位','verb'],['gap','practice','Lücken','填空','verb'],
  ['order','practice','Satzbau','排列句子','syntax'],['grammar','grammar','Grammatikregeln','语法规则','grammar'],
  ['practice','grammar','Grammatiktraining','语法训练','grammar'],['test','test','Abschlusstest','综合测试','vocab'],
];
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const designIcon=name=>'<svg class="gv-design-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+(paths[name]??paths.verb)+'</svg>';
export const designLabel=(de,zh)=>'<span lang="de">'+esc(de)+'</span> <span lang="zh-Hans">'+esc(zh)+'</span>';
const btn=(id,label,attr='')=>'<button type="button" data-action="'+id+'" '+attr+'>'+label+'</button>';
export function navMarkup(active){
  return navItems.map(([id,icon,de,zh,accent])=>btn(id,designIcon(icon)+designLabel(de,zh),'data-verb-accent="'+accent+'"'+(id===active?' aria-current="page"':''))).join('');
}
export function tile(action,icon,de,zh,accent,mode=''){
  return btn(action,designIcon(icon)+'<span class="gv-design-tile-label">'+designLabel(de,zh)+'</span>','class="gv-design-tile" data-verb-accent="'+accent+'"'+(mode?' data-mode="'+esc(mode)+'"':''));
}
export function resumeInfo(verb,cursor,round){
  if(!verb||verb.id!==cursor?.id||cursor.kind==='complete')return null;
  const active=['task','feedback','review','reviewFeedback'].includes(cursor.kind)&&round?.id===cursor.id;
  if(!active||round.plus?.cardPending)return {verb,counts:null};
  const total=round.plus?11:6, count=round.main.length+(round.plus?.first.length??0);
  return {verb,result:round.settled===true,counts:{count,total}};
}
export function homeMarkup({resume,mixedVerb,learned,total,dueMarkup=""}){
  const text=resume?.counts;
  return '<div class="gv-design-home"><article class="card gv-design-hero" data-verb-accent="verb">'+
    '<div class="gv-design-hero-heading">'+designIcon('play')+'<h2 tabindex="-1" data-gv-focus>'+designLabel(resume?.result?'Ergebnis ansehen':resume?'Weiterlernen':'Lernen starten',resume?.result?'查看结果':resume?'继续学习':'开始学习')+'</h2></div>'+
    (resume?'<p class="gv-design-lemma">'+designLabel(resume.verb.de,resume.verb.zh)+'</p>':'<p class="hint">'+designLabel('Erst die Verbkarte, dann sechs Basis- und fünf Vertiefungsaufgaben.','先看动词卡片，再做六道基础题和五道进阶题。')+'</p>')+
    (text?'<p class="gv-design-round" data-resume-count="'+text.count+'" data-resume-total="'+text.total+'">'+designLabel(text.count+' / '+text.total+' Aufgaben abgeschlossen','已完成 '+text.count+'／'+text.total+' 题')+'</p><progress aria-label="Abgeschlossene Aufgaben · 已完成题数" max="'+text.total+'" value="'+text.count+'"></progress>':'')+
    btn('resume',designLabel(resume?.result?'Zur Auswertung':resume?'Fortsetzen':'Mit der Verbkarte starten',resume?.result?'查看成绩':resume?'继续':'从动词卡开始'),'class="primary"')+'</article>'+dueMarkup+
    '<section aria-labelledby="gv-design-topic"><h3 id="gv-design-topic">'+designLabel('Gezielt lernen','定向学习')+'</h3><div class="gv-design-grid">'+
    tile('overviewAll','list','Alle Verben','所有动词','vocab')+tile('overviewReview','repeat','Wiederholen','复习','review')+
    tile('legacy','grammar','Grammatik','语法','grammar','grammar')+tile('practice','practice','Freies Üben','自由练习','syntax')+'</div></section>'+
    '<div class="gv-design-secondary">'+tile('resumeMixed','mixed',mixedVerb?'Gemischt weiter: '+mixedVerb.de:'Gemischt lernen','随机学习','verb')+
    '<p class="hint">'+(learned===null?designLabel('Lernstand nicht verfügbar','学习进度不可用'):designLabel(learned+' von '+total+' Verben gelernt','已掌握 '+learned+'／'+total+' 个动词'))+'</p></div></div>';
}
export function progressMarkup(counts){
  if(counts.learned===null)return '<article class="card gv-design-progress" data-verb-accent="verb"><h2 tabindex="-1" data-gv-focus>'+designLabel('Dein Fortschritt','学习进度')+'</h2><p role="status">'+designLabel('Lernstand nicht verfügbar','学习进度不可用')+'</p>'+btn('settings',designLabel('Einstellungen und Sicherung','设置与备份'))+'</article>';
  const list=[
    ['learned','Gelernt','已学会','verb'],['working','In Arbeit','学习中','vocab'],
    ['review','Wiederholen','待复习','review'],['new','Neu','新动词','vocab'],
  ];
  return '<article class="card gv-design-progress" data-verb-accent="verb"><h2 tabindex="-1" data-gv-focus>'+designLabel('Dein Fortschritt','学习进度')+'</h2>'+
    '<p class="gv-design-lemma">'+designLabel(counts.learned+' von '+counts.total+' gelernt','已掌握 '+counts.learned+'／'+counts.total)+'</p>'+
    '<progress aria-label="Gelernte Verben · 已学会的动词" max="'+counts.total+'" value="'+counts.learned+'"></progress>'+
    '<ul class="gv-design-counts">'+list.map(([key,de,zh,accent])=>'<li>'+
      btn('overviewStatus','<span class="gv-count-label">'+designLabel(de,zh)+'</span><strong>'+counts[key]+'</strong>',
        'data-status="'+key+'" data-verb-accent="'+accent+'"')+'</li>').join('')+'</ul>'+
    '<p class="hint">'+designLabel(counts.rated+(counts.rated===1?' bewertetes Verb':' bewertete Verben'),'已测评 '+counts.rated+' 个动词')+'</p>'+
    '<div class="gv-design-grid">'+tile('overviewReview','repeat','Wiederholen','复习','review')+
    btn('settings',designLabel('Einstellungen und Sicherung','设置与备份'))+'</div></article>';
}
