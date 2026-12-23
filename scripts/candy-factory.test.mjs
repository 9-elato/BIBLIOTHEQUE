import test,{after} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtemp,rm} from 'node:fs/promises'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
import {build} from 'esbuild'
import {mountBookcase,THREE} from './bookcase-harness.mjs'
import {ALLEY_INTERIORS,ALLEY_SHOPS,shopPoint,alleyPortalTransition,nearbyCandyStation} from '../src/villageLayout.js'
import {FACTORY_STATIONS,FACTORY_SOLIDS,FACTORY_RETURN,SECRET_GATE,secretGateBlocks} from '../src/candyFactoryLayout.js'
import {candyFactoryAccess,emptyCandyProgress,normalizeCandyProgress,packCandyBox,collectMagicCandy,readCandyProgress,saveCandyProgress} from '../src/candyFactoryState.js'
import {CHOCOLATE_RIVER,chocolateCenter,candyBridgeLift,bridgeArch} from '../src/alleyInteriorLayout.js'
import {canVisitStore,checkedCandyProgress,designCandy,findSouvenir,factoryStock,mergeCandyProgress} from '../src/candyFactoryState.js'
import {cruisePoint,cruisePose,cruiseSpeed,VOYAGE_LENGTH} from '../src/chocolateVoyage.js'
import {movePlayer,walkHeight} from '../src/navigation.js'
import {findClickPath,clearClickSegment} from '../src/clickNavigation.js'
const room=ALLEY_INTERIORS.find(s=>s.kind==='candy'),outer=ALLEY_SHOPS.find(s=>s.kind==='candy'),world={end:45,entranceOpen:true,gateReady:true}
const point=(x,z)=>{const [a,b]=shopPoint(room,x,z);return {x:a,z:b,level:0}}
const dir=await mkdtemp(path.resolve('outputs/candy-factory-test-')),file=path.join(dir,'scene.mjs')
after(()=>{candyFactoryAccess.secret=false;return rm(dir,{recursive:true,force:true})})
await build({stdin:{contents:"export {default as Factory} from './src/CandyFactory.jsx';export {default as Machines} from './src/CandyFactoryMachines.jsx';",resolveDir:process.cwd()},outfile:file,bundle:true,platform:'node',format:'esm',packages:'external',logLevel:'silent'})
const {Factory,Machines}=await import(pathToFileURL(file).href)

