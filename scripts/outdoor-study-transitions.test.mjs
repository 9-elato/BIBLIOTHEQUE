import test from 'node:test'
import assert from 'node:assert/strict'
import {walkHeight,movePlayer} from '../src/navigation.js'
import {findClickPath,clearClickSegment} from '../src/clickNavigation.js'
import {FOREST_BANKS,LOWER_BANKS,RAIN_GARDEN} from '../src/outdoorTransitions.js'
import {RAIN_BENCH,RAIN_PAVING} from '../src/quietLayout.js'
import {STUDY_CHAIR} from '../src/roomFurniture.js'
import {STUDY_RECORD_CONSOLE,STUDY_LAMP_TABLE} from '../src/studyFurnitureLayout.js'
import {STUDY_EXIT} from '../src/eastMeadowLayout.js'
import {STUDY_GARDEN_DOOR,studyGardenDoorBlocks,advanceStudyGardenDoor} from '../src/studyGardenDoor.js'
import {SEATS} from '../src/seating.js'
const world={end:45,gateReady:true,entranceOpen:true}

test('planted banks block both levels while the sunken opening has no phantom upper floor',()=>{
 for(const [banks,level] of [[FOREST_BANKS,0],[LOWER_BANKS,-5.2]])for(const {id,rect:[l,r,b,f]} of banks)assert.equal(walkHeight((l+r)/2,(b+f)/2,level,world),null,id)
 assert.equal(walkHeight(19,28.55,0,world),null)
 assert.equal(walkHeight(19,28.55,-5.2,world),-5.2)
 assert.equal(walkHeight(11,23,0,world),null)
 assert.equal(walkHeight(11,23,-5.2,world),-5.2)
 let p={x:8,z:22,level:0}
 for(const [x,z] of [[8,30],[0,30],[0,23]]){p=movePlayer(p,x-p.x,z-p.z,world);assert.ok(Math.hypot(p.x-x,p.z-z)<.01)}
 const edge=movePlayer({x:8,z:23,level:0},5,0,world)
 assert.ok(edge.x<FOREST_BANKS[2].rect[0]-.2)
})

test('rain garden is in the seated sightline with a clear front walkway',()=>{
 const [l,r,b,f]=RAIN_GARDEN.rect
 assert.ok(RAIN_BENCH.x>l&&RAIN_BENCH.x<r&&b>RAIN_BENCH.z)
 assert.ok(b-RAIN_PAVING[3]>=1.6-1e-6)
 assert.ok(f<-6,'foliage stays clear of the building wall')
 assert.equal(walkHeight(RAIN_GARDEN.basin[0],RAIN_GARDEN.basin[2],0,world),null)
 const start={x:20,z:-13.6,level:0},end={x:26,z:-13.6,level:0}
 assert.ok(clearClickSegment(start,end,world))
 const path=findClickPath({x:24.1,z:-15.9,level:0},{x:27,z:-9,level:0},world)
 assert.ok(path?.length,'click movement goes around the garden')
})

test('study chair faces the writing counter and the lamp has its own clear table footprint',()=>{
 const seat=SEATS.find(s=>s.id===STUDY_CHAIR.id)
 assert.equal(seat.turn,Math.PI)
 assert.ok(seat.entry.z<STUDY_CHAIR.z)
 assert.ok(Math.cos(seat.turn)<-.99)
 assert.equal(walkHeight(seat.entry.x,seat.entry.z,0,world),0)
 assert.equal(walkHeight(STUDY_LAMP_TABLE.x,STUDY_LAMP_TABLE.z,0,world),null)
 assert.equal(STUDY_LAMP_TABLE.top,.78)
 assert.ok(STUDY_RECORD_CONSOLE.rect[2]>=-27.7,'record console ends at the north counter edge')
 assert.ok(STUDY_RECORD_CONSOLE.rect[3]<STUDY_EXIT.z-1.4,'record cabinet clears the garden doorway')
 assert.ok(clearClickSegment({x:5.4,z:-21,level:0},{x:5.4,z:-26.8,level:0},world))
})

test('garden door opens from both sides, protects the visitor, and closes only after departure',()=>{
 for(const x of [5.6,9.2]){
  const door={amount:0},p={x,z:STUDY_EXIT.z,level:0}
  assert.equal(studyGardenDoorBlocks(STUDY_GARDEN_DOOR.x,p.z,door),true)
  for(let i=0;i<60;i++)advanceStudyGardenDoor(door,1/60,p,true)
  assert.equal(door.amount,1)
  assert.equal(studyGardenDoorBlocks(STUDY_GARDEN_DOOR.x,p.z,door),false)
  const inside={x:STUDY_GARDEN_DOOR.x,z:STUDY_EXIT.z,level:0}
  for(let i=0;i<240;i++)advanceStudyGardenDoor(door,1/60,inside,false)
  assert.equal(studyGardenDoorBlocks(inside.x,inside.z,door),false,'do not close onto a visitor even when relocking')
  for(let i=0;i<240;i++)advanceStudyGardenDoor(door,1/60,{x:12,z:-25,level:0},true)
  assert.equal(door.amount,0)
 }
 const locked={amount:0};advanceStudyGardenDoor(locked,1,{x:8,z:STUDY_EXIT.z,level:0},false);assert.equal(locked.amount,0)
})

test('automatic garden door is included in floor-click plans and live movement still blocks a closed leaf',()=>{
 const door={amount:0},w={...world,gardenDoor:door},a={x:5,z:STUDY_EXIT.z,level:0},b={x:10,z:STUDY_EXIT.z,level:0}
 assert.ok(movePlayer(a,5,0,w).x<STUDY_GARDEN_DOOR.x)
 assert.ok(findClickPath(a,b,w)?.length)
 assert.equal(door.amount,0,'planning must not mutate the physical door')
 door.amount=1
 assert.ok(clearClickSegment(a,b,w));assert.ok(clearClickSegment(b,a,w))
 assert.equal(findClickPath(a,b,{...w,gateReady:false}),null)
})
