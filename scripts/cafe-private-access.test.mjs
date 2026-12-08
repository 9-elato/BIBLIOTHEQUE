import test from 'node:test'
import assert from 'node:assert/strict'
import {PRIVATE_ROOMS,PRIVATE_PANTRY,privateDoorApproach,cafeX,cafeZ,CAFE_STAIR} from '../src/cafeExpansion.js'
import {SEATS,startSitting,advanceSeating,startStanding} from '../src/seating.js'
import {interactionAt} from '../src/interactions.js'
import {movePlayer,walkHeight,stairPoint} from '../src/navigation.js'
import {findClickPath} from '../src/clickNavigation.js'
import {propGeometry} from '../src/propGeometry.js'
import {clothThickness} from '../src/clothThickness.js'
import {fitPrivateThrow,PRIVATE_LAP_WIDTH_SCALE} from '../src/privateCloth.js'
const world={end:45,gateReady:true,entranceOpen:true}

test('upper landing connects to the pantry and all three private room doors',()=>{
 const start={x:CAFE_STAIR.to[0],z:CAFE_STAIR.to[2]-.4,level:7.2}
 for(const goal of [PRIVATE_PANTRY.approach,...PRIVATE_ROOMS.map(privateDoorApproach)])assert.ok(findClickPath(start,{...goal,level:7.2},world),JSON.stringify(goal))
})
test('private rooms offer sitting without any reservation, with clear approach and dismount',()=>{
 for(const room of PRIVATE_ROOMS)for(const character of ['labrador','fox','ghost']){
  const seat=SEATS.find(s=>s.id===room.id),origin={...seat.entry,level:7.2,yaw:0,character}
  assert.equal(interactionAt(origin,{...world,world},true)?.type,'seat')
  assert.ok(findClickPath({...privateDoorApproach(room),level:7.2},origin,world),room.id)
  let state=startSitting(origin,seat,world)
  for(let i=0;i<30;i++)state=advanceSeating(state,.05,world).seating
  assert.equal(state.phase,'seated');assert.equal(state.transitionBlocked,false)
  state=startStanding(state,world)
  for(let i=0;i<30&&state;i++)state=advanceSeating(state,.05,world).seating
  assert.equal(state,null)
 }
})
test('cafe staircase remains connected while the west wall blocks at every tread height',()=>{
 let p={x:CAFE_STAIR.from[0],z:CAFE_STAIR.from[2],level:0}
 for(let i=1;i<=400;i++){
  const [x,y,z]=stairPoint(CAFE_STAIR,i/400)
  p=movePlayer(p,x-p.x,z-p.z,world)
  assert.ok(Math.abs(p.level-y)<.001,`step ${i}`)
  if(y<7)assert.equal(walkHeight(cafeX(-33.92),z,y,world),null)
 }
 assert.equal(p.level,7.2)
})
test('walls block shoulder penetration from both sides and room doorways stay open',()=>{
 for(const level of [0,7.2]){
  for(const z of [18,23,28])for(const direction of [-1,1]){
   const wallX=level===0?-34:-48,start={x:cafeX(wallX)+direction*.8,z:cafeZ(z),level}
   const moved=movePlayer(start,-direction*1.6,0,world)
   assert.ok((moved.x-cafeX(wallX))*direction>.38)
  }
 }
 for(const room of PRIVATE_ROOMS){
  const p={...privateDoorApproach(room),level:7.2}
  const moved=movePlayer(p,cafeX(room.doorX-1)-p.x,0,world)
  assert.ok(Math.abs(moved.x-cafeX(room.doorX-1))<.001)
  assert.equal(walkHeight(cafeX(room.doorX+.3),cafeZ(room.doorZ+1.5),7.2,world),null)
 }
})
test('thick private throw clears the armrest and lap cloth fits between both arms',()=>{
 const source=fitPrivateThrow(propGeometry('cafe_throw')),g=clothThickness(source,.022),p=g.getAttribute('position')
 for(let i=0;i<p.count;i++)if(p.getX(i)>=.48&&p.getX(i)<=.68&&Math.abs(p.getZ(i))<.65)assert.ok(p.getY(i)>.94)
 const lap=propGeometry('lap_blanket');lap.scale(PRIVATE_LAP_WIDTH_SCALE,1,1)
 const thick=clothThickness(lap,.022);thick.computeBoundingBox()
 assert.ok(thick.boundingBox.max.x<.46&&thick.boundingBox.min.x>-.46)
 source.dispose();g.dispose();lap.dispose();thick.dispose()
})
