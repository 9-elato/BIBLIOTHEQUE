import {cafeX,cafeZ} from './cafeExpansion.js'
import {MEADOW_STAIRS} from './eastMeadowLayout.js'
export const COPY_DESK={x:-23.5,z:22.4,approach:{x:cafeX(-23.5),z:cafeZ(23.55),level:0},rect:[-24.65,-22.35,21.9,22.9]}
export const HERB_STATION={x:5.75,z:-15.7,approach:{x:4.7,z:-14.65,level:7.2}}
export const RAIN_REST={x:22.6,z:-15.9,level:0}
export const RAIN_BENCH={id:'rain-alcove-bench',label:'회랑 벽감 벤치',x:21.7,z:-17.65,entry:{x:21.7,z:-16.45},rect:[20.6,22.8,-18.1,-17.2]}
export const RAIN_TABLE={x:23.35,z:-17.45,rect:[22.95,23.75,-17.8,-17.1]}
export const QUIET_STATIONS=[
 {kind:'quiet-copy',label:'필사 · 편지 접고 봉인하기',...COPY_DESK.approach},
 {kind:'quiet-herb',label:'허브 향 카드 · 차 준비하기',...HERB_STATION.approach},
 {kind:'quiet-rain',label:'우산 접기 · 처마 아래 차와 빗소리',...RAIN_REST},
]
export const CORRIDOR_POSTS=[9.2,13.3,17.3,23.5].flatMap(x=>[-1,1].map(side=>({x:x===23.5&&side===-1?23.9:x,z:-15.9+side*1.36,y:Math.max(0,7.2*(20-x)/(20-8.15))})))
export function corridorRoofAt(x){return Math.max(0,7.2*(20-x)/(20-8.15))+3.15}
export function underRainCorridor(x,z){return (x>=MEADOW_STAIRS.to[0]&&x<=24&&Math.abs(z+15.9)<1.35)||(x>=20.45&&x<=23.95&&z>=-18.25&&z<-16.9)}
export function quietActionAt(p){if(Math.abs(p.level)<.12&&Math.hypot(p.x-RAIN_BENCH.entry.x,p.z-RAIN_BENCH.entry.z)<.88)return null;const s=QUIET_STATIONS.find(s=>Math.abs(s.level-p.level)<.12&&Math.hypot(s.x-p.x,s.z-p.z)<1.15);return s?{type:'quiet',kind:s.kind,label:s.label}:null}
export const QUIET_SOLIDS=[
 {id:'copy-desk',floor:0,rect:[cafeX(COPY_DESK.rect[0]),cafeX(COPY_DESK.rect[1]),cafeZ(COPY_DESK.rect[2]),cafeZ(COPY_DESK.rect[3])]},
 ...CORRIDOR_POSTS.filter(p=>p.y===0).map((p,i)=>({id:'rain-post-'+i,floor:0,rect:[p.x-.07,p.x+.07,p.z-.07,p.z+.07]})),
 {id:RAIN_BENCH.id,floor:0,rect:RAIN_BENCH.rect},
 {id:'rain-bench-back',floor:0,rect:[20.45,22.85,-18.22,-18.1]},
 {id:'rain-bench-cheek',floor:0,rect:[20.45,20.57,-18.1,-17.2]},
 {id:'rain-standing-table',floor:0,rect:RAIN_TABLE.rect},
 {id:'rain-umbrella-stand',floor:0,rect:[23.37,23.73,-14.83,-14.47]},
]
