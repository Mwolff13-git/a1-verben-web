
const baseKey = value => String(value ?? '').slice(0, 240).normalize('NFC').trim()
  .replace(/\s+/gu, ' ').replace(/\s+([,.!?])/gu, '$1').toLocaleLowerCase('de-DE');
export function sentenceKey(value, punctuation=false) {
  const key=baseKey(value);
  return punctuation?key:key.replace(/[.!?]+$/u,'');
}
// Formal address is meaning-bearing orthography, unlike incidental capitalization.
const originalTokens=value=>String(value??'').normalize('NFC').match(/[\p{L}\p{M}]+/gu)??[];
const formalAddressMatches=(expected,value)=>{
  const source=originalTokens(expected),actual=originalTokens(value);
  return source.every((word,i)=>!(i>0&&['Sie','Ihnen','Ihr','Ihre','Ihren','Ihrem','Ihrer','Ihres'].includes(word))||word===actual[i]);
};
const matches=(d,value)=>d.answers.some(x=>sentenceKey(x,!!d.punctuation)===sentenceKey(value,!!d.punctuation)&&formalAddressMatches(x,value));
export function begin(topic) {
  if(!topic?.drills?.length)return null;
  return {i:0,alternate:false,feedback:null,order:[],draft:'',first:[]};
}
export function item(topic,state) {
  const d=topic?.drills?.[state?.i];
  return state?.alternate?d?.follow:d;
}
export function ready(d,s) {
  return d?.kind==='order'?s.order.length===d.tokens.length:
    d?.kind==='write'?!!sentenceKey(s.draft):false;
}
const resetInput=s=>({...s,feedback:null,order:[],draft:''});
export function act(topic,state,action,value) {
  const d=item(topic,state);
  if(!d)return state;
  if(action==='next'){
    if(!state.feedback)return state;
    const again=!state.alternate&&state.feedback.result!=='yes'&&!!d.follow;
    return {...resetInput(state),i:again?state.i:state.i+1,alternate:again};
  }
  if(action==='skip'){
    if(state.feedback)return state;
    const first=state.alternate?state.first:[...state.first,'skipped'];
    return {...resetInput(state),first,i:state.i+1,alternate:false};
  }
  if(state.feedback)return state;
  if(action==='pick'&&d.kind==='order'&&Number.isInteger(value)&&value>=0&&value<d.tokens.length&&!state.order.includes(value))
    return {...state,order:[...state.order,value]};
  if(action==='undo'&&d.kind==='order')return {...state,order:state.order.slice(0,-1)};
  if(action==='clear'&&d.kind==='order')return {...state,order:[]};
  if(action==='draft'&&d.kind==='write'&&typeof value==='string')return {...state,draft:value.slice(0,240)};
  let result, selected=null;
  if(action==='choose'&&d.kind==='choose'&&Number.isInteger(value)&&value>=0&&value<d.choices.length){
    selected=value;result=value===d.correct?'yes':'no';
  }else if(action==='check'&&ready(d,state)){
    if(d.kind==='order')result=matches(d,state.order.map(i=>d.tokens[i]).join(' '))?'yes':'no';
    else result=matches(d,state.draft)?'yes':'compare';
  }else return state;
  return {...state,feedback:{result,selected},first:state.alternate?state.first:[...state.first,result]};
}
