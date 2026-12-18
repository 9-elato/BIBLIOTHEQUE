import test from 'node:test'
import assert from 'node:assert/strict'
import {seatsForWorld,startSitting,startStanding,advanceSeating} from '../src/seating.js'
import {walkHeight,movePlayer} from '../src/navigation.js'
import {findClickPath} from '../src/clickNavigation.js'
import {CHARACTER_PROFILES} from '../src/avatarCharacters.js'
import {makeStacks} from '../src/layout.js'
import {makeLadders} from '../src/ladderSystem.js'
import {stackBayTop,belowBookbar} from '../src/stacksLayout.js'
import {quietActionAt,RAIN_BENCH,RAIN_TABLE,RAIN_UMBRELLA} from '../src/quietLayout.js'
import {maruZ} from '../src/seaWalk.js'
import {groundRoomFloors,LOUNGE_FLOOR,VERANDA_FLOORS} from '../src/floorSurfaces.js'
const layout=makeStacks([]),world={end:layout.end,gateReady:true,entranceOpen:true,verandaDoor:{open:true,amount:1},ladders:makeLadders(layout)}

test('lounge / sea: walls and ocean sill preserve avatar clearance',()=>{
 for(const [x,z] of [[-20.35,0],[-19,-6.45],[-19,6.45],[-20.2,maruZ(-10)],[-9.1,maruZ(-10)],[-14,maruZ(-13.6)]])
  assert.equal(walkHeight(x,z,0,world),null,`wall clearance ${x},${z}`)
 const p=movePlayer({x:-19,z:0,level:0},-4,0,world)
 assert.ok(p.x>=-20.235,'west plaster and avatar radius')
})

test('lounge / sea / stacks / corridor: all seats have two-way routes and all characters can sit and leave',()=>{
 const seats=seatsForWorld(world).filter(s=>s.id.startsWith('lounge-')||s.id.startsWith('veranda-')||s.id.startsWith('forest-')||s.id.startsWith('wing-')||s.id===RAIN_BENCH.id)
 assert.ok(seats.length>=20)
 for(const seat of seats){
  const start=seat.id===RAIN_BENCH.id?{x:20.5,z:-15.9,level:0}:seat.id.startsWith('lounge-')||seat.id.startsWith('veranda-')?{x:-8.2,z:0,level:0}:{x:8.4,z:0,level:0}
  assert.ok(findClickPath(start,{...seat.entry,level:0},world),seat.id+' approach')
  assert.ok(findClickPath({...seat.entry,level:0},start,world),seat.id+' return')
  for(const {id:character} of CHARACTER_PROFILES){
   let state=startSitting({...seat.entry,level:0,yaw:0,bodyYaw:0,character},seat,world),result
   assert.ok(state,seat.id+'/'+character)
   for(let i=0;i<180&&state.phase!=='seated';i++)state=advanceSeating(state,1/60,world).seating
   assert.equal(state.phase,'seated')
   state=startStanding(state,world);assert.equal(state.exitBlocked,false,seat.id+' exit blocked')
   for(let i=0;i<360&&state;i++){result=advanceSeating(state,1/60,world);state=result.seating}
   assert.equal(state,null,seat.id+' leave');assert.equal(walkHeight(result.pose.x,result.pose.z,0,world),0)
  }
 }
})

test('corridor: umbrella and tea table offer actions where visitors actually stand',()=>{
 for(const point of [{x:RAIN_UMBRELLA.x,z:RAIN_UMBRELLA.z-.65},{x:RAIN_TABLE.x,z:RAIN_TABLE.z+1}]){
  const p={...point,level:0};assert.equal(walkHeight(p.x,p.z,0,world),0)
  assert.equal(quietActionAt(p)?.kind,'quiet-rain')
 }
 assert.equal(quietActionAt({...RAIN_BENCH.entry,level:0}),null,'bench keeps sitting priority')
 assert.equal(quietActionAt({x:RAIN_UMBRELLA.x,z:RAIN_UMBRELLA.z-.65,level:7.2}),null)
})

test('stacks reading wing: skirting and exterior arch leave body clearance as shelves grow',()=>{
 for(const end of [world.end,world.end+34]){
  const w={...world,end}
  for(const [x,z] of [[end+2,15.65],[end+2,-15.65],[end-.65,12],[end+11.65,3]])
   assert.equal(walkHeight(x,z,0,w),null,`wing wall ${x},${z}`)
  assert.equal(walkHeight(end+12,0,0,w),0,'east doorway stays open')
 }
})

test('stacks under the bookbar use shorter shelves and leave headroom throughout ladder travel',()=>{
 for(const books of [[],Array.from({length:220},(_,id)=>({id,category:'소설'}))]){
  const layout=makeStacks(books),ladders=makeLadders(layout)
  assert.equal(ladders[0].climb.maxHeight,4.85)
  assert.equal(ladders.at(-1).climb.maxHeight,6.3,'tall gallery retains full climb')
  for(const ladder of ladders)if(belowBookbar(ladder.min-.5,ladder.max+.5)){
   assert.ok(ladder.height<6.94)
   assert.ok(ladder.railHeight+.05<6.94)
   assert.ok(ladder.climb.maxHeight+1.9<6.94,'head and ears below upper floor')
  }
  for(const section of layout.sections)for(const c of section.cases)
   if(belowBookbar(c.x-1.65,c.x+1.65))assert.ok(stackBayTop(c.x)<6.94)
 }
})

test('ground floors: lounge, veranda, stacks and wing have one top surface per patch',()=>{
 const floors=[LOUNGE_FLOOR,...VERANDA_FLOORS,...groundRoomFloors(world.end).map(s=>s.rect)]
 for(let i=0;i<floors.length;i++)for(let j=i+1;j<floors.length;j++){
  const a=floors[i],b=floors[j],w=Math.min(a[1],b[1])-Math.max(a[0],b[0]),d=Math.min(a[3],b[3])-Math.max(a[2],b[2])
  assert.ok(w<=1e-8||d<=1e-8,`overlapping slabs ${i},${j}`)
 }
})
