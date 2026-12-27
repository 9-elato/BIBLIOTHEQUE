import {Box3,Matrix4,Quaternion,Vector3,Euler} from 'three'
import {isFoxFamily,isDogFamily} from './avatarCharacters.js'
import {CINEMA_STRAW_TIP,POPCORN_PARK,POPCORN_TILT,COLA_PARK} from './cinemaActions.js'

// The imported animals face +Z. Their authored *_L nodes are at -X, which
// is the character's right; action names always use the character's viewpoint.
export const HAND_SIGN={left:1,right:-1}
export function avatarHandNodes(model,character){
 const prefix=isFoxFamily(character)?'Relaxed_forepaw_':isDogFamily(character)?'LabradorArm':null
 return {left:prefix?model.getObjectByName(prefix+'R'):null,right:prefix?model.getObjectByName(prefix+'L'):null}
}

export function createCupPose(){return {inverse:new Matrix4(),rotation:new Quaternion(),worldRotation:new Quaternion(),forward:new Vector3(),origin:new Vector3(),start:new Vector3(),target:new Vector3(),tip:new Vector3(),world:new Vector3()}}
// Keep the cup upright and parked in the armrest while the torso reclines.
// At the top of the sip, the rotated straw tip meets the actual mouth in world space.
export function poseCinemaCup(cup,rootMatrix,mouth,lift,state,strawTip=CINEMA_STRAW_TIP){
 const a=Math.max(0,Math.min(1,lift)),s=state
 s.inverse.copy(rootMatrix).invert()
 s.forward.set(0,0,1).transformDirection(rootMatrix);s.forward.y=0;s.forward.normalize()
 const yaw=Math.atan2(s.forward.x,s.forward.z)
 s.worldRotation.setFromAxisAngle(s.tip.set(0,1,0),yaw)
 s.rotation.setFromRotationMatrix(rootMatrix).invert()
 cup.quaternion.copy(s.rotation).multiply(s.worldRotation)
 s.origin.setFromMatrixPosition(rootMatrix)
 s.start.fromArray(COLA_PARK).applyQuaternion(s.worldRotation).add(s.origin)
 s.tip.fromArray(strawTip).applyQuaternion(s.worldRotation)
 s.target.copy(mouth).applyMatrix4(rootMatrix).sub(s.tip)
 // Clear the rim vertically before moving the glass across the lap.
 const travel=Math.max(0,(a-.12)/.88)
 s.world.copy(s.start).lerp(s.target,travel).addScaledVector(s.forward,.32*Math.sin(Math.PI*travel))
 s.world.y+=.095*Math.min(1,a/.12)*(1-travel)
 cup.position.copy(s.world).applyMatrix4(s.inverse)
 return cup
}

export function poseCinemaBucket(bucket,state){
 bucket.quaternion.copy(state.rotation).multiply(state.worldRotation).multiply(BUCKET_TILT)
 // A shallow inward-facing holder keeps the near rim within a short paw's
 // reach. Tilt around the bottom, leaving the bucket supported in its holder.
 state.world.set(0,.175,0).applyQuaternion(BUCKET_TILT).add(BUCKET_BASE).applyQuaternion(state.worldRotation).add(state.origin)
 bucket.position.copy(state.world).applyMatrix4(state.inverse)
}
const BUCKET_TILT=new Quaternion().setFromEuler(new Euler(...POPCORN_TILT))
const BUCKET_BASE=new Vector3(...POPCORN_PARK)

export function createMouthProbe(){return {box:new Box3(),part:new Box3(),matrix:new Matrix4()}}
// Transform the authored bounds directly into the accessory frame. Applying
// an inverse to a world AABB inflates it when a seated avatar turns or reclines.
function localBounds(node,inverse,probe,append=false){
 if(!append)probe.box.makeEmpty()
 node.updateWorldMatrix(true,true)
 node.traverse(mesh=>{if(!mesh.isMesh)return
  if(!mesh.geometry.boundingBox)mesh.geometry.computeBoundingBox()
  probe.matrix.multiplyMatrices(inverse,mesh.matrixWorld)
  probe.part.copy(mesh.geometry.boundingBox).applyMatrix4(probe.matrix)
  probe.box.union(probe.part)
 })
 return probe.box
}
export function avatarMouthPoint(model,character,inverse,out,probe){
 const mouth=model.getObjectByName(isFoxFamily(character)?'Mouth_•_small_smile':'Body_material_8')
 if(mouth){localBounds(mouth,inverse,probe).getCenter(out);out.z=probe.box.max.z+.025;return out}
 probe.box.makeEmpty()
 for(const name of ['GHOST_Eye_L','GHOST_Eye_R']){const eye=model.getObjectByName(name);if(eye)localBounds(eye,inverse,probe,true)}
 if(!probe.box.isEmpty()){probe.box.getCenter(out);out.y-=.17;out.z=probe.box.max.z+.018;return out}
 return out.set(0,.82,.55)
}
