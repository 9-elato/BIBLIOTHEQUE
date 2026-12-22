import {cocktailDesign} from './bookBarMenu.js'
import {Matrix4,Quaternion,Vector3} from 'three'
export function drinkGripPoint(drink){return cocktailDesign(drink)?.grip||(drink?.vessel==='glass'?[.115,drink.zeroProof?.16:.185,0]:drink?.vessel==='cup'?[.143,.106,0]:[.14,.14,0])}
// Contact points match CafeDrinkModel. Glasses with straws remain upright;
// open cups tilt gently around the lip rather than entering the face.
export function drinkSipContact(drink){
 const design=cocktailDesign(drink)
 if(drink.vessel==='bottle')return {point:[0,.32,-.035],tilt:.73}
 if(design)return {point:[0,design.height,-design.rim+.006],tilt:-.65}
 if(drink.vessel==='glass'&&drink.straw!==false){
  return {point:[.055+Math.sin(.13)*.38*.35,.38*.85+Math.cos(.13)*.38*.35,0],tilt:0}
 }
 return {point:[0,drink.vessel==='glass'?.38:drink.vessel==='cup'?.182:.23,-(drink.vessel==='glass'?.095:.12)],tilt:.22}
}
export const createSeatDrinkPose=()=>({inverse:new Matrix4(),rotation:new Quaternion(),world:new Quaternion(),tilt:new Quaternion(),delta:new Vector3(),target:new Vector3()})
// Contact is the near rim; garnishes stay on the opposite rim for either hand.
export function poseSeatDrinkCup(cup,root,mouth,drink,side,motion,coaster,s){
 const contact=drinkSipContact(drink),flip=side==='right'&&!drink.cocktailId
 s.inverse.copy(root.matrixWorld).invert()
 s.delta.set(0,0,1).transformDirection(root.matrixWorld)
 const yaw=Math.atan2(s.delta.x,s.delta.z)+(flip?Math.PI:0)
 s.world.setFromAxisAngle(s.delta.set(0,1,0),yaw)
 s.tilt.setFromAxisAngle(s.delta.set(1,0,0),contact.tilt*motion.sip*(flip?-1:1));s.world.multiply(s.tilt)
 root.getWorldQuaternion(s.rotation).invert();cup.quaternion.copy(s.rotation).multiply(s.world)
 s.delta.fromArray(contact.point).applyQuaternion(s.world)
 s.target.copy(mouth).applyMatrix4(root.matrixWorld).sub(s.delta).applyMatrix4(s.inverse)
 cup.position.set(side==='left'?.40:-.40,.65,.86).lerp(s.target,motion.sip)
 if(drink.cocktailId)cup.position.z+=.16*Math.sin(Math.PI*motion.sip)
 if(coaster){
  s.target.set(coaster.x,coaster.y,coaster.z).applyMatrix4(s.inverse)
  if(drink.cocktailId){
   // Move past the quilt's side before lowering the bowl onto its coaster.
   const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)},sideways=smooth(motion.shelf/.45),lower=smooth((motion.shelf-.45)/.55)
   cup.position.x+=(s.target.x-cup.position.x)*sideways
   cup.position.y+=(s.target.y-cup.position.y)*lower
   cup.position.z+=(s.target.z-cup.position.z)*lower
  }else cup.position.lerp(s.target,motion.shelf)
  cup.position.y+=.08*Math.sin(motion.shelf*Math.PI)
 }
}
