import {BASEMENT_HEIGHT} from './basementLayout.js'

export const FOOT_COUNT=28, DROP_COUNT=14, PRINT_LIFE=10, WET_TIME=26
export function createWetTrail(){
 return {elapsed:Infinity,prints:[],drops:[],side:1,distance:0}
}
export function clearWetTrail(trail){
 trail.elapsed=Infinity
 trail.prints.length=trail.drops.length=0
}
function step(trail,x,z,yaw){
 const {side,elapsed}=trail
 // Aim the toes along the actual route, including sideways movement.
 trail.prints.push({x:x+.104*side*Math.cos(yaw),z:z-.104*side*Math.sin(yaw),yaw,side,born:elapsed})
 if(trail.prints.length>FOOT_COUNT)trail.prints.shift()
 trail.side=-side
}
export function leaveWater(trail,x,z,yaw){
 clearWetTrail(trail)
 Object.assign(trail,{x,z,distance:0,elapsed:0,nextDrop:0,serial:0})
 step(trail,x,z,yaw)
 step(trail,x,z,yaw)
}
export function advanceTrail(trail,{x,z,level,seated},dt){
 if(!Number.isFinite(trail.elapsed))return
 const dx=x-trail.x,dz=z-trail.z,length=Math.hypot(dx,dz)
 if(seated?.seat?.bathing||Math.abs(level-BASEMENT_HEIGHT)>.15||length>1.4||trail.elapsed>WET_TIME+PRINT_LIFE){
  clearWetTrail(trail);return
 }
 trail.elapsed+=Math.min(.12,Math.max(0,dt))
 const now=trail.elapsed
 while(trail.prints.length&&now-trail.prints[0].born>=PRINT_LIFE)trail.prints.shift()
 while(trail.drops.length&&now-trail.drops[0].born>=.92)trail.drops.shift()
 if(!seated&&now<WET_TIME){
  const stride=.395
  for(let at=stride-trail.distance;at<=length;at+=stride){
   step(trail,trail.x+dx*at/length,trail.z+dz*at/length,Math.atan2(dx,dz))
  }
  trail.distance=(trail.distance+length)%stride
  if(now>=trail.nextDrop&&now<15){
   const n=trail.serial++,a=n*2.4,r=.356+.081*Math.sin(n*3.82)
   trail.drops.push({x:x+Math.sin(a)*r,z:z+Math.cos(a)*r,born:now,h:.58+.62*(.5+.5*Math.cos(n*1.9))})
   if(trail.drops.length>DROP_COUNT)trail.drops.shift()
   trail.nextDrop=now+.084+now*.03+.034*(1+Math.sin(a))
  }
 }else trail.distance=0
 trail.x=x;trail.z=z
}
