import {persons} from './v16-round-model.js';
export function cardMarkup(v,entry,g,i,total,ui,manual,includeAlternates){
  const {esc,words,pair,action,audio}=ui;
  const notes=entry.notes, mark=new Set(notes?.highlights??[]);
  const annotate=f=>{
    const chosen=[...mark].filter(x=>x&&f.includes(x)).sort((a,b)=>b.length-a.length)[0];
    if(!chosen)return esc(f);
    const i=f.indexOf(chosen);
    return esc(f.slice(0,i))+'<mark>'+esc(chosen)+'</mark>'+esc(f.slice(i+chosen.length));
  };
  const rows=persons.map((p,i)=>'<tr><th scope="row" lang="de">'+esc(p)+'</th><td lang="de">'+annotate(v.forms[i])+'</td></tr>').join('');
  return '<article class="card gv-card"><small>'+i+' / '+total+' · '+words(g.zh,g.de)+'</small>'+
    '<h2 lang="de"><button type="button" class="gv-verb-head" data-gv-focus data-action="audio" data-spoken="'+esc(v.de)+'" aria-label="'+esc('听动词 '+v.de+' · '+v.de+' anhören')+'">'+
      esc(v.de)+' <span aria-hidden="true">🔊</span></button></h2><p class="zh" lang="zh-Hans">'+esc(v.zh)+'</p>'+
    (v.disambiguationZh?'<p class="zh gv-translation" lang="zh-Hans">'+esc(v.disambiguationZh)+'</p>':'')+
    '<table class="conj gv-conjugation"><caption>'+words('现在时变位','Konjugation im Präsens')+'</caption><thead><tr><th scope="col">'+words('人称','Person')+'</th><th scope="col">'+words('形式','Verbform')+
    '</th></tr></thead><tbody>'+rows+'</tbody></table>'+
    (notes?'<p class="hint gv-form-note">'+words(notes.zh,notes.de)+'</p>':'')+
    (v.frame?'<h3>'+words('常用搭配','Satzbaustein')+'</h3>'+pair(v.frame.de,v.frame.zh):'')+
    '<h3>'+words('例句','Beispiele')+'</h3>'+
    v.examples.slice(0,2).map(([d,z])=>'<div class="sentence"><p lang="de">'+d.split(/(\s+)/).map(p=>{
      const w=includeAlternates(p)[0];
      return w?'<span class="gv-tip-shell"><button type="button" class="word gv-word" data-action="word" data-spoken="'+esc(w)+'" data-word-sentence="'+esc(d)+'" aria-expanded="false">'+esc(p)+'</button></span>':esc(p);
    }).join('')+'</p><p class="zh gv-translation" lang="zh-Hans">'+esc(z)+'</p>'+audio(d,'sentence')+'</div>').join('')+
    '</article><div class="gv-actions">'+action('task','现在练习这个动词','Dieses Verb üben','',true)+
    action('skip','稍后学习','Überspringen')+(manual?action('backList','返回动词列表','Zur Liste'):'')+'</div>';
}
