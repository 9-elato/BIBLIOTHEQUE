import test from 'node:test'
import assert from 'node:assert/strict'
import {clampPanelOffset,panelKeyDelta} from '../src/panelPosition.js'
const view={left:0,top:0,width:1000,height:800}
test('popup movement is bounded on every edge and retains valid requested positions',()=>{
 const rect={left:200,top:100,width:400,height:300},zero={x:0,y:0}
 assert.deepEqual(clampPanelOffset(rect,zero,{x:40,y:60},view),{x:40,y:60})
 assert.deepEqual(clampPanelOffset(rect,zero,{x:-900,y:-900},view),{x:-192,y:-92})
 assert.deepEqual(clampPanelOffset(rect,zero,{x:900,y:900},view),{x:392,y:392})
})
test('repeated drags use the untransformed base rather than accumulating offsets twice',()=>{
 const first={x:40,y:60},moved={left:240,top:160,width:400,height:300}
 assert.deepEqual(clampPanelOffset(moved,first,{x:80,y:120},view),{x:80,y:120})
 assert.deepEqual(clampPanelOffset(moved,first,{x:0,y:0},view),{x:0,y:0})
})
test('mobile keyboard and shifted visual viewport keep the title handle reachable',()=>{
 const mobile={left:0,top:150,width:390,height:320},rect={left:60,top:360,width:300,height:290}
 const next=clampPanelOffset(rect,{x:0,y:0},{x:300,y:0},mobile)
 assert.equal(rect.left+next.x+rect.width,382)
 assert.equal(rect.top+next.y+rect.height,462)
 assert.ok(rect.top+next.y>=158)
 // Even an oversized panel is pinned by its top edge, never by its hidden bottom.
 const over=clampPanelOffset({...rect,height:500},{x:0,y:0},{x:0,y:0},mobile)
 assert.equal(rect.top+over.y,158)
})
test('content growth and rotation reclamp a previously saved panel position',()=>{
 const old={x:300,y:200},rect={left:500,top:300,width:350,height:450}
 const small={left:0,top:0,width:600,height:500}
 const next=clampPanelOffset(rect,old,old,small)
 assert.equal(rect.left-old.x+next.x+rect.width,592)
 assert.equal(rect.top-old.y+next.y+rect.height,492)
})
test('keyboard movement has fine and coarse steps and ignores unrelated keys',()=>{
 assert.deepEqual(panelKeyDelta('ArrowLeft'),{x:-12,y:0})
 assert.deepEqual(panelKeyDelta('ArrowDown',true),{x:0,y:40})
 assert.equal(panelKeyDelta('Escape'),null)
 assert.equal(panelKeyDelta('Tab'),null)
})
