import test from 'node:test'
import assert from 'node:assert/strict'
import {BOOK_BAR} from '../src/readingLoungeLayout.js'
import {walkHeight,movePlayer} from '../src/navigation.js'
import {interactionAt} from '../src/interactions.js'
const world={end:45,gateReady:true,entranceOpen:true}
test('book bar counter blocks passage while its approach and sofa aisle remain connected',()=>{
 const [l,r,b,f]=BOOK_BAR.rect
 assert.equal(walkHeight((l+r)/2,(b+f)/2,7.2,world),null)
 let p={x:8,z:0,level:7.2}
 for(const target of [{x:8.8,z:0},{x:8.8,z:-3.35},BOOK_BAR.point]){
  p=movePlayer(p,target.x-p.x,target.z-p.z,world)
  assert.ok(Math.hypot(p.x-target.x,p.z-target.z)<.02)
 }
 assert.equal(interactionAt(p,{world})?.type,'bookbar')
 assert.notEqual(interactionAt({...p,level:0},{world})?.type,'bookbar')
})


