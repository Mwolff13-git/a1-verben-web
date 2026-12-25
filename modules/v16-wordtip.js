import {contextualIPA} from './v18-word-ipa.js';
import {contextualGloss} from './v18-word-gloss.js';

/** One anchored, non-modal word hint at a time. */
export function wordTips(mount){
  let current=null;
  const close=()=>{
    if(!current)return;
    current.button.setAttribute('aria-expanded','false');
    current.button.removeAttribute('aria-controls');
    const {onClose}=current;current.tip.remove();current=null;onClose?.();
  };
  const open=(button,spoken,meaning,table=null)=>{
    const {exercise=false,preferMeaning=false,pronunciation,play,onClose}=table||{};
    if(current?.button===button){close();return false;}
    close();
    const holder=button.closest('.gv-tip-shell');
    if(!holder||!mount.contains(holder))return false;
    const tip=document.createElement('span');tip.className='gv-word-tip';tip.id='gv-word-tip-current';tip.setAttribute('role','status');
    const sentence=button.dataset.wordSentence;
    const zh=document.createElement('span');zh.lang='zh-Hans';
    zh.textContent=(table&&!exercise||preferMeaning?meaning:contextualGloss(spoken,sentence)||meaning)||'暂无这个词在本句中的释义';
    const de=document.createElement('strong');de.lang='de';de.textContent=button.textContent||spoken;
    const pronunciationLabel=document.createElement('span');
    const ipa=contextualIPA(spoken,sentence)||pronunciation;
    if(ipa){
      pronunciationLabel.lang='de-fonipa';
      pronunciationLabel.textContent='/'+ipa+'/';
    }else{
      pronunciationLabel.lang='zh-Hans';
      pronunciationLabel.textContent='暂无音标';
    }
    tip.append(de,document.createTextNode(' · '),pronunciationLabel,document.createTextNode(' · '),zh);
    if(exercise&&play){
      const audio=document.createElement('button');audio.type='button';audio.className='gv-tip-audio';
      const label=document.createElement('span');label.lang='de';label.textContent='Anhören';
      const translated=document.createElement('span');translated.lang='zh-Hans';translated.textContent='播放';
      audio.append(label,' · ',translated);audio.addEventListener('click',play);tip.append(audio);
    }else if(table&&!table.audio){
      const missing=document.createElement('span');missing.className='gv-tip-no-audio';missing.lang='zh-Hans';
      missing.append(document.createTextNode(' · 暂无此形式的录音。 '));
      const deMissing=document.createElement('span');deMissing.lang='de';deMissing.textContent='Keine Aufnahme dieser Form.';
      missing.append(deMissing);tip.append(missing);
    }
    holder.append(tip);
    button.setAttribute('aria-expanded','true');button.setAttribute('aria-controls',tip.id);
    current={button,tip,holder,onClose};
    adjust();
    return true;
  };
  function adjust(){
    if(!current?.tip.isConnected)return;
    const {tip,holder}=current,viewport=window.visualViewport;
    const leftBound=viewport?.offsetLeft??0, width=viewport?.width??window.innerWidth;
    tip.style.setProperty('--gv-tip-shift','0px');
    const parent=holder.closest('.gv-card,.card')?.getBoundingClientRect();
    const left=Math.max(leftBound+8,(parent?.left??0)+12),right=Math.min(leftBound+width-8,(parent?.right??window.innerWidth)-12);
    if(right>left)tip.style.maxWidth=(right-left)+'px';
    const placed=tip.getBoundingClientRect();
    let shift=0;
    if(placed.right>right)shift-=placed.right-right;
    if(placed.left+shift<left)shift+=left-(placed.left+shift);
    tip.style.setProperty('--gv-tip-shift',shift+'px');
  }
  window.addEventListener('resize',adjust,{passive:true});
  window.visualViewport?.addEventListener('resize',adjust,{passive:true});
  window.visualViewport?.addEventListener('scroll',adjust,{passive:true});
  mount.addEventListener('keydown',e=>{if(e.key==='Escape'&&current){e.preventDefault();const {button}=current;close();button.focus();}});
  mount.addEventListener('click',e=>{if(current&&!e.target.closest('.gv-tip-shell'))close();});
  return {open,close};
}
