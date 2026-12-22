const int=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max;

export function scoreParts(value){
  if(int(value,6))return {correct:value,total:6};
  if(value&&typeof value==='object'&&!Array.isArray(value)&&
     Object.keys(value).sort().join(',')==='correct,total'&&value.total===11&&int(value.correct,11))
    return {correct:value.correct,total:value.total};
  return null;
}
export const validVerbScore=value=>scoreParts(value)!==null;
export function verbScore(first){
  if(!Array.isArray(first)||![6,11].includes(first.length)||[...first].some(x=>typeof x!=='boolean'))return null;
  const correct=first.filter(Boolean).length;
  return first.length===6?correct:{correct,total:11};
}
