import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {propGeometry} from '../src/propGeometry.js'
import {furnitureShell} from '../src/furnitureShell.js'
import parts from '../src/generated/propPrimitives.json' with {type:'json'}

test('every Blender component has finite matching attributes and nonempty bounds',()=>{
 for(const kind of Object.keys(parts)){
  const g=propGeometry(kind),p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv
  assert.ok(p.count>0,kind);assert.equal(p.count,n.count,kind);assert.equal(p.count,u.count,kind)
  for(const a of [p,n,u])assert.ok(a.array.every(Number.isFinite),kind)
  assert.ok(g.boundingSphere.radius>0,kind);g.dispose()
 }
})
test('Blender geometric surfaces face outwards, including rings and tapered cups',()=>{
 for(const [kind,args] of [['box',[2,3,4]],['sphere',[.3,8,6]],['cylinder',[.2,.4,.8,8]],['cone',[.3,.7,8]],['torus',[.5,.05]],['plane',[2,3]],['circle',[1]],['ring',[.4,.6]]]){
  const g=propGeometry(kind,args),p=g.attributes.position,n=g.attributes.normal,a=new Vector3(),b=new Vector3(),c=new Vector3(),normal=new Vector3()
  for(let i=0;i<p.count;i+=3){a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1).sub(a);c.fromBufferAttribute(p,i+2).sub(a);normal.fromBufferAttribute(n,i);assert.ok(b.cross(c).dot(normal)>-1e-7,kind+' triangle '+i)}
 }
})
test('resized Blender furniture preserves collision envelope',()=>{
 for(const size of [[1.2,.4,.96],[.02,3,.03],[7,.2,2]])for(const soft of [true,false]){
  const g=furnitureShell(size,.06,soft),actual=g.boundingBox.getSize(new Vector3())
  size.forEach((n,i)=>assert.ok(Math.abs(actual.getComponent(i)-n)<.00002));g.dispose()
 }
})
test('open lampshades have no cap and small props use fewer vertices',()=>{
 const closed=propGeometry('cylinder',[.2,.4,.8,8]),open=propGeometry('cylinder',[.2,.4,.8,8,1,true])
 assert.ok(open.attributes.position.count<closed.attributes.position.count)
 assert.ok(propGeometry('sphere',[1,8,6]).attributes.position.count<propGeometry('sphere',[1,24,12]).attributes.position.count)
})
test('Blender cloth and sculptural props keep their authored envelopes',()=>{
 const expected={chair_back:[1.5,.9,.8],side_table_top:[1.1,.12,1.1],lap_blanket:[1.36,1.4,1],cafe_throw:[.6,.7,1],attic_pillow:[1,.5,.8]}
 for(const [kind,limit] of Object.entries(expected)){const g=propGeometry(kind),s=g.boundingBox.getSize(new Vector3());limit.forEach((max,i)=>assert.ok(s.getComponent(i)<=max,kind));assert.ok(s.x>.2,kind)}
})
