/* Static Google recordings only. Loaded as a classic script before index.js. */
(function (root) {
 'use strict';
 const key = text => typeof text === 'string' ? text.trim().normalize('NFC') : '';
 const valid = /^audio\/[0-9a-f]{24}\.(?:mp3|wav)$/;
 function create(map, options={}) {
  const manifest = Object.assign(Object.create(null), map || {});
  const makeAudio = options.makeAudio || (url => new root.Audio(url));
  const onStatus = options.onStatus || (()=>{});
  let active=null, serial=0;
  function stop() {
   ++serial;
   if (active) { active.pause(); active = null; }
  }
  function speak(text, exactClip, report=()=>{}) {
   stop();
   const emit=state=>{onStatus(state);report(state);};
   const id=serial, relative=exactClip===undefined?manifest[key(text)]:exactClip;
   if (typeof relative !== 'string' || relative!==relative.trim() || !valid.test(relative)) { emit('missing'); return false; }
   let a;
   let terminal=false, interrupted=false;
   function fail(){ if(id!==serial || terminal) return; terminal=true; emit('error'); }
   try {
    // Relative path is intentionally beneath the Pages project, not origin root.
    const page=options.page||root.location.href, url=new URL(relative,page);
    if(url.origin!==new URL(page).origin) { emit('missing'); return false; }
    a=makeAudio(url.href); active=a;
    // Seeking or a non-terminal pause is not a completed hearing attempt.
    // A stale player is invalidated by the serial in stop() before pause().
    const interrupt=()=>{if(id===serial&&!terminal)interrupted=true;};
    a.addEventListener('seeking',interrupt); a.addEventListener('pause',()=>{if(!a.ended)interrupt();});
    a.addEventListener('error',fail,{once:true}); 
    a.addEventListener('ended',()=>{if(id===serial&&!terminal){ terminal=true; active=null; emit(interrupted?'stopped':'ended'); }},{once:true});
    const p=a.play(); // iOS requires the original click stack, no async fetch first.
    if(p && typeof p.then==='function') p.then(()=>{if(id===serial&&!terminal) emit('playing');}, fail);
    return true;
   } catch(e) { fail(); return false; }
  }
  return Object.freeze({speak,stop});
 }
 const api=Object.freeze({create,key});
 if(typeof module==='object'&&module.exports) module.exports=api;
 else root.A1VerbenAudio=api;
})(typeof window==='object'?window:globalThis);
