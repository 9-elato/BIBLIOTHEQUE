import {movePlayer,walkHeight,STAIRS,PLAYER_RADIUS} from './navigation.js'
import {findClickPath} from './clickNavigation.js'
import {parkedTransport,parkTransport,canBoardTransport,publishTransport,transportHud} from './transportState.js'
import {beginFlight,advanceFlight} from './ghostFlight.js'
import {inCafe} from './cafeLayout.js'
import {cinemaInside,privateInside} from './cafeExpansion.js'
import {inMeadow,meadowHeight} from './meadowLayout.js'
import {inEastMeadow} from './eastMeadowLayout.js'
import {VEHICLES,transportFor,STATION} from './transportLayout.js'
import {ALLEY_SHOPS,ALLEY_BOUNDS,ALLEY_SOLIDS,shopBounds,onAlleyGround,onAlleyStreet} from './villageLayout.js'
import {SPRING_OUTDOOR_REGION,BASEMENT_HEIGHT} from './basementLayout.js'
const inside=(x,z,r)=>x>r[0]&&x<r[1]&&z>r[2]&&z<r[3]
const shops=ALLEY_SHOPS.map(shopBounds)
const streetObstacles=[...shops,...ALLEY_SOLIDS.filter(s=>!s.id.startsWith('interior-')).map(s=>s.rect)]

export function outdoorRidePoint(x,z,world,level=0){
 if(level<-.2)return inside(x,z,SPRING_OUTDOOR_REGION)
 if(inCafe(x,z)||cinemaInside(x,z)||privateInside(x,z))return false
 if(shops.some(r=>inside(x,z,r)))return false
 const outdoors=onAlleyGround(x,z)||(z>12.7&&Math.abs(x)<12.5&&z<33.5)||inMeadow(x,z,1.4)||inEastMeadow(x,z,world.end)||(x>world.end+12.5&&z>=-34&&z<4)
 if(!outdoors)return false
 // Include landing margins: wheels must never start up a stair or cross its rails.
 return !STAIRS.some(s=>{const dx=s.to[0]-s.from[0],dz=s.to[2]-s.from[2],length=Math.hypot(dx,dz),t=((x-s.from[0])*dx+(z-s.from[2])*dz)/length,side=((z-s.from[2])*dx-(x-s.from[0])*dz)/length;return t>-.7&&t<length+.7&&Math.abs(side)<s.width/2+.45})
}
export function rideHeight(x,z,world,level=0){
 if(!outdoorRidePoint(x,z,world,level))return null
 const expected=level<-.2?BASEMENT_HEIGHT:!onAlleyGround(x,z)&&inMeadow(x,z)?meadowHeight(x,z):0
 return walkHeight(x,z,expected,world)
}
// Grid samples overlap the pedestrian collision radius. This tests the entire
// vehicle, not just its centre/corners, including narrow posts between wheels.
export function rideSupport(x,z,yaw,kind,world,level=0){
 const v=VEHICLES[kind],centre=rideHeight(x,z,world,level);if(centre===null)return null
 const nx=Math.ceil(v.width/.3),nz=Math.ceil(v.length/.3),c=Math.cos(yaw),s=Math.sin(yaw)
 for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++){
  const a=(i/nx-.5)*v.width,b=(j/nz-.5)*v.length,h=rideHeight(x+c*a+s*b,z-s*a+c*b,world,level)
  if(h===null||Math.abs(h-centre)>.65)return null
 }
 return centre
}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)}
// Reserve the circle traced by the corners on a pivot, including oblique
// approaches. Never restrict a turn in place or movement away from a wall.
function roomToTurn(x,z,dx,dz,vehicle){
 if(z<ALLEY_BOUNDS[2]-2)return true
 const radius=Math.hypot(vehicle.length,vehicle.width)/2+PLAYER_RADIUS+.1
 for(const [left,right,back,front] of streetObstacles){
  const a=x-clamp(x,left,right),b=z-clamp(z,back,front)
  if(a*dx+b*dz<0&&a*a+b*b<radius*radius)return false
 }
 return true
}
export function boardTransport(p,world){
 if(!canBoardTransport(p))return false
 const kind=transportFor(p.character);if(kind==='hover'){const ok=beginFlight(p,world);if(ok)publishTransport(transportHud(p));return ok}
 const spot=parkedTransport(kind),v=VEHICLES[kind],c=Math.cos(spot.yaw),s=Math.sin(spot.yaw)
 for(const side of [1,-1]){const distance=v.width/2+.32,target={x:spot.x+side*distance*c,z:spot.z-side*distance*s,level:spot.level},path=findClickPath(p,target,world,2000)
  if(!path)continue
  p.ride={kind,character:p.character,phase:'approaching',path,spot:{...spot},x:spot.x,z:spot.z,ground:spot.level,yaw:spot.yaw,speed:0,targetSpeed:0,distance:0,elapsed:0,mount:0,bodyDrop:v.lift,lean:0,steer:0,engine:false,light:false,autoLight:true,boostEnergy:1,side}
  publishTransport(transportHud(p));return true
 }return false
}
function exitPoint(p,world){const r=p.ride,v=VEHICLES[r.kind],c=Math.cos(r.yaw),s=Math.sin(r.yaw)
 for(const side of [r.side||1,-(r.side||1)]){const distance=v.width/2+.34,x=p.x+side*distance*c,z=p.z-side*distance*s,h=rideHeight(x,z,world,p.level);if(h===null||Math.abs(h-p.level)>.15)continue;let clear=true;for(let i=1;i<=12;i++){const px=p.x+(x-p.x)*i/12,pz=p.z+(z-p.z)*i/12;if(walkHeight(px,pz,p.level,world)===null){clear=false;break}}
  if(clear)return {x,z,level:h}
 }return null}
