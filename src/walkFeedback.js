const idle=Object.freeze({phase:'idle',distance:null})
let state=idle
const listeners=new Set()
export const walkSnapshot=()=>state
export const subscribeWalk=fn=>{listeners.add(fn);return()=>listeners.delete(fn)}
export function setWalkFeedback(phase,distance=null){
 const value=Number.isFinite(distance)?Math.ceil(Math.max(0,distance)*2)/2:null
 if(state.phase===phase&&state.distance===value)return
 state=phase==='idle'?idle:{phase,distance:value};listeners.forEach(fn=>fn())
}
export function remainingWalkDistance(player,path){
 let previous=player,total=0
 for(const p of path){total+=Math.hypot(p.x-previous.x,p.z-previous.z);previous=p}
 return total
}
export const walkMessage=s=>({planning:'선택한 바닥까지 길을 찾는 중',moving:`목적지까지 ${s.distance?.toFixed(1)||'0.0'} m`,arrived:'선택한 위치에 도착했어요',blocked:'길이 막혀 멈췄어요. 다른 바닥을 선택해주세요.',unreachable:'이곳까지 이어지는 길을 찾지 못했어요.'})[s.phase]||''
