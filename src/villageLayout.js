import {filmGround,filmSpots,roomAt,filmTransfer,atExtension,gateAt,roomZ} from './filmAlley/places.js'
import {filmHeight,siteAt} from './filmAlley/terrain.js'
import {alleyZ} from './alleyPlacement.js'
import {TAVERN_NAME,TAVERN_INNER,TAVERN_OUTER,tavernLocal,tavernGateBlocks,tavernDoorBlocks} from './tavernLayout.js'
import {tavernMotion} from './tavernState.js'
// Cafe-local coordinates stay stable: every rendered and interactive point uses
// the same translation into the separate neighbourhood south of the manor.
import {shopInterior,localShopPoint,interiorFixtures,candyGardenBlocks,candyBridgeLift} from './alleyInteriorLayout.js'
import {factorySolidContains,secretGateBlocks,FACTORY_RETURN,factoryStationAt,stairFloor,balcony} from './candyFactoryLayout.js'
import {candyFactoryAccess} from './candyFactoryState.js'
export const CAFE_OFFSET=[0,alleyZ(60)]
export const ALLEY_BOUNDS=[-37,8,alleyZ(58),alleyZ(117)]
export const ALLEY_LANE=[-13,-3,alleyZ(70),alleyZ(115)]
export const ALLEY_APPROACH=[-13.8,-7.4,26.9,alleyZ(58.5)]
export const ALLEY_SHOPS=[
 {id:'leaky-cauldron',name:TAVERN_NAME,subtitle:'장작의 온기 곁에 머물다, 숨은 벽돌문 너머 작은 골목으로',kind:'pub',x:-9,z:65,w:12,d:10,turn:Math.PI,wall:'#684034',trim:'#30231e',roof:'#39312e',awning:'#494437',mark:'OLD INN · BRICK & WALNUT',height:3.8,floor:'#654a35',top:'#78583d',accent:'#b58b49'},
 {id:'gift-shop',name:'La Jolie Boutique',subtitle:'기록하는 도구와 오래 곁에 둘 작은 물건',kind:'gifts',x:1,z:77,w:8,d:8,turn:-Math.PI/2,wall:'#d8cbb4',trim:'#303132',roof:'#414242',awning:'#c9b99c',mark:'문구와 작은 소품',height:3.7,floor:'#a08b70',top:'#d4c3a3',accent:'#b49a69'},
 {id:'pottery',name:'Maison de Terre',subtitle:'미색 도자기와 손으로 빚는 시간',kind:'pottery',x:1,z:88,w:8,d:8,turn:-Math.PI/2,wall:'#eee8da',trim:'#292c2c',roof:'#343839',awning:'#e4ddce',mark:'도자기 공방',height:4,floor:'#d5cdbb',top:'#eee7d8',accent:'#b6a385'},
 {id:'candy-shop',name:'Bonbon & Co.',subtitle:'황금 티켓 너머, 달콤한 상상이 만들어지는 곳',kind:'candy',x:1,z:99,w:8,d:8,turn:-Math.PI/2,wall:'#583025',trim:'#211e26',roof:'#242128',awning:'#f0aa83',mark:'수제 사탕',height:4.4,floor:'#a46a4c',top:'#eee0df',accent:'#9a5738',pink:'#dc9cbd',gold:'#d5b257'},
 {id:'bakery',name:'동네 빵집',subtitle:'오븐의 온기와 아침에 구운 빵',kind:'bakery',x:1,z:110,w:8,d:8,turn:-Math.PI/2,wall:'#e6d7bf',trim:'#293e50',roof:'#816c55',awning:'#e6dcc4',mark:'BOULANGERIE',height:4.2,floor:'#af9275',top:'#bd9b70',accent:'#c5a15e'},
].map(s=>({...s,z:alleyZ(s.z),height:s.height+1.5}))
export const shopPoint=(s,x,z)=>[s.x+Math.cos(s.turn)*x+Math.sin(s.turn)*z,s.z-Math.sin(s.turn)*x+Math.cos(s.turn)*z]
export function shopRect(s,x,z,w,d){const p=[[-1,-1],[-1,1],[1,1],[1,-1]].map(([a,b])=>shopPoint(s,x+a*w/2,z+b*d/2));return [Math.min(...p.map(v=>v[0])),Math.max(...p.map(v=>v[0])),Math.min(...p.map(v=>v[1])),Math.max(...p.map(v=>v[1]))]}
export const shopBounds=s=>shopRect(s,0,0,s.w,s.d)
const SHOP_FIXTURES={pub:[
 {id:'bar',type:'counter',x:-4,z:0,w:1.2,d:6},{id:'bottles',type:'shelf',x:-5.5,z:0,w:.5,d:7},
 {id:'table-a',type:'table',x:3.7,z:-2,w:1.5,d:1.3},{id:'table-b',type:'table',x:3.7,z:2,w:1.5,d:1.3},
 {id:'hearth',type:'fireplace',x:5.3,z:0,w:1,d:2},
 {id:'logs',type:'display',x:5.25,z:-3.8,w:.7,d:.8},
 ...[-2,2].flatMap(z=>[2.5,4.9].map(x=>({id:'chair-'+x+'-'+z,type:'chair',x,z,w:.6,d:.65}))),
 ],gifts:[
 {id:'island',type:'display',x:-.55,z:-.6,w:1.8,d:1.65},
 {id:'drawers',type:'drawers',x:.2,z:-3.5,w:5.9,d:.6},
 {id:'shelves',type:'shelf',x:-3.45,z:-.6,w:.6,d:4.2},
 {id:'wrapping',type:'counter',x:2.8,z:-.7,w:1.1,d:2.7},
 {id:'window',type:'display',x:-2.45,z:3.25,w:2.2,d:.6},
 ],pottery:[
 {id:'worktable',type:'table',x:.2,z:-.8,w:2.4,d:1.2},
 {id:'wheel',type:'wheel',x:-2.6,z:1.45,w:1.1,d:1.1},
 {id:'drying',type:'shelf',x:-1.5,z:-3.45,w:3.5,d:.65},
 {id:'kiln',type:'kiln',x:2.6,z:-2.9,w:1.6,d:1.5},
 {id:'ceramics',type:'shelf',x:3.45,z:.6,w:.6,d:2.8},
 {id:'window',type:'display',x:-2.45,z:3.25,w:2.2,d:.6},
 ],candy:[
 {id:'jars',type:'shelf',x:-3.45,z:-.6,w:.6,d:5},
 {id:'candy-table',type:'counter',x:2.45,z:0,w:1.8,d:3.2},
 {id:'machine',type:'machine',x:.9,z:-3.2,w:4.4,d:1.1},
 {id:'window',type:'display',x:-2.45,z:3.25,w:2.2,d:.6},
 ],bakery:[
 {id:'bread-shelves',type:'shelf',x:3.45,z:.2,w:.6,d:3.8},
 {id:'bread-counter',type:'counter',x:1.9,z:.1,w:1.5,d:3.5},
 {id:'oven',type:'oven',x:2.2,z:-3,w:2.5,d:1.3},
 {id:'kneading',type:'table',x:-1.6,z:-3.2,w:2.7,d:1},
 {id:'window-ledge',type:'table',x:-3.45,z:.4,w:.55,d:3.4},
 ...[-.6,1.1].map(z=>({id:'stool-'+z,type:'stool',x:-2.45,z,w:.5,d:.5})),
 {id:'window',type:'display',x:-2.45,z:3.25,w:2.2,d:.6},
 ]}
