import {BASEMENT_HEIGHT as H} from './basementLayout.js'

// South-east corner of the open-air baths. The approach bends before the
// stairs, so the gate cannot be seen from the central spa landing.
export const gate={x:24.5,z:55.2,top:49,bottom:52.5,steps:8}
export const groveY=H-1.28
export const groveZones=['이끼 돌계단','대나무 숲','기억의 연못']
export const passageX=z=>gate.x+1.65*(1-Math.min(1,Math.max(0,(z-46)/2.5)))
export const passageY=z=>H+(groveY-H)*Math.min(1,Math.max(0,(z-gate.top)/(gate.bottom-gate.top)))
export const gateStop={id:'gate',x:gate.x,z:gate.z,range:2.63,label:'담쟁이 나무문 열기'}
export const canes=[
 {id:'dawn',name:'새벽 대나무',x:22.56,z:60.6,at:[23.65,60.3]},
 {id:'wind',name:'바람 대나무',x:27.85,z:64.1,at:[26.65,64]},
 {id:'moon',name:'달빛 대나무',x:22.8,z:68.7,at:[23.93,68.4]}
]
export const basin={id:'basin',x:25,z:76,r:2.72,at:[25,72.79],range:3.94,label:'기억의 그릇 들여다보기'}
export const groveBench={id:'whisper-bench',label:'기억의 연못 벤치',anchor:{x:29.45,z:75.2},entry:{x:28.39,z:75.2},height:.52,turn:-Math.PI/2,level:groveY}
export const groveStations=[...canes.map(c=>({...c,range:2.14,label:c.name+'에 속삭이기'})),basin]
export const groveZone=z=>z<gate.z?groveZones[0]:z<71?groveZones[1]:groveZones[2]
export function pathX(z){
 const d=Math.min(1,Math.max(0,(z-gate.z)/16))
 return gate.x+.5*d-1.45*Math.sin(d*Math.PI*3)*Math.sin(d*Math.PI)
}
export function pathWidth(z){
 if(z<gate.z+1)return 1.27
 if(z>70)return Math.min(6,3+(z-70)*.87,Math.sqrt(Math.max(0,38-(z-76)**2))+.9)
 return Math.min(1.27+(z-gate.z-1)*1.3,2.21+.94*Math.sin((z-57)*.77)**2)
}
// One source for the masonry, lamps and collision footprints.
export const pillars=[-1.22,-.48,.26,.99].map(a=>({
 a,x:basin.x+Math.sin(a)*5.26,z:basin.z+Math.cos(a)*5.26
}))
export const lamps=[47,51.1,53.97,58.9,63.1,68.2,72.45,77].map((z,i)=>{
 const s=i%2?1:-1
 const x=z<55?passageX(z)+s*1.181:z<71?pathX(z)+s*(pathWidth(z)+.09):25+s*5.09
 return [x,passageY(z)+.68,z]
})
export const gateBlocked=(doors,x,z)=>!!doors&&Math.abs(z-gate.z)<.39&&
 Math.abs(x-gate.x)<1.36&&(doors.bamboo||0)<.86
export function slideGate(doors,p,dt){
 const d=p.level< -5?Math.hypot(p.x-gate.x,p.z-gate.z):Infinity
 const open=d<1.34||d<3.6&&doors.bamboo>0
 doors.bamboo=Math.max(0,Math.min(1,(doors.bamboo||0)+Math.min(.1,dt)*(open?2.38:-1.65)))
}
export const nearGrove=(x,z,y)=>y<=H+.18&&z>=44.74&&z<83&&x>17&&x<33
export function groveFloor(x,z,y,doors){
 if(!nearGrove(x,z,y))return undefined
 if(z<45&&Math.abs(x-passageX(z))>1)return undefined
 if(z>81.6||Math.abs(passageY(z)-y)>.18)return null
 if(lamps.some(([lx,,lz])=>Math.hypot(x-lx,z-lz)<.32))return null
 if(z<gate.z){
  if(Math.abs(x-passageX(z))>1.01||gateBlocked(doors,x,z))return null
 }else{
  if(Math.abs(x-pathX(z))>pathWidth(z)-.29||gateBlocked(doors,x,z))return null
  if(Math.hypot(x-basin.x,z-basin.z)<basin.r+.19)return null
  if(Math.abs(x-groveBench.anchor.x)<.56&&Math.abs(z-groveBench.anchor.z)<1.49)return null
  if(z>76&&pillars.some(p=>Math.hypot(x-p.x,z-p.z)<.74))return null
  if(canes.some(c=>Math.hypot(x-c.x,z-c.z)<.48))return null
 }
 return passageY(z)
}
export function groveAction(p,doors){
 if(!nearGrove(p.x,p.z,p.level)||Math.abs(p.level-groveY)>.16)return null
 if((doors?.bamboo||0)<.1&&Math.hypot(p.x-gate.x,p.z-gate.z)<gateStop.range)return gateStop
 if(p.z<=gate.z||Math.hypot(p.x-groveBench.entry.x,p.z-groveBench.entry.z)<1.16)return null
 return groveStations.find(t=>Math.hypot(p.x-t.x,p.z-t.z)<=t.range)
}
export function groveTarget(id,p){
 if(!nearGrove(p.x,p.z,p.level))return null
 if(id==='gate')return {...gateStop,at:[gate.x,gate.z+(p.z<gate.z?-1.86:1.86)]}
 if(p.z<=gate.z)return null
 return groveStations.find(t=>t.id===id)
}
