import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {createForestTreeAssets} from '../src/forestTreeAssets.js'
import {CAFE_GARDEN_TREES} from '../src/cafeGroundLayout.js'
import {cafeX} from '../src/cafeExpansion.js'
test('window garden leaves and branches remain outside cafe glazing with wind clearance',()=>{
 const cells=new Map();for(const p of CAFE_GARDEN_TREES){const key=`${Math.floor(p[0]/18)},${Math.floor(p[2]/18)}`;if(!cells.has(key))cells.set(key,[]);cells.get(key).push(p)}
 for(const [index,trees] of [...cells.values()].entries()){
 const a=createForestTreeAssets(trees,824+index*173,{clock:{value:0},strength:{value:0},detail:{value:1}}),v=new Vector3()
 for(const [matrices,geometry] of [[a.b,a.bg],[a.l,a.lg]])for(const matrix of matrices)for(let i=0;i<geometry.attributes.position.count;i++){
  v.fromBufferAttribute(geometry.attributes.position,i).applyMatrix4(matrix)
  assert.ok(v.x<cafeX(-34)-.25,'plant crosses the glass: '+v.x)
 }
 for(const k of ['bg','lg','bm','lm','bd','ld'])a[k].dispose()
 }
})