export const shopFixtures=s=>(s.interior?interiorFixtures:SHOP_FIXTURES)[s.kind]||[]
export const ALLEY_INTERIORS=ALLEY_SHOPS.map(shopInterior)
export const exteriorFixtures=s=>shopFixtures(s).filter(f=>f.id==='window')
export const shopDoor=s=>s.kind==='pub'?null:{x:1.03,z:s.d/2+.85,w:.14,d:1.7}
export function shopWalls(s){const gap=s.kind==='pub'?3:s.interior?2.4:1.9,side=(s.w-gap)/2;return [
 ...(!s.interior&&shopDoor(s)?[shopDoor(s)]:[]),
 {x:-s.w/2,z:0,w:.22,d:s.d},{x:s.w/2,z:0,w:.22,d:s.d},
 ...[-1,1].map(a=>({x:a*(s.w+gap)/4,z:s.d/2,w:side,d:.22})),
 ...(s.kind==='pub'?[-1,1].map(a=>({x:a*(s.w+gap)/4,z:-s.d/2,w:side,d:.22})):[{x:0,z:-s.d/2,w:s.w,d:.22}]),
 ]}
export const ALLEY_STREET_PROPS=[
 ...[82.5,93.5,104.5].map(z=>({id:'planter-'+z,type:'planter',x:-3.9,z,w:.8,d:1.1})),
 ...[74,94,113].map(z=>({id:'lamp-'+z,type:'lamp',x:-12.2,z,w:.18,d:.18})),
 {id:'lane-bench',type:'bench',x:-12.1,z:110,w:.8,d:2.1},
].map(p=>({...p,z:alleyZ(p.z)}))
export const ALLEY_SOLIDS=[
 ...[...ALLEY_SHOPS,...ALLEY_INTERIORS].flatMap(s=>[...shopWalls(s).map((p,i)=>({id:s.id+'-wall-'+i,...p})),...(s.interior?shopFixtures(s):exteriorFixtures(s)).map(p=>({...p,id:s.id+'-'+p.id}))].map(p=>({id:(s.interior?'interior-':'')+p.id,floor:0,rect:shopRect(s,p.x,p.z,p.w,p.d)}))),
 ...ALLEY_STREET_PROPS.map(p=>({id:'alley-'+p.id,floor:0,rect:[p.x-p.w/2,p.x+p.w/2,p.z-p.d/2,p.z+p.d/2]})),
]
const inside=(x,z,r,margin=0)=>x>=r[0]+margin&&x<=r[1]-margin&&z>=r[2]+margin&&z<=r[3]-margin
export const alleyInteriorAt=(x,z)=>ALLEY_INTERIORS.find(s=>{const [a,b]=localShopPoint(s,x,z);return Math.abs(a)<s.w/2+.12&&Math.abs(b)<s.d/2+1.5})
export const onAlleyStreet=(x,z)=>inside(x,z,ALLEY_BOUNDS)||atExtension(x,z)
export const onAlleyGround=(x,z)=>onAlleyStreet(x,z)||inside(x,z,ALLEY_APPROACH)||!!alleyInteriorAt(x,z)
function tavernBlocks(x,z){
 for(const room of [TAVERN_INNER,TAVERN_OUTER]){const [a,b]=tavernLocal(room,x,z);if(tavernGateBlocks(a,b,room,tavernMotion.phase==='open'))return true;if(room===TAVERN_OUTER&&tavernDoorBlocks(a,b,tavernMotion.door))return true}
 return false
}
export function alleyWalk(x,z){
 const h=filmHeight(x,z)
 if(h!==undefined)return h!==null
 if(!onAlleyGround(x,z))return null;const room=alleyInteriorAt(x,z),local=room&&localShopPoint(room,x,z);return !tavernBlocks(x,z)&&!ALLEY_SOLIDS.some(p=>inside(x,z,p.rect,-.23))&&!(room?.kind==='candy'&&(candyGardenBlocks(...local)||factorySolidContains(...local)||secretGateBlocks(...local,candyFactoryAccess.secret)))}
