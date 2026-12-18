import {BASEMENT_HEIGHT} from './basementLayout.js'
import {SPA_ROOMS} from './forestSpaLayout.js'

export const makeThermalDoors=()=>Object.fromEntries(SPA_ROOMS.map(({id})=>[id,0]))
export const panelOffset=opening=>.53+1.06*opening
export function advanceThermalDoors(doors,p,dt){
 if(!doors)return
 for(const {id,bounds,door} of SPA_ROOMS){
  const dx=Math.abs(p.x-bounds[1]),dz=Math.abs(p.z-door)
  const near=Math.abs(p.level-BASEMENT_HEIGHT)<.18&&dx<(doors[id]?2.15:1.85)&&dz<1.37
  doors[id]=Math.max(0,Math.min(1,doors[id]+Math.min(dt,.1)*(near?2.85:-1.45)))
 }
}
export function thermalDoorBlocks(doors,x,z){
 return doors&&SPA_ROOMS.some(({id,bounds,door})=>Math.abs(x-bounds[1])<.31&&
  Math.abs(Math.abs(z-door)-panelOffset(doors[id]))<.77)
}
