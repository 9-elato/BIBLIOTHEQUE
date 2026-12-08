import {PRIVATE_ROOMS,cafeX,cafeZ,CAFE_SCALE} from './cafeExpansion.js'

// 0 = gathered at the jambs; 1 = closed. Shared by rendering and movement.
export const privateCurtains=new Map()
export function curtainPanel(amount,side){
 const t=Math.max(0,Math.min(1,amount))
 return {x:side*(1.14-.605*t),width:.15+.93*t}
}
export function advancePrivateCurtain(amount,closed,dt){
 const step=Math.min(.1,Math.max(0,dt))*3.5
 return closed?Math.min(1,amount+step):Math.max(0,amount-step)
}
export function privateCurtainBlocks(x,z,level){
 if(Math.abs(level-7.2)>.18)return false
 for(const room of PRIVATE_ROOMS){
  const amount=privateCurtains.get(room.id)||0
  if(Math.abs(x-cafeX(room.doorX-.16))>.29)continue
  for(const side of [-1,1]){
   const panel=curtainPanel(amount,side)
   if(Math.abs(z-cafeZ(room.doorZ-panel.x))<panel.width*CAFE_SCALE/2+.23)return true
  }
 }
 return false
}