export const factoryRoom=ALLEY_INTERIORS.find(s=>s.kind==='candy')
export function factoryLevel(x,z,last=0){
 if(Math.abs(x-factoryRoom.x)>36||Math.abs(z-factoryRoom.z)>27)return
 const [a,b]=localShopPoint(factoryRoom,x,z)
 if(Math.abs(a)<26.1&&Math.abs(b)<35)return stairFloor(a,b,last)
}
export function nearbyCandyStation(s){
 if(alleyInteriorAt(s.x,s.z)!==factoryRoom)return null
 const [x,z]=localShopPoint(factoryRoom,s.x,s.z)
 if(s.level>.15)return s.level>4.57&&Math.hypot(x-balcony.x,z-balcony.z)<2.5?balcony:null
 const station=factoryStationAt(x,z)
 return station?.id==='welcome'||(station?.id==='secret'&&!candyFactoryAccess.secret)?null:station
}
export function alleyFloorLift(x,z){const s=alleyInteriorAt(x,z);return s?.kind==='candy'?candyBridgeLift(...localShopPoint(s,x,z)):0}
export function alleyZone(x,z){
 const site=roomAt(x,z)
 if(site)return site.name
 if(atExtension(x,z))return '작은 골목'
 const s=alleyInteriorAt(x,z)||ALLEY_SHOPS.find(s=>inside(x,z,shopBounds(s)));return s?.name||(inside(x,z,ALLEY_BOUNDS)?'작은 골목':inside(x,z,ALLEY_APPROACH)&&z>32?'골목 산책길':null)}
