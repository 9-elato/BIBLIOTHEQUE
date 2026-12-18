import {WORLDS} from './between/plan.js'
import {ROOMS,ARCADE} from './arts/plan.js'
import {SPA_ROOMS,BATH_GARDEN} from './forestSpaLayout.js'
import {CINEMA_ROOM} from './cinemaRoomLayout.js'
import {alleyZ} from './alleyPlacement.js'
import {GREENHOUSE_REGIONS} from './greenhouseLayout.js'
import {SPRING_COURT,COURT_DOOR,COURT_DECK_OPENING,BASEMENT_BOUNDS,BASEMENT_PORTAL,SPRING_WALK_REGION,SPRING_OUTDOOR_REGION} from './basementLayout.js'
import {atticX,ATTIC_TERRACE_BOUNDS} from './atticLayout.js'
import {ATTIC_DOOR_Z,ROOF_REGIONS} from './atticAccess.js'
import {ALLEY_SHOPS,ALLEY_LANE,shopBounds} from './villageLayout.js'
import {cafeX,cafeZ,cinemaZ} from './cafeExpansion.js'

const room=(id,name,space,label,kind='room',extra={})=>({id,name,space,label,kind,...extra})
const opening=(from,to,type='open',side=1)=>({from,to,type,side})
const windowRun=(from,to)=>({from,to})

