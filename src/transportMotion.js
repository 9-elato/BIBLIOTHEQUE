import {walkHeight,STAIRS} from './navigation.js'
import {inCafe} from './cafeLayout.js'
import {cinemaInside,privateInside} from './cafeExpansion.js'
import {inMeadow,meadowHeight} from './meadowLayout.js'
import {inEastMeadow} from './eastMeadowLayout.js'
import {VEHICLES,transportFor,STATION_SOLIDS,nearStation} from './transportLayout.js'
import {ALLEY_SHOPS,shopBounds,onAlleyGround} from './villageLayout.js'
import {SPRING_OUTDOOR_REGION,BASEMENT_HEIGHT} from './basementLayout.js'
const inside=(x,z,r)=>x>r[0]&&x<r[1]&&z>r[2]&&z<r[3]

export function outdoorRidePoint(x,z,world,level=0){
 if(level<-.2)return inside(x,z,SPRING_OUTDOOR_REGION)
 if(inCafe(x,z)||cinemaInside(x,z)||privateInside(x,z))return false
 if(ALLEY_SHOPS.some(s=>inside(x,z,shopBounds(s))))return false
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
export function boardTransport(player,world){
 if(!nearStation(player)||player.seated||player.ladder||player.ride)return false
 const kind=transportFor(player.character),yaw=player.bodyYaw||0,h=rideSupport(player.x,player.z,yaw,kind,world,player.level)
 if(h===null||Math.abs(h-player.level)>.15)return false
 player.ride={kind,character:player.character,yaw,speed:0,distance:0,blocked:false};player.level=h;return true
}
export function dismountTransport(player,world){
 if(!player.ride)return true
 // The centre is already vehicle-clear; remaining candidates cover a temporary
// obstruction such as a closing door or a moved ladder.
 for(const [dx,dz] of [[0,0],[.8,0],[-.8,0],[0,.8],[0,-.8],[0,-1.5],[0,1.5],[1.5,0],[-1.5,0]]){
  const x=player.x+dx,z=player.z+dz,h=rideHeight(x,z,world,player.level)
  if(STATION_SOLIDS.some(s=>Math.abs(player.level-s.floor)<.2&&x>s.rect[0]-.24&&x<s.rect[1]+.24&&z>s.rect[2]-.24&&z<s.rect[3]+.24))continue
  if(h!==null&&Math.abs(h-player.level)<.18){
   const steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.08))
   let clear=true
   for(let i=1;i<=steps;i++)if(rideHeight(player.x+dx*i/steps,player.z+dz*i/steps,world,player.level)===null){clear=false;break}
   if(clear){Object.assign(player,{x,z,level:h,ride:null});return true}
  }
 }
 player.ride.speed=0;return false
}
export function advanceTransport(player,direction,dt,world,brake=false){
 const r=player.ride;if(!r)return
 const delta=Math.max(0,Math.min(dt,.05)),v=VEHICLES[r.kind],input=Math.min(1,Math.hypot(direction.x,direction.z))
 if(input<.05)r.braking=false
 brake=brake||r.braking
 let alignment=1
 r.blocked=false
 if(input>.05&&!brake){
  const target=Math.atan2(-direction.x,-direction.z),angle=Math.atan2(Math.sin(target-r.yaw),Math.cos(target-r.yaw)),turn=Math.max(-2.8*delta,Math.min(2.8*delta,angle))
  alignment=Math.max(0,Math.cos(angle))**2
  const next=r.yaw+turn
  if(rideSupport(player.x,player.z,next,r.kind,world,player.level)!==null)r.yaw=next
  else{r.speed=0;r.blocked=true;return}
 }
 const target=brake||input<.05?0:v.speed*input*alignment,rate=target>r.speed?3:9
 r.speed+=Math.max(-rate*delta,Math.min(rate*delta,target-r.speed))
 const distance=r.speed*delta,steps=Math.max(1,Math.ceil(distance/.045))
 for(let n=0;n<steps;n++){
  const x=player.x-Math.sin(r.yaw)*distance/steps,z=player.z-Math.cos(r.yaw)*distance/steps,h=rideSupport(x,z,r.yaw,r.kind,world,player.level)
  if(h===null||Math.abs(h-player.level)>.10){r.speed=0;r.blocked=true;break}
  player.x=x;player.z=z;player.level=h;r.distance+=distance/steps
 }
 player.bodyYaw=r.yaw
}
