import {BASEMENT_HEIGHT} from '../basementLayout.js'

// The two books and the wardrobe are physical thresholds at the spa.
export const storyEntries={
 literaryShelf:[14.7,-5.25,BASEMENT_HEIGHT,0],
 snowWardrobe:[16.1,-4.5,BASEMENT_HEIGHT,Math.PI/2]
}
export const entryFor={cuba:'literaryShelf',paris:'literaryShelf',snowwood:'snowWardrobe'}
export const extensions=['hab','city',...Object.keys(entryFor)]
export const domes=[-12,0,12]
export const lamps=[[-4.57,14.1],[3.55,9.7],[-4.09,3.95],[4.35,1.5],[-1.96,-6.4],[4.25,-8.3],[-9,-17.7],[9,-17.7]]
export const parisBlocks=[
 // row centre x, z, width, depth, occupied storey count
 [-9.8,18.5,10,7,4],[9,15.2,10,9.6,5],[9.9,7,10,6.8,4],
 [-10.5,0,10,9,5],[-8.4,-7,10,5,4],[10.7,-7.75,10,3.5,5],
 [-16.6,-15,10,11,4],[16.6,-15,10,11,5],[-10.6,-24,9,7,4],[10.6,-24,9,7,5]
]
export const shops=[
 {id:'cafe',left:-15,right:-5.5,north:4.5,south:15,door:10.2,side:1},
 {id:'printer',left:4.9,right:14.4,north:-6,south:3.6,door:-1,side:-1}
]
export const palms=[[-8.6,5.88],[8.6,5.88],[-18,14],[-12,18.3],[-8.3,18.6],[8.73,15.3],[12.6,18.77],[21.8,21.8]]
export const bookcases=Array.from({length:4},(_,i)=>[13.88,-4.68+2.32*i])
export const huts=[[-11,12,6.2,5.8],[-17.8,6,5.1,4.8],[11,10.7,6.2,5.4],[17.8,15,5.8,6.5],[-4,19.6,6,5.2],[4.3,20.3,6.8,5.8]]
export const firs=Array.from({length:93},(_,i)=>{
 const a=i*2.4,r=9+(i*13%27)*.74
 return [Math.sin(a)*r,Math.cos(a)*r,3.6+(i%7)*.67]
})
const inBox=(x,z,l,r,n,s,p=.32)=>x>=l-p&&x<=r+p&&z>=n-p&&z<=s+p
const block=(x,z,[cx,cz,w,d],p=.32)=>inBox(x,z,cx-w/2,cx+w/2,cz-d/2,cz+d/2,p)
export const marsRocks=Array.from({length:46},(_,i)=>{
 const a=i*2.4,r=18+(i*17%28)
 return [r*Math.sin(a),r*Math.cos(a),.84+i%4*.45]
})
export function marsClear(x,z,p=.28){
 return Math.hypot(x,z)<46-p&&Math.hypot(x+3,z+12)>3.45+p&&
  !block(x,z,[4.7,-9.4,5,3.4],p)&&
  ![0,1,2,3].some(i=>block(x,z,[8+i*1.04,-4.8+i*3.25,2,3.4],p))&&
  !marsRocks.some(([a,b,r])=>Math.hypot(x-a,z-b)<r+p)
}
export function walkable(id,x,z){
 switch(id){
 case 'luna':return marsClear(x,z)&&!block(x,z,[-6,-2,3.44,2.64])
 case 'hab':
  return Math.hypot(x,z)<7.6&&!inBox(x,z,-6.8,-3,-4,2.8)&&!inBox(x,z,3.8,6.5,-3.7,3.7)&&!inBox(x,z,-2.5,2.5,-7.5,-5.65)
 case 'city':
  return domes.some(cx=>Math.hypot(x-cx,z)<4.65&&!(Math.abs(z)>2.95&&Math.abs(x-cx)<3.02&&(cx||Math.abs(x)>1.01)))||
   Math.abs(x)<12&&Math.abs(z)<1.26
 case 'cuba':
  if(z<.25)return Math.abs(x)<.96&&z>=-12.55
  return z<21&&Math.abs(x)<19.3&&!huts.some(b=>block(x,z,b))&&
   !block(x,z,[-8.66,3.2,5.61,.51])&&!block(x,z,[6,2.5,3.17,1.42])&&!block(x,z,[5,1.13,1,1])&&!palms.some(([a,b])=>Math.hypot(x-a,z-b)<.69)
 case 'snowwood':return !block(x,z,[0,6,2.2,1.02])&&
   ![-1,1].some(k=>block(x,z,[1.17*k,5.04,.64,1.13]))&&!firs.some(([a,b])=>Math.hypot(a-x,b-z)<1.36)
 case 'paris':
  if(lamps.some(([a,b])=>Math.hypot(x-a,z-b)<.51))return false
  for(const {left:l,right:r,north:n,south:s,side,door} of shops){
   if(!inBox(x,z,l,r,n,s,.37))continue
   const back=side===1?l:r,front=side===1?r:l
   return Math.abs(x-back)>.41&&z>n+.45&&z<s-.45&&(Math.abs(x-front)>.41||Math.abs(z-door)<1.07)&&
    (side===1?
     !block(x,z,[-12.42,7.77,3.22,2.04])&&!block(x,z,[-9,13.6,2.4,1.43])&&
     !block(x,z,[-12.4,5.28,3.78,1.44])&&!block(x,z,[-8.89,7.53,3.1,.93]):
     x<12.99&&z>-4.94&&!block(x,z,[10.9,-3.48,2.16,1.36]))
  }
  return z>=-20.05&&z<20.2&&Math.abs(x)<11.52&&(z< -9||Math.abs(x)<6)&&
   !parisBlocks.some(b=>block(x,z,b,.37))&&!block(x,z,[0,-19.94,7,1.01])&&
   !block(x,z,[-6.9,-15.6,6.8,2.1])
 default:return true
 }
}
export const vehicleNames={rover:'화성 탐사차',skiff:'어선'}
export const isExpedition=kind=>Object.hasOwn(vehicleNames,kind)
export function startTrip(kind){
 const rover=kind==='rover'
 return {x:rover?-6:2.64,z:rover?-2:-10.3,yaw:rover?-Math.PI/2:0,max:rover?9:6,speed:0,target:0,travel:0}
}
export function driveTrip(p,keys,kind,elapsed){
 const rover=kind==='rover',dt=Math.min(.15,Math.max(0,elapsed))
 if(keys.brake){p.speed=p.target=0;keys.brake=false}
 const steering=Number(!!keys.ArrowRight)-Number(!!keys.ArrowLeft)
 p.target=clamp(p.target+dt*(Number(!!keys.ArrowUp)*5-Number(!!keys.ArrowDown)*7),0,p.max)
 p.speed+=clamp(p.target-p.speed,-dt*8,dt*4.5)
 p.yaw+=steering*dt*(rover?1.4:1.05)
 const distance=p.speed*dt
 const clear=rover?(x,z)=>marsClear(x,z,1.96)&&Math.hypot(x+4.4,z-4.8)>3.2&&Math.hypot(x,z+3)>2.8:
  (x,z)=>z<=-5.7&&z>=-106&&Math.abs(x)<=65&&(z< -15.4||Math.abs(x)>2.55)
 const n=Math.max(1,Math.ceil(distance/.18))
 for(let k=0;k<n;k++){
  const x=p.x+Math.sin(p.yaw)*distance/n,z=p.z-Math.cos(p.yaw)*distance/n
  if(!clear(x,z)){p.speed=p.target=0;break}
  p.x=x;p.z=z;p.travel+=distance/n
 }
}
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
