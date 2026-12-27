import {railX,railZ} from './filmAlley/hotelLayout.js'
import {byFilm,atGate,roomZ} from './filmAlley/places.js'
import {SKY_LEVEL,REALMS,stopById} from './dream/atlas.js'
import {createCameraBoom,thirdPersonElevation,liftRideCamera} from './cameraBoom.js'
import {transportCamera} from './transportPose.js'
import {STATION} from './transportLayout.js'
import {useEffect,useMemo,useRef} from 'react'
import {reducedMotion,subscribeInterface} from './interfacePreferences.js'
import {useThree} from '@react-three/fiber'
import * as THREE from 'three'
import {cameraSettings,subscribeCameraSettings,observerMode,specialCameraMode,publishCameraView,contextualCameraDistance,cinematicView} from './cameraPreferences.js'
import {collectCameraObstacles} from './cameraOcclusion.js'
import {inspectionMeshes,inspectionTarget,belongsTo} from './cameraInspection.js'
import {behindViewYaw} from './cameraMovement.js'
import {WORLD_HEIGHT_SCALE} from './worldScale.js'
import {isOceanSeat} from './seaWalk.js'
import {verandaRestView} from './verandaView.js'
import {atticX,ATTIC_SCREEN_TARGET} from './atticLayout.js'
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
  else if(!specialCameraMode(mode)&&!specialCameraMode(previous)){s.yaw=cameraYaw.current-(mode==='first'&&cameraSettings().autoLifestyle&&s.seated&&!isOceanSeat(s.seated.seat)?Math.PI:0);s.pitch=THREE.MathUtils.clamp(s.pitch,-.65,.65)}
  d.mode=mode;d.time=0;s.keys.clear();input.current?.reset();d.target=null
  if(observerMode(mode)){d.orbit=orbitFromView();if(mode==='cinematic'){d.orbit.distance=cinematicView(d.zone||'',0).distance;d.orbit.pitch=.3}if(document.pointerLockElement===gl.domElement)document.exitPointerLock?.()}
  if(mode==='lifestyle'&&!s.seated){publishCameraView({notice:'의자나 소파에 앉은 뒤 생활 시점을 선택해 주세요.'});restore();return}
  publishCameraView({mode,label:mode==='first'?'1인칭':mode==='third'?'3인칭':mode==='free'?'자유 카메라':mode==='inspect'?'사물 관찰':mode==='lifestyle'?'생활 시점':'시네마틱',target:null,notice:''});invalidate()
 },[mode])
 useEffect(()=>{if(blocked&&document.pointerLockElement===gl.domElement)document.exitPointerLock?.()},[blocked,gl])
 useEffect(()=>{const a=subscribeCameraSettings(invalidate),b=subscribeInterface(invalidate);return()=>{a();b()}},[invalidate])
 useEffect(()=>()=>director.current.stage?.release(),[])
 return {
  rotate({yaw=0,pitch=0}){const d=director.current,s=player.current;d.manualUntil=performance.now()+2400;if(observerMode(live.current.mode)&&d.orbit&&(live.current.mode!=='inspect'||d.target)){d.orbit.yaw+=yaw;d.orbit.pitch=THREE.MathUtils.clamp(d.orbit.pitch+pitch,-1.15,1.3)}else{if(!s.manualOrbit)s.yaw=cameraYaw.current-(live.current.mode==='first'&&cameraSettings().autoLifestyle&&s.seated&&!isOceanSeat(s.seated.seat)?Math.PI:0);s.manualOrbit=true;s.yaw+=yaw;s.pitch=THREE.MathUtils.clamp(s.pitch+pitch,-1.15,1.15)}invalidate()},
  zoom(factor){const d=director.current;if(observerMode(live.current.mode)&&d.orbit&&(live.current.mode!=='inspect'||d.target)){const min=d.target?Math.max(.35,d.target.radius*1.2):1;d.orbit.distance=THREE.MathUtils.clamp(d.orbit.distance/factor,min,d.target?Math.max(12,d.target.radius*5):20)}else zoom.current=THREE.MathUtils.clamp(zoom.current*factor,.65,2.6);invalidate()},
  pick(e){if(live.current.mode!=='inspect')return false;const d=director.current;if(d.target)return true;const v=vectors,rect=gl.domElement.getBoundingClientRect();v.ray.setFromCamera(new THREE.Vector2((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1),camera);v.ray.near=.01;v.ray.far=22;const hit=v.ray.intersectObjects(inspectionMeshes(scene),false)[0],target=inspectionTarget(hit);if(target){d.target=target;d.stage=createInspectionStage(scene,camera,target);v.delta.copy(camera.position).sub(target.center);const fit=inspectionFitDistance(target.radius,camera);d.orbit={center:target.center.clone(),yaw:Math.atan2(-v.delta.x,v.delta.z),pitch:.15,distance:fit,fit};publishCameraView({target:{label:target.label,bookId:target.bookId},notice:''})}else publishCameraView({notice:'가까운 책·장식품·가구를 눌러 주세요. 벽과 바닥은 관찰 대상에서 제외됩니다.'});invalidate();return true},
  align(){director.current.saved=null;director.current.target=null;director.current.orbit=null;director.current.manualUntil=0},
  update({dt,zone,visualY,front,side}){
   const s=player.current,p=pose.current,d=director.current,v=vectors,prefs=cameraSettings(),current=live.current.mode,special=observerMode(current),veranda=isOceanSeat(s.seated?.seat),sea=veranda&&(current==='lifestyle'||prefs.autoLifestyle)?verandaRestView(live.current.character,p.amount):null
   const reduced=reducedMotion(),delta=Math.min(dt,.05),walkingFirst=current==='first'||current==='inspect'&&!d.target&&d.saved?.mode==='first'
   if(!live.current.blocked)d.time+=delta
   if(s.cameraSnap){d.life=null;s.walkingCamera=null}
   if(current==='lifestyle'&&!s.seated){restore();return}
   if(s.seated&&(prefs.autoLifestyle||current==='lifestyle')&&!d.life)d.life=s.walkingCamera||{yaw:s.yaw,pitch:s.pitch,zoom:zoom.current}
   if(!s.seated&&d.life){s.yaw=d.life.yaw;s.pitch=d.life.pitch;zoom.current=d.life.zoom;s.manualOrbit=true;d.manualUntil=performance.now()+2400;d.life=null;s.walkingCamera=null}
   const manual=input.current?.dragging()||performance.now()<d.manualUntil
   if((moving.current||s.ride?.speed>.1)&&prefs.autoFollow&&!manual)s.manualOrbit=false
   const lifestyle=!!s.seated&&(current==='lifestyle'||current==='third'&&prefs.autoLifestyle),third=current==='third'||current==='lifestyle'||!!s.ride||current==='inspect'&&!d.target&&d.saved?.mode==='third'
   // Turning sideways in the water must not keep rotating the movement axes.
   let yaw=third&&prefs.autoFollow&&!s.manualOrbit&&!s.seated?.seat.bathing?behindViewYaw(s.ride?s.ride.yaw:s.bodyYaw):s.yaw+(walkingFirst&&prefs.autoLifestyle&&s.seated&&!veranda?Math.PI:0)
   if(lifestyle&&!manual)yaw=veranda?0:-s.seated.seat.turn-(p.recline>.1?.7:.65)
   if(third&&prefs.autoFollow&&!s.manualOrbit&&!front&&!side&&!s.seated&&!special)s.yaw=yaw
   cameraYaw.current+=Math.atan2(Math.sin(yaw-cameraYaw.current),Math.cos(yaw-cameraYaw.current))*(1-Math.exp(-9*delta*prefs.transitionSpeed))
   const sin=Math.sin(cameraYaw.current),cos=Math.cos(cameraYaw.current)
   v.eye.set(s.x,visualY*WORLD_HEIGHT_SCALE+(sea?sea.eye:1.65-.65*p.amount-.65*(p.recline||0)/(Math.PI/2)),s.z)
   const rideCamera=s.ride?transportCamera(s.ride.kind,prefs.autoDistance?s.ride.speed:0):null
   const baseDistance=s.ride?rideCamera.distance:contextualCameraDistance(prefs.distance,zone,prefs.autoDistance)
   // Frame the pool from the landing, inside the line of trees and pavilion eaves.
   const gardenApproach=zone==='숲 노천탕'&&!s.seated&&!s.ride
   const distance=(gardenApproach?Math.max(2.5,baseDistance*.64):baseDistance)/zoom.current
   if(third){const elevation=s.ride ? THREE.MathUtils.clamp(rideCamera.elevation+s.pitch*.55,.2,1.25) : sea&&!manual?Math.atan(sea.elevation):lifestyle&&!manual?.42:thirdPersonElevation(s.pitch);v.delta.set(-sin*Math.cos(elevation),Math.sin(elevation),cos*Math.cos(elevation));v.goal.copy(v.eye).addScaledVector(v.delta,distance);v.look.copy(v.eye)}
   else{v.goal.copy(v.eye);v.look.set(s.x+sin*5,v.eye.y-Math.tan(s.pitch)*5,s.z-cos*5)}
   if(d.stage&&d.orbit){const fit=inspectionFitDistance(d.target.radius,camera);d.orbit.distance*=fit/d.orbit.fit;d.orbit.fit=fit}
   if(special&&d.orbit&&(current!=='inspect'||d.target)){const o=d.orbit,preset=current==='cinematic'?cinematicView(zone,reduced?0:d.time):null,angle=o.yaw+(preset?.yaw||0),pitch=o.pitch+(preset?preset.pitch-.3:0),r=o.distance;v.eye.copy(o.center);if(preset)v.eye.y+=preset.lift;v.goal.copy(v.eye).add(v.delta.set(-Math.sin(angle)*Math.cos(pitch),Math.sin(pitch),Math.cos(angle)*Math.cos(pitch)).multiplyScalar(r));v.look.copy(v.eye)}
   if(!special&&s.skyGaze&&['meadow-rest','terrace-sofa'].includes(s.seated?.seat.id)&&s.seated.phase==='seated'){v.goal.set(s.x,visualY*WORLD_HEIGHT_SCALE+.35,s.z);v.look.set(s.x+Math.sin(s.yaw)*4,visualY*WORLD_HEIGHT_SCALE+8,s.z-Math.cos(s.yaw)*4)}
   if(!special&&s.skyGaze&&s.seated?.seat.id==='attic-daybed'&&s.seated.posture==='lying'){
    v.goal.set(s.x-.65,v.eye.y+.1,s.z)
    // Look just below the beacon so the sky remains clear of the bed controls.
    v.look.set(atticX(-15.6-2.69),17.54*WORLD_HEIGHT_SCALE,live.current.size.width<640?3.24:2.62)
   }
   if(!special&&s.cinema&&s.seated?.posture==='lying'){v.goal.copy(v.eye);v.look.set(ATTIC_SCREEN_TARGET[0],ATTIC_SCREEN_TARGET[1]*WORLD_HEIGHT_SCALE,ATTIC_SCREEN_TARGET[2])}
   if(!special&&!manual&&!moving.current&&third&&!s.seated&&Math.abs(s.level-7.2)<.08&&Math.abs(s.x)<4.7&&
      ((s.z>4.9&&s.z<5.28)||(s.z< -4.5&&s.z> -5.15))){
    v.goal.set(s.x,9.65,s.z+Math.sign(s.z)*1.05)
    v.look.set(s.x*.25,1.2,.5)
   }
   if(!special&&!manual&&lifestyle&&s.seated.seat.id.startsWith('lounge-')){
    const mix=p.amount
    const [,sofa,place]=s.seated.seat.id.split('-').map(Number)
    const edge=sofa===0&&(place===0||place===5),nearFire=s.z< -2
    const side=edge?(place===0?.42:-.42):(s.x+13.8)*(nearFire?.18:.13)
    v.goal.lerp(v.point.set(s.x+side,nearFire?2.27:edge?2.54:2.35,s.z+(nearFire?1.35:edge?1.61:1.42)),mix)
    v.look.lerp(v.point.set(-13.8,1.35,nearFire?-6.65:-5.9),mix)
   }
   let screening=null
   if(!manual&&current==='first'&&s.seated?.seat.recliner&&s.seated.phase==='seated'){
    screening=screenView(camera.aspect,s.x,s.z,s.seated.seat.level,cafeX(CINEMA_ROOM.centerX),cafeZ(cinemaZ(CINEMA_ROOM.screen+17)),CINEMA_ROOM.screenWidth*CAFE_SCALE,cafeZ(cinemaZ(40)))
    v.goal.set(screening.x,screening.y,screening.z)
    v.look.set(screening.x,screening.y,screening.z+10)
   }else if(!special&&!manual&&s.seated?.phase==='seated'&&s.seated.seat.recliner&&third&&(lifestyle||!s.manualOrbit)){
    // Keep both hands clear of the face. Orbit input still wins.
    v.goal.set(s.x+.64,visualY*WORLD_HEIGHT_SCALE+2.12,s.z+3.55)
    v.look.set(s.x,visualY*WORLD_HEIGHT_SCALE+.57,s.z)
   }else if(!special&&!manual&&s.seated?.phase==='seated'&&(lifestyle||walkingFirst&&prefs.autoLifestyle)){
    const id=s.seated.seat.id
    if(id.startsWith('cafe-private-')){
     const elevation=[.84,1.25,.98][Number(id.at(-1))]
     v.goal.set(s.x+(third?1.05:-.22),7.2*WORLD_HEIGHT_SCALE+(third?2.14:1.63),s.z+(third?.68:0))
     v.look.set(s.x-9,7.2*WORLD_HEIGHT_SCALE+elevation,s.z)
    }
   }
   if(!special&&!manual&&lifestyle&&s.seated.seat.id.startsWith('conservatory-')){
    const t=s.seated.seat.turn
    v.goal.set(s.x+.28,9.02,s.z+.24)
    v.look.set(s.x+5*Math.sin(t),8.31,s.z+5*Math.cos(t))
   }
   if(!special&&p.arts){
    const {kind}=p.arts,climb=kind==='climb',mirror=kind==='barre'
    v.eye.copy(avatar.current.position);v.eye.y+=.97
    v.goal.copy(v.eye).add(v.delta.set(climb?0:mirror?1.6:2,climb?.73:1.13,climb?4.8:mirror?3.6:3.7))
    v.look.copy(v.eye);if(mirror)v.look.z-=1
   }
   // A short, low companion disappears behind the avatar at Erid's greeting spot.
   // Swing the boom to the shoulder only for a head-on approach in third person.
   if(current==='third'&&zone===REALMS.storm.name&&!manual&&!s.manualOrbit&&!s.ride){
    const rocky=stopById('storm','echo'),x=rocky.x-s.x,z=rocky.z-s.z,r=Math.hypot(x,z)
    const facing=(x*sin-z*cos)/Math.max(.01,r)
    const amount=THREE.MathUtils.smoothstep(facing,.74,.99)*(1-THREE.MathUtils.smoothstep(r,1.7,3.6))
    v.goal.lerp(v.point.set(s.x+distance*(.78*cos-.46*sin),v.eye.y+distance*.42,s.z+distance*(.78*sin+.46*cos)),amount)
    v.look.lerp(v.point.set(s.x+x*.58,v.eye.y-.54,s.z+z*.58),amount)
   }
   // When looking inward at a gallery rail, lean over it instead of
   // shortening the boom against the wall behind the visitor's head.
   let overlook=0
   if(current==='third'&&zone===byFilm.mendls.name&&s.level>5&&!manual&&!s.manualOrbit){
    const x=s.x-byFilm.mendls.cx,z=s.z-roomZ
    const edge=Math.max(Math.abs(x)-railX,Math.abs(z)-railZ)
    const facing=Math.abs(x)-railX>Math.abs(z)-railZ?-Math.sign(x)*sin:Math.sign(z)*cos
    overlook=(1-THREE.MathUtils.smoothstep(edge,.85,1.83))*THREE.MathUtils.smoothstep(facing,.48,.89)
    if(overlook){
     v.goal.lerp(v.point.set(s.x+sin*.59,v.eye.y+.64,s.z-cos*.59),overlook)
     v.look.lerp(v.point.set(s.x+sin*8,1.31,s.z-cos*8),overlook)
    }
   }
   if(s.ride&&s.ride.kind!=='hover'&&!special&&!manual&&!s.manualOrbit&&Math.abs(s.level)<.15){
    // Keep the whole boom below the station fascia until the camera itself
    // has left the roof. A high boom hits the roof just behind the saddle.
    const edge=Math.max(Math.abs(s.x-STATION.x)-STATION.width/2,Math.abs(s.z-STATION.z-STATION.parkingZ)-2)
    const mix=1-THREE.MathUtils.smoothstep(edge,5.5,10)
    const reach=Math.min(5.2,distance)
    if(mix>0)v.goal.lerp(v.point.set(s.x-sin*reach,2.19,s.z+cos*reach),mix)
   }
   if(p.winterTree&&current==='third'&&!s.manualOrbit&&!manual&&!moving.current){
    // Frame the full fir, keeping the decorating player in the foreground.
    const {width,height}=live.current.size
    const lift=height>width ? .55*(1-THREE.MathUtils.smoothstep(height,480,710)):0
    v.goal.set(s.x-sin*distance,2.36,s.z+cos*distance)
    v.look.set(s.x+sin*2,2.32+lift,s.z-cos*2)
   }else if(p.winterSnow&&current==='third'&&!s.manualOrbit&&!manual){
    // Keep the ball visible beyond the player's head without turning the
    // movement axes. Manual orbit still takes precedence.
    v.goal.addScaledVector(v.point.set(cos,0,sin),distance*.49)
    v.goal.y+=distance*.26
    v.look.y-=.48
   }
   // Collision remains enabled even when automatic distance adjustment is off.
   d.elapsed+=delta;if(d.elapsed>.10||d.zone!==zone){collectCameraObstacles(scene,d.obstacles);d.elapsed=0;d.zone=zone}
   const ignore=hit=>d.target&&(belongsTo(hit.object,d.target.object)&&!(d.target.instanceId!==undefined&&hit.instanceId!==d.target.instanceId))
   const clip=position=>clipBoom(v.eye,position,d.obstacles,ignore)
   if((third||special)&&!d.stage){
    const minRideDistance=Math.min(5.2,v.eye.distanceTo(v.goal))
    const clearance=clip(v.goal)
    if(s.ride&&s.ride.kind!=='hover'&&!special&&!manual&&!s.manualOrbit&&clearance<minRideDistance-.02){
     liftRideCamera(v.eye,v.goal,v.candidate,clip,minRideDistance)
    }
    // Keep a ride readable beneath trees/low roofs instead of collapsing the
    // camera into the rider. Every candidate is collision checked as well.
    if((s.ride&&prefs.autoDistance||s.level===SKY_LEVEL)&&!special&&!manual&&!s.seated&&v.eye.distanceTo(v.goal)<Math.min(3.5,distance*.5)){
     let best=v.eye.distanceTo(v.goal);v.best.copy(v.goal)
     for(const [turn,elevation] of [[0,.18],[0,.38],[-.35,.18],[.35,.18]]){
      const a=cameraYaw.current+turn
      v.candidate.set(-Math.sin(a)*Math.cos(elevation),Math.sin(elevation),Math.cos(a)*Math.cos(elevation)).multiplyScalar(distance).add(v.eye)
      const room=clip(v.candidate)-Math.abs(turn)*.5
      if(room>best+.3){best=room;v.best.copy(v.candidate)}
     }
     v.goal.copy(v.best)
    }
   }
   // Lift the sightline only on the default approach, preserving free orbit,
   // custom zoom and the boom's wall clearance on the narrow street.
   if(current==='third'&&!s.manualOrbit&&!s.seated&&!s.ride&&s.pitch<-.28&&s.pitch>-.46){
    const hotel=byFilm.mendls
    let lift=0
    if(zone==='작은 골목'&&sin>.67){
     const {depth,side}=[hotel,byFilm.akari,{gate:[-3,99],turn:-Math.PI/2}].map(f=>atGate(s.x,s.z,f)).reduce((a,b)=>Math.abs(a.side)<Math.abs(b.side)?a:b)
     if(depth>0&&depth<10)lift=.39*THREE.MathUtils.smoothstep(sin,.67,.99)*(1-THREE.MathUtils.smoothstep(Math.abs(side),1,6))
    }else if(zone===hotel.name&&s.level<.1&&s.z>roomZ+4){
     lift=.115*THREE.MathUtils.smoothstep(cos,.5,1)*THREE.MathUtils.smoothstep(s.z-roomZ,4,10)
    }
    v.look.y+=lift*v.goal.distanceTo(v.eye)
   }
   const snap=!d.initialized||s.cameraSnap||camera.position.distanceToSquared(v.goal)>1600,blend=reduced?1:1-Math.exp(-9*prefs.transitionSpeed*delta)
   if(snap)camera.position.copy(v.goal);else camera.position.lerp(v.goal,blend)
   let collisionSnap=false
   if((third||special)&&!d.stage&&camera.position.distanceToSquared(v.goal)>.0001){const before=camera.position.distanceTo(v.eye);collisionSnap=before-clip(camera.position)>.05}
   if(prefs.shake&&!reduced&&!third&&!special&&moving.current)camera.position.y+=Math.sin(performance.now()*.008)*.008
   v.matrix.lookAt(camera.position,v.look,camera.up);v.quat.setFromRotationMatrix(v.matrix);if(snap||collisionSnap)camera.quaternion.copy(v.quat);else camera.quaternion.slerp(v.quat,blend)
   d.initialized=true;s.cameraSnap=false
   const baseFov=prefs.fov+(third?3:0),desiredFov=screening?.fov??THREE.MathUtils.radToDeg(2*Math.atan(Math.tan(THREE.MathUtils.degToRad(baseFov/2))/(third||special&&!walkingFirst?1:zoom.current)))
   if(Math.abs(camera.fov-desiredFov)>.03){camera.fov=reduced?desiredFov:THREE.MathUtils.damp(camera.fov,desiredFov,9*prefs.transitionSpeed,delta);camera.updateProjectionMatrix();invalidate()}
   avatar.current.visible=overlook<.52&&(third||special)&&camera.position.distanceTo(v.point.set(s.x,v.eye.y,s.z))>(s.level===SKY_LEVEL?1.64:.85)&&(!s.skyGaze||special)
   s.firstCameraVisible=current==='first'&&!s.ride&&!s.skyGaze&&!s.cinema
   if(camera.view?.enabled)camera.clearViewOffset();if(camera.zoom!==1){camera.zoom=1;camera.updateProjectionMatrix()}
   if(!special)publishCameraView({label:lifestyle?'생활 시점':current==='first'?'1인칭':'3인칭'})
   if(current==='cinematic'&&!reduced&&!live.current.blocked)invalidate()
   if(camera.position.distanceToSquared(v.goal)>.0001||camera.quaternion.angleTo(v.quat)>.0005)invalidate()
  },
 }
}
import {CINEMA_ROOM,screenView} from './cinemaRoomLayout.js'
import {CAFE_SCALE,cafeX,cafeZ,cinemaZ} from './cafeExpansion.js'
