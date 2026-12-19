/** One anchored, non-modal word hint at a time. */
export function wordTips(mount){
  let current=null;
  const close=()=>{
    if(!current)return;
    current.button.setAttribute('aria-expanded','false');
    current.button.removeAttribute('aria-controls');
    current.tip.remove();current=null;
  };
  const open=(button,spoken,meaning)=>{
    if(current?.button===button){close();return false;}
    close();
    const holder=button.closest('.gv-tip-shell');
    if(!holder||!mount.contains(holder))return false;
    const tip=document.createElement('span');tip.className='gv-word-tip';tip.id='gv-word-tip-current';tip.setAttribute('role','status');
    const zh=document.createElement('span');zh.lang='zh-Hans';zh.textContent=meaning||'暂无这个词的单独释义';
    const de=document.createElement('strong');de.lang='de';de.textContent=spoken;
    tip.append(de,document.createTextNode(' · '),zh);holder.append(tip);
    button.setAttribute('aria-expanded','true');button.setAttribute('aria-controls',tip.id);
    current={button,tip,holder};
    adjust();
    return true;
  };
  function adjust(){
    if(!current?.tip.isConnected)return;
    const {tip,holder}=current,viewport=window.visualViewport;
    const leftBound=viewport?.offsetLeft??0, width=viewport?.width??window.innerWidth;
    tip.style.setProperty('--gv-tip-shift','0px');
    const parent=holder.closest('.gv-card')?.getBoundingClientRect();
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
  mount.addEventListener('keydown',e=>{if(e.key==='Escape'&&current){e.preventDefault();close();}});
  mount.addEventListener('click',e=>{if(current&&!e.target.closest('.gv-tip-shell'))close();});
  return {open,close};
}
