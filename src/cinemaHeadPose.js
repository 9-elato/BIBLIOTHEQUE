import {Box3,Matrix4,Vector3} from 'three'
import {isGhostFamily} from './avatarCharacters.js'

// Apply a neck turn after the character's normal animation, then restore it
// before the next frame. Eyes, ears, glasses and hats follow the same pivot.
export function createCinemaHead(model,root,character){
 if(isGhostFamily(character))return null
 root.updateWorldMatrix(true,true)
 const inverse=root.matrixWorld.clone().invert(),box=new Box3(),center=new Vector3(),parts=[]
 function visit(node){
  if(/arm|forepaw|leg|boot|tail|plume|football/i.test(node.name)||node.userData.dogGarmentRole)return
  box.setFromObject(node).applyMatrix4(inverse);box.getCenter(center)
  if(node!==model&&center.y>.85&&box.min.y>.52&&!box.isEmpty())parts.push({node,rest:new Matrix4(),automatic:node.matrixAutoUpdate})
  else for(const child of node.children)visit(child)
 }
 visit(model)
 return {parts,active:false,world:new Matrix4(),local:new Matrix4(),turn:new Matrix4(),tilt:new Matrix4(),inverse:new Matrix4()}
}
export function restoreCinemaHead(rig){
 if(!rig?.active)return
 for(const {node,rest,automatic} of rig.parts){node.matrix.copy(rest);node.matrixAutoUpdate=automatic;node.matrixWorldNeedsUpdate=true}
 rig.active=false
}
export function poseCinemaHead(rig,root,amount){
 if(!rig||amount<=0)return
 // Look down toward the left paw instead of making a short paw reach across
 // the whole muzzle. The neck stays attached; no mesh is scaled or translated.
 rig.turn.makeRotationY(1.15*amount);rig.tilt.makeRotationX(.48*amount)
 rig.local.makeTranslation(0,.64,.03).multiply(rig.turn).multiply(rig.tilt).multiply(rig.inverse.makeTranslation(0,-.64,-.03))
 rig.world.copy(root.matrixWorld).multiply(rig.local).multiply(rig.inverse.copy(root.matrixWorld).invert())
 for(const p of rig.parts){
  const {node}=p;node.updateMatrix();p.rest.copy(node.matrix);p.automatic=node.matrixAutoUpdate
  rig.local.copy(node.parent.matrixWorld).invert().multiply(rig.world).multiply(node.parent.matrixWorld).multiply(p.rest)
  node.matrix.copy(rig.local);node.matrixAutoUpdate=false;node.matrixWorldNeedsUpdate=true
 }
 rig.active=true
}
