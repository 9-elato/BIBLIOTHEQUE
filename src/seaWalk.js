// Shore coordinates in metres. The old lounge door is still the way out.
// The pavilion's original Blender coordinates are local to its new headland.
export const MARU_Z=-24
export const maruZ=z=>z+MARU_Z
export const SEA_LEVEL=-7
export const SEA_RECT=[-258,222,-274,36]
export const WALK=[-17.2,-12.2,maruZ(-6.75),-14.15]
// Keep the pier and stair landing fixed. The campsite expands inland and west.
export const BEACH={x:-40,z:-24,rx:25.6,rz:8.4,east:12.8,south:16.8,y:-6.52}
export const CAMP_SCALE=2.1
export const sandPoint=(a,r)=>{
 const dx=Math.cos(a),dz=Math.sin(a)
 return [BEACH.x+r*dx*(dx<0?BEACH.rx:BEACH.east),BEACH.z+r*dz*(dz<0?BEACH.rz:BEACH.south)]
}
export const SHORE_BENCH={x:-46,z:-22.5,width:2.36,level:BEACH.y,height:.56}
export const STEPS={start:WALK[0],end:-30.3,north:-25.5,south:-22.5,count:38}
export const JETTY=[-41.65,-38.35,-48,-28]
export const isOceanSeat=seat=>seat?.id==='seaside-bench'||seat?.id?.startsWith('veranda-')
export const SEA_ZONES=['해안 산책로','바다 마루','조개 해변','바다 선착장']
export const SHORE_STOPS=[
 {id:'rowboat',label:'나룻배 타기',x:-40.88,z:-47.42,tx:-40,tz:-49.65},
 {id:'camp',label:'텐트에서 캠핑하기',x:-51.5,z:-21.34,tx:-51.5,tz:-16.64},
 {id:'camper',label:'캠핑카에서 차박하기',x:-37.9,z:-22.82,tx:-37.9,tz:-17.15}
]
export const firePit={x:-44.67,z:-19.57}
export function occupiedSand(x,z){
 const [,tent,van]=SHORE_STOPS
 return Math.abs(x-tent.tx)<1.78*CAMP_SCALE+.3&&Math.abs(z-tent.tz)<1.66*CAMP_SCALE+.3||
  Math.abs(x-van.tx)<1.34*CAMP_SCALE+.3&&Math.abs(z-van.tz)<2.2*CAMP_SCALE+.3||Math.hypot(x-firePit.x,z-firePit.z)<.94
}
export const SEA_SPOTS={
 ...Object.fromEntries(SHORE_STOPS.map(({id,x,z,tx,tz})=>[id,[x,z,BEACH.y,Math.atan2(x-tx,z-tz)]])),
 veranda:[-15,maruZ(-12.85),0,0],
 coast:[-14.7,-23.95,0,-Math.PI/2],
 beach:[-35,-26,BEACH.y,-.42],
 jetty:[-40,-46.6,BEACH.y,0],
 seaLetter:[-45,-27.6,BEACH.y,-.49],
 seaBench:[SHORE_BENCH.x,SHORE_BENCH.z-1.12,BEACH.y,0]
}
export const isSeaSide=(x,z)=>x< -8.8&&x>BEACH.x-BEACH.rx-1&&z< -6.35&&z>=-49
export const stairHeight=x=>BEACH.y*(STEPS.start-x)/(STEPS.start-STEPS.end)
export const sandRadius=(x,z)=>Math.hypot((x-BEACH.x)/(x<BEACH.x?BEACH.rx:BEACH.east),(z-BEACH.z)/(z<BEACH.z?BEACH.rz:BEACH.south))
export const sandHeight=r=>BEACH.y-3*Math.max(0,r-.78)
export const seaZone=(x,z)=>x<=STEPS.end?x>JETTY[0]&&x<JETTY[1]&&z<JETTY[3]?'바다 선착장':'조개 해변':
 z<WALK[2]&&x>=-20.6?'바다 마루':'해안 산책로'

// The stairs and the pier each have only one way in from the sand.
// Split long tap-to-walk searches at their mouths, in either direction.
export function coastalTurns(start,goal){
 const section=p=>{
  if(p.level>0||!isSeaSide(p.x,p.z))return 0
  if(p.x<=STEPS.end)return seaZone(p.x,p.z)==='바다 선착장'?3:2
  return p.x<STEPS.start&&p.z>=STEPS.north&&p.z<=STEPS.south?1:0
 }
 const a=section(start),b=section(goal)
 if(a===b)return []
 const gates=[
  {x:STEPS.start+.8,z:-24,level:0},
  {x:STEPS.end-.8,z:-24,level:BEACH.y},
  {x:BEACH.x,z:JETTY[3]+.67,level:BEACH.y}
 ]
 return a<b?gates.slice(a,b):gates.slice(b,a).reverse()
}

// Signed surface height, or null beyond a rail, in the surf, or under the pier.
// Keep the walking footprint clear of end posts at the two turns.
export function seasideHeight(x,z){
 if(!isSeaSide(x,z))return null
 if(x<STEPS.end){
  if(x>=JETTY[0]+.3&&x<=JETTY[1]-.3&&z>=JETTY[2]+.3&&z<=JETTY[3])return BEACH.y
  const r=sandRadius(x,z)
  if(r>.89||occupiedSand(x,z)||z<JETTY[3]-.16&&x>JETTY[0]-.24&&x<JETTY[1]+.24)return null
  return sandHeight(r)
 }
 if(x<STEPS.start&&z>=STEPS.north+.3&&z<=STEPS.south-.3)return stairHeight(x)
 if(x>=WALK[0]+.3&&x<=WALK[1]-.3&&z>=WALK[2]-.3&&z<=WALK[3]+.3)return 0
 if(x>=WALK[0]&&x<WALK[0]+.3&&z>=STEPS.north+.3&&z<=STEPS.south-.3)return 0
 if(x<=-20.25||x>=-9.15)return null
 if(z>WALK[3]+.3&&z<=-7.15)return 0
 if(z<WALK[2]-.3&&z>maruZ(-13.7))return 0
 return null
}
