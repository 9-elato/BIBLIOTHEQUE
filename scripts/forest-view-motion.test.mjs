import test from 'node:test'
import assert from 'node:assert/strict'
import {forestViewShift} from '../src/forestViewMotion.js'

test('window view reveals scenery behind the frame rather than following the viewer',()=>{
 const right=forestViewShift({x:2,y:1,z:3},3,5)
 const left=forestViewShift({x:-2,y:-1,z:3},3,5)
 assert.ok(right[0]<0&&right[1]<0)
 assert.equal(right[0],-left[0]);assert.equal(right[1],-left[1])
 const far=forestViewShift({x:2,y:1,z:20},3,5)
 assert.ok(Math.abs(far[0])<Math.abs(right[0]))
 assert.ok(Math.abs(far[1])<Math.abs(right[1]))
})
test('forest layers retain texture coverage even at close grazing views and maximum wind',()=>{
 for(const width of [1.17,3.1,5.6])for(const height of [3.65,6.4,7.4]){
  for(const x of [-100,-3,0,3,100])for(const y of [-20,0,20])for(const z of [0,.1,1,20]){
   const shift=forestViewShift({x,y,z},width,height)
   // Near foliage has the largest travel: sway + flutter at rainy wind strength.
   const motion=[(1.35*.009+.002)*1.15,.0015*1.15]
   shift.forEach((value,axis)=>{
    assert.ok(.14+value-motion[axis]>0)
    assert.ok(.86+value+motion[axis]<1)
   })
  }
 }
})
