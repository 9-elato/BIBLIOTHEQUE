import {dreamFloor,SKY_LEVEL} from './atlas.js'
import {walkHeight} from '../navigation.js'
import {inMeadow,meadowHeight} from '../meadowLayout.js'
import {seasideHeight} from '../seaWalk.js'

const clamp=(v,min,max)=>Math.min(max,Math.max(min,v))
export function pilotFlight(p,dt,home){
 const {keys}=p
 const step=Math.min(.08,dt)
 const input=(a,b)=>Number(!!keys[a])-Number(!!keys[b])
 p.yaw+=input('ArrowLeft','ArrowRight')*step*1.65
 const d=input('ArrowUp','ArrowDown')*step*(home?10:6)
 p.x=clamp(p.x+Math.sin(p.yaw)*d,home?-74:-33,home?56:33)
 p.z=clamp(p.z+Math.cos(p.yaw)*d,home?-60:-33,home?111:33)
 p.y=clamp(p.y+input('KeyE','KeyQ')*step*7,home&&p.z<13&&p.x> -25?22:9,42)
}
export function landingSpot(realm,p){
 const {x,z,yaw}=p
 let level=null
 if(realm)level=dreamFloor(realm,x,z,SKY_LEVEL)
 else{
  // Use the same clearance rules as the walker, including parked vehicles,
  // trees, benches and sloped sand. No indoor landings through a roof.
  const coast=x< -30?seasideHeight(x,z):null
  const surface=coast??(inMeadow(x,z,.4)?meadowHeight(x,z):z>12.5&&z<=33.5?0:null)
  if(surface!=null)level=walkHeight(x,z,surface,{end:43})
 }
 return level==null?null:[x,z,level,Math.PI-yaw,yaw]
}
