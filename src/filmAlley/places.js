import {alleyZ} from '../alleyPlacement.js'

// Room centres are independent of the street. Existing street and factory IDs stay stable.
export const films=[
 {id:'bonbon',name:'Bonbon & Co.',film:'찰리와 초콜릿 공장',ink:'#f5cf83',paper:'#4d2823',mark:'candy',shop:'candy-shop',hours:['morning','noon','evening'],hint:'북카페 맞은편 사탕 간판 아래 작은 문으로 들어가세요.'},
 {id:'akari',name:'아카리 온천',film:'센과 치히로의 행방불명',ink:'#942f21',paper:'#ffe5bc',mark:'lantern',hours:['noon','evening','night'],hint:'붉은 등롱 아래 천을 지나 왼편 계단을 찾아보세요.',cx:620,w:20,d:26,gate:[-13,126],turn:Math.PI/2},
 {id:'mendls',name:'Mendl’s',film:'그랜드 부다페스트 호텔',ink:'#943c5b',paper:'#fce0e1',mark:'cake',hours:['morning','noon'],hint:'온천 맞은편 분홍색 호텔의 중앙 현관으로 들어가세요.',cx:790,w:22,d:26,gate:[-3,126],turn:-Math.PI/2},
 {id:'vesper',name:'달그늘 묘원',film:'유령신부',ink:'#dcdaf9',paper:'#2e294a',mark:'moon',secret:true,hint:'거리 끝에서 푸른 불씨가 떠 있는 철문을 지나세요.',cx:1000,w:42,d:54,gate:[-17,150],turn:Math.PI},
 {id:'sirocco',name:'바람의 분지',film:'듄',ink:'#6b301a',paper:'#f7cd90',mark:'sun',secret:true,hint:'거리 끝에서 모래빛 문을 지나 덤퍼의 진동을 따라가세요.',cx:1250,w:106,d:126,gate:[1,150],turn:Math.PI}
]
export const byFilm=Object.fromEntries(films.map(f=>[f.id,f]))
export const filmZone=zone=>films.find(f=>f.name===zone)
export const streetZone=zone=>['작은 골목','골목 산책길'].includes(zone)
export const filmRooms=films.filter(f=>f.gate)
export const roomZ=60
export const filmGround=[-30,14,alleyZ(113),alleyZ(159)]
export const inPromenade=(x,z)=>x>=-27&&x<=11&&z>=alleyZ(113)&&z<=alleyZ(152)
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
 ...filmRooms.map(f=>[f.id,f.secret?[f.cx,roomZ+f.d/2-3,0,0]:frontPoint(f,2.1)])
])
export const roomAt=(x,z)=>x>=600?filmRooms.find(f=>Math.abs(x-f.cx)<=f.w/2+1&&Math.abs(z-roomZ)<=f.d/2+1):undefined
export const entranceDepth=f=>f.d/2-1.05
export function atGate(x,z,f){
 const a=x-f.gate[0],b=z-alleyZ(f.gate[1])
 return {side:a*Math.cos(f.turn)-b*Math.sin(f.turn),depth:a*Math.sin(f.turn)+b*Math.cos(f.turn)}
}
export function gateAt(s){
 if(Math.abs(s.level)>.2||s.z<alleyZ(121)||s.x>10)return null
 return filmRooms.find(f=>{const {side,depth}=atGate(s.x,s.z,f);return Math.abs(side)<1.65&&depth>=-.8&&depth<2.85})
}
export function entry(f){return {x:f.cx,z:roomZ+f.d/2-3,level:0,yaw:0,bodyYaw:0}}
export function depart(f){
 const [x,z]=frontPoint(f,2.4)
 return {x,z,level:0,yaw:Math.PI-f.turn,bodyYaw:f.turn}
}
export function filmTransfer(prev,s){
 const f=roomAt(s.x,s.z)
 if(f){
  const edge=roomZ+entranceDepth(f)
  if(Math.abs(s.x-f.cx)<1.57&&prev.z<edge&&s.z>=edge)return depart(f)
 }else{
  const g=gateAt(s)
  if(g&&atGate(prev.x,prev.z,g).depth>-.25&&atGate(s.x,s.z,g).depth<=-.25)return entry(g)
 }
 return null
}
export const forkSpan=z=>Math.max(0,Math.min(9,(z-136)*.8))
export function filmStreet(x,wz){
 const z=wz-alleyZ(0)
 if(z<117||z>153||x< -28||x>12)return undefined
 if(z<136)return Math.abs(x+8)<4.78||Math.abs(x+8)<5.8&&Math.abs(z-126)<1.34
 const span=forkSpan(z)
 return z<150.75&&Math.abs(Math.abs(x+8)-span)<(z>149?1.35:2.25+Math.max(0,138-z)*1.4)
}
export const atExtension=(x,z)=>filmStreet(x,z)===true
