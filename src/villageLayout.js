// Cafe-local coordinates stay stable: every rendered and interactive point uses
// the same translation into the separate neighbourhood south of the manor.
export const CAFE_OFFSET=[0,60]
export const ALLEY_BOUNDS=[-37,8,58,117]
export const ALLEY_LANE=[-13,-3,70,115]
export const ALLEY_APPROACH=[-12.6,-10,32,58.5]
export const ALLEY_SHOPS=[
 {id:'leaky-cauldron',name:'리키 콜드런',subtitle:'골목으로 통하는 오래된 선술집',kind:'pub',x:-9,z:65,w:12,d:10,turn:Math.PI,wall:'#958271',trim:'#364b43',roof:'#4b504a',awning:'#5c6c55',mark:'CAULDRON',height:4.5},
 {id:'gift-shop',name:'소품샵',subtitle:'작은 물건에 담긴 이야기',kind:'gifts',x:1,z:77,w:8,d:8,turn:-Math.PI/2,wall:'#d8cab1',trim:'#526f65',roof:'#6e7970',awning:'#93a58d',mark:'LITTLE THINGS',height:3.7},
 {id:'pottery',name:'도자기 공방',subtitle:'손으로 빚은 컵과 그릇',kind:'pottery',x:1,z:88,w:8,d:8,turn:-Math.PI/2,wall:'#ddcdb7',trim:'#8d5d46',roof:'#9b6f59',awning:'#bb9271',mark:'CLAY & CUP',height:4},
 {id:'candy-shop',name:'수제 사탕 가게',subtitle:'유리병마다 다른 달콤함',kind:'candy',x:1,z:99,w:8,d:8,turn:-Math.PI/2,wall:'#e5d3ca',trim:'#985d69',roof:'#806d76',awning:'#bf8b9e',mark:'SUGAR WINDOW',height:3.7},
 {id:'bakery',name:'동네 빵집',subtitle:'매일 아침 구워 내는 빵',kind:'bakery',x:1,z:110,w:8,d:8,turn:-Math.PI/2,wall:'#e0c7a2',trim:'#826048',roof:'#987451',awning:'#c6a26d',mark:'DAILY BREAD',height:4.2},
]
export const shopPoint=(s,x,z)=>[s.x+Math.cos(s.turn)*x+Math.sin(s.turn)*z,s.z-Math.sin(s.turn)*x+Math.cos(s.turn)*z]
export function shopRect(s,x,z,w,d){const p=[[-1,-1],[-1,1],[1,1],[1,-1]].map(([a,b])=>shopPoint(s,x+a*w/2,z+b*d/2));return [Math.min(...p.map(v=>v[0])),Math.max(...p.map(v=>v[0])),Math.min(...p.map(v=>v[1])),Math.max(...p.map(v=>v[1]))]}
export const shopBounds=s=>shopRect(s,0,0,s.w,s.d)
export function shopFixtures(s){return s.kind==='pub'?[
 {id:'bar',type:'counter',x:-4,z:0,w:1.2,d:6},{id:'bottles',type:'shelf',x:-5.5,z:0,w:.5,d:7},
 {id:'table-a',type:'table',x:3.7,z:-2,w:1.5,d:1.3},{id:'table-b',type:'table',x:3.7,z:2,w:1.5,d:1.3},
 ]:[{id:'display',type:'display',x:0,z:-2.6,w:4.8,d:.8},{id:'shelves',type:'shelf',x:-3.4,z:-.6,w:.55,d:4.8},{id:'workbench',type:'counter',x:2.7,z:-1.3,w:1.2,d:2.4}]}
export function shopWalls(s){const gap=s.kind==='pub'?3:1.9,side=(s.w-gap)/2;return [
 {x:-s.w/2,z:0,w:.22,d:s.d},{x:s.w/2,z:0,w:.22,d:s.d},
 ...[-1,1].map(a=>({x:a*(s.w+gap)/4,z:s.d/2,w:side,d:.22})),
 ...(s.kind==='pub'?[-1,1].map(a=>({x:a*(s.w+gap)/4,z:-s.d/2,w:side,d:.22})):[{x:0,z:-s.d/2,w:s.w,d:.22}]),
 ]}
export const ALLEY_STREET_PROPS=[
 ...[82.5,93.5,104.5].map(z=>({id:'planter-'+z,type:'planter',x:-3.9,z,w:.8,d:1.1})),
 ...[74,94,113].map(z=>({id:'lamp-'+z,type:'lamp',x:-12.2,z,w:.18,d:.18})),
 {id:'lane-bench',type:'bench',x:-12.1,z:110,w:.8,d:2.1},
]
export const ALLEY_SOLIDS=[
 ...ALLEY_SHOPS.flatMap(s=>[...shopWalls(s).map((p,i)=>({id:s.id+'-wall-'+i,...p})),...shopFixtures(s).map(p=>({...p,id:s.id+'-'+p.id}))].map(p=>({id:p.id,floor:0,rect:shopRect(s,p.x,p.z,p.w,p.d)}))),
 ...ALLEY_STREET_PROPS.map(p=>({id:'alley-'+p.id,floor:0,rect:[p.x-p.w/2,p.x+p.w/2,p.z-p.d/2,p.z+p.d/2]})),
]
const inside=(x,z,r,margin=0)=>x>=r[0]+margin&&x<=r[1]-margin&&z>=r[2]+margin&&z<=r[3]-margin
export const onAlleyGround=(x,z)=>inside(x,z,ALLEY_BOUNDS)||inside(x,z,ALLEY_APPROACH)
export function alleyWalk(x,z){return onAlleyGround(x,z)?!ALLEY_SOLIDS.some(p=>inside(x,z,p.rect,-.23)):null}
export function alleyZone(x,z){const s=ALLEY_SHOPS.find(s=>inside(x,z,shopBounds(s)));return s?.name||(inside(x,z,ALLEY_BOUNDS)?'작은 골목':inside(x,z,ALLEY_APPROACH)&&z>32?'골목 산책길':null)}
export const ALLEY_ROOM_SPOTS={alley:[-8,73,0,Math.PI],...Object.fromEntries(ALLEY_SHOPS.map(s=>{const [x,z]=shopPoint(s,0,s.d/2-1.15);return [s.id,[x,z,0,-s.turn]]}))}
export function alleyTerrainWeight(x,z){const distance=Math.min(...[ALLEY_BOUNDS,ALLEY_APPROACH].map(r=>Math.max(r[0]-x,x-r[1],r[2]-z,z-r[3],0))),t=Math.min(1,distance/5);return t*t*(3-2*t)}
export function nearbyAlleyShop(s){if(Math.abs(s.level)>.15)return null;return ALLEY_SHOPS.find(p=>{const [x,z]=shopPoint(p,0,p.d/2-1.15);return Math.hypot(s.x-x,s.z-z)<2.1})||null}
