import test from 'node:test'
import assert from 'node:assert/strict'
import {SPA_ROOMS,SPA_BATH,SPA_ONSEN,GARDEN_BATHS} from '../src/forestSpaLayout.js'
import {SPRING_BATH,SPRING_POOL,BASEMENT_HEIGHT as H,SPRING_WATER_HEIGHT} from '../src/basementLayout.js'
import {advanceSpaWater,requestSpaReturn,insideBath} from '../src/forestSpaMotion.js'
import {advanceThermalDoors,makeThermalDoors} from '../src/thermalDoors.js'
import {walkHeight,movePlayer} from '../src/navigation.js'
import {springEntryPose} from '../src/springEntry.js'
import {ROOM_SPOTS} from '../src/layout.js'

test('the three expanded rooms are shut on arrival, open from either side, close on departure and do not obstruct the ground floor',()=>{
 const doors=makeThermalDoors(),world={thermalDoors:doors,end:45,entranceOpen:true}
 for(const {id,bounds:[l,r],door:z} of SPA_ROOMS){
  const [x]=ROOM_SPOTS['spa-'+id]
  assert.ok(r-l>=12&&r-x>2.15)
  assert.equal(walkHeight(x,z,H,world),H)
  for(const dir of [-1,1]){
   assert.equal(walkHeight(r,z,H,world),null)
   let p={x:r-dir*2.35,z,level:H}
   for(let i=0;i<90;i++){
    advanceThermalDoors(doors,p,1/60)
    p=movePlayer(p,dir*.06,0,world)
   }
   assert.ok((p.x-r)*dir>2,id)
   for(let i=0;i<60;i++)advanceThermalDoors(doors,p,1/60)
   assert.equal(doors[id],0)
  }
 }
})
const baths=[[SPRING_POOL,SPRING_BATH],[SPA_ONSEN,SPA_BATH],...GARDEN_BATHS.map(b=>[b,b.seat])]
test('seated waterline stays just below each avatar muzzle',()=>{
 for(const [name,mouth] of Object.entries({fox:.752,saha:.752,ghost:.563,noa:.563,labrador:.813,jindo:.808,rabbit:.772,oat:.772})){
  for(const [,seat] of baths){
   const pose=springEntryPose(seat,1,name),height=pose.y+mouth-H-SPRING_WATER_HEIGHT
   assert.equal(pose.amount,1)
   assert.ok(height>.06&&height<.12,name)
  }
 }
})
for(const [pool,seat] of baths)test(seat.id+' can wade, sit in place, stay inside the shore and safely return to the step',()=>{
 const s={seat,phase:'seated'},base={...springEntryPose(seat,1,'fox'),rotation:seat.turn+Math.PI}
 let pose=base
 function step(input){
  const r=advanceSpaWater(s,base,.05,input)
  assert.ok(insideBath(pool,r.pose.x,r.pose.z))
  assert.ok(Math.hypot(r.pose.x-pose.x,r.pose.z-pose.z)<.1)
  pose=r.pose
  return r.exit
 }
 for(let i=0;i<11;i++)step({x:pool.x-base.x,z:pool.z-base.z})
 assert.ok(pose.walking&&pose.amount<.1)
 const here=pose
 for(let i=0;i<17;i++)step()
 assert.equal(pose.amount,1)
 assert.equal(pose.y,base.y)
 assert.equal(pose.x,here.x)
 assert.equal(pose.z,here.z)
 for(const [x,z] of [[1,0],[0,1],[-1,0],[0,-1]])for(let j=0;j<135;j++)step({x,z})
 assert.ok(requestSpaReturn(s,true))
 let left=false
 for(let j=0;j<600&&!left;j++)left=step()
 assert.ok(left)
 assert.equal(s.spaWater,undefined)
 assert.deepEqual(pose,base)
})