export function dismountTransport(p,world){const r=p.ride;if(!r)return true;if(r.kind==='hover'){r.phase='descending';return true}if(r.phase==='approaching'){p.ride=null;publishTransport(transportHud(p));return true}if(['boarding','dismounting'].includes(r.phase))return false;r.pendingDismount=true;r.braking=true;return true}
export function transportAction(p,action){const r=p.ride;if(!r)return false
 if(action==='brake'){r.braking=true;if(r.kind==='bicycle')r.speed=r.targetSpeed=0;if(r.kind==='hover'){r.speed=0;r.verticalSpeed=0}return true}
 if(['approaching','boarding','dismounting'].includes(r.phase))return false
 if(r.kind==='bicycle'&&action?.type==='speed'&&Number.isFinite(action.value)&&!r.pendingDismount){
  r.targetSpeed=clamp(action.value,0,VEHICLES.bicycle.speed)
  r.braking=false
  publishTransport(transportHud(p))
  return true
 }
 if(action==='special'){if(r.special>0)return false;r.special=.65;r.soundEvent=(r.soundEvent||0)+1;return true}
 if(r.kind==='motorcycle'&&action==='engine'&&r.speed<.05&&r.phase==='stopped'){r.engine=!r.engine;r.starting=r.engine?.7:0;return true}
 if(r.kind==='motorcycle'&&action==='light'){r.autoLight=false;r.light=!r.light;return true}
 if(r.kind==='motorcycle'&&action==='autoLight'){r.autoLight=!r.autoLight;return true}
 if(r.kind==='skateboard'&&action==='jump'&&!r.jump&&r.mount===1&&!r.pendingDismount){r.jump={time:0,height:0};r.soundEvent=(r.soundEvent||0)+1;return true}
 return false}
