import {topics} from './grammar-topics.js?v=22-praep';

const labels=['规则动词','不规则动词','陈述句','一般疑问句','特殊疑问句','否定','情态动词','礼貌表达愿望'];
export function groupQuestions(original){
  return [...Array.from(new Set(original.map(q=>q.topic)),(de,i)=>({
    id:'v17-'+(i+1),de,zh:labels[i],items:original.flatMap((q,j)=>q.topic===de?[{...q,...(q.topic==='Ja/Nein-Frage'?{de:'Bilde eine neutrale Ja/Nein-Frage, bei der das konjugierte Verb zuerst steht.',cn:'哪一句是动词放在句首的一般疑问句？'}:{}),id:'v17-item-'+(j+1),correct:q.choices.indexOf(q.answer)}]:[])
  })),...topics];
}
const pair=(de,zh)=>'<span lang="de">'+de+'</span> · <span lang="zh-Hans">'+zh+'</span>';
const btn=(de,zh,cls='primary')=>'<button type="button" class="'+cls+'">'+pair(de,zh)+'</button>';
function focus(el){el?.setAttribute('tabindex','-1');el?.focus();}
export function appendRules(mount,launch){
  for(const t of topics){
    const article=document.createElement('article');article.className='card';
    article.innerHTML='<h3>'+pair(t.de,t.zh)+'</h3><p lang="de">'+t.rule+'</p><p class="zh-guide" lang="zh-Hans">'+t.ruleZh+'</p><p class="tip" lang="de">'+t.example+'</p><p lang="zh-Hans">'+t.exampleZh+'</p>'+btn('Dieses Thema üben','练习此主题');
    article.querySelector('button').onclick=()=>launch(t.id);
    mount.append(article);
  }
}
export function openTraining(mount,original,selected,showZh,openOriginal,initialFocus=true,afterChoose=()=>{}){
  const groups=groupQuestions(original);
  const show=(markup,move=true)=>{mount.innerHTML=markup;if(move)focus(mount.querySelector('h2'));};
  const choose=(move=true)=>{
    show('<article class="card"><h2>'+pair('Grammatiktraining','语法训练')+'</h2><div class="choices">'+btn('Alle Themen (36 Aufgaben)','全部主题（36 题）')+groups.map(t=>btn(t.de,t.zh,'option')).join('')+btn('Bisherige Runde (12 Aufgaben)','原版练习（12 题）','option')+'</div></article>',move);
    mount.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>i===groups.length+1?openOriginal():start(i?groups[i-1]:null));
    afterChoose();
  };
  const start=(group)=>{
    const queue=(group?[group]:groups).flatMap(t=>t.items.map(q=>({t,q})));let index=0,score=0;
    const draw=()=>{
      if(index===queue.length){
        show('<article class="card"><h2>'+pair('Runde beendet','练习完成')+'</h2><p>'+pair(score+' von '+queue.length+' richtig','答对 '+score+' / '+queue.length+' 题')+'</p>'+btn('Thema wählen','选择主题')+'</article>');
        mount.querySelector('button').onclick=()=>choose();return;
      }
      const {t,q}=queue[index];
      const safe=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
      show('<article class="card"><small>'+pair(t.de,t.zh)+' · '+(index+1)+' / '+queue.length+'</small><h2 lang="'+(/^[\u4e00-\u9fff]/.test(q.de)?'zh-Hans':'de')+'">'+safe(q.de)+'</h2><p class="zh" lang="zh-Hans"'+(showZh()?'':' hidden')+'>'+safe(q.cn)+'</p><div class="choices">'+q.choices.map(a=>'<button type="button" class="option" lang="de">'+safe(a)+'</button>').join('')+'</div><div role="status"></div><div class="grammar-next" hidden>'+btn('Weiter','下一步')+'</div>'+btn('Zur Themenwahl','返回主题列表','option')+'</article>');
      const choices=[...mount.querySelectorAll('.choices button')];
      const next=mount.querySelector('.grammar-next'), status=mount.querySelector('[role=status]');
      mount.querySelector('article > button').onclick=()=>choose();
      next.querySelector('button').onclick=()=>{index++;draw();};
      choices.forEach((b,i)=>b.onclick=()=>{
        if(!next.hidden)return;
        const ok=i===q.correct;if(ok)score++;
        choices.forEach((c,j)=>{c.disabled=true;if(j===q.correct)c.classList.add('correct');});if(!ok)b.classList.add('wrong');
        status.innerHTML='<div class="feedback"><strong>'+pair(ok?'Richtig':'Richtig ist: '+safe(q.choices[q.correct]),ok?'答对了':'正确选项：'+safe(q.choices[q.correct]))+'</strong><p lang="de">'+safe(q.ex)+'</p><p class="zh-guide" lang="zh-Hans">'+safe(q.zh)+'</p></div>';
        next.hidden=false;next.querySelector('button').focus();
      });
    };
    draw();
  };
  const group=groups.find(t=>t.id===selected);
  if(group)start(group);else choose(initialFocus);
}
