// The original fountain and the star door stay in the south nave. Two
// flanking arches lead into the new east-west transept, above the coast.
export const FLOOR=7.2, LOFT=11.15
export const transept=[-39,39,-50,-30.3]
export const balcony=[-12,12,-49.85,-43]
export const spiral={x:6.7,z:-38.6,r:2.35,inner:1.33,outer:3.37,steps:30}
export const GARDENS={
 medusa:['메두사의 정원',[-39,-20,-50,-30.3],[-29,-39.8,FLOOR,-Math.PI/2]],
 salonGlass:['온실 살롱',[-20,-10,-37.5,-30.3],[-14,-36,FLOOR,Math.PI]],
 herbarium:['식물 연구실',[-20,-10,-50,-43],[-15,-45.6,FLOOR,0]],
 peculiar:['기묘한 식물 정원',[-20,-10,-43,-37.5],[-15,-40,FLOOR,-Math.PI/2]],
 grandGlass:['대온실',[-10,10,-50,-30.3],[.24,-36.79,FLOOR,0]],
 reptile:['파충류 정원',[10,19,-50,-30.3],[14.6,-39.9,FLOOR,0]],
 ancient:['선사시대 정원',[19,39,-50,-30.3],[23.4,-40.2,FLOOR,1.4]],
 fossilRoom:['자연사 표본실',[19,30,-50,-44],[24,-46,FLOOR,0]],
 skyPlants:['공중 정원',[-5.5,12,-49.85,-43],[4.6,-45.3,LOFT,-Math.PI/2]],
 seedVault:['비밀 종자실',[-12,-5.5,-49.85,-43],[-8.5,-46.2,LOFT,0]],
}
export const plantsUp=['공중 정원','비밀 종자실','온실 나선 계단']
export const plantsDown=Object.values(GARDENS).filter(r=>r[2][2]===FLOOR).map(r=>r[0])
export const inGarden=zone=>plantsDown.includes(zone)||plantsUp.includes(zone)
export const GARDEN_SPOTS={...Object.fromEntries(Object.entries(GARDENS).map(([id,[,,spot]])=>[id,spot])),
 glassSpiral:[4.35,-40.45,FLOOR,Math.PI],vaultEntry:[-3.75,-46.4,LOFT,-Math.PI/2]}