// A connection plan: furniture uses the scene's coordinates, while the ground
// floor's long east wing is compressed to keep the complete estate readable.
export const floorNames=['1층','2층','3층','지하','골목','2.5층']
export function floors(end,arts={},{found={}}={}){
 const discovered=Object.keys(WORLDS).filter(id=>found[id]).map((id,i)=>{
  const x=3+i%3*32,z=113+Math.floor(i/3)*12
  return room(id,WORLDS[id].name,[x,x+30,z,z+10],[x+15,z+5.85],id==='afternoon'?'deck':id==='yesterday'?'outdoor':'room',{discovered:true})
 })
 return [
 {bounds:[0,100,0,112+Math.ceil(discovered.length/3)*12],schematic:true,rooms:[
  room('eastmeadow','동쪽 잔디 들판',[48,94,5,47],[73,18],'outdoor'),
  room('raincorridor','지붕 있는 회랑',[65,86,31,42],[75.5,37.1],'covered'),
  room('meadow','잔디 동산',[22,86,98,109],[55,104],'outdoor'),
  room('alley','작은 골목으로',[3,20,88,106],[11.5,94],'outdoor'),
  room('estate','정원 산책로',[22,86,75,98],[53,83.4],'outdoor'),
  room('station','작은 정거장',[24,39,87,98],[31.5,92.5],'outdoor'),
  ...discovered,
  ...(found.shelter?[room('shelter','정거장 대합실',[22,39,79,86],[30.5,83.25],'covered',{discovered:true})]:[]),
  ...(found.lane?[room('lane','담쟁이 골목',[4,20,79,86],[12,83.25],'deck',{discovered:true})]:[]),
  ...(found.court?[room('court','정거장 정원',[4,20,69,77],[12,73.8],'outdoor',{discovered:true})]:[]),
  ...(found.arrow?[room('path','오솔길',[22,37,69,77],[29.5,73.8],'outdoor',{discovered:true})]:[]),
  room('lounge','벽난로 라운지',[8,28,47,67],[18,51.2]),
  room('veranda','바다 마루',[8,28,34,47],[18,37.5],'deck'),
  room('main','중앙 홀',[28,48,47,67],[38,51.2]),
  room('stacks','서가',[48,84,47,67],[66,51.2]),
  room('stacks','서가 확장',[84,94,40,74],null),
  room('vestibule','현관',[35,43,67,75],[39,71.8]),
  room('corridor','북쪽 복도',[35,43,32,47],[39,39]),
  room(null,'개인 작업실',[28,48,10,26],[38,13.5]),
  room(null,'향과 차의 방',[22,35,26,33],[28.5,28.4]),
  room('corridor','북쪽 복도',[35,43,26,32],null),
 ],doors:[
  ...discovered.map(({label:[x],space:[,,,z]})=>opening([x-1.35,z],[x+1.35,z],'swing')),
  opening([35,28.6],[35,31.2],'swing'),opening([37,26],[41,26],'double',-1),
  opening([37,47],[41,47]),opening([28,54],[28,60]),opening([48,54],[48,60]),
  opening([37,67],[41,67]),opening([37,75],[41,75],'double'),opening([94,53],[94,61]),
  opening([48,20],[48,24],'swing',-1),opening([23.5,47],[26.5,47],'swing',-1),
 ],windows:[
  ...[[31,36],[37,42],[43,46]].map(([a,b])=>windowRun([a,10],[b,10])),windowRun([28,15],[28,22]),
  windowRun([22,27.5],[22,31.5]),windowRun([24,33],[32,33]),
  ...[[10,15],[16,21],[22,26]].map(([a,b])=>windowRun([a,34],[b,34])),windowRun([8,37],[8,44]),
  windowRun([8,52],[8,57]),windowRun([8,60],[8,64]),
  ...[[10,15],[17,22],[24,26],[31,34],[44,46],[51,59],[62,70],[74,81]].map(([a,b])=>windowRun([a,67],[b,67])),
  ...[[51,59],[62,70],[74,81]].map(([a,b])=>windowRun([a,47],[b,47])),
  windowRun([94,43],[94,50]),windowRun([94,64],[94,71]),
 ],stairs:[{id:'hall',from:[30,0,53],to:[30,0,64.5],width:1.8},{id:'meadow',from:[51,0,36],to:[65,0,36],width:2.2}],
 links:[['stairs','중앙 계단'],['basementstairs','지하 계단'],['garden-west','서쪽 정원 벤치'],['garden-east','동쪽 정원 벤치']]},
 {bounds:[-19,28,-33,9],rooms:[
  ...GREENHOUSE_REGIONS.map((rect,i)=>room('greenhouse','실내 온실',i===0?[rect[0],rect[1],rect[2],-6.7]:rect,i===0?[0,-27.1]:null,'glass')),
  room('mezzanine','2층 갤러리',[-7.6,7.6,-6.7,-4.45],[-.5,-5.15]),
  room('grandStair','살롱 곡선 계단',[-7.6,7.6,4.9,6.7],[.5,6.08]),
  room('paintings','아트 갤러리',[5.3,7.6,-4.45,4.9],[6.47,-1.08]),
  room(null,'중앙 홀 상부',[-5.3,5.3,-4.45,4.9],[0,.1],'void'),
  room('reading','북바',[7.6,18.5,-6.4,6.4],[12.3,-3.5]),
  room('arcade','온실 회랑',ARCADE,[10.32,-8.81],'glass'),
  room('belvedere','유리 다리',[15.2,22.2,-10.45,-7.95],[18.7,-8.85],'glass'),
  room('raincorridor','지붕 있는 회랑',[8.55,26.5,-18.25,-14.4],[19.5,-15.6],'covered'),
 ],doors:[opening([-1.35,-6.7],[1.35,-6.7],'double',-1),opening([5.25,-10.22],[5.25,-8.08]),opening([15.2,-10.45],[15.2,-7.95]),opening([-1.35,6.7],[1.35,6.7]),opening([8.4,-16.9],[8.4,-14.9]),opening([7.6,-4.7],[7.6,4.7])],
 windows:[windowRun([-4.5,-30],[4.5,-30]),...[-27,-23,-19,-10].flatMap(z=>[windowRun([-5.25,z],[-5.25,z+2]),windowRun([5.25,z],[5.25,z+2])]),windowRun([18.5,-4.4],[18.5,3.7]),windowRun([9,6.4],[16.8,6.4])],
 links:[['stairs','중앙 계단'],['attic','다락 계단'],['eastmeadow','동쪽 잔디 들판']]},
 {bounds:[-26,-5,-11,16],rooms:[
  ...ROOF_REGIONS.map((rect,i)=>room('roofrest','서쪽 지붕 정원',rect,i===0?null:[-14.4,-8.5],'deck')),
  room('attic','다락방',[atticX(-19.8),-11.45,-6.62,6.35],[-16.1,-5.1]),
  room('terrace','별빛 테라스',ATTIC_TERRACE_BOUNDS,[-15.9,13.75],'deck'),
  room('tent','별빛 텐트 통로',[atticX(-19.3),atticX(-11.9),6.35,10.9],[-15.8,8.5],'covered'),
 ],doors:[opening([atticX(-19.3),6.35],[atticX(-11.9),6.35]),opening([-11.45,ATTIC_DOOR_Z-.84],[-11.45,ATTIC_DOOR_Z+.84],'swing',-1)],
 windows:[windowRun([atticX(-18.7),-6.62],[-12.5,-6.62]),windowRun([atticX(-19.8),-4.8],[atticX(-19.8),-1.3]),windowRun([atticX(-19.8),1.2],[atticX(-19.8),4.8])],
 links:[['atticbed','다락 데이베드'],['mezzanine','2층 갤러리']]},
 {bounds:[.8,30,-8,46.2],rooms:[
  room('basement','지하 숲 라운지',[BASEMENT_BOUNDS[0],BASEMENT_PORTAL.x,BASEMENT_BOUNDS[2],BASEMENT_BOUNDS[3]],[12.7,-1.7]),
  room('bathroom','숲 온천',[BASEMENT_PORTAL.x,BASEMENT_BOUNDS[1],BASEMENT_BOUNDS[2],6.2],[22,-6.0]),
  room('springcourt','사우나 휴게 공간',[2.2,14,6.5,8.5],[7.9,7.52]),
  room('springcourt','사우나 복도',[8.95,12.85,8.5,19.85],null),
  ...SPA_ROOMS.map(r=>room('spa-'+r.id,r.name,r.bounds,[5.575,(r.bounds[2]+r.bounds[3])/2])),
  room('spa-pool','온천 수영장',SPRING_WALK_REGION,[22.1,18.1],'deck'),
  room('spa-garden','숲 노천탕',BATH_GARDEN,[19,28.35],'deck'),
  room('spa-deck','온천 숲 데크',SPRING_OUTDOOR_REGION,[19,23.3],'deck'),
 ],doors:[opening([17.5,27],[20.5,27]),...SPA_ROOMS.map(r=>opening([8.95,r.door-1.05],[8.95,r.door+1.05])),opening([COURT_DOOR[0],6.5],[COURT_DOOR[1],6.5]),opening([14,COURT_DECK_OPENING[0]],[14,COURT_DECK_OPENING[1]]),opening([BASEMENT_PORTAL.x,-1.1],[BASEMENT_PORTAL.x,1]),opening([18.7,6.2],[25.2,6.2])],
 windows:[windowRun([26,-6.5],[26,6.2])],
 links:[['basementstairs','1층 중앙 홀']]},
 {bounds:[-39,9,alleyZ(55),alleyZ(119)],rooms:[
  room('alley','작은 골목',ALLEY_LANE,[-8,alleyZ(114.2)],'outdoor'),
  room('estate','도서관 산책길',[-12,-6,alleyZ(55),alleyZ(60)],[-9,alleyZ(57.2)],'outdoor'),
  room('cafe','북카페',[cafeX(-34),cafeX(-16),cafeZ(15),cafeZ(31)],[-25,alleyZ(78.2)]),
  room('cafe','북카페 영화관',[cafeX(-34),cafeX(-16),cafeZ(32),cafeZ(cinemaZ(CINEMA_ROOM.front+17))],[-25,alleyZ(96)]),
  room('cafe','북카페 테라스',[cafeX(-15.8),cafeX(-12.8),cafeZ(15),cafeZ(31)],null,'deck'),
  ...ALLEY_SHOPS.map(s=>room(s.id,s.name,shopBounds(s),[s.x,s.z-(s.kind==='pub'?2.8:2.7)])),
 ],doors:[
  opening([cafeX(-16),cafeZ(21)],[cafeX(-16),cafeZ(23.5)],'double',-1),
  opening([-10.5,alleyZ(60)],[-7.5,alleyZ(60)]),opening([-10.5,alleyZ(70)],[-7.5,alleyZ(70)]),
  ...ALLEY_SHOPS.filter(s=>s.kind!=='pub').map(s=>opening([-3,s.z-.95],[-3,s.z+.95],'swing',-1)),
 ],windows:[
  ...ALLEY_SHOPS.filter(s=>s.kind!=='pub').flatMap(s=>[-1,1].map(a=>windowRun([-3,s.z+a*2.45-.65],[-3,s.z+a*2.45+.65]))),
  ...[77,81,85,89].map(z=>windowRun([cafeX(-34),alleyZ(z)],[cafeX(-34),alleyZ(z+2)])),
 ],stairs:[],links:[['estate','개인도서관으로'],['alley','골목 입구']]},
 {bounds:[-8,45,-13,28],rooms:[
  room('salon',ROOMS.salon[0],ROOMS.salon[1],[1.5,17.45]),
  room('salon','아치 회랑',ROOMS.arches[1],null),
  room('ballet',ROOMS.ballet[0],ROOMS.ballet[1],[18,19.4]),
  room('movement','스튜디오 복도',ROOMS.passage[1],null),
  room('movement',ROOMS.movement[0],ROOMS.movement[1],[34.5,19.4]),
  room('belvedere',ROOMS.belvedere[0],ROOMS.belvedere[1],[23.88,-1.12]),
  room('belvedere',ROOMS.balcony[0],ROOMS.balcony[1],null),
  room('arcade','유리 다리',[15.2,22.2,-10.45,-7.95],[18.7,-8.84],'glass'),
  room('grandStair','살롱 곡선 계단',[-1.46,1.9,7.35,13.2],null),
  room('grandStair','중앙 홀 상부',[-4.25,4.25,4.1,7.35],[0,6.04],'deck'),
  ...(arts.visited?[room('atelier',ROOMS.atelier[0],[-4.3,8.8,-10.7,.8],[2.25,-5.1])]:[]),
  ...(arts.inside?[room('canvas',ROOMS.canvas[0],[30,41,-8,2],[35.5,-3],'glass')]:[]),
 ],doors:[opening([-1.38,13.2],[1.38,13.2]),opening([19.62,13.2],[23.24,13.2]),opening([22.2,-10.45],[22.2,-7.95]),...[8.5,12,24,27].map(x=>opening([x,17],[x,21]))],
 windows:[windowRun([-4.5,25.2],[7.5,25.2]),windowRun([13,25.2],[23,25.2]),windowRun([28,25.2],[41,25.2])],
 stairs:[{id:'salon',from:[.2,0,7.4],to:[.2,0,13.15],width:2.45}],links:[]},
]}

