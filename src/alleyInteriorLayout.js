// Pocket rooms keep the little street facades unchanged. Local coordinates,
// furniture footprints and door transfers are shared by rendering and walking.
const ROOM_SIZES={pub:[18,22,5.8],gifts:[14,16,5],pottery:[14,17,5.4],candy:[24,30,8],bakery:[14,18,5.2]}
const ORDER=['pub','gifts','pottery','candy','bakery']
export const SHOP_FLOOR_TOP=.016
export function shopInterior(shop){const [w,d,height]=ROOM_SIZES[shop.kind];return {...shop,x:250+ORDER.indexOf(shop.kind)*55,z:60,w,d,height,interior:true}}
export const localShopPoint=(s,x,z)=>[(x-s.x)*Math.cos(s.turn)-(z-s.z)*Math.sin(s.turn),(x-s.x)*Math.sin(s.turn)+(z-s.z)*Math.cos(s.turn)]
export const interiorFixtures={
 pub:[{id:'bar',type:'counter',x:-6.1,z:0,w:1.6,d:12},{id:'bottles',type:'shelf',x:-8.3,z:0,w:.7,d:12},
  ...[-5,5].map((z,i)=>({id:'table-'+(i?'b':'a'),type:'table',x:4.7,z,w:2.1,d:1.8})),
  {id:'hearth',type:'fireplace',x:7.8,z:0,w:1.4,d:3},{id:'logs',type:'display',x:7.6,z:-8,w:.7,d:.8},
  ...[-5,5].flatMap(z=>[3.1,6.3].map(x=>({id:'chair-'+x+'-'+z,type:'chair',x,z,w:.6,d:.65})))],
 gifts:[{id:'island',type:'display',x:-1,z:-1.4,w:3.1,d:3.2},{id:'drawers',type:'drawers',x:0,z:-7.35,w:9,d:.7},
  {id:'shelves',type:'shelf',x:-6.45,z:-2,w:.75,d:7},{id:'wrapping',type:'counter',x:4.8,z:-1,w:1.4,d:4},{id:'window',type:'display',x:-4.7,z:6.8,w:3.2,d:.8}],
 pottery:[{id:'worktable',type:'table',x:0,z:-1.2,w:3.6,d:1.9},{id:'wheel',type:'wheel',x:-3.8,z:3,w:1.1,d:1.1},
  {id:'drying',type:'shelf',x:-2.7,z:-7.8,w:5.8,d:.8},{id:'kiln',type:'kiln',x:4.5,z:-6.8,w:2,d:1.8},
  {id:'ceramics',type:'shelf',x:6.45,z:0,w:.75,d:6},{id:'window',type:'display',x:-4.5,z:7.1,w:3.2,d:.8}],
 candy:[{id:'jars',type:'shelf',x:-10.9,z:5,w:.8,d:10},{id:'candy-table',type:'counter',x:7.3,z:8.1,w:2.4,d:4.2},
  {id:'machine',type:'machine',x:7.5,z:-11,w:6,d:2},{id:'window',type:'display',x:-5.2,z:12.5,w:4,d:1.3}],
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

export const CHOCOLATE_RIVER={left:-11.15,right:11.15,width:1.8,bridgeHalfWidth:1.25,bridgeBack:-4.6,bridgeFront:.35}
export const chocolateCenter=x=>-2.1+Math.sin(x*.42)*.65
export const CANDY_TREES=[{x:6.7,z:-5.8,fruit:'orange'},{x:-6.8,z:-11.1,fruit:'strawberry'},{x:3.4,z:-11.6,fruit:'pear'}]
export const LOLLIPOPS=Array.from({length:17},(_,i)=>({x:-7.1+Math.sin(i*2.399)*(.8+(i%4)*.62),z:-6.8+Math.cos(i*2.399)*(.9+(i%3)*.7),height:1.1+(i%4)*.33,color:['#dc81a6','#e9bc57','#91bfac','#bca1cf'][i%4]}))
export function candyGardenBlocks(x,z,r=.23){
 const river=CHOCOLATE_RIVER,bridge=Math.abs(x)<river.bridgeHalfWidth-r
 if(!bridge&&x>river.left-r&&x<river.right+r&&Math.abs(z-chocolateCenter(x))<river.width/2+r+.18)return true
 return [...CANDY_TREES,...LOLLIPOPS].some(p=>Math.hypot(x-p.x,z-p.z)<r+(p.fruit?.23:.08))
}
export function candyBridgeLift(x,z){const r=CHOCOLATE_RIVER;if(Math.abs(x)>r.bridgeHalfWidth||z<r.bridgeBack||z>r.bridgeFront)return 0;return .04+.13*Math.sin(Math.PI*(z-r.bridgeBack)/(r.bridgeFront-r.bridgeBack))}
