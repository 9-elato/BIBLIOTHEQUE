import {GARDEN_TREES} from './gardenLayout.js'
import {hasSnowCover,resolvedSeason} from './seasonPalette.js'
import {onStationGround} from './transportLayout.js'

const [x,z]=GARDEN_TREES.find(([,z])=>z>30)
export const WINTER_TREE={x,z}
export const TREE_STOP={x:x-2.6,z:z-2.4,level:0,lookAt:WINTER_TREE}
export const DECORATIONS={baubles:1,lights:2,star:4}
const clamp=n=>Math.min(1,Math.max(0,n))
const ease=n=>{const t=clamp(n);return t*t*(3-2*t)}
export const nearFir=p=>Math.hypot(p.x-x,p.z-z)<4.2
export const winterSeat=seat=>!!seat&&!seat.bathing&&!seat.recliner&&/^(garden-|lounge-|salon-|terrace-sofa|study-window|attic-cushion|reading-sofa|cafe-window|cafe-fire)/.test(seat.id)

export function snowGarden(p,world){
 return !world?.realm&&!p.ride&&!p.seated&&!p.ladder&&Math.abs(p.level)<.05&&
  Math.abs(p.x)<12&&p.z>15.35&&p.z<32&&!onStationGround(p.x,p.z,.5)&&hasSnowCover(world?.season,world?.weather)
}
export function winterInteraction(p,world){
 if(!snowGarden(p,world))return null
 return {type:'winter',label:resolvedSeason(world.season)==='winter'&&nearFir(p)?'트리 꾸미기':'눈 놀이'}
}

// One instance belongs to one visit. The renderer reads the continuous motion,
// while the HUD only re-renders when a button, label or progress step changes.
export function createWinterPlay(){
 let hud={open:false,decor:0},listeners=new Set()
 return {
  open:false,facingTree:false,decor:0,man:null,ball:null,action:null,flight:null,command:null,
  subscribe(fn){listeners.add(fn);return ()=>listeners.delete(fn)},
  snapshot:()=>hud,
  request(command){this.command=command},
  publish(next){
   if(Object.keys(next).every(k=>hud[k]===next[k]))return
   hud=next
   listeners.forEach(fn=>fn())
  },
  close(){
   this.open=this.facingTree=false;this.ball=this.action=this.flight=this.command=null
   this.publish({open:false,decor:this.decor,man:!!this.man,kind:''})
  }
 }
}
const validGround=(x,z,clear)=>Math.abs(x)<11.9&&z>15.3&&z<32&&!onStationGround(x,z,.35)&&clear(x,z)
function pushBall(play,p,clear){
 const b=play.ball,step=Math.min(.35,Math.hypot(p.x-b.px,p.z-b.pz))
 b.px=p.x;b.pz=p.z
 const distance=Math.min(3,b.distance+step),radius=.235+.29*distance/3
 const x=p.x-Math.sin(p.bodyYaw)*(.46+radius),z=p.z-Math.cos(p.bodyYaw)*(.46+radius)
 b.clear=validGround(x,z,clear)&&validGround(x-radius,z,clear)&&validGround(x+radius,z,clear)
       &&validGround(x,z-radius,clear)&&validGround(x,z+radius,clear)
 if(!b.clear)return
 b.distance=distance;b.angle+=step/radius;b.radius=radius;b.x=x;b.z=z;b.yaw=p.bodyYaw
}

function launch(p,clear){
 const dx=-Math.sin(p.bodyYaw),dz=-Math.cos(p.bodyYaw)
 let reach=.45
 for(let d=.55;d<=7.2;d+=.15){
  if(!validGround(p.x+dx*d,p.z+dz*d,clear))break
  reach=d
 }
 return {x:p.x,z:p.z,dx,dz,reach,t:0,duration:Math.sqrt(reach/7.2)*.93}
}

export function snowFlight(f){
 const u=clamp(f.t/f.duration),d=.45+(f.reach-.45)*u
 return {x:f.x+f.dx*d,z:f.z+f.dz*d,y:.105+.89*(1-u)+4.9*f.duration**2*u*(1-u),burst:clamp((f.t-f.duration)/.38)}
}

