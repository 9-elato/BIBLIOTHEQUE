import {isFoxFamily} from './avatarCharacters.js'
import {drinkSipContact} from './seatDrinkPose.js'
import {avatarActionState,bathAccessory} from './avatarActionState.js'
import {upholstery} from './cafeUpholstery.js'
import SpringExitDrops from './SpringExitDrops.jsx'
import {SPRING_CUP_SHELF,springCupShelfBlend} from './springRest.js'
import {seatDrinkCoaster,seatDrinkHand,bookBarGlassMotion} from './bookBarRest.js'
import {createCinemaArm,poseCinemaArm,disposeCinemaArm} from './cinemaArmRig.js'
import {PENS} from './quietActivities.js'
import BlenderPropGeometry from './BlenderPropGeometry.jsx'
import React,{useEffect,useLayoutEffect,useMemo,useRef,useState,useSyncExternalStore} from 'react'
import {useFrame} from '@react-three/fiber'
import {Box3,Matrix4,Vector3,Quaternion,MathUtils} from 'three'
import {recordStorage} from './recordStorage'
import {readCinemaKit} from './cinemaKitState'
import {cinemaInside} from './cafeExpansion'
import {subscribeDrink,drinkSnapshot} from './cafeDrink'
import SnowmanSlipper from './SnowmanSlipper'
import CafeDrinkModel from './CafeDrinkModel'
import CinemaBlanket from './CinemaBlanket.jsx'
import {cinemaSnackMotion,positionCinemaCup} from './cinemaActions.js'
const readKit=()=>{try{return readCinemaKit(recordStorage.getItem('mll-cinema-kit'))}catch{return readCinemaKit(null)}}
export default function AvatarCafeAccessories({model,character,player,pose,book}){
 const towel=useRef(),dryTowel=useRef(),pen=useRef(),popcornBucket=useRef(),ghostPaw=useRef()
 const [kit,setKit]=useState(readKit)
 useEffect(()=>{const sync=()=>setKit(readKit());window.addEventListener('library-records-dirty',sync);window.addEventListener('library-records-updated',sync);return()=>{window.removeEventListener('library-records-dirty',sync);window.removeEventListener('library-records-updated',sync)}},[])
 const root=useRef(),cup=useRef(),snackRoot=useRef(),kernel=useRef(),soda=useRef(),teaCup=useRef(),feet=useRef([]),drink=useSyncExternalStore(subscribeDrink,drinkSnapshot,drinkSnapshot)
 const rig=useMemo(()=>({feet:isFoxFamily(character)?['Boot_L','Boot_R'].map(n=>model.getObjectByName(n)):character==='labrador'?['LabradorLegL','LabradorLegR'].map(n=>model.getObjectByName(n)):[],hand:model.getObjectByName(isFoxFamily(character)?'Relaxed_forepaw_L':'LabradorArmL'),right:model.getObjectByName(isFoxFamily(character)?'Relaxed_forepaw_R':'LabradorArmR'),mouth:model.getObjectByName(isFoxFamily(character)?'Mouth_•_small_smile':'Body_material_8'),box:new Box3(),inverse:new Matrix4(),parentInverse:new Matrix4(),size:new Vector3(),center:new Vector3(),target:new Vector3(),mouthPoint:new Vector3(),delta:new Vector3()}),[model,character])
 const bathParts=useMemo(()=>{const a=[];model.traverse(o=>{if(bathAccessory(o,character))a.push({node:o,visible:o.visible})});return a},[model,character])
 useEffect(()=>()=>bathParts.forEach(p=>{p.node.visible=p.visible}),[bathParts])
 const hands=useMemo(()=>({left:{target:new Vector3(),reach:0},right:{target:new Vector3(),reach:0}}),[model])
 const glassRotation=useMemo(()=>new Quaternion(),[]),glassWorld=useMemo(()=>new Quaternion(),[]),glassTilt=useMemo(()=>new Quaternion(),[])
 const sipContact=useMemo(()=>drink?drinkSipContact(drink):null,[drink])
 const arms=useRef({left:null,right:null})
 useLayoutEffect(()=>{
  const value={left:createCinemaArm(rig.hand,character),right:createCinemaArm(rig.right,character)};arms.current=value
  return()=>{disposeCinemaArm(value.left);disposeCinemaArm(value.right);arms.current={left:null,right:null}}
 },[rig,character])
 useFrame((_,dt)=>{
  if(!root.current)return
  root.current.updateWorldMatrix(true,false);rig.inverse.copy(root.current.matrixWorld).invert()
  const q=pose?.current?.quiet,writing=q?.kind==='quiet-copy'&&q.stage==='writing'
  const drying=q?.kind==='quiet-spring-dry'
  dryTowel.current.visible=!!drying
  if(drying){dryTowel.current.position.set(0,.72+.065*Math.sin(q.progress*Math.PI*6),character==='ghost'?.67:.72);dryTowel.current.rotation.z=.04*Math.sin(q.progress*Math.PI*6)}
  pen.current.visible=!!writing
  if(writing){const t=(Date.now()-q.started)/1000;pen.current.rotation.set(.7,0,-.4+.03*Math.sin(t*12));pen.current.getObjectByName('writing-pen').material.color.set(PENS.find(p=>p.id===q.pen)?.color||'#343c40');pen.current.position.set(-.28+.008*Math.sin(t*13),.84+.004*Math.sin(t*17),.55)}
  const ritual=pose?.current?.ritual,bathing=pose?.current?.bathing,bar=pose?.current?.bookbar,barSide=seatDrinkHand(pose?.current?.seatId)
  bathParts.forEach(p=>{p.node.visible=bathing?false:p.visible})
  towel.current.visible=Boolean(bathing)
  if(bathing){const head=model.getObjectByName(isFoxFamily(character)?'Head_•_cream_cheek_mask':character==='labrador'?'Body_material_3':'GHOST_OnePiece_Sheet');if(head){head.updateWorldMatrix(true,true);rig.box.setFromObject(head).applyMatrix4(rig.inverse);rig.box.getCenter(rig.center);towel.current.position.set(rig.center.x,rig.box.max.y+.04,rig.center.z)}}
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
  ghostPaw.current.visible=Boolean(character==='ghost'&&((cinema&&snack)||teaCup.current.visible||writing||drying||(bar&&drink&&bar.stage!=='parked')))
  rig.mouthPoint.set(0,character==='ghost'?.82:isFoxFamily(character)?.73:.82,.55)
  if(rig.mouth){rig.mouth.updateWorldMatrix(true,true);rig.box.setFromObject(rig.mouth).applyMatrix4(rig.inverse);rig.box.getCenter(rig.mouthPoint);rig.mouthPoint.z=rig.box.max.z+.025}
  if(teaCup.current.visible){const lift=ritual.stage==='sipping'?Math.sin(Math.PI*Math.min(2.4,ritual.elapsed)/2.4):0;teaCup.current.position.set(-.28,.65,.61).lerp(rig.target.copy(rig.mouthPoint).add(rig.delta.set(0,-.28,.13)),lift);teaCup.current.rotation.z=0}
  if(teaCup.current.visible&&q?.kind==='quiet-spring-tea'){
   const blend=springCupShelfBlend(ritual.stage,ritual.elapsed)
   rig.target.set(SPRING_CUP_SHELF.cup[0],-5.2+SPRING_CUP_SHELF.cup[1],SPRING_CUP_SHELF.cup[2]).applyMatrix4(rig.inverse)
   teaCup.current.position.lerp(rig.target,blend);teaCup.current.position.y+=.06*Math.sin(blend*Math.PI)
  }
  if(cup.current&&drink&&bar){
   const motion=bookBarGlassMotion(bar),coaster=seatDrinkCoaster(pose.current.seatId)
   cup.current.visible=true
   // Upright in world space, with the handle facing the active hand.
   rig.delta.set(0,0,1).transformDirection(root.current.matrixWorld)
   const yaw=Math.atan2(rig.delta.x,rig.delta.z)+(barSide==='left'?Math.PI:0)
   glassWorld.setFromAxisAngle(rig.delta.set(0,1,0),yaw)
   glassTilt.setFromAxisAngle(rig.delta.set(1,0,0),sipContact.tilt*motion.sip*(barSide==='left'?-1:1))
   glassWorld.multiply(glassTilt)
   root.current.getWorldQuaternion(glassRotation).invert();cup.current.quaternion.copy(glassRotation).multiply(glassWorld)
   rig.delta.fromArray(sipContact.point);if(barSide==='left')rig.delta.z*=-1
   rig.delta.applyQuaternion(glassWorld)
   rig.target.copy(rig.mouthPoint).applyMatrix4(root.current.matrixWorld).sub(rig.delta).applyMatrix4(rig.inverse)
   cup.current.position.set(barSide==='left'?-.40:.40,.65,.86).lerp(rig.target,motion.sip)
   if(coaster){rig.target.set(coaster.x,coaster.y,coaster.z).applyMatrix4(rig.inverse);cup.current.position.lerp(rig.target,motion.shelf);cup.current.position.y+=.08*Math.sin(motion.shelf*Math.PI)}
  }
  const drinking=snack?.kind==='cola',lift=motion.lift
  positionCinemaCup(soda.current.position,rig.mouthPoint,drinking?lift:0)
  snackRoot.current.position.set(-.60,.78,.48).lerp(rig.target.copy(rig.mouthPoint).add(rig.delta.set(-.025,0,.045)),lift)
  snackRoot.current.position.z+=.34*Math.sin(Math.PI*lift)
  if(snack&&cinema){
   rig.target.copy(drinking?soda.current.position:snackRoot.current.position).add(rig.delta.set(drinking?.12:-.04,drinking?.24:-.025,0))
   ghostPaw.current.position.copy(rig.target)
   rig.target.applyMatrix4(root.current.matrixWorld)
   poseCinemaArm(drinking?arms.current.right:arms.current.left,rig.target,motion.reach)
   poseCinemaArm(drinking?arms.current.left:arms.current.right,rig.target,0)
  }else {
   const reading=book&&(!drink||bar?.stage==='parked')&&avatarActionState(pose?.current).carry,climbing=pose?.current?.climbing
   for(const side of ['left','right']){
    const hand=hands[side],barHand=bar&&drink&&side===barSide&&bar.stage!=='parked',active=Boolean(drying||reading||climbing||barHand||(side==='left'&&(teaCup.current.visible||writing)))
    if(barHand){cup.current.updateWorldMatrix(true,false);hand.target.set(.14,.14,0).applyMatrix4(cup.current.matrixWorld).applyMatrix4(rig.inverse)}
    else if(drying)hand.target.copy(dryTowel.current.position).add(rig.delta.set(side==='left'?-.24:.24,0,.015))
    else if(reading){const amount=pose?.current?.amount||0;hand.target.set(side==='left'?-.32:.32,.83-.33*amount,.86-.06*amount)}
    else if(climbing)hand.target.set(side==='left'?-.28:.28,1.18+.10*Math.sin(Date.now()*.003+(side==='left'?0:Math.PI)),.55)
    else if(active)hand.target.copy(teaCup.current.visible?teaCup.current.position:pen.current.position).add(rig.delta.set(teaCup.current.visible?-.14:0,teaCup.current.visible?.14:0,0))
    hand.reach=MathUtils.damp(hand.reach,active?1:0,12,Math.min(dt,.1))
    if(hand.reach<.001)hand.reach=0
    if((side==='left'||barHand)&&active)ghostPaw.current.position.copy(hand.target)
    rig.target.copy(hand.target).applyMatrix4(root.current.matrixWorld);poseCinemaArm(arms.current[side],rig.target,hand.reach)
   }
  }
  if(cup.current&&drink&&!bar){
   cup.current.quaternion.identity()
   cup.current.visible=avatarActionState(pose?.current).carry
   if(rig.hand){rig.hand.updateWorldMatrix(true,true);rig.box.setFromObject(rig.hand).applyMatrix4(rig.inverse);rig.box.getSize(rig.size);rig.box.getCenter(rig.center);cup.current.position.set(rig.center.x-.06,rig.box.min.y+rig.size.y*.3,rig.box.max.z+.06)}
   else cup.current.position.set(.27,.75-(pose?.current?.amount||0)*.25,.52)
  }
 },-1)
 return <group ref={root} userData={{noCameraCollision:true}}>
  <SpringExitDrops player={player}/>
  <mesh ref={dryTowel} visible={false}><BlenderPropGeometry kind="box" args={[.48,.28,.045]}/><primitive object={upholstery('#e9dfca','plush')} attach="material" dispose={null}/></mesh>
  <group ref={towel} visible={false}>{[-.055,.055].map(z=><mesh key={z} position={[0,0,z]} rotation={[0,0,Math.PI/2]}><BlenderPropGeometry kind="cylinder" args={[.045,.045,.30,12]}/><meshStandardMaterial color="#eee7d7" roughness={1}/></mesh>)}</group>
  <group ref={pen} visible={false}><mesh name="writing-pen"><BlenderPropGeometry kind="cylinder" args={[.009,.009,.24,8]}/><meshStandardMaterial color="#343c40" roughness={.5}/></mesh><mesh position={[0,-.14,0]} rotation={[0,0,Math.PI]}><BlenderPropGeometry kind="cone" args={[.009,.04,8]}/><meshStandardMaterial color="#b6a57c"/></mesh>{character==='ghost'&&<mesh position={[.01,.02,0]} scale={[.055,.065,.055]}><BlenderPropGeometry kind="sphere" args={[1,10,6]}/><meshStandardMaterial color="#f2e8db"/></mesh>}</group>
  <group ref={teaCup} visible={false}><CafeDrinkModel drink={{vessel:"mug",color:"#a58c52"}}/></group>
  {rig.feet.map((_,i)=><group key={i} ref={node=>feet.current[i]=node} visible={false}><SnowmanSlipper/></group>)}
  <CinemaBlanket model={model} character={character} pose={pose} enabled={kit.blanket}/>
  <group ref={snackRoot} visible={false}><mesh ref={kernel}><BlenderPropGeometry kind="sphere" args={[.045,1]}/><meshStandardMaterial color="#f1deb0"/></mesh></group>
  <group ref={soda} visible={false}><CafeDrinkModel drink={{vessel:'glass',color:'#362820',straw:'cinema'}}/></group>
  <mesh ref={ghostPaw} visible={false} scale={[.065,.07,.065]}><BlenderPropGeometry kind="sphere" args={[1,12,8]}/><meshStandardMaterial color="#f2e8db" roughness={.9}/></mesh>
  <group ref={popcornBucket} visible={false} position={[-.60,.575,.48]}><mesh><BlenderPropGeometry kind="cylinder" args={[.18,.13,.35,14]}/><meshStandardMaterial color="#eadfc5"/></mesh>{Array.from({length:9},(_,i)=><mesh key={i} position={[Math.cos(i*2.4)*.1,.18+Math.sin(i)*.03,Math.sin(i*2.4)*.1]}><BlenderPropGeometry kind="sphere" args={[.055,0]}/><meshStandardMaterial color="#efe0ac"/></mesh>)}</group>
  {drink&&<group ref={cup}><CafeDrinkModel drink={drink}/></group>}
 </group>
}