export const gateInBloom=(time,season)=>time==='night'||(season==='spring'&&time==='morning')
export function gardenZone(x,z,y){
 if(z> -30.3||y<FLOOR-.12||y>LOFT+.12)return null
 if(y>FLOOR+.08&&y<LOFT-.08)return '온실 나선 계단'
 if(y>=LOFT-.08)return x< -5.5?'비밀 종자실':'공중 정원'
 if(x>=19&&x<=30&&z<=-44)return '자연사 표본실'
 return Object.values(GARDENS).find(([, [l,r,n,s]])=>x>=l&&x<=r&&z>=n&&z<=s)?.[0]
}
export const seats=[
 {id:'glass-bergere',label:'온실 살롱 창가 의자',x:-15,z:-32.05,turn:Math.PI,height:.56},
 {id:'glass-settee',label:'온실 살롱 소파',x:-18.75,z:-34.3,turn:Math.PI/2,height:.58},
 {id:'glass-stone',label:'대온실 연못 돌 벤치',x:-5.1,z:-35.85,turn:Math.PI/2,height:.54},
]
export const waterBed={x:-1.28,z:-39.15,rx:2.37,rz:1.92}
// Habitat boundaries are shared by the soil beds, the moving animals and
// navigation. All positions inside the animation loops stay behind the lip.
export const habitats={
 prehistoric:[26,37.8,-42.55,-33.4], highCanopy:[30.7,38.55,-49.4,-43.2],
 warm:[11.2,17.9,-37.8,-31.9],brook:[11.15,17.85,-48.8,-42.15]
}
export const isInside=(x,z,[l,r,n,s],pad=0)=>x>=l-pad&&x<=r+pad&&z>=n-pad&&z<=s+pad
export const aisles=[
 [-19.95,-16.5,-43.15,-42.95],[-13.5,-10,-43.15,-42.95],[-19.95,-19.8,-49.96,-43],
 [-10.15,-10,-49.96,-43],[-19.95,-16.55,-37.55,-37.38],[-13.45,-10,-37.55,-37.38],
 [19.1,22.5,-44.15,-43.97],[25.5,30,-44.15,-43.97],[19,19.17,-50,-44],[29.83,30,-50,-44]
]
export const seedWalls=[[-5.58,-5.42,-49.77,-47.55],[-5.58,-5.42,-45.25,-43.02]]
export const beds=[
 [-38,-36.7,-49,-31],[-32,-28.7,-49.49,-47.7],[-31.5,-26,-32.7,-31.1],[-22.12,-20.4,-48.6,-45.5],[-8.78,-6.41,-34.57,-31.73],[3.47,6.48,-49.25,-48.36],[-26,-22.6,-38.1,-37.1],[-36,-33,-47.6,-45.7],
 [-19,-17,-42.65,-41.7],[-17.8,-16.2,-38.8,-37.8],[-11.7,-10.25,-42.7,-41.6],
 [-9.6,-7.6,-38.32,-36.65],[-8.7,-6.6,-46.8,-44.95],
 [2.05,3.55,-34.85,-32.65],[5.9,8.1,-47.55,-45.45],[19.8,21.25,-36.2,-32.5],
 [27.8,36.6,-32.35,-31.2]
]
export const fixtures=[
 ...Object.values(habitats),...aisles,...beds,
 [-19.22,-18.21,-35.67,-32.97],[-15.55,-14.45,-32.6,-31.5],[-14.22,-12.96,-34.55,-33.29],
 [-5.54,-4.66,-37.01,-34.69],[-16.87,-13.13,-48.68,-47.48],[-19.62,-18.8,-49.8,-44],
 [21,27.95,-49.55,-47.37],[27.25,29.56,-46.96,-45.56],
 [-35.97,-33.17,-41.45,-38.65],[-31,-29.32,-36.9,-35.2],[-28.63,-26.96,-45.8,-44.12],
 [-24.98,-23.33,-44.63,-42.95],[-34.35,-32.75,-34.33,-32.73],
 [-13.29,-12.23,-39.46,-38.35],[-6.86,-5.59,-42.85,-41.58],[.08,1.36,-45.46,-44.18],
 [8.51,9.81,-43.68,-42.38],[-1.8,-.55,-34.95,-33.7],
]
export const upperFixtures=[...seedWalls,[-11.4,-6.4,-49.53,-48.34],[-1.8,-.4,-48.96,-47.66],[7.41,10.45,-49.42,-48.25]]
export const spiralPoint=(t,r=spiral.r)=>{
 const a=t*Math.PI*1.5-Math.PI/2
 return {x:spiral.x+r*Math.sin(a),z:spiral.z+r*Math.cos(a),level:FLOOR+t*(LOFT-FLOOR)}
}
const landing=[3.12,6.7,-43.34,-39.93]
export function gardenHeight(x,z,prev,open){
 // Dedicated walking solver only in the north wing. Never replace a lower
 // floor or one of the independent fantasy worlds.
 if(z> -29.72||prev<FLOOR-.18||prev>LOFT+.18||Math.abs(x)>39.1)return undefined
 if(z> -30.65){
  if(z> -30.04&&Math.abs(Math.abs(x)-2.12)>=.81)return undefined
  return Math.abs(Math.abs(x)-2.12)<.81&&Math.abs(prev-FLOOR)<=.18?FLOOR:null
 }
 if(!isInside(x,z,transept,-.33))return null
 const dx=x-spiral.x,dz=z-spiral.z,r=Math.hypot(dx,dz)
 if(prev>LOFT-.18&&(isInside(x,z,balcony,-.27)||isInside(x,z,landing)&&x>=3.4&&z<=-40.2)){
  if(upperFixtures.some(b=>isInside(x,z,b,.24))||!open&&Math.abs(x+5.5)<.32)return null
  return LOFT
 }
 if(r<spiral.outer+.15&&(dx>=0||dz>=0)){
  if(r<spiral.inner+.27||r>spiral.outer-.27)return null
  const t=(Math.atan2(dx,dz)+Math.PI/2)/(Math.PI*1.5),h=FLOOR+t*(LOFT-FLOOR)
  return Math.abs(h-prev)<.18?h:null
 }
 if(prev>FLOOR+.18||fixtures.some(b=>isInside(x,z,b,.235)))return null
 if(((x-waterBed.x)/(waterBed.rx+.31))**2+((z-waterBed.z)/(waterBed.rz+.31))**2<1)return null
 if(r<1.54)return null
 return FLOOR
}
export const stairBottom={x:4.35,z:-39.25,level:FLOOR}
export const stairTop={x:5.56,z:-41,level:LOFT}
export function spiralRoute(a,b){
 if(Math.max(a.z,b.z)>-29.7||Math.abs(a.level-b.level)<.3)return null
 if(Math.abs(Math.min(a.level,b.level)-FLOOR)>.08||Math.abs(Math.max(a.level,b.level)-LOFT)>.08)return null
 const path=[stairBottom,...Array.from({length:31},(_,i)=>spiralPoint(i/30)),stairTop]
 return a.level>b.level?path.reverse():path
}