export function advanceWinter(play,p,world,dt,clear,blanket){
 const winter=resolvedSeason(world.season)==='winter',snow=hasSnowCover(world.season,world.weather)
 const canEat=winter&&p.seated?.phase==='seated'&&winterSeat(p.seated.seat)&&p.seated.posture!=='lying'&&!p.ritual
 const command=play.command;play.command=null
 if(!snow&&play.man){
  play.man=null
  if(!play.open)play.publish({...play.snapshot(),man:false})
 }
 if(play.man)play.man.age=Math.min(1,play.man.age+dt)
 if(!play.open&&!play.action&&!command)return null
 if(command==='orange'&&canEat&&!play.action)play.action={kind:'orange',t:0}
 if(play.action?.kind==='orange'){
  const a=play.action
  if(!canEat||(!blanket&&a.t>.1)||(a.t+=dt)>=4.6){play.close();return null}
  play.publish({open:false,decor:play.decor,kind:'orange',peeling:a.t<1.65})
  return a
 }
 if(!snowGarden(p,world)||command==='close'||(command==='toggle'&&play.open)){play.close();return null}
 if(command==='toggle')play.open=true
 if(!play.open)return null
 const tree=winter&&nearFir(p)
 if(command==='walk'&&winter){play.close();p.keys?.clear();play.walk?.(TREE_STOP);return null}
 if(command==='cancel'){play.ball=play.action=null}
 if(command==='clear')play.man=null
 if(tree&&Object.hasOwn(DECORATIONS,command)&&!play.ball&&!play.flight){
  play.decor^=DECORATIONS[command];play.action={kind:'decorate',t:0}
 }
 if(command==='roll'&&!play.action&&!play.flight&&!play.ball&&!play.man){
  play.ball={distance:0,angle:0,px:p.x,pz:p.z}
 }
 if(play.ball){
  pushBall(play,p,clear)
  const b=play.ball
  if(command==='build'&&b.distance>=3&&b.clear){
   play.man={x:b.x,z:b.z,yaw:b.yaw,age:0}
   play.ball=null;play.action={kind:'build',t:0}
  }
 }
 if(command==='pack'&&!play.ball&&!play.action&&!play.flight)play.action={kind:'pack',t:0}
 if(command==='throw'&&play.action?.kind==='ready')play.action={kind:'throw',t:0}
 if(play.flight&&(play.flight.t+=dt)>play.flight.duration+.38)play.flight=null
 const a=play.action
 if(a){
  a.t+=dt
  if(a.kind==='pack'&&a.t>=.72)play.action={kind:'ready',t:0}
  if(a.kind==='throw'&&a.t>=.28&&!play.flight)play.flight=launch(p,clear)
  if(a.kind==='throw'&&a.t>.59||a.kind==='build'&&a.t>.94||a.kind==='decorate'&&a.t>.65)play.action=null
 }
 const b=play.ball
 play.publish({open:true,winter,tree,decor:play.decor,man:!!play.man,
  kind:b?'roll':play.action?.kind||(play.flight?'flight':''),progress:b?Math.floor(100*b.distance/3):0,clear:b?.clear})
 return b?.clear?{kind:'roll',radius:b.radius}:play.action
}

// Coordinates use the accessories rig's local +Z forward and measured mouth.
export function winterHands(a){
 if(a.kind==='orange'){
  const u=Math.max(0,a.t-1.65)%1.4
  return {peel:ease(a.t/1.6),eaten:a.t<1.65?0:a.t<3.05?1:2,
   lift:a.t<1.65?0:ease(u/.6)*(1-ease((u-.77)/.51)),bite:u>.66}
 }
 if(a.kind==='pack'||a.kind==='ready'||a.kind==='throw'){
  const toss=a.kind==='throw'?ease(a.t/.28):0
  return {pack:a.kind==='pack'?ease(a.t/.72):1,toss,held:a.kind!=='throw'||a.t<.28}
 }
 return {}
}
export function winterHandTarget(v,a,h,sign,mouth){
 if(a.kind==='orange'){
  if(sign>0)return v.set(.155,.706,.526)
  return v.set(-.09-.135*Math.sin(h.peel*Math.PI*3)**2,.71+.11*(1-h.peel),.535).lerp(mouth,h.lift)
 }
 if(a.kind==='roll')return v.set(sign*.195,a.radius+.14,.5)
 if(a.kind==='build'||a.kind==='decorate')return v.set(sign*.21,.64+Math.sin(a.t*3.35)*(a.kind==='build'?.5:.72),.54)
 const grip=.09+.038*(1-h.pack)*Math.cos(a.t*24)
 return v.set(sign*grip,.48+.216*h.pack+h.toss*.29,.44+.18*h.toss)
}
