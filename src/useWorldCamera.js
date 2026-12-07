import {createCameraBoom,thirdPersonElevation} from './cameraBoom.js'
import {transportCamera} from './transportPose.js'
import {useEffect,useMemo,useRef} from 'react'
import {reducedMotion,subscribeInterface} from './interfacePreferences.js'
import {useThree} from '@react-three/fiber'
import * as THREE from 'three'
import {cameraSettings,subscribeCameraSettings,observerMode,specialCameraMode,publishCameraView,contextualCameraDistance,cinematicView} from './cameraPreferences.js'
import {collectCameraObstacles} from './cameraOcclusion.js'
import {inspectionMeshes,inspectionTarget,belongsTo} from './cameraInspection.js'
import {behindViewYaw} from './cameraMovement.js'
import {WORLD_HEIGHT_SCALE} from './worldScale.js'
import {verandaRestView} from './verandaView.js'
import {frameInRect} from './sceneFraming.js'
import {ATTIC_SCREEN_TARGET} from './atticLayout.js'
import {createInspectionStage,inspectionFitDistance} from './inspectionStage.js'

export default function useWorldCamera({mode,blocked,player,avatar,pose,moving,zoom,cameraYaw,clearArea,character,input}){
 const {camera,scene,gl,size,invalidate}=useThree(),live=useRef();live.current={mode,blocked,character,size}
 const director=useRef({mode:'third',saved:null,target:null,orbit:null,time:0,manualUntil:0,initialized:false,elapsed:1,obstacles:[],life:null})
 const vectors=useMemo(()=>({eye:new THREE.Vector3(),goal:new THREE.Vector3(),look:new THREE.Vector3(),delta:new THREE.Vector3(),point:new THREE.Vector3(),candidate:new THREE.Vector3(),best:new THREE.Vector3(),quat:new THREE.Quaternion(),matrix:new THREE.Matrix4(),ray:new THREE.Raycaster(),hits:[]}),[])
 const clipBoom=useMemo(()=>createCameraBoom(),[])
 const restore=()=>window.dispatchEvent(new CustomEvent('library-camera-mode',{detail:'restore'}))
 const orbitFromView=()=>{const s=player.current,v=vectors,center=new THREE.Vector3(s.x,s.level*WORLD_HEIGHT_SCALE+1.35,s.z);v.delta.copy(camera.position).sub(center);return {center,yaw:Math.atan2(-v.delta.x,v.delta.z),pitch:Math.asin(THREE.MathUtils.clamp(v.delta.y/Math.max(.01,v.delta.length()),-.9,.9)),distance:THREE.MathUtils.clamp(v.delta.length(),2,14)}}
 useEffect(()=>{
  const d=director.current,s=player.current,previous=d.mode
  if(mode===previous)return
  d.stage?.release();d.stage=null
  if(specialCameraMode(mode)&&!specialCameraMode(previous))d.saved={mode:previous,yaw:s.yaw,pitch:s.pitch,zoom:zoom.current,cameraYaw:cameraYaw.current,manualOrbit:s.manualOrbit}
  if(!specialCameraMode(mode)&&specialCameraMode(previous)&&d.saved){Object.assign(s,{yaw:d.saved.yaw,pitch:d.saved.pitch,manualOrbit:d.saved.manualOrbit});zoom.current=d.saved.zoom;cameraYaw.current=d.saved.cameraYaw;d.saved=null;d.orbit=null;d.target=null}
  else if(!specialCameraMode(mode)&&!specialCameraMode(previous)){s.yaw=cameraYaw.current-(mode==='first'&&s.seated&&!s.seated.seat.id.startsWith('veranda-')?Math.PI:0);s.pitch=THREE.MathUtils.clamp(s.pitch,-.65,.65)}
  d.mode=mode;d.time=0;s.keys.clear();input.current?.reset();d.target=null
  if(observerMode(mode)){d.orbit=orbitFromView();if(mode==='cinematic'){d.orbit.distance=cinematicView(d.zone||'',0).distance;d.orbit.pitch=.3}if(document.pointerLockElement===gl.domElement)document.exitPointerLock?.()}
  if(mode==='lifestyle'&&!s.seated){publishCameraView({notice:'의자나 소파에 앉은 뒤 생활 시점을 선택해 주세요.'});restore();return}
  publishCameraView({mode,label:mode==='first'?'1인칭':mode==='third'?'3인칭':mode==='free'?'자유 카메라':mode==='inspect'?'사물 관찰':mode==='lifestyle'?'생활 시점':'시네마틱',target:null,notice:''});invalidate()
 },[mode])
 useEffect(()=>{if(blocked&&document.pointerLockElement===gl.domElement)document.exitPointerLock?.()},[blocked,gl])
 useEffect(()=>{const a=subscribeCameraSettings(invalidate),b=subscribeInterface(invalidate);return()=>{a();b()}},[invalidate])
 useEffect(()=>()=>director.current.stage?.release(),[])
 return {
  rotate({yaw=0,pitch=0}){const d=director.current,s=player.current;d.manualUntil=performance.now()+2400;if(observerMode(live.current.mode)&&d.orbit&&(live.current.mode!=='inspect'||d.target)){d.orbit.yaw+=yaw;d.orbit.pitch=THREE.MathUtils.clamp(d.orbit.pitch+pitch,-1.15,1.3)}else{if(!s.manualOrbit)s.yaw=cameraYaw.current-(live.current.mode==='first'&&s.seated&&!s.seated.seat.id.startsWith('veranda-')?Math.PI:0);s.manualOrbit=true;s.yaw+=yaw;s.pitch=THREE.MathUtils.clamp(s.pitch+pitch,-1.15,1.15)}invalidate()},
  zoom(factor){const d=director.current;if(observerMode(live.current.mode)&&d.orbit&&(live.current.mode!=='inspect'||d.target)){const min=d.target?Math.max(.35,d.target.radius*1.2):1;d.orbit.distance=THREE.MathUtils.clamp(d.orbit.distance/factor,min,d.target?Math.max(12,d.target.radius*5):20)}else zoom.current=THREE.MathUtils.clamp(zoom.current*factor,.65,2.6);invalidate()},
  pick(e){if(live.current.mode!=='inspect')return false;const d=director.current;if(d.target)return true;const v=vectors,rect=gl.domElement.getBoundingClientRect();v.ray.setFromCamera(new THREE.Vector2((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1),camera);v.ray.near=.01;v.ray.far=22;const hit=v.ray.intersectObjects(inspectionMeshes(scene),false)[0],target=inspectionTarget(hit);if(target){d.target=target;d.stage=createInspectionStage(scene,camera,target);v.delta.copy(camera.position).sub(target.center);const fit=inspectionFitDistance(target.radius,camera);d.orbit={center:target.center.clone(),yaw:Math.atan2(-v.delta.x,v.delta.z),pitch:.15,distance:fit,fit};publishCameraView({target:{label:target.label,bookId:target.bookId},notice:''})}else publishCameraView({notice:'가까운 책·장식품·가구를 눌러 주세요. 벽과 바닥은 관찰 대상에서 제외됩니다.'});invalidate();return true},
  align(){director.current.saved=null;director.current.target=null;director.current.orbit=null;director.current.manualUntil=0},
  update({dt,zone,visualY,front,side}){
   const s=player.current,p=pose.current,d=director.current,v=vectors,prefs=cameraSettings(),current=live.current.mode,special=observerMode(current),veranda=s.seated?.seat.id.startsWith('veranda-'),sea=veranda?verandaRestView(live.current.character,p.amount):null
   const reduced=reducedMotion(),delta=Math.min(dt,.05),walkingFirst=current==='first'||current==='inspect'&&!d.target&&d.saved?.mode==='first'
   if(!live.current.blocked)d.time+=delta
   if(s.cameraSnap){d.life=null;s.walkingCamera=null}
   if(current==='lifestyle'&&!s.seated){restore();return}
   if(s.seated&&!d.life)d.life=s.walkingCamera||{yaw:s.yaw,pitch:s.pitch,zoom:zoom.current}
   if(!s.seated&&d.life){s.yaw=d.life.yaw;s.pitch=d.life.pitch;zoom.current=d.life.zoom;s.manualOrbit=true;d.manualUntil=performance.now()+2400;d.life=null;s.walkingCamera=null}
   const manual=input.current?.dragging()||performance.now()<d.manualUntil
   if((moving.current||s.ride?.speed>.1)&&prefs.autoFollow&&!manual)s.manualOrbit=false
   const lifestyle=!!s.seated&&(current==='lifestyle'||current==='third'&&prefs.autoLifestyle),third=current==='third'||current==='lifestyle'||!!s.ride||current==='inspect'&&!d.target&&d.saved?.mode==='third'
   let yaw=third&&prefs.autoFollow&&!s.manualOrbit?behindViewYaw(s.ride?s.ride.yaw:s.bodyYaw):s.yaw+(walkingFirst&&s.seated&&!veranda?Math.PI:0)
   if(lifestyle&&!manual)yaw=-s.seated.seat.turn-(p.recline>.1?.7:.65)
   if(third&&prefs.autoFollow&&!s.manualOrbit&&!front&&!side&&!s.seated&&!special)s.yaw=yaw
   cameraYaw.current+=Math.atan2(Math.sin(yaw-cameraYaw.current),Math.cos(yaw-cameraYaw.current))*(1-Math.exp(-9*delta*prefs.transitionSpeed))
   const sin=Math.sin(cameraYaw.current),cos=Math.cos(cameraYaw.current)
   v.eye.set(s.x,visualY*WORLD_HEIGHT_SCALE+(sea?sea.eye:1.65-.65*p.amount-.65*(p.recline||0)/(Math.PI/2)),s.z)
   const rideCamera=s.ride?transportCamera(s.ride.kind,s.ride.speed):null
   const distance=(s.ride?rideCamera.distance:contextualCameraDistance(prefs.distance,zone,prefs.autoDistance))/zoom.current
   if(third){const elevation=s.ride ? THREE.MathUtils.clamp(rideCamera.elevation+s.pitch*.55,.2,1.25) : lifestyle&&!manual ? .42 : sea?Math.atan(sea.elevation):thirdPersonElevation(s.pitch);v.delta.set(-sin*Math.cos(elevation),Math.sin(elevation),cos*Math.cos(elevation));v.goal.copy(v.eye).addScaledVector(v.delta,distance);v.look.copy(v.eye)}
   else{v.goal.copy(v.eye);v.look.set(s.x+sin*5,v.eye.y-Math.tan(s.pitch)*5,s.z-cos*5)}
   if(d.stage&&d.orbit){const fit=inspectionFitDistance(d.target.radius,camera);d.orbit.distance*=fit/d.orbit.fit;d.orbit.fit=fit}
   if(special&&d.orbit&&(current!=='inspect'||d.target)){const o=d.orbit,preset=current==='cinematic'?cinematicView(zone,reduced?0:d.time):null,angle=o.yaw+(preset?.yaw||0),pitch=o.pitch+(preset?preset.pitch-.3:0),r=o.distance;v.eye.copy(o.center);if(preset)v.eye.y+=preset.lift;v.goal.copy(v.eye).add(v.delta.set(-Math.sin(angle)*Math.cos(pitch),Math.sin(pitch),Math.cos(angle)*Math.cos(pitch)).multiplyScalar(r));v.look.copy(v.eye)}
   if(!special&&s.skyGaze&&['meadow-rest','terrace-sofa'].includes(s.seated?.seat.id)&&s.seated.phase==='seated'){v.goal.set(s.x,visualY*WORLD_HEIGHT_SCALE+.35,s.z);v.look.set(s.x+Math.sin(s.yaw)*4,visualY*WORLD_HEIGHT_SCALE+8,s.z-Math.cos(s.yaw)*4)}
   if(!special&&s.cinema&&s.seated?.posture==='lying'){v.goal.copy(v.eye);v.look.set(ATTIC_SCREEN_TARGET[0],ATTIC_SCREEN_TARGET[1]*WORLD_HEIGHT_SCALE,ATTIC_SCREEN_TARGET[2])}
   // Collision remains enabled even when automatic distance adjustment is off.
   d.elapsed+=delta;if(d.elapsed>.10||d.zone!==zone){collectCameraObstacles(scene,d.obstacles);d.elapsed=0;d.zone=zone}
   const ignore=hit=>d.target&&(belongsTo(hit.object,d.target.object)&&!(d.target.instanceId!==undefined&&hit.instanceId!==d.target.instanceId))
   const clip=position=>clipBoom(v.eye,position,d.obstacles,ignore)
   if((third||special)&&!d.stage){
    const clearance=clip(v.goal)
    // Keep a ride readable beneath trees/low roofs instead of collapsing the
    // camera into the rider. Every candidate is collision checked as well.
    if(s.ride&&!special&&!manual&&clearance<Math.min(3.5,distance*.5)){
     let best=clearance;v.best.copy(v.goal)
     for(const [turn,elevation] of [[0,.18],[0,.38],[-.35,.18],[.35,.18]]){
      const a=cameraYaw.current+turn
      v.candidate.set(-Math.sin(a)*Math.cos(elevation),Math.sin(elevation),Math.cos(a)*Math.cos(elevation)).multiplyScalar(distance).add(v.eye)
      const room=clip(v.candidate)-Math.abs(turn)*.5
      if(room>best+.3){best=room;v.best.copy(v.candidate)}
     }
     v.goal.copy(v.best)
    }
   }
   const snap=!d.initialized||s.cameraSnap||camera.position.distanceToSquared(v.goal)>1600,blend=reduced?1:1-Math.exp(-9*prefs.transitionSpeed*delta)
   if(snap)camera.position.copy(v.goal);else camera.position.lerp(v.goal,blend)
   let collisionSnap=false
   if((third||special)&&!d.stage&&camera.position.distanceToSquared(v.goal)>.0001){const before=camera.position.distanceTo(v.eye);collisionSnap=before-clip(camera.position)>.05}
   if(prefs.shake&&!reduced&&!third&&!special&&moving.current)camera.position.y+=Math.sin(performance.now()*.008)*.008
   v.matrix.lookAt(camera.position,v.look,camera.up);v.quat.setFromRotationMatrix(v.matrix);if(snap||collisionSnap)camera.quaternion.copy(v.quat);else camera.quaternion.slerp(v.quat,blend)
   d.initialized=true;s.cameraSnap=false
   const baseFov=prefs.fov+(third?3:0),desiredFov=THREE.MathUtils.radToDeg(2*Math.atan(Math.tan(THREE.MathUtils.degToRad(baseFov/2))/(third||special&&!walkingFirst?1:zoom.current)))
   if(Math.abs(camera.fov-desiredFov)>.03){camera.fov=reduced?desiredFov:THREE.MathUtils.damp(camera.fov,desiredFov,9*prefs.transitionSpeed,delta);camera.updateProjectionMatrix();invalidate()}
   avatar.current.visible=(third||special)&&camera.position.distanceTo(v.point.set(s.x,v.eye.y,s.z))>.85&&(!s.skyGaze||special)
   s.firstCameraVisible=current==='first'&&!s.ride&&!s.skyGaze&&!s.cinema
   if(camera.view?.enabled)camera.clearViewOffset();if(camera.zoom!==1){camera.zoom=1;camera.updateProjectionMatrix()}
   if(third&&!special&&!s.ride&&avatar.current.visible&&clearArea.current){camera.updateMatrixWorld(true);avatar.current.updateWorldMatrix(true,false);const bounds={left:Infinity,top:Infinity,right:-Infinity,bottom:-Infinity},radius=s.ride?1.65:.82
    for(const x of [-radius,radius])for(const y of [-.25,2.05])for(const z of [-radius,radius]){v.point.set(x,y,z).applyMatrix4(avatar.current.matrixWorld).project(camera);if(v.point.z<=-1||v.point.z>=1){bounds.left=NaN;continue}const px=(v.point.x+1)*size.width/2,py=(1-v.point.y)*size.height/2;bounds.left=Math.min(bounds.left,px);bounds.right=Math.max(bounds.right,px);bounds.top=Math.min(bounds.top,py);bounds.bottom=Math.max(bounds.bottom,py)}
    const frame=frameInRect(bounds,clearArea.current,size.width,size.height);camera.zoom=frame.zoom;camera.setViewOffset(size.width,size.height,frame.offsetX,frame.offsetY,size.width,size.height)
   }
   if(!special)publishCameraView({label:lifestyle?'생활 시점':current==='first'?'1인칭':'3인칭'})
   if(current==='cinematic'&&!reduced&&!live.current.blocked)invalidate()
   if(camera.position.distanceToSquared(v.goal)>.0001||camera.quaternion.angleTo(v.quat)>.0005)invalidate()
  },
 }
}
