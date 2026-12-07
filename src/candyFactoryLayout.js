export const FACTORY_SIZE=[52,68,23]
export const FACTORY_PALETTE={cream:'#f4e5c9',pink:'#e8b9ca',mint:'#a9cfc0',butter:'#ead08c',cocoa:'#633e31',copper:'#b6774f',brass:'#c6a15b',ink:'#493745'}
export const FACTORY_STATIONS=[
 {id:'welcome',x:3.8,z:28,title:'과자 공장 안내',detail:'사탕 정원에서 시작하는 달콤한 산책'},
 {id:'production',x:-13.5,z:3,title:'초콜릿 생산 과정',detail:'구리 솥 → 몰드 → 금박 포장'},
 {id:'workshop',x:14,z:7,title:'나만의 사탕 상자 고르기',detail:'여섯 가지 과자를 골라 포장실로'},
 {id:'gallery',x:2.4,z:-13.8,title:'보석 사탕 진열실',detail:'유리병에 담긴 빛과 향'},
 {id:'gate',x:-9.7,z:-24,title:'황금 티켓의 문',detail:'상자 속 작은 초대장이 여는 비밀'},
 {id:'secret',x:-18,z:-24,title:'마법 과자 수집하기',detail:'시간과 계절이 바꾸는 작은 마법'},
 {id:'packing',x:18,z:-22,title:'사탕 상자 포장하기',detail:'상자 · 리본 · Bonbon & Co. 금박 인장'},
]
export const FACTORY_WORKBENCHES=[{id:'jelly',x:19,z:8,color:'#a9cfc0',label:'젤리 연구대'},{id:'toffee',x:19,z:0,color:'#e8b9ca',label:'캐러멜 · 토피'},{id:'lollipop',x:19,z:-8,color:'#ead08c',label:'막대사탕 작업대'}]
export const GALLERY_SHELVES=[-150,-110,-70,-30,30,70,110,150].map((degrees,i)=>{const a=degrees*Math.PI/180;return {id:'gallery-shelf-'+i,x:Math.sin(a)*8,z:-23+Math.cos(a)*8,turn:a,w:3.2,d:.7}})
// Centre aisle, crosswalks and the cookie bridge are intentionally kept clear.
export const FACTORY_SOLIDS=[
 {id:'copper-cauldron',x:-20,z:-7,w:5,d:5},
 {id:'conveyor',x:-19,z:4,w:3.4,d:10},
 {id:'production-glass',x:-11.6,z:-2,w:.08,d:21},
 {id:'coating-drum',x:23,z:16,w:3.2,d:3.2},
 ...FACTORY_WORKBENCHES.map(p=>({...p,w:5,d:3.4})),
 {id:'jewel-case',x:0,z:-23,w:4.4,d:4.4},
 ...GALLERY_SHELVES.map(p=>{const c=Math.abs(Math.cos(p.turn)),s=Math.abs(Math.sin(p.turn));return {...p,w:p.w*c+p.d*s,d:p.d*c+p.w*s}}),
 {id:'packing-counter',x:19,z:-28,w:10,d:2.2},
 {id:'packing-shelves',x:25,z:-26,w:.7,d:10},
 {id:'secret-back',x:-18.7,z:-32,w:14.4,d:.25},
 {id:'secret-front',x:-18.7,z:-16,w:14.4,d:.25},
 {id:'secret-side-a',x:-11.5,z:-18.75,w:.25,d:5.5},
 {id:'secret-side-b',x:-11.5,z:-29.25,w:.25,d:5.5},
 ...[-21.5,-15.5].flatMap(x=>[-29,-19].map(z=>({id:'magic-'+x+'-'+z,x,z,w:1.7,d:1.7}))),
 ...[-1,1].flatMap(a=>[14,23].map(z=>({id:'cotton-tree-'+a+'-'+z,x:a*6.5,z,w:.65,d:.65}))),
 ...[-1,1].flatMap(a=>[12,16,21,25].map(z=>({id:'promenade-lollipop-'+a+'-'+z,x:a*4.6,z,w:.12,d:.12}))),
]
export const SECRET_GATE={x:-11.5,z:-24,w:.25,d:5}
export const FACTORY_RETURN={x:24.6,z:-18.5}
export function factorySolidContains(x,z,r=.23){return FACTORY_SOLIDS.some(p=>Math.abs(x-p.x)<p.w/2+r&&Math.abs(z-p.z)<p.d/2+r)}
export function secretGateBlocks(x,z,unlocked,r=.23){return unlocked?[-1,1].some(a=>Math.abs(x-(SECRET_GATE.x-1.25))<1.25+r&&Math.abs(z-(SECRET_GATE.z+a*2.5))<.10+r):Math.abs(x-SECRET_GATE.x)<SECRET_GATE.w/2+r&&Math.abs(z-SECRET_GATE.z)<SECRET_GATE.d/2+r}
export function factoryStationAt(x,z){return FACTORY_STATIONS.map(p=>({...p,distance:Math.hypot(x-p.x,z-p.z)})).filter(p=>p.distance<2.8).sort((a,b)=>a.distance-b.distance)[0]||null}
export function factoryZoneAt(x,z){return x< -11.5&&z< -16?'secret':x>11&&z< -15?'packing':z< -13?'gallery':x< -11?'production':x>11?'workshop':'garden'}
export const CANDY_PIPE_PATHS=[
 [[-20,3.2,-7],[-20,9,-7],[-20,11,2],[-12,11,8],[0,11,8],[12,11,8],[19,9,8],[19,3.3,8]],
 [[19,3,0],[23,7,0],[23,12,-11],[12,12,-17],[0,12,-23],[0,5,-23]],
 [[0,5,-23],[0,14,-28],[12,14,-28],[19,10,-28],[19,3,-28]],
 [[-23,3,17],[-23,13,17],[-12,14,23],[0,13,23],[12,14,23],[23,13,17],[23,3,17]],
]
