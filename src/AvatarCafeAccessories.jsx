import {spaVisitSnapshot,subscribeSpaVisit} from './forestSpaState.js'
import {createTransportFoot,disposeTransportFoot,poseTransportFeet,transportAnchor,anchorWorld} from './transportPose.js'
import {isFoxFamily,isGhostFamily,isDogFamily,characterProfile} from './avatarCharacters.js'
import {HAND_SIGN,avatarHandNodes,createCupPose,poseCinemaCup,poseCinemaBucket,createMouthProbe,avatarMouthPoint} from './avatarHandPose.js'
import {drinkGripPoint,createSeatDrinkPose,poseSeatDrinkCup} from './seatDrinkPose.js'
import {avatarActionState,bathAccessory} from './avatarActionState.js'
import {upholstery} from './cafeUpholstery.js'
import SpringExitDrops from './SpringExitDrops.jsx'
import {SPRING_CUP_SHELF,springCupShelfBlend} from './springRest.js'
import {seatDrinkCoaster,seatDrinkHand,bookBarGlassMotion} from './bookBarRest.js'
import {createCinemaArm,poseCinemaArm,disposeCinemaArm} from './cinemaArmRig.js'
import {createCinemaHead,poseCinemaHead,restoreCinemaHead} from './cinemaHeadPose.js'
import {PENS} from './quietActivities.js'
import BlenderPropGeometry from './BlenderPropGeometry.jsx'
import React,{useEffect,useLayoutEffect,useMemo,useRef,useState,useSyncExternalStore} from 'react'
import {useFrame} from '@react-three/fiber'
import {Box3,Matrix4,Vector3,MathUtils} from 'three'
import {recordStorage} from './recordStorage'
import {readCinemaKit} from './cinemaKitState'
import {cinemaInside} from './cafeExpansion'
import {subscribeDrink,drinkSnapshot} from './cafeDrink'
import SnowmanSlipper from './SnowmanSlipper'
import CafeDrinkModel from './CafeDrinkModel'
import CinemaBlanket from './CinemaBlanket.jsx'
import {cinemaSnackMotion,cinemaStrawTip} from './cinemaActions.js'
const readKit=()=>{try{return readCinemaKit(recordStorage.getItem('mll-cinema-kit'))}catch{return readCinemaKit(null)}}
export default function AvatarCafeAccessories({model,character,player,pose,book}){
 const spaKit=useSyncExternalStore(subscribeSpaVisit,spaVisitSnapshot,spaVisitSnapshot),robe=useRef();
 const towel=useRef(),dryTowel=useRef(),pen=useRef(),popcornBucket=useRef(),ghostHands=useRef({left:null,right:null})
 const weights=useRef({})
 const [kit,setKit]=useState(readKit)
 useEffect(()=>{const sync=()=>setKit(readKit());window.addEventListener('library-records-dirty',sync);window.addEventListener('library-records-updated',sync);return()=>{window.removeEventListener('library-records-dirty',sync);window.removeEventListener('library-records-updated',sync)}},[])
 const root=useRef(),cup=useRef(),snackRoot=useRef(),kernel=useRef(),soda=useRef(),teaCup=useRef(),feet=useRef([]),drink=useSyncExternalStore(subscribeDrink,drinkSnapshot,drinkSnapshot)
 const rig=useMemo(()=>{const nodes=avatarHandNodes(model,character);return {feet:isFoxFamily(character)?['Boot_L','Boot_R'].map(n=>model.getObjectByName(n)):isDogFamily(character)?['LabradorLegL','LabradorLegR'].map(n=>model.getObjectByName(n)):[],hand:nodes.left,right:nodes.right,mouth:model.getObjectByName(isFoxFamily(character)?'Mouth_•_small_smile':'Body_material_8'),box:new Box3(),inverse:new Matrix4(),parentInverse:new Matrix4(),size:new Vector3(),center:new Vector3(),target:new Vector3(),mouthPoint:new Vector3(),delta:new Vector3()}},[model,character])
 const bathParts=useMemo(()=>{const a=[];model.traverse(o=>{if(bathAccessory(o,character))a.push({node:o,visible:o.visible})});return a},[model,character])
 useEffect(()=>()=>bathParts.forEach(p=>{p.node.visible=p.visible}),[bathParts])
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
  for(const hand of Object.values(ghostHands.current))if(hand)hand.visible=false
  for(const weight of Object.values(weights.current))if(weight)weight.visible=false
  const ghostHand=(side,target,reach)=>{const hand=ghostHands.current[side];if(!hand)return;hand.visible=isGhostFamily(character)&&reach>.01;hand.position.set(HAND_SIGN[side]*.30,.45,.20).lerp(target,reach)}
  const q=pose?.current?.quiet,writing=q?.kind==='quiet-copy'&&q.stage==='writing'
  const drying=q?.kind==='quiet-spring-dry'
  dryTowel.current.visible=!!drying
  if(drying){dryTowel.current.position.set(0,.72+.065*Math.sin(q.progress*Math.PI*6),isGhostFamily(character)?.67:.72);dryTowel.current.rotation.z=.04*Math.sin(q.progress*Math.PI*6)}
  pen.current.visible=!!writing
  if(writing){const t=(Date.now()-q.started)/1000;pen.current.rotation.set(.7,0,-.4+.03*Math.sin(t*12));pen.current.getObjectByName('writing-pen').material.color.set(PENS.find(p=>p.id===q.pen)?.color||'#343c40');pen.current.position.set(.28+.008*Math.sin(t*13),.84+.004*Math.sin(t*17),.55)}
  const ritual=pose?.current?.ritual,bathing=pose?.current?.bathing,bar=pose?.current?.bookbar||pose?.current?.spaDrink,barSide=seatDrinkHand(pose?.current?.seatId)
  bathParts.forEach(p=>{p.node.visible=bathing?false:p.visible})
  robe.current.visible=Boolean(spaKit.robe&&!bathing&&player?.current?.level< -5);
  towel.current.visible=Boolean(bathing||spaKit.towel&&player?.current?.level< -5)
  if(towel.current.visible){const head=model.getObjectByName(isFoxFamily(character)?'Head_•_cream_cheek_mask':isDogFamily(character)?'Body_material_3':'GHOST_OnePiece_Sheet');if(head){head.updateWorldMatrix(true,true);rig.box.setFromObject(head).applyMatrix4(rig.inverse);rig.box.getCenter(rig.center);towel.current.position.set(rig.center.x,rig.box.max.y+.04,rig.center.z)}}
  teaCup.current.visible=!!ritual&&ritual.kind==='tea'&&['ready','sipping','lifting','placing'].includes(ritual.stage)
  if(teaCup.current.visible){const liquid=teaCup.current.getObjectByName('drink-liquid');if(liquid&&ritual.color)liquid.material.color.set(ritual.color)}
  const p=player?.current,wear=kit.slippers&&p&&p.level>=0&&p.level<.6&&cinemaInside(p.x,p.z)
  rig.feet.forEach((node,i)=>{const shoe=feet.current[i];if(!shoe)return;shoe.visible=Boolean(wear&&node);if(!shoe.visible)return
   node.updateWorldMatrix(true,true);rig.box.setFromObject(node).applyMatrix4(rig.inverse);rig.box.getSize(rig.size);rig.box.getCenter(rig.center)
   shoe.position.set(rig.center.x,rig.box.min.y-.015,rig.center.z+.025)
   shoe.scale.set(rig.size.x*1.12,Math.max(.22,Math.min(.5,rig.size.y)),rig.size.z*1.12/1.8)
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
  if(cup.current&&drink&&bar){
   const motion=bookBarGlassMotion(bar),coaster=seatDrinkCoaster(pose.current.seatId)
   cup.current.visible=true
   poseSeatDrinkCup(cup.current,root.current,rig.mouthPoint,drink,barSide,motion,coaster,seatCupPose)
  }
  const drinking=snack?.kind==='cola',lift=motion.lift
  poseCinemaCup(soda.current,root.current.matrixWorld,rig.mouthPoint,drinking?lift:0,cinemaCupPose,strawTip)
  poseCinemaBucket(popcornBucket.current,cinemaCupPose)
  popcornBucket.current.updateWorldMatrix(true,false)
  snackRoot.current.position.set(-.14,.18,-.08).applyMatrix4(popcornBucket.current.matrixWorld).applyMatrix4(rig.inverse).lerp(rig.target.copy(rig.mouthPoint),lift)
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
   const reading=book&&(!drink||bar?.stage==='parked')&&avatarActionState(pose?.current).carry,climbing=pose?.current?.climbing,handlebar=['bicycle','motorcycle'].includes(pose?.current?.transport),balancing=pose?.current?.transport==='skateboard'
   const carriedBook=reading?root.current.parent.getObjectByName('Carried book'):null
   carriedBook?.updateWorldMatrix(true,true)
   for(const side of ['left','right']){
    const swimming=pose?.current?.swimming;const hand=hands[side],barHand=bar&&drink&&side===barSide&&bar.stage!=='parked',active=Boolean(swimming||handlebar||balancing||drying||reading||climbing||barHand||(side==='left'&&(teaCup.current.visible||writing)))
    const arts=pose?.current?.arts
    if(arts)hand.target.set(HAND_SIGN[side]*arts.reach,arts.raise+HAND_SIGN[side]*.14*arts.step,arts.forward)
    else if(swimming){const t=Date.now()*.0018+(side==='left'?0:Math.PI);hand.target.set(HAND_SIGN[side]*(.4+.12*Math.sin(t)),.55+.25*Math.cos(t),.2+.35*Math.sin(t))}
    else if(handlebar){hand.target.fromArray(anchorWorld(player.current.ride,transportAnchor(player.current.ride,'grip',-HAND_SIGN[side]))).applyMatrix4(rig.inverse)}
    else if(balancing)hand.target.set(HAND_SIGN[side]*(.45+(player.current.ride.special>0?.09:.035)*Math.sin((player.current.ride.elapsed||0)*3)),.63,.14)
    else if(barHand){cup.current.updateWorldMatrix(true,false);hand.target.fromArray(drinkGripPoint(drink));if(drink.cocktailId&&side==='right')hand.target.x*=-1;hand.target.applyMatrix4(cup.current.matrixWorld).applyMatrix4(rig.inverse)}
    else if(drying)hand.target.copy(dryTowel.current.position).add(rig.delta.set(HAND_SIGN[side]*.24,0,.015))
    else if(carriedBook)hand.target.set(-HAND_SIGN[side]*.32,-.05,.03).applyMatrix4(carriedBook.matrixWorld).applyMatrix4(rig.inverse)
    else if(climbing)hand.target.set(HAND_SIGN[side]*.28,1.18+.10*Math.sin(Date.now()*.003+(side==='left'?0:Math.PI)),.55)
    else if(active)hand.target.copy(teaCup.current.visible?teaCup.current.position:pen.current.position).add(rig.delta.set(teaCup.current.visible?.14:0,teaCup.current.visible?.14:0,0))
    hand.reach=MathUtils.damp(hand.reach,active||arts?(handlebar?player.current.ride.mount??1:1):0,12,Math.min(dt,.1))
    if(hand.reach<.001)hand.reach=0
    ghostHand(side,hand.target,hand.reach)
    rig.target.copy(hand.target).applyMatrix4(root.current.matrixWorld);poseCinemaArm(arms.current[side],rig.target,hand.reach,handlebar||balancing)
    if(arts?.kind==='weights'&&weights.current[side]){
     const weight=weights.current[side]
     weight.visible=true
     if(arms.current[side])weight.position.copy(arms.current[side].reached).applyMatrix4(rig.inverse)
     else weight.position.copy(hand.target)
    }
   }
  }
  if(cup.current&&drink&&!bar){
   cup.current.quaternion.identity()
   cup.current.visible=avatarActionState(pose?.current).carry
   if(rig.hand){rig.hand.updateWorldMatrix(true,true);rig.box.setFromObject(rig.hand).applyMatrix4(rig.inverse);rig.box.getSize(rig.size);rig.box.getCenter(rig.center);if(drink.cocktailId){rig.delta.fromArray(drinkGripPoint(drink));cup.current.position.copy(rig.center).sub(rig.delta)}else cup.current.position.set(rig.center.x+.06,rig.box.min.y+rig.size.y*.3,rig.box.max.z+.06)}
   else cup.current.position.set(.27,.75-(pose?.current?.amount||0)*.25,.52)
  }
  const vehicle=player?.current?.ride
  if(vehicle?.kind==='motorcycle')for(const name of ['Sculpted_ear_L','Sculpted_ear_R']){const ear=model.getObjectByName(name);if(ear)ear.rotation.x-=Math.min(1,vehicle.speed/6.8)*.10}
  poseTransportFeet(transportFeet.current,vehicle)
 },-1)
 return <group name="Avatar accessories" ref={root} userData={{noCameraCollision:true}}>
  <SpringExitDrops player={player}/>
  {['left','right'].map(side=><group key={side} visible={false} ref={node=>weights.current[side]=node}>
   <mesh rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[.021,.021,.31,10]}/><meshStandardMaterial color="#ae874e"/></mesh>
   {[-1,1].map(a=><mesh key={a} position={[a*.13,0,0]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[.089,.089,.067,10]}/><meshStandardMaterial color="#423b37"/></mesh>)}
  </group>)}
  <group ref={robe} visible={false} name="Spa cotton robe"><mesh position={[0,.58,.02]}><cylinderGeometry args={[.32,.43,.72,16,1,true]}/><meshStandardMaterial color="#e4dcc9" roughness={1} side={2}/></mesh><mesh position={[0,.68,.025]}><torusGeometry args={[.35,.035,6,24]}/><meshStandardMaterial color="#c8bea7" roughness={1}/></mesh></group>
  <mesh ref={dryTowel} visible={false}><BlenderPropGeometry kind="box" args={[.48,.28,.045]}/><primitive object={upholstery('#e9dfca','plush')} attach="material" dispose={null}/></mesh>
  <group ref={towel} visible={false}>{[-.055,.055].map(z=><mesh key={z} position={[0,0,z]} rotation={[0,0,Math.PI/2]}><BlenderPropGeometry kind="cylinder" args={[.045,.045,.30,12]}/><meshStandardMaterial color="#eee7d7" roughness={1}/></mesh>)}</group>
  <group ref={pen} visible={false}><mesh name="writing-pen"><BlenderPropGeometry kind="cylinder" args={[.009,.009,.24,8]}/><meshStandardMaterial color="#343c40" roughness={.5}/></mesh><mesh position={[0,-.14,0]} rotation={[0,0,Math.PI]}><BlenderPropGeometry kind="cone" args={[.009,.04,8]}/><meshStandardMaterial color="#b6a57c"/></mesh></group>
  <group ref={teaCup} visible={false}><CafeDrinkModel drink={{vessel:"mug",color:"#a58c52"}}/></group>
  {rig.feet.map((_,i)=><group key={i} ref={node=>feet.current[i]=node} visible={false}><SnowmanSlipper/></group>)}
  <CinemaBlanket model={model} character={character} pose={pose} enabled={kit.blanket}/>
  <group name="Cinema popcorn kernel" ref={snackRoot} visible={false}><mesh ref={kernel}><BlenderPropGeometry kind="sphere" args={[.045,1]}/><meshStandardMaterial color="#f1deb0"/></mesh></group>
  <group name="Cinema cola" ref={soda} visible={false}><CafeDrinkModel drink={{vessel:'glass',color:'#362820',straw:'cinema',strawTip}}/></group>
  {["left","right"].map(side=><mesh key={side} name={"Ghost hand "+side} ref={node=>ghostHands.current[side]=node} visible={false} scale={[.065,.07,.065]}><BlenderPropGeometry kind="sphere" args={[1,12,8]}/><meshStandardMaterial color={characterProfile(character).color} roughness={.98}/></mesh>)}
  <group name="Cinema popcorn bucket" ref={popcornBucket} visible={false} position={[.60,.575,.48]}><mesh><BlenderPropGeometry kind="cylinder" args={[.18,.13,.35,14]}/><meshStandardMaterial color="#eadfc5"/></mesh>{Array.from({length:9},(_,i)=><mesh key={i} position={[Math.cos(i*2.4)*.1,.18+Math.sin(i)*.03,Math.sin(i*2.4)*.1]}><BlenderPropGeometry kind="sphere" args={[.055,0]}/><meshStandardMaterial color="#efe0ac"/></mesh>)}</group>
  {drink&&<group ref={cup}><CafeDrinkModel drink={drink}/></group>}
 </group>
}
