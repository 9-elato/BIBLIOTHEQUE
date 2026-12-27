import {createCinemaArm,poseCinemaArm,disposeCinemaArm} from './cinemaArmRig.js'
import {Vector3,Box3,Euler} from 'three'
import {VEHICLES} from './transportLayout.js'
const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)}
export function transportAnchor(r,part,side=1){const v=VEHICLES[r.kind];let x,y,z
 if(part==='grip'){[x,y,z]=v.grips;x*=side;const py=.9,pz=v.front+.17,c=Math.cos((r.steer||0)*.25),s=Math.sin((r.steer||0)*.25),dx=x,dz=z-pz;x=dx*c+dz*s;z=pz-dx*s+dz*c;if(r.kind==='bicycle'&&r.special>0&&side===1){x-=.10*Math.sin(Math.PI*r.special/.65);y+=.03*Math.sin(Math.PI*r.special/.65)}}
 else if(r.kind==='skateboard'){x=side*.175;z=-.08+side*.06;y=.195;const push=(r.speed||0)<1.3&&r.phase==='riding'&&side===-1?Math.sin((r.elapsed||0)*7):0;if(push>0){x=-.27;y=.025;z+=push*.08}if(r.speed<.02&&side===-1){x=-.27;y=.025}}
 else{const cycle=(r.distance||0)*3;[x,y,z]=v.crank;x=side*v.footX;if(r.kind==='bicycle'){y+=Math.sin(cycle)*v.pedalRadius*side;z+=Math.cos(cycle)*v.pedalRadius*side}y+=.025;if(r.speed<.02&&side===-1){x=-v.footX;y=.025;z=-.10}}
 return [x,y,z]}
const anchor=new Vector3(),rotation=new Euler(0,0,0,'YXZ');
export function anchorWorld(r,point){return anchor.fromArray(point).applyEuler(rotation.set(r.pitch||0,r.yaw,r.lean||0)).add(new Vector3(r.x,r.ground+(r.jump?.height||0)+(r.vibration||0),r.z)).toArray()}
const box=new Box3(),point=new Vector3(),target=new Vector3()
export function createTransportFoot(node){
 if(!node)return null
 const rig=createCinemaArm(node,'fox');node.updateWorldMatrix(true,true)
 // A morph's conservative bounds include every thigh correction at once.
 // Measure the actual planted sole when binding a deformable leg to a board.
 box.setFromObject(node,node.children.some(child=>child.morphTargetDictionary?.Hip!==undefined))
 rig.inverse.copy(node.matrixWorld).invert()
 box.getCenter(point);point.y=box.max.y-.015;rig.shoulder.copy(point).applyMatrix4(rig.inverse)
 box.getCenter(point);point.y=box.min.y+.015;rig.palm.copy(point).applyMatrix4(rig.inverse)
 rig.axis.copy(rig.palm).sub(rig.shoulder);rig.length=rig.axis.length();rig.axis.normalize();rig.roundBend=true
 return rig
}
export const disposeTransportFoot=disposeCinemaArm
export function poseTransportFeet(feet,r){
 const riding=r&&r.kind!=='hover'&&r.phase!=='approaching'
 for(let i=0;i<feet.length;i++){const rig=feet[i];if(!rig)continue
  if(riding){target.fromArray(anchorWorld(r,transportAnchor(r,'foot',i===0?1:-1)));target.y+=.015;poseCinemaArm(rig,target,smooth(r.mount??1),true)}
  else poseCinemaArm(rig,target,0)
 }
}
export function transportCamera(kind,speed=0){const v=VEHICLES[kind];return {distance:v.camera+Math.min(1,speed/v.speed)*(kind==='motorcycle'?.7:.25),elevation:v.elevation}}
