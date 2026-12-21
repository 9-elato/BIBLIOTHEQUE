import {BASEMENT_HEIGHT} from './basementLayout.js'

export const FOOT_COUNT=28, DROP_COUNT=14, PRINT_LIFE=10, WET_TIME=26
// Foot spacing follows the stance of each rig. Store the print at contact,
// so changing character cannot repaint damp steps that are already drying.
export const WET_FEET={
 ghost:{shape:0,width:.37,length:.23,stance:.123,stride:.395},
 noa:{shape:1,width:.33,length:.24,stance:.117,stride:.37},
 fox:{shape:2,width:.215,length:.291,stance:.122,stride:.363},
 saha:{shape:3,width:.196,length:.244,stance:.109,stride:.324},
 labrador:{shape:4,width:.31,length:.33,stance:.149,stride:.413},
 jindo:{shape:5,width:.268,length:.32,stance:.147,stride:.439},
 rabbit:{shape:6,width:.201,length:.395,stance:.127,stride:.353},
 oat:{shape:7,width:.217,length:.356,stance:.128,stride:.336}
}
export function createWetTrail(){
 return {elapsed:Infinity,prints:[],drops:[],side:1,distance:0}
}
export function clearWetTrail(trail){
 trail.elapsed=Infinity
 trail.prints.length=trail.drops.length=0
}
function step(trail,x,z,yaw){
 const {side,elapsed,foot}=trail
 // Aim the toes along the actual route, including sideways movement.
 trail.prints.push({x:x+foot.stance*side*Math.cos(yaw),z:z-foot.stance*side*Math.sin(yaw),yaw,side,born:elapsed,foot})
 if(trail.prints.length>FOOT_COUNT)trail.prints.shift()
 trail.side=-side
}
export function leaveWater(trail,x,z,yaw,character='ghost'){
 clearWetTrail(trail)
 Object.assign(trail,{x,z,side:1,distance:0,elapsed:0,nextDrop:0,serial:0,foot:WET_FEET[character]||WET_FEET.ghost})
 step(trail,x,z,yaw)
 step(trail,x,z,yaw)
}
export function advanceTrail(trail,{x,z,level,seated,character},dt){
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
  const foot=WET_FEET[character]||trail.foot
  if(foot!==trail.foot){trail.distance=0;trail.foot=foot}
  const {stride}=foot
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
