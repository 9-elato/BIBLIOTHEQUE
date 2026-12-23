import {alleyZ} from '../alleyPlacement.js'

// Room centres are independent of the street. Existing street and factory IDs stay stable.
export const films=[
 {id:'bonbon',name:'찰리와 초콜릿 공장',film:'찰리와 초콜릿 공장',ink:'#f5cf83',paper:'#4d2823',mark:'candy',shop:'candy-shop',hours:['morning','noon','evening'],hint:'온천과 호텔 사이, 커다란 시계탑 아래 문으로 들어가세요.'},
 {id:'akari',name:'센과 치히로의 행방불명 온천',film:'센과 치히로의 행방불명',ink:'#942f21',paper:'#ffe5bc',mark:'lantern',hours:['noon','evening','night'],hint:'붉은 등롱 아래 천을 지나 왼편 계단을 찾아보세요.',cx:620,w:20,d:26,gate:[-3,79.75],turn:-Math.PI/2},
 {id:'mendls',name:'그랜드부다페스트 호텔 파티세리',film:'그랜드 부다페스트 호텔',ink:'#943c5b',paper:'#fce0e1',mark:'cake',hours:['morning','noon'],hint:'공장 옆 분홍색 호텔 양쪽 계단에서 위층 회랑까지 올라갈 수 있어요.',cx:790,w:28,d:26,gate:[-3,118.6],turn:-Math.PI/2},
 {id:'vesper',name:'달그늘 묘원',film:'유령신부',ink:'#dcdaf9',paper:'#2e294a',mark:'moon',secret:true,hint:'갈림길에서 푸른 불빛을 따라 자갈길을 걸어 보세요.',cx:1000,w:42,d:54,gate:[-17,150],turn:Math.PI},
 {id:'sirocco',name:'바람의 분지',film:'듄',ink:'#6b301a',paper:'#f7cd90',mark:'sun',secret:true,hint:'갈림길에서 황금빛 모랫길을 따라가 덤퍼를 찾아보세요.',cx:1250,w:106,d:126,gate:[1,150],turn:Math.PI}
]
export const byFilm=Object.fromEntries(films.map(f=>[f.id,f]))
export const filmZone=zone=>films.find(f=>f.name===zone)
export const streetZone=zone=>['작은 골목','골목 산책길'].includes(zone)
export const filmRooms=films.filter(f=>f.gate)
export const roomZ=60
export const filmGround=[-30,14,alleyZ(113),alleyZ(159)]
export const inPromenade=(x,z)=>z<=alleyZ(152)&&(x>=-13&&x<=-3&&z>=alleyZ(70)||x>=-27&&x<=11&&z>=alleyZ(113))
export function approachPitch(x,z,mode){
 if(mode!=='third')return 0
 const room=roomAt(x,z)
 return room?.secret?-.435:room||inPromenade(x,z)?-.36:0
}
export const isDark=time=>time==='night'||time==='evening'
export const openAt=(id,time)=>!byFilm[id]?.hours||byFilm[id].hours.includes(time)
export const period={morning:'아침',noon:'낮',evening:'저녁',night:'밤'}
// Each portal's +Z axis points out of its building and back into the street.
export function frontPoint(f,depth=2){
 return [f.gate[0]+Math.sin(f.turn)*depth,alleyZ(f.gate[1])+Math.cos(f.turn)*depth,0,-f.turn]
}
export const filmSpots=Object.fromEntries([
 ['film-fork',[-8,alleyZ(135),0,Math.PI]],
 ...filmRooms.map(f=>[f.id,f.secret?[f.cx,roomZ+f.d/2-5,0,0]:frontPoint(f,2.1)])
])
export const roomAt=(x,z)=>x>=600?filmRooms.find(f=>Math.abs(x-f.cx)<=f.w/2+1&&Math.abs(z-roomZ)<=f.d/2+1):undefined
export const entranceDepth=f=>f.d/2-1.05
export function atGate(x,z,f){
 const a=x-f.gate[0],b=z-alleyZ(f.gate[1])
 return {side:a*Math.cos(f.turn)-b*Math.sin(f.turn),depth:a*Math.sin(f.turn)+b*Math.cos(f.turn)}
}
export function gateAt(s){
 if(Math.abs(s.level)>.2||s.z<alleyZ(70)||s.x>10)return null
 return storefronts.find(f=>{const {side,depth}=atGate(s.x,s.z,f);return Math.abs(side)<1.65&&depth>=-.8&&depth<2.85})
}
export function entry(f){return {x:f.cx,z:roomZ+f.d/2-3,level:0,yaw:0,bodyYaw:0}}
export function depart(f){
 const [x,z]=frontPoint(f,2.4)
 return {x,z,level:0,yaw:Math.PI-f.turn,bodyYaw:f.turn}
}
export const storefronts=filmRooms.filter(f=>!f.secret)
export const trails=filmRooms.filter(f=>f.secret)
export const trailWidth=2.25
// A tap can land on the continuation painted beyond a scene's walkable
// bounds. Route to a point just across the join, even on the return journey.
export function trailTap(player,x,z){
 if(!player)return null
 const room=roomAt(player.x,player.z)
 for(const f of trails){
  const leaving=room===f
  if(!leaving&&(room||!inPromenade(player.x,player.z)))continue
  const edge=leaving?roomZ+entranceDepth(f):alleyZ(f.gate[1])
  const centre=leaving?f.cx:f.gate[0],ahead=z-edge
  if(ahead<0||ahead>14)continue
  const bend=leaving?(f.id==='sirocco'?1:-1)*(9-forkSpan(150-ahead)):0
  if(Math.abs(x-centre-bend)>trailWidth+.18)continue
  return {x:centre+Math.min(1.8,Math.max(-1.8,x-centre-bend)),z:edge+.3,level:0}
 }
 return null
}
// The outdoor scenes run in their own local coordinates. Continue the path
// across the join with the same lateral offset, direction and remaining stride.
function followTrail(f,s,leaving){
 const x=leaving?f.gate[0]:f.cx,z=leaving?alleyZ(f.gate[1]):roomZ+entranceDepth(f)
 const sourceX=leaving?f.cx:f.gate[0],sourceZ=leaving?roomZ+entranceDepth(f):alleyZ(f.gate[1])
 return {x:x-(s.x-sourceX),z:z-Math.max(.001,s.z-sourceZ),level:0,yaw:(s.yaw??Math.PI)+Math.PI,bodyYaw:(s.bodyYaw??0)+Math.PI,trail:true}
}
export function filmTransfer(prev,s){
 const f=roomAt(s.x,s.z)
 if(f){
  const edge=roomZ+entranceDepth(f)
  if(f.secret)return Math.abs(s.x-f.cx)<=trailWidth&&prev.z<edge&&s.z>=edge?followTrail(f,s,true):null
  if(Math.abs(s.level)>.2)return null
  if(Math.abs(s.x-f.cx)<1.57&&prev.z<edge&&s.z>=edge)return depart(f)
 }else{
  for(const trail of trails){
   const edge=alleyZ(trail.gate[1])
   if(Math.abs(s.x-trail.gate[0])<=trailWidth&&prev.z<edge&&s.z>=edge)return followTrail(trail,s,false)
  }
  const g=gateAt(s)
  if(g&&atGate(prev.x,prev.z,g).depth>-.25&&atGate(s.x,s.z,g).depth<=-.25)return entry(g)
 }
 return null
}
export const forkSpan=z=>Math.max(0,Math.min(9,(z-136)*.8))
export function filmStreet(x,wz){
 const z=wz-alleyZ(0)
 if(z<70||z>153||x< -28||x>12)return undefined
 if(x>=-3.3&&(z<=90.2||z>=107.8&&z<128.1))return x< -2.2&&storefronts.some(f=>Math.abs(z-f.gate[1])<1.34)
 if(z<117)return undefined
 if(z<136)return Math.abs(x+8)<4.78
 const span=forkSpan(z)
 return z<150.75&&Math.abs(Math.abs(x+8)-span)<(trailWidth+Math.max(0,138-z)*1.4)
}
export const atExtension=(x,z)=>filmStreet(x,z)===true
