import {plantsUp,plantsDown} from '../conservatory/plan.js'
// Metres in the same coordinate system as the main gallery and conservatory.
export const UPPER=7.2, LOFT=11.15
export const ARCADE=[5.2,15.2,-10.8,-7.55]
export const ROOMS={
 salon:['데뷔탕트 살롱',[-5.5,8.5,13.2,25.2]],
 arches:['아치 회랑',[8.5,12,17,21]],
 ballet:['발레 연습실',[12,24,13.2,25.2]],
 passage:['스튜디오 복도',[24,27,17,21]],
 movement:['멀티 스포츠 스튜디오',[27,42,13.2,25.2]],
 belvedere:['중층 갤러리',[22.2,25.5,-10.8,11]],
 balcony:['중층 갤러리',[19.3,25.5,11,13.2]],
 atelier:['초현실주의 아틀리에',[-20,-8,-26,-13]],
 canvas:['그림 속 정원',[-34,-24,-26,-15]],
}
export const ARTS_SPOTS={
 conservatory:[0,-9.4,UPPER,0], arcade:[7,-9.15,UPPER,Math.PI/2],
 paintings:[6.18,-2.75,UPPER,Math.PI/2], grandStair:[0,5.95,UPPER,Math.PI],
 salon:[1.5,19.35,LOFT,Math.PI], ballet:[18,20,LOFT,0], movement:[31,19,LOFT,Math.PI/2],
 belvedere:[23.7,-9.2,LOFT,Math.PI], atelier:[-14,-15,LOFT,0], canvas:[-29,-17,LOFT,0],
 glassReturn:[0,-27.4,UPPER,Math.PI], frameReturn:[-17.8,-21.5,LOFT,Math.PI/2],
}
// The notebook offers only adjacent rooms. Plot a walk to the same landings
// used by the map, with collisions checked by the regular click navigator.
export const WALK_LINKS={
 '실내 온실':['arcade'],'온실 회랑':['conservatory','belvedere'],'유리 다리':['arcade','belvedere'],
 '중층 갤러리':['arcade','ballet'],'중앙 홀 상부':['salon'],'살롱 곡선 계단':['grandStair','salon'],
 '데뷔탕트 살롱':['grandStair','ballet'],'아치 회랑':['salon','ballet'],
 '발레 연습실':['salon','belvedere','movement'],'스튜디오 복도':['ballet','movement'],'멀티 스포츠 스튜디오':['ballet'],
}
export function walkDestination(id){
 const [x,z,level]=ARTS_SPOTS[id]
 return {x,z,level}
}

