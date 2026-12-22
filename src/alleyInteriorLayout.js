import {TAVERN_SIZE,TAVERN_FIXTURES} from './tavernLayout.js'
// Pocket rooms keep the little street facades unchanged. Local coordinates,
// furniture footprints and door transfers are shared by rendering and walking.
import {FACTORY_SIZE} from './candyFactoryLayout.js'
const ROOM_SIZES={pub:TAVERN_SIZE,candy:FACTORY_SIZE}
// Keep pocket coordinates stable across changes to the street roster.
const ROOM_X={pub:250,candy:415}
export const SHOP_FLOOR_TOP=.016
export function shopInterior(shop){const [w,d,height]=ROOM_SIZES[shop.kind];return {...shop,x:ROOM_X[shop.kind],z:60,w,d,height,interior:true}}
export const localShopPoint=(s,x,z)=>[(x-s.x)*Math.cos(s.turn)-(z-s.z)*Math.sin(s.turn),(x-s.x)*Math.sin(s.turn)+(z-s.z)*Math.cos(s.turn)]
export const interiorFixtures={
 pub:TAVERN_FIXTURES,
 candy:[],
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
export function candyBridgeLift(x,z){const r=CHOCOLATE_RIVER;if(!onChocolateBridge(x)||z<r.bridgeBack||z>r.bridgeFront)return 0;return .035+2.04*Math.cos(Math.PI*.5*Math.max(0,(Math.abs(z)-2.3)/(r.bridgeFront-2.3)))**2}
// Wide central span leaves room for both sailing directions under the biscuit arches.
export const bridgeArch=z=>1.52-4.45*(Math.abs(z)/5.12)**6
