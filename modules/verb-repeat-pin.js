// One slot per canonical verb. Guided progress saves never overwrite these
// choices; changing one verb in another tab cannot overwrite a different one.
const prefix='a1-verben-repeat-pin-v1:';
const owns=(value,key)=>Object.prototype.hasOwnProperty.call(value,key);
export const repeatPinKey=id=>prefix+encodeURIComponent(id);
export const validRepeatPin=value=>value==='review'||value==='learned';
export const readRepeatPin=(storage,id)=>storage.getItem(repeatPinKey(id));
export function readRepeatPins(storage,ids,{strict=false}={}){
  const entries=[];
  for(const id of ids){
    try{
      const value=readRepeatPin(storage,id);
      if(validRepeatPin(value))entries.push([id,value]);
      else if(strict&&value!==null)throw Error('Ungültige Wiederholungsmarkierung');
    }catch(error){if(strict)throw error;}
  }
  return Object.fromEntries(entries);
}
export function repeatPinWrites(ids,pins={}){
  return [...ids].map(id=>[repeatPinKey(id),
    owns(pins,id)&&validRepeatPin(pins[id])?pins[id]:null]);
}
// UI-only view of the separate storage. Backups add these values explicitly.
export function useRepeatPins(state,pins){
  Object.defineProperty(state,'repeatPins',{value:pins,writable:true,configurable:true});
}
export function manualRepeatStatus(state,id){
  return owns(state.repeatPins??{},id)&&validRepeatPin(state.repeatPins[id])?state.repeatPins[id]:null;
}
export function reviewVerbIds(state){
  return [...new Set([...state.review.filter(id=>manualRepeatStatus(state,id)!=='learned'),
    ...Object.keys(state.repeatPins??{}).filter(id=>manualRepeatStatus(state,id)==='review')])];
}
