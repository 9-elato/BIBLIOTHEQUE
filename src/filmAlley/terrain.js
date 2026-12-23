import {hotelFloor} from './hotelLayout.js'
import {roomAt,roomZ,filmStreet,entranceDepth,trailWidth} from './places.js'

export const galleryY=4.2,stairTop=-6,stairBottom=5
const clamp=v=>Math.min(1,Math.max(0,v))
export const poolDepth=(x,z)=>-1.06*clamp(Math.min(3.7-Math.abs(x),4.4-Math.abs(z+1.5))/1.65)||0
// The same asymmetric wave shapes the walkable sand and the distant dunes.
function ridge(n){return Math.sin(n)+.32*Math.sin(2*n+.35)+.09*Math.sin(3*n)}
export function sand(x,z){
 const v=63-z,r=Math.max(0,Math.min(1,(v-5)/16))
 return r*(2.75*ridge(v*.16+.54*Math.sin(x*.112)+x*.033)+1.48*Math.sin(x*.127-v*.066)+.43*Math.sin(x*.31+v*.093))
}
export function sandFloor(x,z){
 const i=Math.floor(x),j=Math.floor(z),u=x-i,v=z-j
 // PlaneGeometry uses the diagonal joining the top-right and bottom-left vertices.
 return u+v<=1?sand(i,j)*(1-u-v)+sand(i+1,j)*u+sand(i,j+1)*v:
  sand(i+1,j+1)*(u+v-1)+sand(i,j+1)*(1-u)+sand(i+1,j)*(1-v)
}
export const stones=[
 [-5,16],[4,13],[-4,7],[6,5],[-7,-1],[5,-6],[-5,-11],[6,-14],
 ...Array.from({length:20},(_,i)=>[(i%2?1:-1)*(10+i%4*1.6),20-4.3*Math.floor(i/2)])
]
export const watchTrees=[[-8,18],[9,10],[-9,3],[10,-3],[-9,-13],[9,-19],[-14,-21],[15,21]]
export const beacons=[[-6,37],[9,4],[-7,-32]]
export const crags=[[-22,37,4],[17,28,3],[-25,-8,7],[28,-20,6],[17,-43,3],[-29,-52,4],[35,38,4]]
export const cemeteryGuides=[
 {name:'Jack',station:'keeper',label:'잭 스켈링턴과 이야기하기',x:-1.89,z:14.4,reach:3.15,radius:.84},
 {name:'Emily',station:'bride',label:'유령신부 에밀리와 이야기하기',x:2.25,z:2.5,reach:3.1,radius:1.12}
]
export const siteObjects={
 bonbon:[['temper','윌리 웡카와 이야기하고 시식하기',-3.55,26.42,2.87]],
 akari:[['herbs','탕지기에게 약탕 부탁하기',4.95,7.3,3],['bather','손님의 물소리 듣기',1,-2.35,2.6],['tea','회랑에서 차 마시기',3,-10,3,galleryY]],
 mendls:[['tasting','파티시에의 디저트 고르기',0,-3.48,3.58],['wrap','리본을 묶어 상자 완성하기',4.65,3,3.2],['tasting','케이크 진열장 보기',-4.65,3,3.2]],
 vesper:[...cemeteryGuides.map(g=>[g.station,g.label,g.x,g.z,g.reach]),...[[ -4,7],[5,-6],[-5,-11]].map(([x,z],i)=>['wick'+i,'비석의 작은 불씨 살리기',x,z,2.8]),['chime','납골당 종을 울리기',0,-20,3]],
 sirocco:beacons.map(([x,z],i)=>['vane'+i,'덤퍼로 모래벌레 부르기',x,z,4])
}
export function siteAt(id,x,z,level){
 if(id==='mendls'&&level>.18)return null
 let nearest=null,min=Infinity
 for(const [key,label,a,b,r,y=0] of siteObjects[id]||[]){
  const d=Math.hypot(x-a,z-b)
  if(d<r&&d<min&&(id!=='akari'||(level>3.8)===(y===galleryY))){min=d;nearest={key,label}}
 }
 return nearest
}
function bathFloor(x,z,prev){
 const stair=x> -8.9&&x< -5.65&&z>=stairTop&&z<=stairBottom
 if(stair)return galleryY*(stairBottom-z)/(stairBottom-stairTop)
 if(z<stairTop&&prev>galleryY-.2){
  if(z> -6.43&&(x> -5.65||x< -8.9))return null
  return Math.abs(x-3)<1.64&&Math.abs(z+10)<1.12?null:galleryY
 }
 if(prev>.19)return null
 if(x< -5.32&&z<stairBottom)return null
 if(x>4.2&&x<8.7&&Math.abs(z-7.35)<1.22)return null
 if(x>8.65&&z<4||Math.abs(x+6)<2.1&&z>10.5)return null
 if(Math.hypot(x-1,z+2.35)<.65||Math.abs(x)<1.75&&Math.abs(z+6.45)<.64)return null
 return poolDepth(x,z)
}
export function filmHeight(x,wz,prev=0){
 if(x<600){
  const street=filmStreet(x,wz)
  return street===undefined?undefined:street?0:null
 }
 const f=roomAt(x,wz)
 if(!f)return undefined
 x-=f.cx
 const z=wz-roomZ
 if(Math.abs(x)>f.w/2-.55||z< -f.d/2+.55||z>f.d/2-.3)return null
 if(f.secret){
  const distance=entranceDepth(f)-z
  if(distance<6&&Math.abs(x)>trailWidth+Math.max(0,distance-1.5)*3.8)return null
 }else if(prev<.18&&z>entranceDepth(f)-.08&&Math.abs(x)>1.32)return null
 if(f.id==='akari'){
  const h=bathFloor(x,z,prev)
  return h===null||Math.abs(h-prev)>.18?null:h
 }
 if(f.id==='mendls')return hotelFloor(x,z,prev)
 if(f.id==='vesper'){
  if(cemeteryGuides.some(g=>Math.hypot(x-g.x,z-g.z)<g.radius))return null
  if(stones.some(([a,b])=>Math.abs(x-a)<1&&Math.abs(z-b)<.7)||watchTrees.some(([a,b])=>Math.hypot(x-a,z-b)<1))return null
  if(z< -16&&z> -24&&(Math.abs(Math.abs(x)-4)<.65||z< -22&&Math.abs(x)<4)||Math.hypot(x,z+20)<.84)return null
 }
 if(f.id==='sirocco'){
  if(crags.some(([a,b,r])=>Math.hypot(x-a,z-b)<r*1.45)||beacons.some(([a,b])=>Math.hypot(x-a,z-b)<1))return null
  return sandFloor(x,z)
 }
 return 0
}
