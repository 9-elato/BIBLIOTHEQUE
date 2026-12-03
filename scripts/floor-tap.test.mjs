import test from 'node:test'
import assert from 'node:assert/strict'
import {startFloorTap,updateFloorTap,isFloorTap} from '../src/floorTap.js'
const rect={left:0,top:0,width:390,height:800},event=(type,x=120,y=300,id=1)=>({type,clientX:x,clientY:y,pointerId:id,pointerType:'touch'})
test('mobile floor taps tolerate finger jitter without becoming camera drags',()=>{
 const t=startFloorTap(event('pointerdown'));assert.equal(updateFloorTap(t,event('pointermove',128,306)),false)
 assert.ok(isFloorTap(t,event('pointerup',128,306),rect))
})
test('drag, pinch pointers, cancellation and off-canvas releases never start walking',()=>{
 const t=startFloorTap(event('pointerdown'));updateFloorTap(t,event('pointermove',145));assert.equal(isFloorTap(t,event('pointerup'),rect),false)
 for(const e of [event('pointercancel'),event('pointerup',120,300,2),event('pointerup',500),event('pointerup',160)])assert.equal(isFloorTap(startFloorTap(event('pointerdown')),e,rect),false)
 assert.equal(isFloorTap(null,event('pointerup'),rect),false)
})
