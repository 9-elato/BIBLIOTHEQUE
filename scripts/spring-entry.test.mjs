import test from 'node:test'
import assert from 'node:assert/strict'
import {springEntryPose,SPRING_ENTRY_DURATION} from '../src/springEntry.js'
import {SPRING_BATH} from '../src/basementLayout.js'
import {SPRING_FINISH} from '../src/spaceFinishes.js'
import {startSitting,startStanding,advanceSeating} from '../src/seating.js'
import {verandaPourMotion} from '../src/verandaRitual.js'

test('bath sits on the rim before lowering feet, then lowers into the water',()=>{
 const a=springEntryPose(SPRING_BATH,.3),b=springEntryPose(SPRING_BATH,.55),c=springEntryPose(SPRING_BATH,.8),d=springEntryPose(SPRING_BATH,1)
 assert.equal(a.amount,1);assert.equal(a.bathFeet,0);assert.equal(b.bathFeet,1)
 assert.equal(a.x,b.x);assert.equal(a.y,b.y)
 assert.ok(Math.abs(a.y-SPRING_BATH.level-SPRING_FINISH.copingTop-.04)<1e-9)
 assert.ok(c.x<b.x&&c.y<b.y);assert.equal(c.bathFeet,1)
 assert.equal(d.x,SPRING_BATH.anchor.x);assert.equal(d.y,SPRING_BATH.level+SPRING_BATH.height)
 assert.ok(Math.sin(SPRING_BATH.turn)<0,'the face points into the pool')
})
test('all three characters can complete continuous entry and reverse exit',()=>{
 const world={end:45,gateReady:true,entranceOpen:true}
 for(const character of ['ghost','fox','labrador']){
  let state=startSitting({...SPRING_BATH.entry,level:SPRING_BATH.level,yaw:0,character},SPRING_BATH,world)
  assert.equal(state.duration,SPRING_ENTRY_DURATION)
  const entering=[]
  while(state.phase!=='seated'){const r=advanceSeating(state,1/60,world);entering.push(r.pose);state=r.seating;assert.ok(entering.length<240)}
  state=startStanding(state,world);const leaving=[]
  while(state){const r=advanceSeating(state,1/60,world);leaving.push(r.pose);state=r.seating;assert.ok(leaving.length<240)}
  for(const frames of [entering,leaving])for(let i=1;i<frames.length;i++){
   assert.ok(Math.hypot(frames[i].x-frames[i-1].x,frames[i].y-frames[i-1].y)<.04)
   assert.ok(Math.abs(frames[i].bathFeet-frames[i-1].bathFeet)<.07)
  }
  assert.equal(leaving.at(-1).amount,0);assert.equal(leaving.at(-1).x,SPRING_BATH.entry.x)
  assert.ok(entering.filter(p=>p.bathStage==='feet').length>20,'visible pause on the coping')
 }
})
test('veranda stream starts after the pot lifts and stops before it rests',()=>{
 assert.equal(verandaPourMotion({stage:'pouring',elapsed:0}).flow,0)
 assert.equal(verandaPourMotion({stage:'pouring',elapsed:.24}).flow,0)
 const mid=verandaPourMotion({stage:'pouring',elapsed:1.2})
 assert.equal(mid.lift,1);assert.equal(mid.flow,1);assert.ok(mid.fill>0&&mid.fill<1)
 assert.equal(verandaPourMotion({stage:'pouring',elapsed:2.16}).flow,0)
 for(const stage of ['choose','steeping','ready','sipping','empty']){
  const m=verandaPourMotion({stage,elapsed:1});assert.equal(m.flow,0);assert.equal(m.lift,0)
 }
 assert.equal(verandaPourMotion(null).fill,0)
})
