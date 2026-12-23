import {beacons,crags,sandFloor} from './terrain.js'
import {byFilm,roomZ} from './places.js'

export const topSpeed=14,seat=2,stride=1.24
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
const obstacles=[...crags.map(([x,z,r])=>[x,z,r*1.45+3.25]),...beacons.map(([x,z])=>[x,z,3.52])]

// Keep a full body radius between the rider and each obstacle. Slide along
// the tangent on impact, so steering remains possible at a standstill.
function constrain(p){
 p.x=clamp(p.x,-49,49)
 p.z=clamp(p.z,-59,54)
 for(const [x,z,r] of obstacles){
  const dx=p.x-x,dz=p.z-z,d2=dx*dx+dz*dz
  if(d2<r*r){
   const k=r/Math.sqrt(d2||1)
   p.x=x+(d2?dx*k:r);p.z=z+dz*k
  }
 }
}
export function startWorm(index){
 const [x,z]=beacons[index],yaw=index===2?Math.PI:0
 const state={x:x+(x<0?-4:4),z,yaw,speed:0,target:0,travel:0,segments:[]}
 for(let i=0;i<18;i++)state.segments.push({x:state.x,z:z+(i-seat)*stride*Math.cos(yaw),yaw})
 return state
}
export function stopWorm(p){p.speed=0;p.target=0}
export function advanceWorm(p,keys,elapsed){
 const dt=clamp(elapsed,0,.12)
 if(keys.brake){stopWorm(p);keys.brake=false}
 else p.target=clamp(p.target+dt*(Number(!!keys.ArrowUp)*8-Number(!!keys.ArrowDown)*13),0,topSpeed)
 const steer=Number(!!keys.ArrowRight)-Number(!!keys.ArrowLeft)
 p.speed+=clamp(p.target-p.speed,-dt*18,dt*10)
 const n=Math.max(1,Math.ceil(dt/.02))
 for(let k=0;k<n;k++){
  const t=dt/n,x=p.x,z=p.z
  p.yaw+=steer*t*(1.68-.56*p.speed/topSpeed)
  const dx=Math.sin(p.yaw),dz=-Math.cos(p.yaw)
  p.x+=dx*p.speed*t;p.z+=dz*p.speed*t
  constrain(p)
  // Reserve clearance for the mouth as well as the rider.
  const head=p.segments[0]
  head.x=p.x+dx*seat*stride;head.z=p.z+dz*seat*stride
  constrain(head)
  p.x=head.x-dx*seat*stride;p.z=head.z-dz*seat*stride
  constrain(p)
  const distance=Math.hypot(p.x-x,p.z-z)
  p.travel+=distance
  if(p.speed>.8&&distance<p.speed*t*.06)stopWorm(p)
  for(let i=0;i<=seat;i++){
   const part=p.segments[i]
   part.x=p.x+dx*(seat-i)*stride;part.z=p.z+dz*(seat-i)*stride;part.yaw=p.yaw
  }
  for(let i=seat+1;i<p.segments.length;i++){
   const prev=p.segments[i-1],part=p.segments[i]
   // Bend progressively toward the previous segment, including during
   // a stationary turn. Never let the tail fold back through the rider.
   const want=Math.atan2(prev.x-part.x,part.z-prev.z)
   const bend=Math.atan2(Math.sin(want-prev.yaw),Math.cos(want-prev.yaw))
   part.yaw=prev.yaw+clamp(bend,-.2,.2)
   part.x=prev.x-Math.sin(part.yaw)*stride;part.z=prev.z+Math.cos(part.yaw)*stride
  }
 }
 return p
}
export function dismountSpot(p){
 return [byFilm.sirocco.cx+p.x,roomZ+p.z,sandFloor(p.x,p.z),p.yaw,-p.yaw]
}