export const UPPER_ZONES=[...plantsDown,'북바','실내 온실','2층 갤러리','아트 갤러리','온실 회랑','중앙 홀 상부']
export const LOFT_ZONES=[...plantsUp,...new Set(Object.values(ROOMS).map(([name])=>name)),'살롱 곡선 계단','유리 다리']
export const artsZone=name=>UPPER_ZONES.includes(name)||LOFT_ZONES.includes(name)
export const inBounds=(x,z,[l,r,b,f])=>x>=l&&x<=r&&z>=b&&z<=f
export const stairCenter=t=>.83*Math.sin(Math.PI*t)**2
export const stairZ=t=>7.35+5.85*t
export const bridgeX=t=>15.2+7*t
export const rise=t=>UPPER+(LOFT-UPPER)*t
const regions=Object.values(ROOMS).map(([,rect])=>rect)
const artSupport=(x,z)=>{
 if(z>7.35&&z<13.2&&Math.abs(x-stairCenter((z-7.35)/5.85))<=1.32)return true
 if(x>15.2&&x<22.2&&Math.abs(z+9.2)<=1.25)return true
 if(z>6.48&&z<=7.35&&Math.abs(x)<=1.32)return true
 return inBounds(x,z,ARCADE)||regions.some(bounds=>inBounds(x,z,bounds))
}
const rim=[[0,0],[.25,0],[-.25,0],[0,.25],[0,-.25]]
// Test the full footprint across both ends of the two rises. Neither rise
// participates in the ground floor or attic stair collision pass.
export function artsHeight(x,z,last){
 if(last<UPPER-.18||last>LOFT+.18)return null
 let h
 if(z>=6.48&&z<13.2&&Math.abs(x)<2.2)h=rise(Math.max(0,(z-7.35)/5.85))
 else if(inBounds(x,z,ARCADE))h=UPPER
 else if(x>=15.2&&x<22.2&&Math.abs(z+9.2)<1.25)h=rise((x-15.2)/7)
 else if(Math.abs(last-LOFT)<.18&&regions.some(bounds=>inBounds(x,z,bounds)))h=LOFT
 if(h===undefined||Math.abs(last-h)>.18)return null
 if(!rim.every(([dx,dz])=>artSupport(x+dx,z+dz)||(h===UPPER&&(
   (z+dz<=6.7&&Math.abs(x+dx)<1.32)||(x+dx<=5.25&&Math.abs(z+dz+9.15)<1.07)
 ))))return null
 return h
}
export function artsFloorName(x,z,y){
 if(y<UPPER-.1)return null
 if(Math.abs(y-LOFT)<.12){
  for(const [name,bounds] of Object.values(ROOMS))if(inBounds(x,z,bounds))return name
 }
 if(Math.abs(x)<2.3&&z>=6.72&&z<13.2)return '살롱 곡선 계단'
 if(x>15.2&&x<22.2&&Math.abs(z+9.2)<1.26)return '유리 다리'
 if(Math.abs(y-UPPER)<.12){
  if(inBounds(x,z,ARCADE))return '온실 회랑'
  if(x>=5.3&&x<7.55&&Math.abs(z)<4.85)return '아트 갤러리'
  if(Math.abs(x)<5.3&&z>4.6&&z<6.72)return '중앙 홀 상부'
 }
 return null
}
export const ART_SEATS=[
 ['arcade-seat','온실 회랑 전망 벤치',12.8,-7.99,Math.PI,UPPER],
 ['salon-seat','살롱 장미 소파',-4.5,19,Math.PI/2,LOFT],
 ['salon-chaise','살롱 창가 의자',5.9,23.9,Math.PI,LOFT],
 ['ballet-seat','발레실 리본 의자',14.35,24,Math.PI,LOFT],
 ['movement-seat','운동 후 휴식 벤치',39.7,24.3,Math.PI,LOFT],
 ['atelier-seat','아틀리에 기울어진 의자',-10,-16,Math.PI,LOFT],
]
export const TABLE_POSITIONS=[[-3.8,16.65],[-3.8,21.35],[3.95,23.65]]
export const SLOTS=[
 ['rehearsal','인상주의 벽',6.98,-3.05,-Math.PI/2],
 ['meridian','초현실주의 벽',6.98,2.43,-Math.PI/2],
 ['portrait','홀 남서쪽',-3.65,7.09,Math.PI],
 ['basin','홀 남동쪽',3.65,7.09,Math.PI],
 ['willow','회랑 풍경화',8.1,-7.72,Math.PI],
 ['herbarium','회랑 세밀화',10.4,-7.72,Math.PI],
 ['nocturne','중층 북쪽',25.33,-4,-Math.PI/2,LOFT],
 ['shell','중층 남쪽',25.33,4,-Math.PI/2,LOFT],
]
export const COURSES=[
 {name:'이끼 능선',color:'#bdcf78',route:[0,1,0,1,2,1]},
 {name:'장밋빛 첨탑',color:'#e39b86',route:[2,1,2,1,0,1,2,1]},
]
export const STATIONS=[
 ['pair','책과 음료 고르기',14.05,-4.72,UPPER],
 ['music','살롱 축음기',5.8,14.85],['dance','왈츠 추기',1.5,19],
 ['wardrobe','의상과 장신구',-3.52,14.95],
 ['barre','거울 앞 발레 연습',17.5,15.72],['scores','무용 서가',13.3,15.3],
 ['yoga','숲을 바라보는 요가',29.5,22.35],['pilates','리포머 필라테스',34.7,22.35],
 ['weights','아령 운동',29.8,15.75],['stretch','스트레칭',34.7,15.75],['climb','실내 암벽 코스',39.45,15.05],
 ['glass','숨은 유리문',0,-29,UPPER],['leave','온실로 돌아가기',-14,-14.1],
 ['folio','공중 서가',-10.2,-21],['clock','시간의 꽃',-14,-23.55],
 ['frame','그림 속으로',-18.6,-21.5],['back','아틀리에로',-29,-16.2],
 ['moon','달의 서랍',-10.2,-24.5],['door','거울 틈의 문',-17.9,-15.1],
 ...SLOTS.map(([,label,x,z,turn,level=UPPER],i)=>['art-'+i,label+' 감상',x+Math.sin(turn)*.83,z+Math.cos(turn)*.83,level]),
].map(([id,label,x,z,level=LOFT])=>({id,label,x,z,level}))
export const station=id=>STATIONS.find(s=>s.id===id)
export const markerVisible=(x,z)=>Math.hypot(x+17.9,z+15.1)<1.28
export function nearestStation(p,{unlocked=false,night=false}={}){
 let result=null,best=1.38
 for(const s of STATIONS){
  if(Math.abs(s.level-p.level)>.1||s.id==='glass'&&!unlocked||s.id==='moon'&&!night||s.id==='door'&&!markerVisible(p.x,p.z))continue
  const d=Math.hypot(s.x-p.x,s.z-p.z)
  if(d<best){best=d;result=s}
 }
 return result
}
const solid=(id,x,z,w,d,floor=LOFT)=>({id:'arts-'+id,rect:[x-w/2,x+w/2,z-d/2,z+d/2],floor})
export const ART_SOLIDS=[
 solid('ballet-wall',23.87,13.2,1.36,.2),solid('ballet-return',19.51,13.2,.18,.2),
 ...[-5.65,5.65].map(x=>solid('pedestal-'+x,x,6.29,.64,.6,UPPER)),
 ...ART_SEATS.map(([id,,x,z,turn,floor])=>solid(id,x,z,turn===Math.PI/2?.85:id.includes('seat')&&!id.startsWith('ballet')&&!id.startsWith('atelier')?2.3:.85,turn===Math.PI/2?2.65:.79,floor)),
 solid('window',5.35,-7.58,.2,.98,UPPER),solid('window2',5.35,-10.53,.2,.6,UPPER),
 solid('wardrobe',-4.72,14.35,1,1.65),solid('gramophone',5.85,13.85,1.25,.84),
 solid('scores',12.52,15.25,.85,2.55),solid('barre',16.82,14.05,5.52,.45),
 solid('rack',29.8,13.95,3,.9),solid('reformer',34.7,23.72,2.8,.92),
 solid('rock',39.45,13.8,4.8,1),solid('studio-shelf',-8.65,-21,1.1,4.8),
 solid('desk',-10.3,-18.6,2.35,1.16),solid('clock',-14,-25,2,.95),
 solid('islet',-29,-22,3.8,2.5),
]