export const ALLEY_ROOM_SPOTS={...filmSpots,candySecret:[...shopPoint(ALLEY_INTERIORS.find(s=>s.kind==='candy'),-17,-24),0,0],alley:[-8,alleyZ(73),0,Math.PI],...Object.fromEntries(ALLEY_SHOPS.map(s=>{const [x,z]=shopPoint(s,0,s.d/2-1.15);return [s.id,[x,z,0,-s.turn]]}))}
export function alleyTerrainWeight(x,z){const distance=Math.min(...[ALLEY_BOUNDS,ALLEY_APPROACH,filmGround].map(r=>Math.max(r[0]-x,x-r[1],r[2]-z,z-r[3],0))),t=Math.min(1,distance/5);return t*t*(3-2*t)}
export function nearbyAlleyShop(s){if(Math.abs(s.level)>.15)return null;const room=alleyInteriorAt(s.x,s.z);if(room)return ALLEY_SHOPS.find(p=>p.id===room.id);return ALLEY_SHOPS.find(p=>{const [x,z]=shopPoint(p,0,p.d/2-1.15);return Math.hypot(s.x-x,s.z-z)<2.1})||null}
// Leave room behind a third-person avatar for the camera to clear the door.
export function factoryArrival(mode,offset=0){
 const depth=mode==='third'?5.6:1.5
 const [x,z]=shopPoint(factoryRoom,offset,factoryRoom.d/2-depth)
 return {x,z,level:0,yaw:-factoryRoom.turn,bodyYaw:factoryRoom.turn}
}
export function alleyPortalTransition(previous,current,mode){
 const crossing=filmTransfer(previous,current)
 if(crossing)return crossing
 if(Math.abs(current.level)>.15)return null
 const inner=alleyInteriorAt(current.x,current.z)
 if(inner){const [x,z]=localShopPoint(inner,current.x,current.z),[,beforeZ]=localShopPoint(inner,previous.x,previous.z),outer=ALLEY_SHOPS.find(s=>s.id===inner.id)
  const [beforeX]=localShopPoint(inner,previous.x,previous.z)
  if(inner.kind==='candy'&&x>=FACTORY_RETURN.x&&beforeX<FACTORY_RETURN.x&&Math.abs(z-FACTORY_RETURN.z)<1.05){const [wx,wz]=shopPoint(outer,0,outer.d/2+.85);return {x:wx,z:wz,level:0}}
  const face=z>inner.d/2-.35&&beforeZ<=inner.d/2-.35?1:inner.kind==='pub'&&z< -inner.d/2+.35&&beforeZ>=-inner.d/2+.35?-1:0
  if(face&&!(inner.kind==='pub'&&face===-1&&tavernMotion.phase!=='open')&&Math.abs(x)<1.05){const exitX=outer.kind==='pub'?x:Math.max(-.65,Math.min(.65,x)),[wx,wz]=shopPoint(outer,exitX,face*(outer.d/2+.85));return {x:wx,z:wz,level:0}}
 }else for(const outer of ALLEY_SHOPS){const [x,z]=localShopPoint(outer,current.x,current.z),[,beforeZ]=localShopPoint(outer,previous.x,previous.z),threshold=outer.d/2-1.6
  const face=z<threshold&&beforeZ>=threshold?1:outer.kind==='pub'&&z>-threshold&&beforeZ<=-threshold?-1:0
  if(face&&!(outer.kind==='pub'&&face===-1&&tavernMotion.phase!=='open')&&Math.abs(x)<outer.w/2-.35&&Math.abs(z)<outer.d/2){
   const inner=ALLEY_INTERIORS.find(s=>s.id===outer.id),entryX=Math.max(-.65,Math.min(.65,x))
   if(inner.kind==='candy')return factoryArrival(mode,entryX)
   const [wx,wz]=shopPoint(inner,entryX,face*(inner.d/2-1.5))
   return {x:wx,z:wz,level:0}
  }
 }
 return null
}
export function visitAt(x,z){
 if(x<300)return null
 if(x>=600)return roomAt(x,z)?.id||null
 return alleyInteriorAt(x,z)?.kind==='candy'?'bonbon':null
}
const storefront=ALLEY_SHOPS.find(s=>s.kind==='candy')
export function nearbyFilm(s){
 if(Math.abs(s.level)<.15&&Math.abs(s.z-storefront.z)<1.41){
  const [x,z]=localShopPoint(storefront,s.x,s.z)
  if(Math.abs(x)<1.4&&z>=storefront.d/2-.8&&z<=storefront.d/2+2.7)
   return {type:'filmGate',gate:storefront,label:'사탕 공장 들어가기'}
 }
 const gate=gateAt(s)
 if(gate)return {type:'filmGate',gate,label:gate.name+' 들어가기'}
 const id=visitAt(s.x,s.z)
 if(!id)return null
 const [x,z]=id==='bonbon'?localShopPoint(alleyInteriorAt(s.x,s.z),s.x,s.z):[s.x-roomAt(s.x,s.z).cx,s.z-roomZ]
 const target=siteAt(id,x,z,s.level)
 if(target)return {type:'film',label:target.label,station:id+':'+target.key}
 return null
}