// Split at neighbouring room corners before removing seams inside a shared room.
// This keeps the greenhouse bays and the L-shaped book gallery as single spaces.
export function wallSegments(rooms){
 const solids=rooms.filter(r=>!['outdoor','covered','void'].includes(r.kind)),result=new Map()
 const inside=(rect,x,y)=>x>rect[0]&&x<rect[1]&&y>rect[2]&&y<rect[3]
 for(const room of solids){
  const [l,r,t,b]=room.space,group=solids.filter(other=>(other.id||other.name)===(room.id||room.name))
  for(const [axis,fixed,start,end] of [['h',t,l,r],['h',b,l,r],['v',l,t,b],['v',r,t,b]]){
   const cuts=[...new Set([start,end,...solids.flatMap(s=>axis==='h'?s.space.slice(0,2):s.space.slice(2,4)).filter(n=>n>start&&n<end)])].sort((a,b)=>a-b)
   for(let i=1;i<cuts.length;i++){
    const a=cuts[i-1],c=cuts[i],mid=(a+c)/2,epsilon=.00001
    const both=[-epsilon,epsilon].every(offset=>group.some(s=>inside(s.space,axis==='h'?mid:fixed+offset,axis==='h'?fixed+offset:mid)))
    if(both)continue
    const segment=axis==='h'?[[a,fixed],[c,fixed]]:[[fixed,a],[fixed,c]]
    result.set(segment.flat().map(n=>n.toFixed(5)).join(','),segment)
   }
  }
 }
 return [...result.values()]
}
