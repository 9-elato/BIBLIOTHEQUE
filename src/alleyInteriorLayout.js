import {TAVERN_SIZE,TAVERN_FIXTURES} from './tavernLayout.js'
// Pocket rooms keep the little street facades unchanged. Local coordinates,
// furniture footprints and door transfers are shared by rendering and walking.
import {FACTORY_SIZE} from './candyFactoryLayout.js'
const ROOM_SIZES={pub:TAVERN_SIZE,gifts:[14,16,6.5],pottery:[14,17,6.9],candy:FACTORY_SIZE,bakery:[14,18,6.7]}
const ORDER=['pub','gifts','pottery','candy','bakery']
export const SHOP_FLOOR_TOP=.016
export function shopInterior(shop){const [w,d,height]=ROOM_SIZES[shop.kind];return {...shop,x:250+ORDER.indexOf(shop.kind)*55,z:60,w,d,height,interior:true}}
export const localShopPoint=(s,x,z)=>[(x-s.x)*Math.cos(s.turn)-(z-s.z)*Math.sin(s.turn),(x-s.x)*Math.sin(s.turn)+(z-s.z)*Math.cos(s.turn)]
export const interiorFixtures={
 pub:TAVERN_FIXTURES,
 gifts:[{id:'island',type:'display',x:-1,z:-1.4,w:3.1,d:3.2},{id:'drawers',type:'drawers',x:0,z:-7.35,w:9,d:.7},
  {id:'shelves',type:'shelf',x:-6.45,z:-2,w:.75,d:7},{id:'wrapping',type:'counter',x:4.8,z:-1,w:1.4,d:4},{id:'window',type:'display',x:-4.7,z:6.8,w:3.2,d:.8}],
 pottery:[{id:'worktable',type:'table',x:0,z:-1.2,w:3.6,d:1.9},{id:'wheel',type:'wheel',x:-3.8,z:3,w:1.1,d:1.1},
  {id:'drying',type:'shelf',x:-2.7,z:-7.8,w:5.8,d:.8},{id:'kiln',type:'kiln',x:4.5,z:-6.8,w:2,d:1.8},
  {id:'ceramics',type:'shelf',x:6.45,z:0,w:.75,d:6},{id:'window',type:'display',x:-4.5,z:7.1,w:3.2,d:.8}],
 candy:[],
 bakery:[{id:'bread-shelves',type:'shelf',x:6.45,z:0,w:.7,d:9},{id:'bread-counter',type:'counter',x:3.4,z:1,w:2.3,d:5},
  {id:'oven',type:'oven',x:3.9,z:-7,w:4,d:2},{id:'kneading',type:'table',x:-3.3,z:-7.2,w:5,d:1.4},
  {id:'window-ledge',type:'table',x:-6.15,z:.7,w:.8,d:7},...[-1,2.6].map(z=>({id:'stool-'+z,type:'stool',x:-4.9,z,w:.5,d:.5})),
  {id:'window',type:'display',x:-4.5,z:7.65,w:3.3,d:1}],
}
export function interiorShell(s){const gap=s.kind==='pub'?3:2.4,side=(s.w-.22-gap)/2,faces=s.kind==='pub'?[-1,1]:[1];return [
 {id:'floor',role:'floor',p:[0,-.10,0],s:[s.w+.22,.20,s.d+.22]},
 {id:'ceiling',role:'ceiling',p:[0,s.height+.1,0],s:[s.w+.22,.20,s.d+.22]},
 ...[-1,1].map(a=>({id:'side-'+a,role:'wall',p:[a*s.w/2,s.height/2,0],s:[.22,s.height,s.d+.22]})),
 ...faces.flatMap(face=>[...[-1,1].map(a=>({id:'front-'+face+'-'+a,role:'wall',p:[a*(gap/2+side/2),s.height/2,face*s.d/2],s:[side,s.height,.22]})),{id:'lintel-'+face,role:'wall',p:[0,(s.height+3.2)/2,face*s.d/2],s:[gap,s.height-3.2,.22]}]),
 ...(s.kind==='pub'?[]:[{id:'back',role:'wall',p:[0,s.height/2,-s.d/2],s:[s.w-.22,s.height,.22]}]),
]}

export const CHOCOLATE_RIVER={
 left:-FACTORY_SIZE[0]/2,right:FACTORY_SIZE[0]/2,width:10.4,level:-2.28,bottom:-6.6,
 bridgeHalfWidth:1.61,bridgeBack:-6.89,bridgeFront:6.89,crossings:[-14.9,0,14.9]
}
export const onChocolateBridge=(x,padding=0)=>CHOCOLATE_RIVER.crossings.some(cx=>Math.abs(x-cx)<CHOCOLATE_RIVER.bridgeHalfWidth-padding)
export const chocolateCenter=x=>.18+Math.sin(x*.25)*.52
export const CANDY_TREES=[{x:7.42,z:-8.72,fruit:'orange'},{x:-5.06,z:10.24,fruit:'strawberry'},{x:3.6,z:-10.8,fruit:'pear'}]
export const CANDY_BEDS=[{x:-6,z:-10.64,rx:4.33,rz:3.66},{x:-5.83,z:9.66,rx:4.27,rz:2.61},{x:6.09,z:-9.98,rx:4.01,rz:3.44}]
export const LOLLIPOPS=[
 ...Array.from({length:29},(_,i)=>({x:-5.7+Math.sin(i*2.399)*(1+(i%5)*.48),z:-10.67+Math.cos(i*2.399)*(1+(i%4)*.48),height:1.0+(i%5)*.29,size:.72+(i%3)*.16})),
 ...[{x:-2.85,z:9.6},{x:-3.4,z:8.2},{x:-6.9,z:8.3},{x:-7.3,z:10.94},{x:8.92,z:-10.12},{x:9.89,z:-7.4}].map((p,i)=>({...p,height:1.05+(i%3)*.26,size:.8})),
].map((p,i)=>({...p,color:['#dc81a6','#e9bc57','#91bfac','#bca1cf'][i%4]}))
export function candyGardenBlocks(x,z,r=.23){
 const river=CHOCOLATE_RIVER,bridge=onChocolateBridge(x,r)
 if(!bridge&&x>river.left-r&&x<river.right+r&&Math.abs(z-chocolateCenter(x))<river.width/2+r+.18)return true
 return [...CANDY_TREES,...LOLLIPOPS].some(p=>Math.hypot(x-p.x,z-p.z)<r+(p.fruit?.23:.08))
}
export function candyBridgeLift(x,z){const r=CHOCOLATE_RIVER;if(!onChocolateBridge(x)||z<r.bridgeBack||z>r.bridgeFront)return 0;return .039+.58*Math.sin(Math.PI*(z-r.bridgeBack)/(r.bridgeFront-r.bridgeBack))}
