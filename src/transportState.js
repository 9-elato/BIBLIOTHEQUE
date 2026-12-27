import {worldAt} from './between/plan.js'
import {PARKED,VEHICLES,transportFor,nearStation} from './transportLayout.js'
let state={riding:false,available:false,kind:'hover',speed:0,blocked:false,message:'',phase:'walking',engine:false,light:false,autoLight:true}
const listeners=new Set(),parking=new Map(PARKED.map(p=>[p.kind,{...p,level:0}]))
export const subscribeTransport=fn=>{listeners.add(fn);return()=>listeners.delete(fn)}
export const transportSnapshot=()=>state
export function publishTransport(next){if(Object.keys(next).some(k=>state[k]!==next[k])){state={...state,...next};listeners.forEach(fn=>fn())}}
export const parkedTransport=kind=>parking.get(kind)
export const parkedTransports=()=>[...parking.values()]
export function parkTransport(kind,point){parking.set(kind,{kind,x:point.x,z:point.z,level:point.level,yaw:point.yaw});publishTransport({parkingRevision:(state.parkingRevision||0)+1})}
export function resetTransportParking(){for(const p of PARKED)parking.set(p.kind,{...p,level:0});publishTransport({riding:false,available:false,kind:'hover',speed:0,targetSpeed:0,blocked:false,message:'',engine:false,light:false,autoLight:true,phase:'walking',parkingRevision:(state.parkingRevision||0)+1})}
export function canBoardTransport(p){if(p.seated||p.ladder||p.ride||worldAt(p.x,p.z))return false;const kind=transportFor(p.character);if(kind==='hover')return true;const at=parking.get(kind);return !!at&&Math.abs(p.level-at.level)<.18&&(Math.hypot(p.x-at.x,p.z-at.z)<2.5||nearStation(p))}
export function parkedTransportBlocks(x,z,level,margin=.23,ignore){for(const [kind,p] of parking){if(kind===ignore||kind===state.kind&&state.riding&&state.phase!=='approaching')continue;const v=VEHICLES[kind],dx=x-p.x,dz=z-p.z,c=Math.cos(p.yaw),s=Math.sin(p.yaw);if(Math.abs(level-p.level)<.25&&Math.abs(dx*c-dz*s)<v.width/2+margin&&Math.abs(dx*s+dz*c)<v.length/2+margin)return true}return false}
export function transportHud(p){const r=p.ride;return {riding:!!r,station:!r&&nearStation(p),kind:r?.kind||transportFor(p.character),phase:r?.phase||'walking',speed:Math.round((r?.speed||0)*3.6),speedMps:r?.kind==='bicycle'?Math.round(r.speed*10)/10:0,targetSpeed:Math.round((r?.targetSpeed||0)*10)/10,blocked:!!r?.blocked,engine:!!r?.engine,light:!!r?.light,autoLight:r?.autoLight!==false,altitude:Math.round((r?.altitude||0)*10)/10,boost:Math.round((r?.boostEnergy??1)*100)}}