test('the expanded clockworks open into a factory over twenty times their footprint',()=>{
 assert.deepEqual([outer.w,outer.d,outer.height],[17,8,11]);assert.ok(room.w*room.d>outer.w*outer.d*20);assert.ok(room.height>=18)
 for(const p of FACTORY_SOLIDS){assert.ok(Math.abs(p.x)+p.w/2<=room.w/2+.01,p.id);assert.ok(Math.abs(p.z)+p.d/2<=room.d/2+.01,p.id)}
})
test('all factory stations have walkable routes; the ticket door blocks both directions until unlocked',()=>{
 candyFactoryAccess.secret=false;const start=point(0,room.d/2-1.5)
 for(const s of FACTORY_STATIONS.filter(s=>s.id!=='secret')){const goal=point(s.x,s.z);assert.equal(walkHeight(goal.x,goal.z,0,world),0,s.id+' is walkable');assert.ok(findClickPath(start,goal,world),s.id+' can be reached');assert.equal(nearbyCandyStation(goal)?.id,s.id==='welcome'?undefined:s.id)}
 const a=point(SECRET_GATE.x+1,-24),b=point(SECRET_GATE.x-1,-24)
 assert.equal(clearClickSegment(a,b,world),false);assert.equal(clearClickSegment(b,a,world),false)
 candyFactoryAccess.secret=true;assert.ok(clearClickSegment(a,b,world));assert.ok(clearClickSegment(b,a,world));assert.ok(findClickPath(point(-9,-24),point(-18,-24),world))
 assert.ok(secretGateBlocks(-13,-21.5,true),'opened leaf is still a solid object')
 // Front/back walls meet the exterior wall; no route skirts the locked gate.
 for(const z of [-16,-32])for(const x of [-25.7,-24,-18,-12]){const p=point(x,z);assert.equal(walkHeight(p.x,p.z,0,world),null)}
 candyFactoryAccess.secret=false
})
test('the chocolate launch completes a closed route under all three bridges in both directions',()=>{
 const dock=FACTORY_STATIONS.find(p=>p.id==='cruise')
 const first=cruisePoint(0),last=cruisePoint(VOYAGE_LENGTH)
 assert.ok(Math.hypot(first.x-last.x,first.z-last.z)<1e-8)
 assert.ok(Math.abs(first.x-dock.x)<1e-8)
 const {level,width,crossings,bridgeHalfWidth}=CHOCOLATE_RIVER
 const passed=new Set()
 for(let distance=0;distance<VOYAGE_LENGTH;distance+=.035){
  const {x,z,heading}=cruisePose(distance),sin=Math.sin(heading),cos=Math.cos(heading)
  const next=cruisePoint(distance+.035)
  assert.ok(cruiseSpeed(distance)>0&&cruiseSpeed(distance)<=3.17)
  if(x< -17.5||x>20.5)assert.ok(cruiseSpeed(distance)<1.5)
  assert.ok(Math.hypot(next.x-x,next.z-z)<.042,'continuous loop, including both turns')
  for(const cx of crossings){
   if(Math.abs(x-cx)<.025)passed.add(cx+':'+Math.sign(sin))
  }
  // Check the bow, stern, strakes and both paddle wheels in the rotating boat frame.
  for(const side of [-1,1])for(let i=-10;i<=10;i++){
   const u=i/10,along=u*2.28,beam=side*(i>0&&i<6?1.22:1-.96*Math.abs(u)**2.2)
   const px=x+beam*cos+along*sin,pz=z-beam*sin+along*cos
   assert.ok(px> -20.45&&px<23.44,'clear of plunge pool and waterwheel')
   assert.ok(Math.abs(pz-chocolateCenter(px))<width/2-1.95,'clear of banks')
   if(Math.abs(px-dock.x)<2.55)assert.ok(pz<3.64,'clear of the landing')
   if(crossings.some(cx=>Math.abs(px-cx)<bridgeHalfWidth+.25)){
    assert.ok(bridgeArch(pz)-.236-level>2.94,'clearance for the boat, rider and chase camera')
   }
  }
 }
 assert.equal(passed.size,6)
 for(const cx of crossings){
  assert.ok(candyBridgeLift(cx,0)>2)
  for(let z=-6.9;z<=6.9;z+=.08){
   assert.ok(Math.abs(candyBridgeLift(cx,z)-candyBridgeLift(cx,z+.08))<.065,'smooth deck height')
  }
 }
})
test('the packing-room return doorway connects to the existing shop without a transfer loop',()=>{
 const a=point(FACTORY_RETURN.x-.05,FACTORY_RETURN.z),b=point(FACTORY_RETURN.x+.05,FACTORY_RETURN.z),arrival=alleyPortalTransition(a,b)
 assert.ok(arrival);const [x,z]=shopPoint(outer,0,outer.d/2+.85);assert.ok(Math.hypot(arrival.x-x,arrival.z-z)<1e-8);assert.equal(walkHeight(arrival.x,arrival.z,0,world),0);assert.equal(alleyPortalTransition(arrival,arrival),null)
})
test('box packing is persistent and idempotent, and every visitor eventually discovers a ticket',()=>{
 let p=emptyCandyProgress();assert.equal(packCandyBox(p,{id:'empty'}).packedCount,0)
 p={...p,selection:['lollipop','bonbon','jelly']};for(let i=0;i<8;i++)p=packCandyBox(p,{id:'box-'+i,random:()=>.9})
 assert.equal(p.packedCount,8);assert.equal(p.ticket,true);assert.equal(p.boxes.filter(b=>b.golden).length,1)
 assert.deepEqual(packCandyBox(p,{id:'box-7'}),p)
 const memory=new Map(),storage={getItem:k=>memory.get(k),setItem:(k,v)=>memory.set(k,v)};saveCandyProgress(p,storage);assert.deepEqual(readCandyProgress(storage),p)
 assert.ok(packCandyBox({...emptyCandyProgress(),selection:['jelly']},{id:'lucky',random:()=>0}).ticket)
 assert.deepEqual(normalizeCandyProgress({selection:['bad',...Array(10).fill('jelly')]}).selection,Array(6).fill('jelly'))
 candyFactoryAccess.secret=false
})
test('magic collection requires a ticket, respects time, and remembers seasonal variations separately',()=>{
 const options={season:'spring',time:'noon'},locked=emptyCandyProgress();assert.deepEqual(collectMagicCandy(locked,'prism',options),locked)
 let p={...locked,ticket:true};assert.deepEqual(collectMagicCandy(p,'starlight',options),p)
 p=collectMagicCandy(p,'starlight',{...options,time:'evening'});p=collectMagicCandy(p,'seasonal',options);p=collectMagicCandy(p,'seasonal',{...options,season:'winter'});p=collectMagicCandy(p,'blossom',{...options,time:'morning'})
 assert.deepEqual(Object.keys(p.collection).sort(),['blossom','seasonal-spring','seasonal-winter','starlight']);assert.deepEqual(collectMagicCandy(p,'seasonal',options),p)
})
test('factory renders all six spaces and time-limited exhibits without invalid geometry',async()=>{
 const mounted=await mountBookcase(Factory,{shop:room,time:'noon',season:'summer'},{browser:true})
 try{for(const name of ['candy-story-garden','flowing-chocolate-waterfall','floating-marshmallow-jelly-islands','round-cookie-bridge-details','chocolate-production-line','rotating-sugar-coating-drum','circular-candy-gallery','magic-sweets-room','bonbon-packing-room','working-glass-pipe-network','glass-candy-chandelier'])assert.ok(mounted.scene.getObjectByName(name),name)
  assert.equal(mounted.scene.getObjectByName('magic-candy-starlight'),undefined);assert.ok(mounted.scene.getObjectByName('magic-candy-seasonal'))
  await mounted.render({shop:room,time:'evening',season:'winter'});assert.ok(mounted.scene.getObjectByName('magic-candy-starlight'));assert.equal(mounted.scene.getObjectByName('magic-candy-blossom'),undefined)
  const b=new THREE.Box3().setFromObject(mounted.scene);assert.ok([...b.min,...b.max].every(Number.isFinite));assert.ok(b.max.y<=room.height+.21)
 }finally{await mounted.dispose()}
})
test('pipe cargo and conveyor animate inside their equipment and stop buffer updates when hidden',async()=>{
 const mounted=await mountBookcase(Machines,{}, {browser:true})
 try{mounted.advance(1);mounted.advance(2);const pipe=mounted.scene.getObjectByName('candies-travelling-through-pipes'),belt=mounted.scene.getObjectByName('moving-chocolate-conveyor'),before=[...belt.instanceMatrix.array];assert.ok([...pipe.instanceMatrix.array,...before].every(Number.isFinite));mounted.advance(3);assert.notDeepEqual([...belt.instanceMatrix.array],before)
  const version=pipe.instanceMatrix.version;mounted.scene.visible=false;mounted.advance(4);assert.equal(pipe.instanceMatrix.version,version);mounted.scene.visible=true;mounted.advance(5);assert.ok(pipe.instanceMatrix.version>version)
 }finally{await mounted.dispose()}
})