export function advanceTransport(p,direction,dt,world,brake=false){const r=p.ride;if(!r)return
 if(r.kind==='hover'){if(!brake)advanceFlight(p,direction,dt,world);return}
 const delta=clamp(dt,0,.05),v=VEHICLES[r.kind];if(brake&&['approaching','boarding','dismounting'].includes(r.phase))return;r.elapsed+=delta;r.special=Math.max(0,(r.special||0)-delta);r.starting=Math.max(0,(r.starting||0)-delta);r.vibration=r.kind==='motorcycle'&&r.engine?Math.sin(r.elapsed*45)*.0025:0
 if(r.autoLight)r.light=world.time==='evening';r.blocked=false
 if(r.phase==='approaching'){
  const target=r.path[0]
  if(target){
   const dx=target.x-p.x,dz=target.z-p.z,d=Math.hypot(dx,dz)
   // A frame can land on a grid corner within machine precision. Consume the
   // waypoint before testing for a blocked step, especially on slower phones.
   if(d<.001){r.path.shift();return}
   const step=Math.min(d,1.8*delta),next=movePlayer(p,dx/d*step,dz/d*step,world)
   if(Math.hypot(next.x-p.x,next.z-p.z)<step*.5){r.blocked=true;return}
   Object.assign(p,next);p.bodyYaw=Math.atan2(-dx,-dz)
   if(Math.hypot(target.x-p.x,target.z-p.z)<.001)r.path.shift()
   return
  }
  r.phase='boarding';r.elapsed=0;p.yaw=-r.yaw;p.manualOrbit=false
  r.from={x:p.x,z:p.z,level:p.level}
  publishTransport(transportHud(p));return
 }
 if(r.phase==='boarding'||r.phase==='dismounting'){if(brake)return;const entering=r.phase==='boarding',t=smooth(r.elapsed/1.1),start=entering?r.from:r.spot,end=entering?r.spot:r.exit;const x=start.x+(end.x-start.x)*t,z=start.z+(end.z-start.z)*t,level=start.level+(end.level-start.level)*t;if(walkHeight(x,z,level,world)===null){r.elapsed=Math.max(0,r.elapsed-delta);r.blocked=true;return}p.x=x;p.z=z;p.level=level;p.bodyYaw=r.yaw;r.mount=entering?t:1-t
  if(t===1){if(entering){r.phase='stopped';r.engine=r.kind==='motorcycle';r.starting=r.engine?.7:0;r.x=p.x;r.z=p.z}else{parkTransport(r.kind,r.spot);p.ride=null;publishTransport(transportHud(p))}}return}
 const controls=direction.throttle!==undefined
 const throttle=clamp(controls?direction.throttle:Math.hypot(direction.x||0,direction.z||0),0,1),steer=clamp(direction.steer||0,-1,1)
 const cruise=r.kind==='bicycle'&&(controls||!throttle)
 if(throttle<=.05&&Math.abs(steer)<=.05)r.braking=false
 brake=brake||r.braking||(!cruise&&direction.brake)||r.pendingDismount||r.kind==='motorcycle'&&(!r.engine||r.starting>0)
 // Like the survey rover, releasing the arrows keeps the selected speed.
 // Local speed limits only affect the wheels, not the rider's selection.
 if(cruise&&!brake)r.targetSpeed=clamp((r.targetSpeed||0)+delta*(throttle*5-(direction.brake?7:0)),0,v.speed)
 else r.targetSpeed=0
 let angle=0;if(controls)angle=-steer*.6;else if(throttle>.05)angle=Math.atan2(Math.sin(Math.atan2(-direction.x,-direction.z)-r.yaw),Math.cos(Math.atan2(-direction.x,-direction.z)-r.yaw))
 r.steer+=(clamp(angle,-.6,.6)-r.steer)*Math.min(1,delta*8)
 const steeringRate=v.turn/(1+Math.min(1,r.speed/v.speed)*.45)
 const turn=clamp(angle,-steeringRate*delta,steeringRate*delta)*(cruise||r.speed>.02?1:.25),yaw=r.yaw+turn
 if(!turn||rideSupport(p.x,p.z,yaw,r.kind,world,p.level)!==null){
  if(!p.manualOrbit&&Number.isFinite(p.yaw))p.yaw-=turn
  r.yaw=yaw
 }else{r.blocked=true;r.speed=r.targetSpeed=0}
 const boost=direction.boost&&r.boostEnergy>.02&&!brake;r.boostEnergy=clamp(r.boostEnergy+(boost?-.32:.13)*delta,0,1)
 const slow=onAlleyStreet(p.x,p.z)||Math.hypot(p.x-STATION.x,p.z-STATION.z)<10||(onAlleyGround(p.x,p.z)&&p.z>ALLEY_BOUNDS[2]-8)
 const requested=cruise?r.targetSpeed:v.speed*throttle*(controls?1:Math.max(0,Math.cos(angle))**2)
 const target=brake||r.blocked?0:Math.min(slow?2.1:Infinity,requested*(boost?1.2:1)),rate=target>r.speed?v.acceleration:v.brake
 r.speed+=clamp(target-r.speed,-rate*delta,rate*delta)
 const distance=r.speed*delta,steps=Math.ceil(distance/.04),stride=steps?distance/steps:0
 const dx=-Math.sin(r.yaw)*stride,dz=-Math.cos(r.yaw)*stride
 for(let i=0;i<steps;i++){
  const x=p.x+dx,z=p.z+dz
  const h=roomToTurn(x,z,dx,dz,v)?rideSupport(x,z,r.yaw,r.kind,world,p.level):null
  if(h===null||Math.abs(h-p.level)>.1){r.speed=r.targetSpeed=0;r.blocked=true;break}
  p.x=x;p.z=z;p.level=h;r.distance+=stride
 }
 r.bodyDrop+=(v.lift*(1-smooth(r.speed/.8))-(r.bodyDrop||0))*Math.min(1,delta*8);r.x=p.x;r.z=p.z;r.ground=p.level;p.bodyYaw=r.yaw;r.lean=-r.steer*Math.min(1,r.speed/v.speed)*.22;r.phase=r.speed>.02?(brake?'braking':'riding'):'stopped'
 if(r.jump){r.jump.time+=delta;r.jump.height=.3*Math.sin(Math.PI*Math.min(1,r.jump.time/.65));if(r.jump.time>=.65){r.jump=null;r.landing=.2;r.soundEvent=(r.soundEvent||0)+1}}r.landing=Math.max(0,(r.landing||0)-delta)
 if(r.pendingDismount&&r.speed===0&&!r.jump){const exit=exitPoint(p,world);if(exit){r.exit=exit;r.spot={x:p.x,z:p.z,level:p.level,yaw:r.yaw};r.phase='dismounting';r.elapsed=0;r.engine=false}else{r.blocked=true;r.pendingDismount=false;r.braking=false}}
}
