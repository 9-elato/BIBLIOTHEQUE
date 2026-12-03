import test from 'node:test'
import assert from 'node:assert/strict'
import {CAFE_BAR_PARTS,CAFE_SERVICE} from '../src/cafeLayout.js'

const bounds=(p,s)=>[p[0]-s[0]/2,p[0]+s[0]/2,p[2]-s[2]/2,p[2]+s[2]/2]
test('U bar has continuous joints without overlapping coplanar countertops',()=>{
 const tops=CAFE_BAR_PARTS.map(b=>bounds(b.p,b.top))
 for(let i=0;i<tops.length;i++)for(let j=i+1;j<tops.length;j++){
  const a=tops[i],b=tops[j]
  const area=Math.max(0,Math.min(a[1],b[1])-Math.max(a[0],b[0]))*Math.max(0,Math.min(a[3],b[3])-Math.max(a[2],b[2]))
  assert.ok(area<1e-8,'counter tops must not overlap')
 }
 assert.ok(Math.abs(tops[0][2]-tops[2][3])<1e-8)
 assert.ok(Math.abs(tops[0][3]-tops[1][2])<1e-8)
 // Every tool remains supported after shortening the bar spine.
 for(const p of [CAFE_SERVICE.grinder,...CAFE_SERVICE.drips,CAFE_SERVICE.kettle,CAFE_SERVICE.menu,CAFE_SERVICE.pickup]){
  assert.ok(tops.some(([l,r,b,f])=>p[0]>l&&p[0]<r&&p[2]>b&&p[2]<f))
 }
})
