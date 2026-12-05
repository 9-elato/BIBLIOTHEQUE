import {Vector3,Box3,Euler} from 'three'
import {VEHICLES} from './transportLayout.js'
const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)}
export function transportAnchor(r,part,side=1){const v=VEHICLES[r.kind];let x,y,z
 if(part==='grip'){[x,y,z]=v.grips;x*=side;const py=.9,pz=v.front+.17,c=Math.cos(r.steer||0),s=Math.sin(r.steer||0),dx=x,dz=z-pz;x=dx*c+dz*s;z=pz-dx*s+dz*c;if(r.kind==='bicycle'&&r.special>0&&side===1){x-=.10*Math.sin(Math.PI*r.special/.65);y+=.03*Math.sin(Math.PI*r.special/.65)}}
 else if(r.kind==='skateboard'){x=side*.19;z=side*.32;y=.195;const push=(r.speed||0)<1.3&&r.phase==='riding'&&side===-1?Math.sin((r.elapsed||0)*7):0;if(push>0){x=-.45;y=.025;z+=push*.22}if(r.speed<.02&&side===-1){x=-.47;y=.025}}
 else{const cycle=(r.distance||0)*3;[x,y,z]=v.crank;x=side*v.footX;if(r.kind==='bicycle'){y+=Math.sin(cycle)*v.pedalRadius*side;z+=Math.cos(cycle)*v.pedalRadius*side}y+=.025;if(r.speed<.02&&side===-1){x=-v.width/2-.10;y=.025;z=.10}}
 return [x,y,z]}
const anchor=new Vector3(),rotation=new Euler(0,0,0,'YXZ');
export function anchorWorld(r,point){return anchor.fromArray(point).applyEuler(rotation.set(r.pitch||0,r.yaw,r.lean||0)).add(new Vector3(r.x,r.ground+(r.jump?.height||0)+(r.vibration||0),r.z)).toArray()}
const box=new Box3(),sole=new Vector3(),target=new Vector3(),delta=new Vector3()
export function poseTransportFeet(feet,r){if(!r||r.kind==='hover'||r.phase==='approaching')return;for(let i=0;i<feet.length;i++){const foot=feet[i];if(!foot)continue;foot.updateWorldMatrix(true,true);box.setFromObject(foot);box.getCenter(sole);sole.y=box.min.y;target.fromArray(anchorWorld(r,transportAnchor(r,'foot',i===0?1:-1)));delta.copy(target).sub(sole).multiplyScalar(smooth(r.mount??1));const parent=foot.parent;parent.updateWorldMatrix(true,false);target.copy(sole).add(delta);parent.worldToLocal(target);parent.worldToLocal(sole);foot.position.add(target.sub(sole));foot.updateWorldMatrix(false,true)}}
export function transportCamera(kind,speed=0){const v=VEHICLES[kind];return {distance:v.camera+Math.min(1,speed/v.speed)*(kind==='motorcycle'?.7:.25),elevation:v.elevation}}
