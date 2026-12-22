export const FACTORY_SIZE=[52,68,23]
export const FACTORY_PALETTE={cream:'#f4e5c9',pink:'#e8b9ca',mint:'#a9cfc0',butter:'#ead08c',cocoa:'#633e31',copper:'#b6774f',brass:'#c6a15b',ink:'#493745'}
export const CHOCOLATE_DOCK={id:'cruise',x:7.7,z:7.62,title:'초콜릿 강 유람선 타기',detail:'폭포와 물레 사이를 한 바퀴'}
export const FACTORY_STATIONS=[
 CHOCOLATE_DOCK,
 {id:'welcome',x:3.8,z:28,title:'과자 공장 안내',detail:'나선 계단 · 강변 · 보석 회랑'},
 {id:'production',x:-13.5,z:9.2,title:'카카오 수로',detail:'솥 · 교반기 · 당의 드럼'},
 {id:'workshop',x:14.28,z:9.42,title:'사탕 제조실',detail:'배합 · 성형 · 냉각'},
 {id:'gardener',x:4.4,z:8.1,title:'정원사와 이야기하기',detail:'젤리 온실'},
 {id:'gallery',x:2.4,z:-13.42,title:'보석 사탕 진열실',detail:'유리병에 담긴 빛과 향'},
 {id:'gate',x:-9.7,z:-24,title:'황동 책등 살피기',detail:'기억의 색인'},
 {id:'secret',x:-17.6,z:-24,title:'비밀 창고',detail:'잊힌 과자와 오래된 레시피'},
 {id:'packing',x:18,z:-20.91,title:'사탕 상자 포장하기',detail:'상자 · 리본 · Bonbon & Co. 금박 인장'},
]
export const FACTORY_WORKBENCHES=[{id:'jelly',x:18.94,z:9.42,color:'#a9cfc0',label:'젤리 연구대'},{id:'toffee',x:23,z:9.42,color:'#e8b9ca',label:'캐러멜 · 토피'},{id:'lollipop',x:18.94,z:-9.42,color:'#ead08c',label:'막대사탕 작업대'}]
export const GALLERY_SHELVES=[-150,-110,-70,-30,30,70,110,150].map((degrees,i)=>{const a=degrees*Math.PI/180;return {id:'gallery-shelf-'+i,x:Math.sin(a)*8,z:-23+Math.cos(a)*8,turn:a,w:3.2,d:.7}})
// Centre aisle, crosswalks and the cookie bridge are intentionally kept clear.
export const FACTORY_SOLIDS=[
 {id:'fountain',x:0,z:21,w:4.75,d:4.75},
 ...[-1,1].flatMap(a=>[
  ...[3.72,11.38,18.63].map(x=>({id:'column'+a*x,x:a*x,z:13.3,w:.69,d:.69})),
  {id:'side-cabinet'+a,x:a*24.93,z:24,w:1.4,d:10.9},
  {id:'side-display'+a,x:a*22.7,z:30.1,w:4.86,d:4.9},
 ]),
 {id:'stair-pillar',x:10,z:22,w:1.3,d:1.3},
 {id:'rain-spout',x:-24,z:0.45,w:3.7,d:7.4},
 ...[-1,1].flatMap(a=>[
  {id:'jars'+a,x:a*7.5,z:13.3,w:7.46,d:1.45},
  {id:'wall'+a,x:a*22,z:13.3,w:7.4,d:1.4},
  {id:'jars-back'+a,x:a*8,z:33,w:9.86,d:1.4},
 ]),
 {id:'mixing-bowl',x:16.05,z:9.47,w:.9,d:.89},
 {id:'ribbon-desk',x:18.62,z:-22.67,w:1.86,d:.73},
 {id:'tasting-cart',x:-2.7,z:26,w:1.87,d:1.88},
 {id:'copper-cauldron',x:-20,z:-10,w:5,d:5},
 {id:'conveyor',x:-20.6,z:9.71,w:10,d:3.4},
 {id:'production-glass',x:-20.6,z:7.63,w:10,d:.08},
 {id:'coating-drum',x:22,z:-11.8,w:3.2,d:3.2},
 ...FACTORY_WORKBENCHES.map(p=>({...p,w:3.6,d:4.93})),
 {id:'ledger',x:-19.87,z:-24.7,w:1.96,d:1.14},
 {id:'bottle',x:2.55,z:-15.22,w:1.06,d:1.06},
 {id:'jewel-case',x:0,z:-23,w:4.4,d:4.4},
 ...GALLERY_SHELVES.map(p=>{const c=Math.abs(Math.cos(p.turn)),s=Math.abs(Math.sin(p.turn));return {...p,w:p.w*c+p.d*s,d:p.d*c+p.w*s}}),
 {id:'showcase',x:14.35,z:-23,w:2.55,d:2.55},
 {id:'packing-counter',x:19,z:-28,w:10,d:2.2},
 {id:'atelier-wall',x:18,z:-31.3,w:11.47,d:.52},
 {id:'packing-shelves',x:25,z:-26,w:.7,d:10},
 {id:'secret-back',x:-18.7,z:-32,w:14.4,d:.25},
 {id:'secret-front',x:-18.7,z:-16,w:14.4,d:.25},
 {id:'secret-side-a',x:-11.5,z:-18.75,w:.25,d:5.5},
 {id:'secret-side-b',x:-11.5,z:-29.25,w:.25,d:5.5},
 ...[-21.5,-15.5].flatMap(x=>[-29,-19].map(z=>({id:'magic-'+x+'-'+z,x,z,w:1.7,d:1.7}))),
]
export const SECRET_GATE={x:-11.5,z:-24,w:.25,d:5}
export const FACTORY_RETURN={x:24.6,z:-18.5}
export function factorySolidContains(x,z,r=.23){return FACTORY_SOLIDS.some(p=>Math.abs(x-p.x)<p.w/2+r&&Math.abs(z-p.z)<p.d/2+r)}
export function secretGateBlocks(x,z,unlocked,r=.23){return unlocked?[-1,1].some(a=>Math.abs(x-(SECRET_GATE.x-1.25))<1.25+r&&Math.abs(z-(SECRET_GATE.z+a*2.5))<.10+r):Math.abs(x-SECRET_GATE.x)<SECRET_GATE.w/2+r&&Math.abs(z-SECRET_GATE.z)<SECRET_GATE.d/2+r}
export function factoryStationAt(x,z){return FACTORY_STATIONS.map(p=>({...p,distance:Math.hypot(x-p.x,z-p.z)})).filter(p=>p.distance<2.8).sort((a,b)=>a.distance-b.distance)[0]||null}
export const balcony={id:'lookout',title:'전망대 엽서',x:7.4,z:25.2,y:4.8}
export function stairFloor(x,z,last){
 const dx=x-10,dz=z-22,r=Math.hypot(dx,dz),angle=(Math.atan2(dx,dz)+2*Math.PI)%(Math.PI*2)
 if(last>4.51&&x>5.95&&x<8.75&&z>=21.99&&z<26.57)return balcony.y
 if(r>1.52&&r<3.62&&angle<=1.5*Math.PI){
  const h=angle*balcony.y/(1.5*Math.PI)
  if(Math.abs(h-last)<.19)return h
  if(h<2.12||last>.18)return null
 }
 return last>.18?null:undefined
}
export function factoryZoneAt(x,z){
 if(z>13)return 'hall'
 if(x< -11.5&&z< -16)return 'secret'
 if(x>11&&z< -15)return 'packing'
 if(z< -13)return 'gallery'
 if(Math.abs(z)<7)return 'river'
 if(x< -11)return 'production'
 if(x>11)return 'workshop'
 return 'garden'
}
export const CANDY_PIPE_PATHS=[
 [[-20,3.2,-10],[-20,9,-10],[-20,11,2],[-12,11,8],[0,11,8],[12,11,8],[19,9,9.42],[19,3.3,9.42]],
 [[23,5,9.42],[23,7,0],[23,12,-11],[12,12,-17],[0,12,-23],[0,5,-23]],
 [[0,5,-23],[0,14,-28],[12,14,-28],[19,10,-28],[19,3,-28]],
 [[-23,3,17],[-23,13,17],[-12,14,23],[0,13,23],[12,14,23],[23,13,17],[23,3,17]],
]
