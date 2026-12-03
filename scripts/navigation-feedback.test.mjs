import test from 'node:test'
import assert from 'node:assert/strict'
import {behindViewYaw,movementVector} from '../src/cameraMovement.js'
import {setWalkFeedback,walkSnapshot,subscribeWalk,remainingWalkDistance,walkMessage} from '../src/walkFeedback.js'
import {clampPanelOffset} from '../src/panelPosition.js'

test('camera alignment points ahead of the avatar in all directions without rotating its body',()=>{
 for(const facing of [0,Math.PI/2,Math.PI,-Math.PI/2,7*Math.PI]){
  const forward=movementVector(behindViewYaw(facing),1,0)
  assert.ok(Math.abs(forward.x+Math.sin(facing))<1e-9)
  assert.ok(Math.abs(forward.z+Math.cos(facing))<1e-9)
 }
})
test('remaining distance follows the detour, not a straight line through furniture',()=>{
 const path=[{x:0,z:3},{x:4,z:3}]
 assert.equal(remainingWalkDistance({x:0,z:0},path),7)
 assert.equal(remainingWalkDistance({x:0,z:2},path),5)
 assert.equal(remainingWalkDistance({x:4,z:3},[]),0)
})
test('movement feedback updates at half-metre boundaries and cancellation clears the destination',()=>{
 setWalkFeedback('idle');let updates=0;const stop=subscribeWalk(()=>updates++)
 setWalkFeedback('planning');assert.match(walkMessage(walkSnapshot()),/길을 찾는/)
 setWalkFeedback('moving',4.45);const first=walkSnapshot()
 setWalkFeedback('moving',4.35);assert.equal(walkSnapshot(),first)
 setWalkFeedback('moving',3.9);assert.equal(walkSnapshot().distance,4)
 assert.equal(updates,3)
 setWalkFeedback('idle');assert.deepEqual(walkSnapshot(),{phase:'idle',distance:null})
 stop();setWalkFeedback('idle');assert.equal(updates,4)
})
test('arrival, blocked route and unavailable route have distinct notices',()=>{
 const messages=['arrived','blocked','unreachable'].map(phase=>{setWalkFeedback(phase);return walkMessage(walkSnapshot())})
 assert.equal(new Set(messages).size,3);assert.ok(messages.every(Boolean));setWalkFeedback('idle')
})
test('expanding a compact panel near the corner restores content within the viewport',()=>{
 const view={left:0,top:0,width:390,height:700}
 const expanded={left:180,top:510,width:360,height:520},offset={x:120,y:100}
 const next=clampPanelOffset(expanded,offset,offset,view)
 const left=expanded.left-offset.x+next.x,top=expanded.top-offset.y+next.y
 assert.ok(left>=8&&left+expanded.width<=382)
 assert.ok(top>=8&&top+expanded.height<=692)
})