test('the wall-to-wall river has three continuous crossings and no walkable shortcuts',()=>{
 const r=CHOCOLATE_RIVER
 assert.equal(r.right-r.left,room.w)
 assert.ok(r.width>=2.6*4&&r.level< -2&&r.bottom<r.level)
 for(const x of r.crossings){
  const a=point(x,r.bridgeFront+.04),b=point(x,r.bridgeBack-.04)
  assert.ok(clearClickSegment(a,b,world))
  assert.ok(clearClickSegment(b,a,world))
  assert.ok(candyBridgeLift(x,0)>.4)
 }
 for(const x of [-25.4,-22,-8,4,12,19,25.4]){
  const p=point(x,chocolateCenter(x))
  assert.equal(walkHeight(p.x,p.z,0,world),null)
 }
})

test('the spiral can be climbed to the postcard and descended without stepping off the gallery',()=>{
 const arc=Array.from({length:86},(_,i)=>point(10+2.56*Math.sin(i*1.5*Math.PI/85),22+2.56*Math.cos(i*1.5*Math.PI/85)))
 const move=(p,q)=>movePlayer(p,q.x-p.x,q.z-p.z,world)
 const top=arc.reduce(move,arc[0])
 assert.ok(Math.abs(top.level-4.8)<.01)
 const card=move(top,point(7.44,25.2))
 assert.equal(nearbyCandyStation(card)?.id,'lookout')
 assert.equal(nearbyCandyStation(point(7.44,25.2)),null)
 assert.ok(move(card,point(3,25.2)).level>4.65)
 assert.ok(arc.reverse().reduce(move,card).level<.01)
})

test('a keepsake opens the vault and saved custom sweets and wrapping survive a record merge',()=>{
 const old={version:1,batches:{},selection:['jelly'],ticket:false,boxes:[],collection:{}}
 const start=checkedCandyProgress(old)
 assert.equal(findSouvenir(start,'recipe').finds.recipe,undefined)
 const unlocked=findSouvenir(start,'bottle')
 assert.equal(canVisitStore(unlocked),true)
 assert.equal(unlocked.ticket,false)
 const c=designCandy(unlocked,{flavour:'꿀',colour:'박하',shape:'하트'},'mint')
 const style={box:'박하',ribbon:'황금',pattern:'dot'}
 const gift=packCandyBox({...c,selection:['mint','jelly']},{id:'one',style,random:()=>.5})
 const both=mergeCandyProgress(start,{...gift,displayId:'one'},findSouvenir(start,'card'))
 const result=checkedCandyProgress(JSON.parse(JSON.stringify(both)))
 assert.deepEqual(result.boxes[0].style,style)
 assert.equal(result.displayId,'one')
 assert.equal(result.creations[0].shape,'하트')
 assert.ok(result.finds.card&&result.finds.bottle)
 assert.equal(factoryStock(result).stock.jelly.packed,1)
 assert.throws(()=>checkedCandyProgress({...result,creations:[]}))
 assert.deepEqual(mergeCandyProgress(start,result,result),result)
})
test('the third-person camera clears the entrance and the shop bell threshold never loops',()=>{
 const tran=z=>{const [x,wz]=shopPoint(outer,0,z);return {x,z:wz,level:0}}
 const start=tran(outer.d/2-1.5),end=tran(outer.d/2-1.7)
 const third=alleyPortalTransition(start,end,'third'),first=alleyPortalTransition(start,end,'first')
 assert.ok(Math.hypot(first.x-third.x,first.z-third.z)>4)
 assert.equal(walkHeight(third.x,third.z,third.level,world),0)
 assert.equal(alleyPortalTransition(third,third,'third'),null)
})
