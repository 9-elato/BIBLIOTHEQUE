import test from 'node:test'
import assert from 'node:assert/strict'
import {PlaneGeometry} from 'three'
import {clothThickness} from '../src/clothThickness.js'
import {propGeometry} from '../src/propGeometry.js'
test('cloth has a closed thick edge without modifying its source mesh',()=>{
 const source=new PlaneGeometry(1,1),result=clothThickness(source,.022)
 assert.equal(source.attributes.position.count,4)
 assert.equal(result.attributes.position.count,36)
 assert.ok(Math.abs(result.boundingBox.max.z-.011)<1e-7)
 assert.ok(Math.abs(result.boundingBox.min.z+.011)<1e-7)
 const edges=new Map(),p=result.attributes.position
 const key=i=>[p.getX(i),p.getY(i),p.getZ(i)].map(v=>v.toFixed(5)).join(',')
 for(let i=0;i<p.count;i+=3)for(const [a,b] of [[i,i+1],[i+1,i+2],[i+2,i]]){const k=[key(a),key(b)].sort().join('|');edges.set(k,(edges.get(k)||0)+1)}
 assert.ok([...edges.values()].every(v=>v===2),'all boundary edges are closed')
 source.dispose();result.dispose()
})
test('existing Blender blankets remain finite and inexpensive after adding thickness',()=>{
 for(const kind of ['lap_blanket','cafe_throw']){
  const source=propGeometry(kind),result=clothThickness(source,.022)
  assert.ok(result.attributes.position.count<source.attributes.position.count*3)
  for(const name of ['position','normal','uv'])assert.ok([...result.attributes[name].array].every(Number.isFinite))
  source.dispose();result.dispose()
 }
})
