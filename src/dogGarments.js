import {MathUtils,Matrix4,Vector3} from 'three'
import {getCinemaArmDeformation,deformCinemaPoint} from './cinemaArmRig.js'

const smooth=MathUtils.smoothstep

// One rest-space layer runs after the hand IK. Cloth never edits cached GLB
// geometry or accumulates last frame's displacement. The skin and cuff use
// the same hand reach, while the sleeve's shoulder stays sewn to the torso.
export function prepareDogGarments(model){
 const {parts,ownedGeometries}=model
 const copy=model.siru?.body??model.retriever?.body??model.copy
 copy.updateWorldMatrix(true,true)
 const inverse=new Matrix4().copy(copy.matrixWorld).invert(),pieces=[]
 copy.traverse(mesh=>{
  if(!mesh.isMesh)return
  let tag=mesh
  while(tag&&!tag.userData.dogGarmentRole)tag=tag.parent
  if(!tag)return
  const {dogGarmentRole:role,dogGarmentSide:side,dogFabric:fabric}=tag.userData
  Object.assign(mesh.userData,{dogGarmentRole:role,dogGarmentSide:side,dogFabric:fabric})
  const geometry=mesh.geometry.clone();mesh.geometry=geometry;ownedGeometries.add(geometry)
  const toCopy=new Matrix4().multiplyMatrices(inverse,mesh.matrixWorld)
  const positions=geometry.attributes.position,rest=new Float32Array(positions.count*3)
  const arm=side?parts['Arm'+side]?.node:null,toArm=arm?new Matrix4().copy(arm.matrixWorld).invert().multiply(mesh.matrixWorld):null
  const armRest=arm?new Float32Array(rest.length):null,v=new Vector3()
  for(let i=0;i<positions.count;i++){
   v.fromBufferAttribute(positions,i).applyMatrix4(toCopy).toArray(rest,i*3)
   if(arm)v.fromBufferAttribute(positions,i).applyMatrix4(toArm).toArray(armRest,i*3)
  }
  pieces.push({mesh,geometry,role,fabric,rest,armRest,arm,fromCopy:toCopy.clone().invert(),armToCopy:new Matrix4(),toMesh:new Matrix4()})
 })
 const torsoOnly=pieces.every(p=>p.role==='torso'&&!p.arm)
 return {pieces,torsoOnly,inverse,gravity:new Vector3(),point:new Vector3(),base:new Vector3(),anchored:new Vector3(),sway:0,hoodSway:0,last:[],updates:0}
}

function torso(point,sit){
 const lower=1-smooth(point.y,.62,1.43)
 const angle=Math.atan2(point.z/.68,point.x/.78)
 const gathering=Math.sin(angle*8+point.y*17)*.009*sit*lower*(1-lower)
 const ease=.024*sit*lower+gathering
 point.x+=Math.cos(angle)*ease;point.z+=Math.sin(angle)*ease
 point.y+=.026*sit*lower
 return point
}

