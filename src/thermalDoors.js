import {BASEMENT_HEIGHT} from './basementLayout.js'
import {gateBlocked,slideGate} from './whisperGarden.js'
import {SPA_ROOMS} from './forestSpaLayout.js'

// Room air cools as the panels separate and recovers more slowly once shut.
// Publish whole-degree changes only, so the HUD does not re-render every frame.
const subscribers=new Set(),loss=new WeakMap()
let temperatures={}
export const thermalSnapshot=()=>temperatures
export function subscribeTemperatures(fn){subscribers.add(fn);return ()=>subscribers.delete(fn)}
export const makeThermalDoors=()=>Object.fromEntries(SPA_ROOMS.map(({id})=>[id,0]))
export const panelOffset=opening=>.53+1.06*opening
export function advanceThermalDoors(doors,p,dt){
 if(!doors)return
 slideGate(doors,p,dt)
 if(!loss.has(doors))loss.set(doors,{})
 const drop=loss.get(doors)
 let changed=false
 for(const {id,bounds,door,temperature} of SPA_ROOMS){
  const dx=Math.abs(p.x-bounds[1]),dz=Math.abs(p.z-door)
  const near=Math.abs(p.level-BASEMENT_HEIGHT)<.18&&dx<(doors[id]?2.15:1.85)&&dz<1.37
  doors[id]=Math.max(0,Math.min(1,doors[id]+Math.min(dt,.1)*(near?2.85:-1.45)))
  const target=doors[id]*(id==='dry'?5:id==='steam'?3:4)
  const old=drop[id]||0
  drop[id]=old+(target-old)*(1-Math.exp(-Math.min(dt,.1)*(target>old?.65:.16)))
  const next=temperature-Math.round(drop[id])
  if(temperatures[id]!==next){temperatures={...temperatures,[id]:next};changed=true}
 }
 if(changed)subscribers.forEach(fn=>fn())
}
export function thermalDoorBlocks(doors,x,z){
 return gateBlocked(doors,x,z)||doors&&SPA_ROOMS.some(({id,bounds,door})=>Math.abs(x-bounds[1])<.31&&
  Math.abs(Math.abs(z-door)-panelOffset(doors[id]))<.77)
}
