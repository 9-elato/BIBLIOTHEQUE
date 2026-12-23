import {beacons,crags,sandFloor} from './terrain.js'
import {byFilm,roomZ} from './places.js'

const {sin,cos,abs,hypot,atan2}=Math
export const dens=[[-1.68,56],[5,3],[-9,-29]]
export const mouseAt=([x,z])=>({x,z,y:sandFloor(x,z),yaw:0,remaining:0,pause:3,phase:0,hop:0})
export function clearDune(x,z){
 return abs(x)<49&&z> -57&&z<58&&(z<54||abs(x)<2.05+(58-z)*1.7)&&
  crags.every(([a,b,r])=>hypot(a-x,b-z)>1.6*r+.85)&&
  beacons.every(([a,b])=>hypot(a-x,b-z)>1.58)
}
function chooseRun(m,away,random){
 for(let i=0;i<20;i++){
  const heading=away===null?random()*Math.PI*2:away+(random()-.5)*(i<10?1.8:3.15)
  const distance=2.4+random()*(away===null?7:3)
  let d=0
  while(d<distance&&clearDune(m.x+sin(heading)*(d+.25),m.z+cos(heading)*(d+.25)))d+=.25
  if(d>=1.25){
   m.yaw=heading
   m.remaining=d
   m.speed=away===null?1.9+random()*1.1:4.8
   return
  }
 }
 m.pause=.23
}
export function moveMouse(m,dt,visitor,random=Math.random){
 const dx=visitor?m.x-(visitor.x-byFilm.sirocco.cx):50,dz=visitor?m.z-(visitor.z-roomZ):50
 const flee=hypot(dx,dz)<1.83
 m.pause-=dt
 if(flee&&(m.remaining===0||dx*sin(m.yaw)+dz*cos(m.yaw)<0)){
  m.remaining=0
  chooseRun(m,atan2(dx,dz),random)
 }else if(m.remaining===0&&m.pause<=0)chooseRun(m,null,random)
 if(m.remaining>0){
  const step=Math.min(m.remaining,Math.min(.06,dt)*m.speed)
  m.x+=sin(m.yaw)*step
  m.z+=cos(m.yaw)*step
  m.phase=(m.phase+step/.91)%1
  m.remaining-=step
  if(m.remaining<=0)m.pause=.72+2.9*random()
  m.hop=4*m.phase*(1-m.phase)*Math.min(1,m.remaining*3)
 }else m.hop=m.phase=0
 m.y=sandFloor(m.x,m.z)
}
