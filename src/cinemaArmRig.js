import {isDogFamily} from './avatarCharacters.js'
import {Box3,Matrix4,Vector3} from 'three'

// Deform only the free end of the existing arm. Its attachment vertices never
// move, and the loader's shared geometry is never edited.
export function createCinemaArm(node,character){
 if(!node)return null
 node.updateWorldMatrix(true,true)
 const inverse=new Matrix4().copy(node.matrixWorld).invert(),box=new Box3(),v=new Vector3(),parts=[]
 node.traverse(mesh=>{if(!mesh.isMesh)return
  const original=mesh.geometry,geometry=original.clone(),toArm=new Matrix4().multiplyMatrices(inverse,mesh.matrixWorld),fromArm=toArm.clone().invert(),points=[]
  for(let i=0;i<geometry.attributes.position.count;i++){v.fromBufferAttribute(geometry.attributes.position,i).applyMatrix4(toArm);points.push(v.clone());box.expandByPoint(v)}
  const culled=mesh.frustumCulled;mesh.geometry=geometry;mesh.frustumCulled=false
  parts.push({mesh,original,geometry,toArm,fromArm,points,culled})
 })
 const shoulder=isDogFamily(character)?new Vector3():new Vector3((box.min.x+box.max.x)*.5,box.max.y-(box.max.y-box.min.y)*.12,(box.min.z+box.max.z)*.5)
 const points=parts.flatMap(p=>p.points),sorted=[...points].sort((a,b)=>b.distanceToSquared(shoulder)-a.distanceToSquared(shoulder)),palm=new Vector3()
 const count=Math.max(1,Math.ceil(sorted.length*.12));for(let i=0;i<count;i++)palm.add(sorted[i]);palm.divideScalar(count)
 const axis=palm.clone().sub(shoulder),length=axis.length();axis.normalize()
 for(const p of parts)p.weights=p.points.map(q=>{const t=Math.max(0,Math.min(1,(q.clone().sub(shoulder).dot(axis)/length-.18)/.65));return t*t*(3-2*t)})
 return {node,parts,shoulder,palm,inverse,delta:new Vector3(),point:new Vector3(),active:false}
}
export function poseCinemaArm(rig,targetWorld,amount){
 if(!rig)return
 if(!amount&&!rig.active)return
 rig.node.updateWorldMatrix(true,true);rig.inverse.copy(rig.node.matrixWorld).invert()
 rig.delta.copy(targetWorld).applyMatrix4(rig.inverse).sub(rig.palm).multiplyScalar(amount)
 for(const p of rig.parts){const attr=p.geometry.attributes.position
  for(let i=0;i<attr.count;i++){
   const w=p.weights[i];rig.point.copy(p.points[i]).addScaledVector(rig.delta,w)
   // A slight forward elbow arc keeps the middle of the arm off the torso.
   rig.point.z+=Math.sin(Math.PI*w)*.10*amount
   rig.point.applyMatrix4(p.fromArm);attr.setXYZ(i,rig.point.x,rig.point.y,rig.point.z)
  }
  // Tiny fur blades carry the skin's authored normals. Recomputing their face
  // normals turns a soft coat into dark bristles whenever the hand moves.
  attr.needsUpdate=true;if(!p.mesh.userData.rabbitFur)p.geometry.computeVertexNormals();p.geometry.computeBoundingBox();p.geometry.computeBoundingSphere()
 }
 rig.active=amount>0
}
export function disposeCinemaArm(rig){for(const p of rig?.parts||[]){p.mesh.geometry=p.original;p.mesh.frustumCulled=p.culled;p.geometry.dispose()}}
