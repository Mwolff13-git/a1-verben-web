// Canonical course-side entry points. Unrecognized, repeated and mixed
// selections land on the normal start; the actual lesson catalog is authoritative.
export function resolveCourseEntry(search, verbs, grammar) {
  const params = new URLSearchParams(search);
  const values = [...params.getAll('verb'), ...params.getAll('grammatik')];
  if (!values.length) {
    const view=params.getAll('ansicht');
    return view.length===1&&view[0]==='grammatik'?{type:'basics'}:null;
  }
  if (values.length !== 1) return null;
  const id = values[0];
  if (id.length > 100 || !/^[\p{L}\p{M}\p{N}-]+$/u.test(id)) return null;
  if (params.has('verb') && verbs.has(id)) return {type:'verb',id};
  if (params.has('grammatik') && grammar.has(id)) return {type:'grammatik',id};
  return null;
}

export function restorableCourseRoute(entry,{epoch,verbs,grammar,guided,mixed}) {
  if (!entry || entry.epoch!==epoch) return false;
  const {view,routeKey,exerciseView,manual}=entry;
  if (['home','overview','practice','progress','application'].includes(view)) return routeKey===view;
  if (view==='legacy') {
    if (routeKey!=='legacy:'+exerciseView || typeof exerciseView!=='string') return false;
    return ['conj','gap','order','grammar','practice','practice-v17','test'].includes(exerciseView) ||
      (exerciseView.startsWith('depth:') && grammar.has(exerciseView.slice(6))) ||
      /^grammar:(all|v17-[1-8]|artikel|ort-zeit|pronomen|bitten)$/.test(exerciseView);
  }
  if (view!=='flow') return false;
  if (routeKey==='mixed') return !!mixed;
  if (routeKey==='guided') return !!guided && manual==null;
  const c=manual?.cursor;
  if (!c || !verbs.has(c.id) || !['card','task','feedback','review','reviewFeedback','contrast','contrastFeedback','dialogue','dialogueFeedback'].includes(c.kind)) return false;
  return routeKey==='free:'+c.id+':'+(c.kind==='card'?'card':'task');
}
