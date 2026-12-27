import WinterHandProps from './WinterHandProps.jsx'
import {winterHands,winterHandTarget} from './winterPlay.js'
import {PopcornTub} from './CinemaSnacks.jsx'
import SpaOutfit from './SpaOutfit.jsx'
import {createTransportFoot,disposeTransportFoot,poseTransportFeet,transportAnchor,anchorWorld} from './transportPose.js'
import {isFoxFamily,isGhostFamily,isDogFamily,characterProfile} from './avatarCharacters.js'
import {HAND_SIGN,avatarHandNodes,createCupPose,poseCinemaCup,poseCinemaBucket,createMouthProbe,avatarMouthPoint} from './avatarHandPose.js'
import {drinkGripPoint,createSeatDrinkPose,poseSeatDrinkCup} from './seatDrinkPose.js'
import {heldProps} from './avatarActionState.js'
import {upholstery} from './cafeUpholstery.js'
import SpringExitDrops from './SpringExitDrops.jsx'
import {SPRING_CUP_SHELF,springCupShelfBlend} from './springRest.js'
import {seatDrinkCoaster,seatDrinkHand,bookBarGlassMotion} from './bookBarRest.js'
import {createCinemaArm,poseCinemaArm,disposeCinemaArm} from './cinemaArmRig.js'
import {createCinemaHead,poseCinemaHead,restoreCinemaHead} from './cinemaHeadPose.js'
import {PENS} from './quietActivities.js'
import BlenderPropGeometry from './BlenderPropGeometry.jsx'
import React,{useEffect,useLayoutEffect,useMemo,useRef,useState} from 'react'
import {useFrame} from '@react-three/fiber'
import {Box3,Matrix4,Vector3,MathUtils} from 'three'
import {recordStorage} from './recordStorage'
import {readCinemaKit} from './cinemaKitState'
import {cinemaInside} from './cafeExpansion'
import {companionMotion,liftProgress} from './companionMotion.js'
import SnowmanSlipper from './SnowmanSlipper'
import CafeDrinkModel from './CafeDrinkModel'
import CinemaBlanket from './CinemaBlanket.jsx'
import {cinemaSnackMotion,cinemaStrawTip,POPCORN_PICK} from './cinemaActions.js'
const readKit=()=>{try{return readCinemaKit(recordStorage.getItem('mll-cinema-kit'))}catch{return readCinemaKit(null)}}
export default function AvatarCafeAccessories({model,character,player,pose,book,carry}){
 const style=companionMotion(character),sleeves=useRef({}),up=useMemo(()=>new Vector3(0,1,0),[])

 const dryTowel=useRef(),pen=useRef(),popcornBucket=useRef(),ghostHands=useRef({left:null,right:null})
 const weights=useRef({}),carryLift=useRef(0)
 const [kit,setKit]=useState(readKit)
 useEffect(()=>{const sync=()=>setKit(readKit());window.addEventListener('library-records-dirty',sync);window.addEventListener('library-records-updated',sync);return()=>{window.removeEventListener('library-records-dirty',sync);window.removeEventListener('library-records-updated',sync)}},[])
 const root=useRef(),cup=useRef(),snackRoot=useRef(),kernel=useRef(),soda=useRef(),teaCup=useRef(),feet=useRef([]),drink=carry.item
 const rig=useMemo(()=>{const nodes=avatarHandNodes(model,character);return {feet:isFoxFamily(character)?['Boot_L','Boot_R'].map(n=>model.getObjectByName(n)):isDogFamily(character)?['LabradorLegL','LabradorLegR'].map(n=>model.getObjectByName(n)):[],hand:nodes.left,right:nodes.right,mouth:model.getObjectByName(isFoxFamily(character)?'Mouth_•_small_smile':'Body_material_8'),part:new Box3(),local:new Matrix4(),box:new Box3(),inverse:new Matrix4(),parentInverse:new Matrix4(),size:new Vector3(),center:new Vector3(),target:new Vector3(),mouthPoint:new Vector3(),delta:new Vector3()}},[model,character])
 const winterPaws=useRef({left:new Vector3(),right:new Vector3()})
 const hands=useMemo(()=>({left:{target:new Vector3(),reach:0},right:{target:new Vector3(),reach:0}}),[model])
 const cinemaCupPose=useMemo(createCupPose,[]),mouthProbe=useMemo(createMouthProbe,[])
 const strawTip=cinemaStrawTip(character)
 const seatCupPose=useMemo(createSeatDrinkPose,[])
 const arms=useRef({left:null,right:null})
 const transportFeet=useRef([])
 const snackHead=useRef(null)
 useLayoutEffect(()=>{
  const value={left:createCinemaArm(rig.hand,character),right:createCinemaArm(rig.right,character)};arms.current=value
  transportFeet.current=rig.feet.map(createTransportFoot)
  snackHead.current=createCinemaHead(model,root.current,character)
  return()=>{transportFeet.current.forEach(disposeTransportFoot);restoreCinemaHead(snackHead.current);disposeCinemaArm(value.left);disposeCinemaArm(value.right);arms.current={left:null,right:null}}
 },[rig,character])
 useFrame(()=>restoreCinemaHead(snackHead.current),-2.5)
 useFrame((_,dt)=>{
  if(!root.current)return
  root.current.updateWorldMatrix(true,false);rig.inverse.copy(root.current.matrixWorld).invert()
  for(const side of ['left','right']){if(ghostHands.current[side])ghostHands.current[side].visible=false;if(sleeves.current[side])sleeves.current[side].visible=false}
  for(const weight of Object.values(weights.current))if(weight)weight.visible=false
  const ghostHand=(side,target,reach)=>{const hand=ghostHands.current[side];if(!hand)return;hand.visible=isGhostFamily(character)&&reach>.01;hand.position.set(HAND_SIGN[side]*.30,.45,.20).lerp(target,reach)
   const sleeve=sleeves.current[side]
   if(!sleeve||!hand.visible)return
   sleeve.visible=true
   sleeve.position.set(HAND_SIGN[side]*.29,.58,.19)
   rig.delta.subVectors(hand.position,sleeve.position)
   sleeve.position.addScaledVector(rig.delta,.5)
   sleeve.scale.set(.072*style.width,rig.delta.length()*.5+.03,.072*style.width)
   sleeve.quaternion.setFromUnitVectors(up,rig.delta.normalize())
  }
  const q=pose?.current?.quiet,writing=q?.kind==='quiet-copy'&&q.stage==='writing'
  const drying=q?.kind==='quiet-spring-dry'
  dryTowel.current.visible=!!drying
  if(drying){dryTowel.current.position.set(0,.72+.065*Math.sin(q.progress*Math.PI*6),isGhostFamily(character)?.67:.72);dryTowel.current.rotation.z=.04*Math.sin(q.progress*Math.PI*6)}
  pen.current.visible=!!writing
  if(writing){const t=(Date.now()-q.started)/1000;pen.current.rotation.set(.7,0,-.4+.03*Math.sin(t*12));pen.current.getObjectByName('writing-pen').material.color.set(PENS.find(p=>p.id===q.pen)?.color||'#343c40');pen.current.position.set(.28+.008*Math.sin(t*13),.84+.004*Math.sin(t*17),.55)}
  const ritual=pose?.current?.ritual,bar=pose?.current?.bookbar||pose?.current?.spaDrink,barSide=seatDrinkHand(pose?.current?.seatId)
  const props=heldProps(pose?.current,book,drink)
  teaCup.current.visible=props.tea
  if(teaCup.current.visible){const liquid=teaCup.current.getObjectByName('drink-liquid');if(liquid&&ritual.color)liquid.material.color.set(ritual.color)}
  const p=player?.current,wear=kit.slippers&&p&&p.level>=0&&p.level<1.2&&cinemaInside(p.x,p.z)
  rig.feet.forEach((node,i)=>{const shoe=feet.current[i];if(!shoe)return;shoe.visible=Boolean(wear&&node);if(!shoe.visible)return
   // Measure in avatar coordinates. Transforming a world AABB back again makes shoes balloon when turning.
   node.updateWorldMatrix(true,true);rig.box.makeEmpty()
   node.traverse(part=>{
    if(!part.isMesh||!part.geometry)return
    if(!part.geometry.boundingBox)part.geometry.computeBoundingBox()
    rig.local.multiplyMatrices(rig.inverse,part.matrixWorld)
    if(part.userData.siruFoot)rig.part.setFromBufferAttribute(part.geometry.attributes.position)
    else rig.part.copy(part.geometry.boundingBox)
    rig.box.union(rig.part.applyMatrix4(rig.local))
   })
   if(rig.box.isEmpty()){shoe.visible=false;return}
   rig.box.getSize(rig.size);rig.box.getCenter(rig.center)
   const width=Math.min(rig.size.x*1.08,Math.abs(rig.center.x)*1.96)
   shoe.position.set(rig.center.x,rig.box.min.y-.012,rig.center.z+.012)
   shoe.scale.set(width,Math.min(width*1.18,rig.size.y*1.26),Math.min(width*1.6,rig.size.z*1.15)/1.8)
  })
  const snack=pose?.current?.snack,motion=cinemaSnackMotion(snack),cinema=pose?.current?.cinema&&(pose.current.amount||0)>.98
  popcornBucket.current.visible=Boolean(cinema&&kit.popcorn)
  snackRoot.current.visible=Boolean(cinema&&snack?.kind==='popcorn')
  kernel.current.visible=motion.kernel
  soda.current.visible=Boolean(cinema&&kit.cola)
  poseCinemaHead(snackHead.current,root.current,snack?.kind==='popcorn'?motion.lift:0)
  avatarMouthPoint(model,character,rig.inverse,rig.mouthPoint,mouthProbe)
  if(teaCup.current.visible){const lift=ritual.stage==='sipping'?Math.sin(Math.PI*Math.min(2.4,ritual.elapsed)/2.4):0;teaCup.current.position.set(.28,.65,.61).lerp(rig.target.copy(rig.mouthPoint).add(rig.delta.set(0,-.28,.13)),lift);teaCup.current.rotation.z=0}
  if(teaCup.current.visible&&q?.kind==='quiet-spring-tea'){
   const blend=springCupShelfBlend(ritual.stage,ritual.elapsed)
   rig.target.set(SPRING_CUP_SHELF.cup[0],-5.2+SPRING_CUP_SHELF.cup[1],SPRING_CUP_SHELF.cup[2]).applyMatrix4(rig.inverse)
   teaCup.current.position.lerp(rig.target,blend);teaCup.current.position.y+=.06*Math.sin(blend*Math.PI)
  }
  if(carry.returning&&(!props.cup||bar||carryLift.current===0))carry.release()
  if(!props.cup)carryLift.current=0
  else if(bar)carryLift.current=1
  if(cup.current&&drink&&!bar){
   // Target the handle in avatar space, independent of yaw and the arm's
   // deformed bounding box. Keep the liquid level as the body sways.
   cup.current.visible=props.cup
   if(props.cup){
    const sit=pose?.current?.amount||0
    carryLift.current=liftProgress(carryLift.current,!carry.returning,dt,style)
    const lift=MathUtils.smoothstep(carryLift.current,0,1)
    const forward=isGhostFamily(character)?.59:isDogFamily(character)?.52:.44
    cup.current.position.set(.41+.06*(1-lift),.47-.1*sit-.26*(1-lift),forward+.085*Math.sin(Math.PI*lift)+.045*(1-lift))
    root.current.getWorldQuaternion(seatCupPose.rotation).invert()
    rig.delta.set(0,0,1).transformDirection(root.current.matrixWorld)
    seatCupPose.world.setFromAxisAngle(seatCupPose.delta.set(0,1,0),Math.atan2(rig.delta.x,rig.delta.z))
    cup.current.quaternion.copy(seatCupPose.rotation).multiply(seatCupPose.world)
   }
  }
  if(cup.current&&drink&&bar){
   const motion=bookBarGlassMotion(bar),coaster=bar.coaster||seatDrinkCoaster(pose.current.seatId)
   cup.current.visible=!(bar.coaster&&bar.stage==='parked')
   poseSeatDrinkCup(cup.current,root.current,rig.mouthPoint,drink,barSide,motion,coaster,seatCupPose)
  }
  const drinking=snack?.kind==='cola',lift=motion.lift
  poseCinemaCup(soda.current,root.current.matrixWorld,rig.mouthPoint,drinking?lift:0,cinemaCupPose,strawTip)
  poseCinemaBucket(popcornBucket.current,cinemaCupPose)
  popcornBucket.current.updateWorldMatrix(true,false)
  snackRoot.current.position.fromArray(POPCORN_PICK).applyMatrix4(popcornBucket.current.matrixWorld).applyMatrix4(rig.inverse).lerp(rig.target.copy(rig.mouthPoint),lift)
  snackRoot.current.position.z+=.045*Math.sin(Math.PI*lift)
  if(snack&&cinema){
   if(drinking){soda.current.updateWorldMatrix(true,false);rig.target.set(-.12,.24,0).applyMatrix4(soda.current.matrixWorld).applyMatrix4(rig.inverse)}
   else rig.target.copy(snackRoot.current.position)
   ghostHand(drinking?'right':'left',rig.target,motion.reach)
   rig.target.applyMatrix4(root.current.matrixWorld)
   const activeArm=drinking?arms.current.right:arms.current.left
   poseCinemaArm(activeArm,rig.target,motion.reach,!drinking)
   if(!drinking&&activeArm){
    // Keep the kernel on the real paw even at the edge of its reach envelope.
    snackRoot.current.position.copy(activeArm.reached).applyMatrix4(rig.inverse)
    snackRoot.current.position.add(rig.delta.copy(rig.mouthPoint).sub(snackRoot.current.position).normalize().multiplyScalar(.025*lift))
   }
   poseCinemaArm(drinking?arms.current.left:arms.current.right,rig.target,0)
  }else {
   const winter=pose?.current?.winter,gesture=winter&&winterHands(winter)
   const climbing=pose?.current?.climbing,handlebar=['bicycle','motorcycle'].includes(pose?.current?.transport),balancing=pose?.current?.transport==='skateboard'
   const volume=root.current.parent.getObjectByName('Carried book')
   const carriedBook=volume?.visible?volume:null
   carriedBook?.updateWorldMatrix(true,true)
   for(const side of ['left','right']){
    const swimming=pose?.current?.swimming;const hand=hands[side],barHand=props.cup&&side===(bar?barSide:'left'),active=Boolean(winter||swimming||handlebar||balancing||drying||carriedBook||climbing||barHand||(side==='left'&&(teaCup.current.visible||writing)))
    const arts=pose?.current?.arts
    if(winter)winterHandTarget(hand.target,winter,gesture,HAND_SIGN[side],rig.mouthPoint)
    else if(arts){
     const sign=HAND_SIGN[side],arc=sign*(arts.flourish||0)*(arts.kind==='dance'?style.flair:1)
     hand.target.set(sign*(arts.reach+.09*arc),arts.raise+sign*.14*arts.step*style.flair+.12*arc,arts.forward-.13*arc)
    }
    else if(swimming){const t=Date.now()*.0018+(side==='left'?0:Math.PI);hand.target.set(HAND_SIGN[side]*(.4+.12*Math.sin(t)),.55+.25*Math.cos(t),.2+.35*Math.sin(t))}
    else if(handlebar){hand.target.fromArray(anchorWorld(player.current.ride,transportAnchor(player.current.ride,'grip',-HAND_SIGN[side]))).applyMatrix4(rig.inverse)}
    else if(balancing)hand.target.set(HAND_SIGN[side]*(.45+(player.current.ride.special>0?.09:.035)*Math.sin((player.current.ride.elapsed||0)*3)),.63,.14)
    else if(barHand){cup.current.updateWorldMatrix(true,false);hand.target.fromArray(drinkGripPoint(drink));if(drink.cocktailId&&side==='right')hand.target.x*=-1;hand.target.applyMatrix4(cup.current.matrixWorld).applyMatrix4(rig.inverse)}
    else if(drying)hand.target.copy(dryTowel.current.position).add(rig.delta.set(HAND_SIGN[side]*.24,0,.015))
    else if(carriedBook){
     const fold=(carriedBook.userData.fold||.12)-.12
     hand.target.set(-HAND_SIGN[side]*.32*Math.cos(fold),-.05,.03+Math.max(0,(carriedBook.userData.pageDepth||0)-.03)*.5-.32*Math.sin(fold)).applyMatrix4(carriedBook.matrixWorld).applyMatrix4(rig.inverse)
    }
    else if(climbing)hand.target.set(HAND_SIGN[side]*.28,1.18+.10*Math.sin(Date.now()*.003+(side==='left'?0:Math.PI)),.55)
    else if(active)hand.target.copy(teaCup.current.visible?teaCup.current.position:pen.current.position).add(rig.delta.set(teaCup.current.visible?.14:0,teaCup.current.visible?.14:0,0))
    hand.reach=MathUtils.damp(hand.reach,active||arts?(handlebar?player.current.ride.mount??1:1):0,barHand||carriedBook?22:12,Math.min(dt,.1))
    if(hand.reach<.001)hand.reach=0
    ghostHand(side,hand.target,hand.reach)
    // Keep the elbow constraint during the return to rest too. Switching to
    // a free reach on the first idle frame would extend the paw for one beat.
    if(active||arts)hand.articulated=!!winter||handlebar||balancing||Boolean(arts&&arts.kind!=='climb'&&arts.kind!=='rowing')
    rig.target.copy(hand.target).applyMatrix4(root.current.matrixWorld)
    poseCinemaArm(arms.current[side],rig.target,hand.reach,hand.articulated)
    if(winter){
     const paw=winterPaws.current[side]
     if(arms.current[side])paw.copy(arms.current[side].reached).applyMatrix4(rig.inverse)
     else paw.copy(hand.target)
    }
    if(arts?.kind==='weights'&&weights.current[side]){
     const weight=weights.current[side]
     weight.visible=true
     if(arms.current[side])weight.position.copy(arms.current[side].reached).applyMatrix4(rig.inverse)
     else weight.position.copy(hand.target)
    }
   }
  }
  const vehicle=player?.current?.ride
  if(vehicle?.kind==='motorcycle')for(const name of ['Sculpted_ear_L','Sculpted_ear_R']){const ear=model.getObjectByName(name);if(ear)ear.rotation.x-=Math.min(1,vehicle.speed/6.8)*.10}
  poseTransportFeet(transportFeet.current,vehicle)
 },-1)
 return <group name="Avatar accessories" ref={root} userData={{noCameraCollision:true}}>
  <WinterHandProps pose={pose} paws={winterPaws}/>
  <SpringExitDrops player={player}/>
  {['left','right'].map(side=><group key={side} visible={false} ref={node=>weights.current[side]=node}>
   <mesh rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[.021,.021,.31,10]}/><meshStandardMaterial color="#ae874e"/></mesh>
   {[-1,1].map(a=><mesh key={a} position={[a*.13,0,0]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[.089,.089,.067,10]}/><meshStandardMaterial color="#423b37"/></mesh>)}
  </group>)}
  <SpaOutfit model={model} character={character} player={player} pose={pose} book={book} drink={drink}/>
  <mesh ref={dryTowel} visible={false}><BlenderPropGeometry kind="box" args={[.48,.28,.045]}/><primitive object={upholstery('#e9dfca','plush')} attach="material" dispose={null}/></mesh>

  <group ref={pen} visible={false}><mesh name="writing-pen"><BlenderPropGeometry kind="cylinder" args={[.009,.009,.24,8]}/><meshStandardMaterial color="#343c40" roughness={.5}/></mesh><mesh position={[0,-.14,0]} rotation={[0,0,Math.PI]}><BlenderPropGeometry kind="cone" args={[.009,.04,8]}/><meshStandardMaterial color="#b6a57c"/></mesh></group>
  <group ref={teaCup} visible={false}><CafeDrinkModel drink={{vessel:"mug",color:"#a58c52"}}/></group>
  {rig.feet.map((_,i)=><group key={i} ref={node=>feet.current[i]=node} visible={false}><SnowmanSlipper/></group>)}
  <CinemaBlanket model={model} character={character} pose={pose} enabled={kit.blanket}/>
  <group name="Cinema popcorn kernel" ref={snackRoot} visible={false}><mesh ref={kernel}><BlenderPropGeometry kind="sphere" args={[.045,1]}/><meshStandardMaterial color="#f1deb0"/></mesh></group>
  <group name="Cinema cola" ref={soda} visible={false}><CafeDrinkModel drink={{vessel:'glass',color:'#362820',straw:'cinema',strawTip}}/></group>
  {isGhostFamily(character)&&["left","right"].map(side=><mesh key={side} ref={node=>sleeves.current[side]=node} visible={false}><sphereGeometry args={[1,12,10]}/><meshStandardMaterial color={characterProfile(character).color} roughness={.98}/></mesh>)}
  {["left","right"].map(side=><mesh key={side} name={"Ghost hand "+side} ref={node=>ghostHands.current[side]=node} visible={false} scale={[.07*style.width,.076,.07*style.width]}><BlenderPropGeometry kind="sphere" args={[1,12,8]}/><meshStandardMaterial color={characterProfile(character).color} roughness={.98}/></mesh>)}
  <group name="Cinema popcorn bucket" ref={popcornBucket} visible={false}><PopcornTub/></group>
  {drink&&<group name="Carried drink" ref={cup}><CafeDrinkModel drink={drink}/></group>}
 </group>
}
