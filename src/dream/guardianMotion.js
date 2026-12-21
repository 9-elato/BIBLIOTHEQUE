import {MathUtils} from 'three'

const {sin,cos}=Math
const {damp,clamp}=MathUtils

// Use the animated spine transform, including its lift, pitch and bank.
export function seatRider(avatar,pose,mount){
 avatar.visible=true
 avatar.position.set(0,1.26,-.16)
 mount.localToWorld(avatar.position)
 mount.getWorldQuaternion(avatar.quaternion)
 avatar.rotateY(Math.PI);avatar.rotateX(-.12)
 pose.current={amount:1,arts:{kind:'saddle',reach:.37,raise:.39,forward:.43,step:0}}
}

// Only the pose belongs to each visitor. All three dragons use the same
// cached geometry and pigments, including the mirrored left-hand meshes.
export function prepareGuardian(scene,small=false,flying=false){
 const root=scene.getObjectByName('Guardian').clone(true)
 const parts={}
 root.traverse(o=>{
  parts[o.name]=o
  // glTF may encode a single X reflection as a half-turn and three
  // negative scales. Put it on X before animating either wing or eyelid.
  if(o.scale.x<0){o.scale.set(-1,1,1);o.rotation.set(0,0,0)}
 })
 if(small){
  parts.Crown.scale.multiplyScalar(1.16)
  for(const horn of [parts.CrescentL,parts.CrescentR])horn.scale.multiplyScalar(.58)
  for(const sail of [parts.SailL,parts.SailR])sail.scale.multiplyScalar(.79)
  parts.Tail.scale.setScalar(.82)
 }
 return {root,parts,small,flying,alert:flying?1:0}
}

export function animateGuardian(rig,elapsed,dt,player,item){
 const {root,parts:p,small,flying}=rig
 const dx=(player?.x??0)-(item?.x??0),dz=(player?.z??0)-(item?.z??0)
 const near=player&&item&&Math.hypot(dx,dz)<(small?3:6)
 const t=elapsed+(small?1.76:flying?3.2:0)
 const breath=sin(t*(small?2.53:1.48)),beat=t*3.14
 const alert=rig.alert=damp(rig.alert,near||flying?1:0,3,dt)
 const look=near?clamp(Math.atan2(dx,dz),-.9,.9):.25*sin(t*.56)
 const blink=1-.96*Math.max(0,cos(t*(small?1.75:1.22)))**224
 root.position.y=flying?.28*sin(t*.89)-.038*sin(beat):0
 root.rotation.x=flying?-.081+.038*cos(beat):0
 // Lower the neck from its base and counter-rotate the head, keeping
 // the neck attached as the guardian leans down to greet the visitor.
 p.Neck.rotation.x=(flying?.62:.72*(1-alert))+.044*breath
 p.Neck.rotation.y=damp(p.Neck.rotation.y,look*.45,3,dt)
 p.Crown.rotation.x=-p.Neck.rotation.x+(flying?.07:small?-.14:.16)*alert+.06*sin(t)
 p.Crown.rotation.y=damp(p.Crown.rotation.y,look*.55,4,dt)
 p.Crown.rotation.z=.07*sin(t*.74)*alert
 p.Chin.rotation.x=.012+.037*(1+breath)*alert
 p.EyeL.scale.y=p.EyeR.scale.y=blink
 p.EyeL.scale.z=p.EyeR.scale.z=.22+.78*blink
 p.Tail.rotation.y=.29*sin(t*.69)
 p.Tail.rotation.x=flying?.16+.132*sin(t*.89):.042*sin(t*.84)
 p.Plume.rotation.y=.38*sin(t*.69-.81)
 p.Plume.rotation.x=.061*sin(t*(small?1.72:.87))
 // Fold the outer spars back against the flanks when perched.
 if(!flying){
  const span=(small?.79:1)*(.71+.19*alert)
  p.SailR.scale.x=span;p.SailL.scale.x=-span
 }
 const lift=flying?.12+.66*sin(beat):.24-.17*alert+(.043+.096*alert)*breath
 const sweep=flying?.06+.13*cos(beat):.53-.29*alert
 const twist=flying?.14*cos(beat):.09*breath
 p.SailL.rotation.set(twist,-sweep,-lift,'YXZ')
 p.SailR.rotation.set(twist,sweep,lift,'YXZ')
 if(flying){
  p.ForeL.rotation.x=p.ForeR.rotation.x=.84+.061*sin(beat)
  p.HindL.rotation.x=p.HindR.rotation.x=1.12+.08*sin(beat-.46)
 }
}
