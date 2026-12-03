import assert from 'node:assert/strict'
import {Group,Mesh,BoxGeometry,SphereGeometry,MeshStandardMaterial,Float32BufferAttribute} from 'three'
import {batchStaticMeshes as before} from './staticMeshBatch-before.mjs'
import {batchStaticMeshes as after} from '../src/staticMeshBatch.js'
function scene(){const root=new Group();root.scale.set(1,1.3,1);root.rotation.y=.24;for(let i=0;i<30;i++){
 const g=i%2?new BoxGeometry(.8,.4,.6):new SphereGeometry(.4,8,6)
 g.setAttribute('color',new Float32BufferAttribute(new Float32Array(g.attributes.position.count*3).fill(.7),3))
 const m=new MeshStandardMaterial({vertexColors:i%3===0,color:i%2?'#dd8060':'#54ac73'}),o=new Mesh(g,m)
 o.position.set((i%10)*.3,1+Math.floor(i/10)*.2,2);o.rotation.z=i*.1;root.add(o)
 }return root}
const a=scene(),b=scene(),aa=before(a),bb=after(b)
assert.equal(aa.batchCount,bb.batchCount);assert.equal(aa.sourceCount,bb.sourceCount)
const ma=a.children.filter(n=>n.name==='Static decoration batch'),mb=b.children.filter(n=>n.name==='Static decoration batch')
for(let i=0;i<ma.length;i++)for(const key of ['position','normal','color','uv'])assert.deepEqual(ma[i].geometry.attributes[key].array,mb[i].geometry.attributes[key].array)
console.log('Before/after position, normal, color and UV arrays match exactly for 30 transformed source meshes.')
aa.dispose();bb.dispose()