export function updateDogGarments(model,time,dt,pose={},moving=false){
 const state=model.garments
 if(!state?.pieces.length)return
 const copy=model.siru?.body??model.retriever?.body??model.copy,{point,base,anchored}=state
 const sit=MathUtils.clamp(pose?.amount||0,0,1),step=Math.min(.05,Math.max(0,dt))
 // A singlet has no sleeve, scarf or drawstring to follow the arms or gravity.
 if(state.torsoOnly&&state.last[0]===sit)return
 const flutter=model.retriever
  ?Math.sin(model.retriever.distance*Math.PI*2/1.28-.58)*.043*model.walk
  :model.siru?Math.sin(model.siru.phase*2*Math.PI-.54)*.045*model.walk:Math.sin(time*8)*.035
 state.sway=MathUtils.damp(state.sway,moving?flutter:0,9,step)
 const hood=model.siru?Math.sin(model.siru.phase*2*Math.PI-1)*.026*model.walk:Math.sin(time*8-1)*.010
 state.hoodSway=MathUtils.damp(state.hoodSway,moving?hood:0,5,step)
 copy.updateWorldMatrix(true,true);state.inverse.copy(copy.matrixWorld).invert()
 state.gravity.set(0,-1,0).transformDirection(state.inverse)
 const signature=[sit,state.sway,state.hoodSway,...state.gravity]
 for(const key of ['ArmL','ArmR']){
  const arm=model.parts[key]?.node;if(!arm)continue
  const ik=getCinemaArmDeformation(arm)
   signature.push(...arm.matrix.elements,ik?.active?1:0,...(ik?.active?ik.delta:[0,0,0]),ik?.active?ik.amount:0,ik?.articulated?1:0)
 }
 if(signature.length===state.last.length&&signature.every((v,i)=>Math.abs(v-state.last[i])<1e-5))return
 const torsoStill=model.siru&&state.last[0]===sit
 state.last=signature;state.updates++
 for(const piece of state.pieces){
  const {mesh,geometry,role,rest,arm,armRest}=piece,position=geometry.attributes.position
  if(torsoStill&&role==='torso')continue
  const ik=arm?getCinemaArmDeformation(arm):null
  if(arm){
   piece.armToCopy.multiplyMatrices(state.inverse,arm.matrixWorld)
   piece.toMesh.copy(mesh.matrixWorld).invert().multiply(copy.matrixWorld)
  }
  for(let i=0;i<position.count;i++){
   base.fromArray(rest,i*3);point.copy(base)
   if(arm){
    point.fromArray(armRest,i*3)
    if(ik?.active){
     deformCinemaPoint(ik,anchored.copy(point),point)
    }
    point.applyMatrix4(piece.armToCopy)
    if(role==='sleeve'){
     // The shoulder attachment is fixed; its influence fades before the
     // cuff, preserving the skin/cloth contact even for a high hand reach.
     const pin=smooth(base.y,1.43,1.66)
     point.lerp(torso(anchored.copy(base),sit),pin)
     const bend=Math.min(1,Math.abs(arm.rotation.x-model.parts['Arm'+mesh.userData.dogGarmentSide].rotation.x)+Math.abs(ik?.active?ik.delta.y:0))
     const pleat=Math.sin(base.y*42)*Math.sin(Math.PI*pin)*(piece.fabric==='fleece'?.010:.005)*bend
     point.x+=Math.sign(base.x)*pleat
    }
    point.applyMatrix4(piece.toMesh)
   }else{
    if(role==='torso')torso(point,sit)
    if(role==='scarf'){
     const free=1-smooth(base.y,.70,1.95),weight=free*free
     point.x+=weight*(state.sway+state.gravity.x*.075)
     point.y+=weight*(.04*(state.gravity.y+1)+.022*sit)
     // The chest limits backward travel; sitting lets the free end settle
     // forward instead of passing through the abdomen or thighs.
     point.z+=weight*(.055*sit+Math.max(-.006,state.gravity.z*.09))
    }
    if(role==='cord'){
     const end=1-smooth(base.y,1.26,1.744)
     point.x+=end*(state.sway+state.gravity.x*.034)
     point.z+=end*(Math.abs(state.sway)*.7+Math.max(-.008,state.gravity.z*.038))
    }
    if(role==='hood'){
     const free=smooth(-base.z,.12,.70)
     point.x+=free*(state.hoodSway+state.gravity.x*.018)
     point.y+=free*(.012*sit+.012*(state.gravity.y+1))
     point.z+=free*Math.min(.012,state.gravity.z*.025)
    }
    point.applyMatrix4(piece.fromCopy)
   }
   position.setXYZ(i,point.x,point.y,point.z)
  }
  position.needsUpdate=true
  geometry.computeVertexNormals();geometry.computeBoundingBox();geometry.computeBoundingSphere()
 }
}
