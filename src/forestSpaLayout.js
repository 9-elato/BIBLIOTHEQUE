import {BASEMENT_HEIGHT as H,SPRING_POOL,SPRING_BATH,SPRING_BENCH_TOP} from './basementLayout.js'

import {bathFootprint,groves} from './spaGardenPlan.js'
import {groveZone,groveZones} from './whisperGarden.js'
export {BATH_GARDEN} from './spaGardenPlan.js'

// Keep the original stair and interior pool. The west wing expands below grade.
export const SPA_ONSEN={x:22.3,z:-3.45,rx:2.1,rz:2.25,round:true,radius:2.1,tint:"#73b9b1",barrier:[19.98,24.62,-5.92,-.98]}
export const SPA_BATH={id:'spa-forest-bath',label:'숲 전망 온천',level:H,height:SPRING_BENCH_TOP,turn:Math.PI/2,bathing:true,
 entry:{x:19.35,z:-3.45},anchor:{x:20.9,z:-3.45},rim:{x:20.05,z:-3.45,y:.22}}
// Stone paths from the original deck to five individual open-air baths.
export const GARDEN_BATHS=[
 ['brook','이끼 폭포탕','덩굴이 늘어진 이끼 바위 아래로 폭포가 떨어지고 물안개가 피어오릅니다.','#67b9b6','#827f70','#c5e0ce',.55],
 ['milk','우윳빛 온천','백자 연꽃등 두 송이가 우윳빛 수면을 비춥니다.','#f4eee2','#e3dac8','#fff3cf',1],
 ['herb','허브 온천','보랏빛 허브 사이로 대나무 물줄기가 잎을 밀어냅니다.','#adc597','#8b9678','#d5e6ad',.65],
 ['bloom','꽃잎 온천','물가로 휜 꽃가지 아래에 연분홍 꽃잎이 떠다닙니다.','#edbcb4','#e4d5c4','#ffcab8',.75],
 ['dusk','노을 온천','금빛 억새 사이에 걸린 둥근 해가 저녁까지 물가를 밝힙니다.','#e6b36f','#ae8665','#ffb66b',.85],
].map(([id,name,note,tint,stone,light,mist])=>{
 const site=bathFootprint(id),{x,z,rz}=site
 const seat={id:'spa-bath-'+id,label:name,level:H,height:SPRING_BENCH_TOP,turn:0,bathing:true,
  entry:{x,z:z-rz-1.13},rim:{x,z:z-rz-.17,y:.23},anchor:{x,z:z-rz+1.02}}
 return {id,name,note,tint,stone,light,mist,...site,seat}
})
export const spaBathAt=id=>id==='pool'?SPRING_BATH:id==='onsen'?SPA_BATH:GARDEN_BATHS.find(b=>b.id===id)?.seat
export const SPA_ROOMS=[
 {id:'dry',name:'건식 사우나',bounds:[-3.3,8.95,8.5,12.3],door:10.4,temperature:78,color:'#bc9162',material:'wood'},
 {id:'steam',name:'습식 사우나',bounds:[-3.3,8.95,12.3,16],door:14.15,temperature:45,color:'#d5c8b4',material:'stone'},
 {id:'clay',name:'황토 찜질방',bounds:[-3.3,8.95,16,19.85],door:17.9,temperature:55,color:'#ba8866',material:'plaster'},
]
export const SPA_PARTITIONS=[
 ...[8.5,12.3,16].map(z=>({id:'spa-room-wall-'+z,rect:[-3.3,8.95,z-.07,z+.07]})),
 ...SPA_ROOMS.flatMap(r=>[[r.bounds[2],r.door-1.05],[r.door+1.05,r.bounds[3]]].map(([a,b],i)=>({id:`spa-${r.id}-door-wall-${i}`,rect:[8.88,9.02,a,b]}))),
]
const seat=(id,label,x,z,turn,height=.55,extra={})=>({id,label,level:H,height,turn,anchor:{x,z},entry:{x:x+Math.sin(turn)*1.1,z:z+Math.cos(turn)*1.1},spa:true,...extra})
export const SPA_SEATS=[
 SPA_BATH,
 seat('spa-lounge-armchair','라운지 독서 안락의자',10.1,.1,0,.6),
 seat('spa-dry-bench','건식 사우나 벤치',-2.51,10.4,Math.PI/2,.56,{canLie:true,lieTurn:0}),
 seat('spa-clay-mat','황토 찜질방 방석',1.78,17.9,Math.PI/2,.12,{canLie:true,lieTurn:Math.PI}),
 seat('spa-rest-bench','사우나 휴게 벤치',10.7,7.1,0,.54,{entry:{x:10.7,z:8.05}}),
 seat('spa-pool-lounger','수영장 선베드',16.7,14,Math.PI/2,.52,{canLie:true,posture:'lying',lieTurn:Math.PI}),
 seat('spa-deck-chair','숲 데크 의자',18.3,24,Math.PI,.55),
 seat('spa-deck-lounger','숲 데크 선베드',24.5,24,Math.PI/2,.54,{canLie:true,posture:'lying',lieTurn:Math.PI,entry:{x:22.7,z:24}}),
 seat('spa-garden-bench','숲 산책길 벤치',11.2,25.7,Math.PI/2,.55),
 ...GARDEN_BATHS.map(b=>b.seat),
 seat('spa-dry-upper','건식 사우나 윗단',-.58,11.84,Math.PI,1.02,{entry:{x:-.51,z:10.94}}),
 seat('spa-steam-end','습식 사우나 등받이',-2.51,15.06,Math.PI/2,.56),
 seat('spa-powder-stool','파우더룸 의자',16.15,-2.82,Math.PI/2,.55,{entry:{x:15.14,z:-2.82}}),
 seat('spa-pavilion','숲 정자 의자',13.45,23.3,Math.PI,.53),
]
export const SPA_FIXTURES=[
 ...GARDEN_BATHS.map(b=>({id:b.seat.id,rect:b.barrier,shore:b})),
 ...GARDEN_BATHS.flatMap(({id,x,z,rz})=>[
  {id:'spa-sign-'+id,rect:[x-1.87,x-.87,z-rz-.93,z-rz-.36]},
  {id:'spa-lamp-'+id,rect:[x+1.12,x+1.54,z-rz-.9,z-rz-.46]},
  {id:'spa-far-lamp-'+id,rect:[x-1.12,x-.6,z+rz+.27,z+rz+.81]},
 ]),
 ...groves.map(([x,z,r],i)=>({id:'spa-grove-'+i,rect:[x-r,x+r,z-r,z+r]})),
 ...[[5,17.5],[20.5,28]].map(([l,r],i)=>({id:'spa-planter-'+i,rect:[l,r,27,27.55]})),
 {id:'spa-stone-bank',rect:[5,24.65,44.26,45]},
 {id:'spa-pavilion',rect:[12.86,14.04,22.86,23.74]},
 {id:'spa-fridge',rect:[16.91,17.68,3.05,4.15]},
 {id:'spa-linen',rect:[7.46,8.12,4.75,5.81]},
 {id:'spa-deck-linen',rect:[27.19,27.79,20.98,22.01]},
 {id:'spa-tea-tray',rect:[11.58,12.49,6.74,7.51]},
 {id:'spa-pool-linen',rect:[14.25,14.88,11.92,13.65]},
 {id:'spa-lounge-armchair',rect:[9.45,10.75,-.55,.75]},
 {id:'spa-onsen',rect:SPA_ONSEN.barrier},
 {id:'spa-lockers',rect:[16.95,17.65,-5.9,-3.4]},
 {id:'spa-vanity',rect:[16.65,17.6,-3.3,-1.12]},
 {id:'spa-powder-stool',rect:[15.86,16.44,-3.12,-2.52]},
 {id:'spa-books',rect:[13.3,16.5,-6.55,-5.95]},
 {id:'spa-dry-bench',rect:[-3.15,-1.91,9,11.85]},
 {id:'spa-dry-upper-bench',rect:[-3.15,.93,11.53,12.22]},
 {id:'spa-dry-stove',rect:[6.84,8.19,8.75,9.8]},
 {id:'spa-steam-bench',rect:[-3.15,-1.91,12.7,15.65]},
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
 ...GARDEN_BATHS.map(({id,name,seat})=>({id,name,...seat.entry})),
 {id:'fridge',name:'라운지 냉장고',x:16.64,z:3.54},
 {id:'linen',name:'수건과 가운',x:8.88,z:5.3},
 {id:'deckLinen',name:'데크 수건장',x:26.39,z:21.43},
 {id:'snacks',name:'사우나 휴게 다과',x:12.03,z:8.09},
 {id:'towels',name:'수영장 수건장',x:15.63,z:12.36},
 {id:'hourglass',name:'편백 사우나 모래시계',x:5.18,z:9.22},
 {id:'glass',name:'김 서린 유리창',x:5.62,z:13.1},
 {id:'poolside',name:'수영장 휴식 테이블',x:17.74,z:16.44},
 {id:'tea',name:'라운지 티 바',x:16.15,z:1.0},
 {id:'books',name:'문학과 여행 서가',x:14.7,z:-5.25},
 {id:'fire',name:'벽난로와 음악',x:9,z:1.8},
 {id:'art',name:'사계절 숲 풍경 액자',x:8.6,z:-1.8},
 {id:'dressing',name:'탈의실 · 파우더룸',x:15.9,z:-1.69},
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
 let station,best=.86
 for(const item of SPA_STATIONS){
  const distance=Math.hypot(p.x-item.x,p.z-item.z)
  if(distance<best){station=item;best=distance}
 }
 return station?{type:'forestSpa',station:station.id,label:station.name+' 열기'}:null
}
export const SPA_ZONES=['지하 숲 라운지','숲 온천','건식 사우나','습식 사우나','황토 찜질방','사우나 휴게 공간','온천 수영장','온천 숲 데크','숲 노천탕',...groveZones]
export function spaZone(x,z){
 if(z>=45)return groveZone(z)
 if(z>=27)return '숲 노천탕'
 if(z>20.3)return '온천 숲 데크'
 if(x<14&&z>6.5)return SPA_ROOMS.find(r=>x<9.02&&z>=r.bounds[2]&&z<r.bounds[3])?.name||'사우나 휴게 공간'
 if(z>1.05&&x>18)return '온천 수영장'
 return x>17.8?'숲 온천':'지하 숲 라운지'
}
// Closed in-water loop, with the return to the original bathing anchor built in.
export function spaPoolPose(mode,t){
 if(mode==='float')return {x:SPRING_POOL.x,z:SPRING_POOL.z+Math.sin(t*.32)*.55,y:H+.04+Math.sin(t*1.25)*.022,rotation:Math.PI,amount:.05,recline:Math.PI/2,bathing:true,floating:true}
 const speed=mode==='swim'?.65:.28,a=t*speed,blend=Math.min(1,t/2)
 return {x:SPRING_BATH.anchor.x+(SPRING_POOL.x-.5-SPRING_BATH.anchor.x)*blend,
  z:SPRING_POOL.z+Math.sin(a)*4.7*blend,y:H+(mode==='swim'?-.02:-.58),
  rotation:Math.atan2(Math.sin(a)*.12,Math.cos(a)),amount:mode==='swim'?.08:0,
  recline:mode==='swim'?-Math.PI/2+.12:0,bathing:true,swimming:mode==='swim',walking:mode==='walk'}
}
