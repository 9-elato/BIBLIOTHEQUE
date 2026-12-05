import {walkHeight,GALLERY_HEIGHT,ATTIC_HEIGHT} from './navigation.js'
import {outdoorRidePoint} from './transportMotion.js'
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
export function flightGround(x,z,base,world){return walkHeight(x,z,base,world,true)}
export function flightCeiling(p,world){const r=p.ride,base=r?.ground??p.level;return outdoorRidePoint(p.x,p.z,world,base)?(p.z>78?3:9):Math.abs(base-ATTIC_HEIGHT)<.3?1.4:Math.abs(base-GALLERY_HEIGHT)<.3?1.8:base<0?1.5:3.8}
export function beginFlight(p,world){if(p.seated||p.ladder||p.ride||flightGround(p.x,p.z,p.level,world)===null)return false;p.ride={kind:'hover',character:p.character,phase:'rising',altitude:0,ground:p.level,verticalSpeed:0,speed:0,distance:0,yaw:p.bodyYaw||0,boostEnergy:1,elapsed:0};return true}
export function advanceFlight(p,input,dt,world){const r=p.ride;if(r.braking){if(!input.x&&!input.z&&!input.vertical)r.braking=false;else input={}}const step=clamp(dt,0,.05),base=r.ground,up=r.phase==='descending'?-1:r.phase==='rising'?1:clamp(input.vertical||0,-1,1);r.elapsed+=step
 const targetV=up*1.6;r.verticalSpeed+=clamp(targetV-r.verticalSpeed,-3*step,3*step)
 const targetAlt=clamp(r.altitude+r.verticalSpeed*step,0,flightCeiling(p,world)),vertical={x:p.x,z:p.z,level:base+targetAlt}
 if(!world.flightClear||world.flightClear(p,vertical)){p.level=vertical.level;r.altitude=targetAlt;r.blocked=false}else{r.verticalSpeed=0;r.blocked=true}
 if(r.phase==='rising'&&r.altitude>=.55){r.phase='hovering';r.verticalSpeed=0}
 if(r.phase==='descending'&&r.altitude<.02){const ground=walkHeight(p.x,p.z,base,world);if(ground!==null&&Math.abs(ground-base)<.15){p.level=ground;p.ride=null;return}r.altitude=.15;p.level=base+.15;r.blocked=true;r.phase='hovering'}
 const length=Math.min(1,Math.hypot(input.x||0,input.z||0)),boost=input.boost&&r.boostEnergy>.02;r.boostEnergy=clamp(r.boostEnergy+(boost?-.25:.14)*step,0,1)
 const target=(r.phase==='descending'||r.phase==='rising'?0:4.5*length*(boost?1.25:1))*(flightCeiling(p,world)<=3?.6:1);r.speed+=clamp(target-r.speed,-4*step,2.4*step)
 if(length>.01){const n=Math.hypot(input.x,input.z);r.dx=input.x/n;r.dz=input.z/n}
 if(r.speed>.01&&r.phase!=='descending'&&r.phase!=='rising'){const next={x:p.x+(r.dx||0)*r.speed*step,z:p.z+(r.dz||0)*r.speed*step,level:p.level};const support=flightGround(next.x,next.z,base,world)
  // Flights remain in their loaded floor volume; crossing a floor slab needs a real opening.
  next.level=(support??base)+r.altitude
  if(support!==null&&Math.abs(support-base)<.4&&r.altitude<=flightCeiling({...p,x:next.x,z:next.z},world)&&(!world.flightClear||world.flightClear(p,next))){p.x=next.x;p.z=next.z;p.level=next.level;r.ground=support;r.distance+=r.speed*step;r.yaw=Math.atan2(-(r.dx||0),-(r.dz||0));p.bodyYaw=r.yaw;r.phase='flying'}else{r.speed=0;r.blocked=true}
 }else if(r.phase==='flying')r.phase='hovering'
 r.lean=r.speed/4.5*.10;r.float=Math.sin(r.elapsed*2)*.025+Math.sin(Math.PI*(r.special||0)/.65)*.055;r.special=Math.max(0,(r.special||0)-step)
}
