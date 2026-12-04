import {isDogFamily} from './avatarCharacters.js'
import {Box3,Matrix4,Vector3,Quaternion} from 'three'
const deformationStates=new WeakMap()
export const getCinemaArmDeformation=node=>deformationStates.get(node)

// Deform only the free end of the existing arm. Its attachment vertices never
// move, and the loader's shared geometry is never edited.
export function createCinemaArm(node,character){
 if(!node)return null
 node.updateWorldMatrix(true,true)
 const inverse=new Matrix4().copy(node.matrixWorld).invert(),box=new Box3(),v=new Vector3(),parts=[]
 node.traverse(mesh=>{if(!mesh.isMesh||mesh.userData.dogGarmentRole)return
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
 const rig={node,parts,shoulder,palm,axis,length,inverse,delta:new Vector3(),point:new Vector3(),active:false,amount:0,roundBend:isDogFamily(character),radial:new Vector3(),tangent:new Vector3(),bend:new Quaternion(),articulated:false,start:new Vector3(),elbow:new Vector3(),end:new Vector3(),upper:new Vector3(),lower:new Vector3(),normal:new Vector3(),reached:new Vector3()}
 deformationStates.set(node,rig)
 return rig
}
// Bend the arm's cross sections with its centerline. Translation alone shears
// short, broad sleeves into flat scoops when the hand crosses the chest.
export function deformCinemaPoint(rig,rest,out){
 const u=rig.radial.copy(rest).sub(rig.shoulder).dot(rig.axis)/rig.length
 if(rig.articulated){
  if(u<=.18)return out.copy(rest)
  const t=(u-.18)/.82,first=t<.5
  rig.radial.copy(rest).sub(rig.shoulder).addScaledVector(rig.axis,-u*rig.length)
  rig.tangent.copy(first?rig.upper:rig.lower).normalize()
  rig.bend.setFromUnitVectors(rig.axis,rig.tangent)
  out.copy(first?rig.start:rig.elbow).addScaledVector(first?rig.upper:rig.lower,first?t*2:(t-.5)*2).add(rig.radial.applyQuaternion(rig.bend))
  return out.lerp(rest,1-rig.amount)
 }
 const t=Math.max(0,Math.min(1,(u-.18)/.82))
 // Keep a nonzero end tangent so a raised wrist points toward the hand;
 // a flat ease-out tangent curled the sleeve back down into an open hook.
 const w=t*t*(2-t),derivative=(4*t-3*t*t)/.82
 out.copy(rest).addScaledVector(rig.delta,w)
 out.z+=Math.sin(Math.PI*w)*.10*rig.amount
 if(rig.roundBend&&derivative>0){
  rig.radial.copy(rest).sub(rig.shoulder).addScaledVector(rig.axis,-u*rig.length)
  out.sub(rig.radial)
  rig.tangent.copy(rig.axis).multiplyScalar(rig.length).addScaledVector(rig.delta,derivative)
  rig.tangent.z+=Math.cos(Math.PI*w)*Math.PI*derivative*.10*rig.amount
  if(rig.tangent.lengthSq()>1e-10)rig.bend.setFromUnitVectors(rig.axis,rig.tangent.normalize())
  else rig.bend.identity()
  if(u>1)out.addScaledVector(rig.tangent,(u-1)*rig.length).addScaledVector(rig.axis,-(u-1)*rig.length)
  out.add(rig.radial.applyQuaternion(rig.bend))
 }
 return out
}
export function poseCinemaArm(rig,targetWorld,amount,preserveLength=false){
 if(!rig)return
 if(!amount&&!rig.active)return
 rig.node.updateWorldMatrix(true,true);rig.inverse.copy(rig.node.matrixWorld).invert()
 rig.delta.copy(targetWorld).applyMatrix4(rig.inverse).sub(rig.palm).multiplyScalar(amount)
 rig.amount=amount
 rig.articulated=preserveLength&&amount>0
 if(rig.articulated){
  rig.start.copy(rig.shoulder).addScaledVector(rig.axis,rig.length*.18)
  rig.end.copy(targetWorld).applyMatrix4(rig.inverse).sub(rig.start)
  const reach=rig.length*.82,d=Math.min(reach*.999,Math.max(reach*.08,rig.end.length()))
  if(rig.end.lengthSq()<1e-10)rig.end.copy(rig.axis)
  rig.end.normalize().multiplyScalar(d).add(rig.start)
  rig.tangent.copy(rig.end).sub(rig.start).normalize()
  rig.normal.set(0,0,1).addScaledVector(rig.tangent,-rig.tangent.z)
  if(rig.normal.lengthSq()<1e-6)rig.normal.set(0,1,0).addScaledVector(rig.tangent,-rig.tangent.y)
  rig.normal.normalize()
  rig.elbow.copy(rig.start).lerp(rig.end,.5).addScaledVector(rig.normal,Math.sqrt(Math.max(0,(reach*.5)**2-(d*.5)**2)))
  rig.upper.copy(rig.elbow).sub(rig.start);rig.lower.copy(rig.end).sub(rig.elbow)
 }
 deformCinemaPoint(rig,rig.palm,rig.reached);rig.reached.applyMatrix4(rig.node.matrixWorld)
 for(const p of rig.parts){const attr=p.geometry.attributes.position
  for(let i=0;i<attr.count;i++){
   if(rig.roundBend||rig.articulated)deformCinemaPoint(rig,p.points[i],rig.point)
   else{
    const w=p.weights[i];rig.point.copy(p.points[i]).addScaledVector(rig.delta,w)
    // A slight forward elbow arc keeps the middle of the arm off the torso.
    rig.point.z+=Math.sin(Math.PI*w)*.10*amount
   }
   rig.point.applyMatrix4(p.fromArm);attr.setXYZ(i,rig.point.x,rig.point.y,rig.point.z)
  }
  // Tiny fur blades carry the skin's authored normals. Recomputing their face
  // normals turns a soft coat into dark bristles whenever the hand moves.
  attr.needsUpdate=true;if(!p.mesh.userData.rabbitFur)p.geometry.computeVertexNormals();p.geometry.computeBoundingBox();p.geometry.computeBoundingSphere()
 }
 rig.active=amount>0
}
export function disposeCinemaArm(rig){if(rig&&deformationStates.get(rig.node)===rig)deformationStates.delete(rig.node);for(const p of rig?.parts||[]){p.mesh.geometry=p.original;p.mesh.frustumCulled=p.culled;p.geometry.dispose()}}
