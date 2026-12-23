// Selection is ephemeral; the real training results keep the existing first-answer storage.
const states=['new','working','review','learned'];
const fold=value=>String(value??'').trim().normalize('NFC').toLocaleLowerCase('de-DE')
  .replace(/[äöüß]/g,c=>({ä:'ae',ö:'oe',ü:'ue',ß:'ss'})[c]);
const byName=(a,b)=>a.de.localeCompare(b.de,'de',{sensitivity:'base'})||a.id.localeCompare(b.id);
export function filterApplicationVerbs(verbs,statusFor,{query='',group='',progress='',selectedOnly=false}={},selected=new Set()){
  const q=fold(query);
  return verbs.filter(v=>(!group||v.group===group)&&(!states.includes(progress)||statusFor(v.id)===progress)&&
    (!selectedOnly||selected.has(v.id))&&(!q||[v.de,v.zh,v.disambiguationZh,...(v.aliases??[]),...(v.forms??[])].some(x=>fold(x).includes(q))))
    .sort(byName);
}
// Only validated first-answer rows for real verbs count; no inference from stars,
// review pins, grammar answers, skipped items, or missing assessment history.
export function difficultApplicationVerbs(verbs,insights,limit=5){
  const byId=new Map(verbs.map(v=>[v.id,v])),scores=new Map();
  for(const [,lane,id,tasks] of insights?.rounds??[]){
    if(lane==='grammar'||!byId.has(id))continue;
    const score=scores.get(id)??{id,attempts:0,wrong:0};
    for(const [,,ok] of tasks){if(typeof ok!=='boolean')continue;score.attempts++;if(!ok)score.wrong++;}
    scores.set(id,score);
  }
  return [...scores.values()].filter(s=>s.wrong>0).sort((a,b)=>
    b.wrong*a.attempts-a.wrong*b.attempts||b.wrong-a.wrong||byName(byId.get(a.id),byId.get(b.id))
  ).slice(0,limit);
}
export function selectedApplicationItems(corpus,selected){
  return [...selected].flatMap(id=>corpus.typed.get(id)??[]);
}
