import {BASEMENT_HEIGHT as H,SPRING_POOL,SPRING_BATH} from './basementLayout.js'

// Keep the existing perimeter, stair, pool and courtyard entrances in place.
export const SPA_ONSEN={x:22.3,z:-3.45,rx:2.1,rz:2.25,radius:.48,barrier:[19.98,24.62,-5.92,-.98]}
export const SPA_BATH={id:'spa-forest-bath',label:'숲 전망 온천',level:H,height:-.28,turn:Math.PI/2,bathing:true,
 entry:{x:19.35,z:-3.45},anchor:{x:20.9,z:-3.45},rim:{x:20.05,z:-3.45,y:.22}}
export const SPA_ROOMS=[
 {id:'dry',name:'건식 사우나',bounds:[7.4,10.95,8.5,12.3],door:10.4,color:'#70513b',material:'wood'},
 {id:'steam',name:'습식 사우나',bounds:[7.4,10.95,12.3,16],door:14.15,color:'#d5c8b4',material:'stone'},
 {id:'clay',name:'황토 찜질방',bounds:[7.4,10.95,16,19.85],door:17.9,color:'#ba8866',material:'plaster'},
]
export const SPA_PARTITIONS=[
 ...[8.5,12.3,16].map(z=>({id:'spa-room-wall-'+z,rect:[7.4,10.95,z-.07,z+.07]})),
 ...SPA_ROOMS.flatMap(r=>[[r.bounds[2],r.door-.75],[r.door+.75,r.bounds[3]]].map(([a,b],i)=>({id:`spa-${r.id}-door-wall-${i}`,rect:[10.88,11.02,a,b]}))),
]
const seat=(id,label,x,z,turn,height=.55,extra={})=>({id,label,level:H,height,turn,anchor:{x,z},entry:{x:x+Math.sin(turn)*1.1,z:z+Math.cos(turn)*1.1},spa:true,...extra})
export const SPA_SEATS=[
 SPA_BATH,
 seat('spa-lounge-armchair','라운지 독서 안락의자',10.1,.1,0,.6),
 seat('spa-dry-bench','건식 사우나 벤치',8.12,10.4,Math.PI/2,.56,{canLie:true,lieTurn:0}),
 seat('spa-clay-mat','황토 찜질방 방석',8.65,17.9,Math.PI/2,.12,{canLie:true,lieTurn:Math.PI}),
 seat('spa-rest-bench','사우나 휴게 벤치',10.7,7.1,0,.54,{entry:{x:10.7,z:8.05}}),
 seat('spa-pool-lounger','수영장 선베드',16.7,14,Math.PI/2,.52,{canLie:true,posture:'lying',lieTurn:Math.PI}),
 seat('spa-deck-chair','숲 데크 의자',18.3,24,Math.PI,.55),
 seat('spa-deck-lounger','숲 데크 선베드',24.5,24,Math.PI/2,.54,{canLie:true,posture:'lying',lieTurn:Math.PI,entry:{x:22.7,z:24}}),
 seat('spa-garden-bench','숲 산책길 벤치',11.2,25.7,Math.PI/2,.55),
]
export const SPA_FIXTURES=[
 {id:'spa-lounge-armchair',rect:[9.45,10.75,-.55,.75]},
 {id:'spa-onsen',rect:SPA_ONSEN.barrier},
 {id:'spa-lockers',rect:[16.95,17.65,-5.9,-3.4]},
 {id:'spa-vanity',rect:[16.65,17.6,-2.9,-1.3]},
 {id:'spa-books',rect:[13.3,16.5,-6.55,-5.95]},
 {id:'spa-dry-bench',rect:[7.5,8.65,9,11.85]},
 {id:'spa-dry-upper-bench',rect:[7.5,10.8,11.65,12.2]},
 {id:'spa-dry-stove',rect:[9.9,10.7,9,9.8]},
 {id:'spa-steam-bench',rect:[7.5,8.65,12.7,15.65]},
 {id:'spa-rest-bench',rect:[10,11.4,6.65,7.55]},
 {id:'spa-refreshment',rect:[11.55,12.55,18.8,19.6]},
 {id:'spa-pool-lounger',rect:[16,17.4,12.6,15.4]},
 {id:'spa-pool-table',rect:[16.1,17.1,16,16.7]},
 {id:'spa-deck-chair',rect:[17.8,18.8,23.5,24.5]},
 {id:'spa-deck-table',rect:[19.6,20.8,23.2,24.4]},
 {id:'spa-deck-lounger',rect:[23.8,25.2,22.6,25.4]},
 {id:'spa-garden-bench',rect:[10.7,11.7,24.6,26.5]},
]
export const SPA_SOLIDS=[...SPA_PARTITIONS,...SPA_FIXTURES].map(s=>({...s,floor:H}))
export const SPA_STATIONS=[
 {id:'tea',name:'라운지 티 바',x:16.15,z:1.0},
 {id:'books',name:'문학과 여행 서가',x:14.7,z:-5.25},
 {id:'fire',name:'벽난로와 음악',x:9,z:1.8},
 {id:'art',name:'사계절 숲 풍경 액자',x:8.6,z:-1.8},
 {id:'dressing',name:'탈의실 · 파우더룸',x:15.9,z:-2.1},
 {id:'locker',name:'개인 사물함',x:16.1,z:-4.5},
 {id:'table',name:'라운지 커피 테이블',x:13,z:1.25},
 {id:'onsen',name:'숲 전망 온천',...SPA_BATH.entry},
 {id:'pool',name:'온천 수영장',...SPRING_BATH.entry},
 {id:'refreshment',name:'사우나 휴게 다과',x:12.05,z:18},
 {id:'deck',name:'숲 데크 테이블',x:20.2,z:22.4},
 {id:'settings',name:'숲 온천 시설 설정',x:18.8,z:.15},
]
export function spaActionAt(p){
 if(Math.abs(p.level-H)>.15)return null
 const station=SPA_STATIONS.find(s=>Math.hypot(p.x-s.x,p.z-s.z)<.86)
 return station?{type:'forestSpa',station:station.id,label:station.name+' 열기'}:null
}
export const SPA_ZONES=['지하 숲 라운지','숲 온천','건식 사우나','습식 사우나','황토 찜질방','사우나 휴게 공간','온천 수영장','온천 숲 데크']
export function spaZone(x,z){
 if(z>20.3)return '온천 숲 데크'
 if(x<14&&z>6.5)return SPA_ROOMS.find(r=>x<11.02&&z>=r.bounds[2]&&z<r.bounds[3])?.name||'사우나 휴게 공간'
 if(z>1.05&&x>18)return '온천 수영장'
 return x>17.8?'숲 온천':'지하 숲 라운지'
}
// Closed in-water loop, with the return to the original bathing anchor built in.
export function spaPoolPose(mode,t){
 const speed=mode==='swim'?.65:.28,a=t*speed,blend=Math.min(1,t/2)
 return {x:SPRING_BATH.anchor.x+(SPRING_POOL.x-.5-SPRING_BATH.anchor.x)*blend,
  z:SPRING_POOL.z+Math.sin(a)*4.7*blend,y:H+(mode==='swim'?-.02:-.58),
  rotation:Math.atan2(Math.sin(a)*.12,Math.cos(a)),amount:mode==='swim'?.08:0,
  recline:mode==='swim'?-Math.PI/2+.12:0,bathing:true,swimming:mode==='swim',walking:mode==='walk'}
}
