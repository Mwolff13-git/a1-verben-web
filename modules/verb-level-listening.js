/** Client-side listening evidence scoped to one currently displayed card.
 * No learner text or completion proof is persisted; replay after navigation/reload.
 */
export function createLevelListeningGate(){
  let key=null, heard=new Set(), generation=0;
  const identity=(round,task)=>round&&task?JSON.stringify([round.token,round.i,task.id]):null;
  const prompts=task=>(task?.audio??[]).flatMap((clip,i)=>clip.role==='prompt'?[i]:[]);
  const sync=(round,task)=>{
    const k=identity(round,task);
    if(k!==key){key=k;heard.clear();++generation;}
  };
  function cancel(){++generation;}
  function reset(){cancel();key=null;heard.clear();}
  function complete(round,task){sync(round,task);return task?.kind!=='listen'||(prompts(task).length>0&&prompts(task).every(i=>heard.has(i)));}
  function start(round,task,index){
    sync(round,task);
    const id=++generation;
    return event=>{
      if(id!==generation||event!=='ended'||identity(round,task)!==key||
         task.kind!=='listen'||!prompts(task).includes(index))return false;
      heard.add(index);return true;
    };
  }
  return Object.freeze({cancel,reset,sync,complete,start});
}
