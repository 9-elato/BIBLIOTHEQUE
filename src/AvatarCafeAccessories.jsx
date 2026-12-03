import {createCinemaArm,poseCinemaArm,disposeCinemaArm} from './cinemaArmRig.js'
import {PENS} from './quietActivities.js'
import BlenderPropGeometry from './BlenderPropGeometry.jsx'
import React,{useEffect,useLayoutEffect,useMemo,useRef,useState,useSyncExternalStore} from 'react'
import {useFrame} from '@react-three/fiber'
import {Box3,Matrix4,Vector3} from 'three'
import {recordStorage} from './recordStorage'
import {readCinemaKit} from './cinemaKitState'
import {cinemaInside} from './cafeExpansion'
import {subscribeDrink,drinkSnapshot} from './cafeDrink'
import SnowmanSlipper from './SnowmanSlipper'
import CafeDrinkModel from './CafeDrinkModel'
import CinemaBlanket from './CinemaBlanket.jsx'
import {cinemaSnackMotion,positionCinemaCup} from './cinemaActions.js'
const readKit=()=>{try{return readCinemaKit(recordStorage.getItem('mll-cinema-kit'))}catch{return readCinemaKit(null)}}
export default function AvatarCafeAccessories({model,character,player,pose}){
 const pen=useRef(),popcornBucket=useRef(),ghostPaw=useRef()
 const [kit,setKit]=useState(readKit)
 useEffect(()=>{const sync=()=>setKit(readKit());window.addEventListener('library-records-dirty',sync);window.addEventListener('library-records-updated',sync);return()=>{window.removeEventListener('library-records-dirty',sync);window.removeEventListener('library-records-updated',sync)}},[])
 const root=useRef(),cup=useRef(),snackRoot=useRef(),kernel=useRef(),soda=useRef(),teaCup=useRef(),feet=useRef([]),drink=useSyncExternalStore(subscribeDrink,drinkSnapshot,drinkSnapshot)
 const rig=useMemo(()=>({feet:character==='fox'?['Boot L','Boot R'].map(n=>model.getObjectByName(n)):character==='labrador'?['LabradorLegL','LabradorLegR'].map(n=>model.getObjectByName(n)):[],hand:model.getObjectByName(character==='fox'?'Relaxed_forepaw_L':'LabradorArmL'),right:model.getObjectByName(character==='fox'?'Relaxed_forepaw_R':'LabradorArmR'),mouth:model.getObjectByName(character==='fox'?'Mouth_•_small_smile':'Body_material_8'),box:new Box3(),inverse:new Matrix4(),parentInverse:new Matrix4(),size:new Vector3(),center:new Vector3(),target:new Vector3(),mouthPoint:new Vector3(),delta:new Vector3()}),[model,character])
 const arms=useRef({left:null,right:null})
 useLayoutEffect(()=>{
  const value={left:createCinemaArm(rig.hand,character),right:createCinemaArm(rig.right,character)};arms.current=value
  return()=>{disposeCinemaArm(value.left);disposeCinemaArm(value.right);arms.current={left:null,right:null}}
 },[rig,character])
 useFrame(()=>{
  if(!root.current)return
  root.current.updateWorldMatrix(true,false);rig.inverse.copy(root.current.matrixWorld).invert()
  const q=pose?.current?.quiet,writing=q?.kind==='quiet-copy'&&q.stage==='writing'
  pen.current.visible=!!writing
  if(writing){const t=(Date.now()-q.started)/1000;pen.current.rotation.set(.7,0,-.4+.03*Math.sin(t*12));pen.current.getObjectByName('writing-pen').material.color.set(PENS.find(p=>p.id===q.pen)?.color||'#343c40');if(rig.hand){rig.hand.updateWorldMatrix(true,true);rig.box.setFromObject(rig.hand).applyMatrix4(rig.inverse);rig.box.getCenter(rig.center);pen.current.position.set(rig.center.x,rig.box.min.y+.03,rig.box.max.z+.04)}else pen.current.position.set(.26+.008*Math.sin(t*13),.84,.55)}
  const ritual=pose?.current?.ritual,bathing=pose?.current?.bathing
  teaCup.current.visible=!!ritual&&ritual.kind==='tea'&&['ready','sipping'].includes(ritual.stage)
  if(teaCup.current.visible){const liquid=teaCup.current.getObjectByName('drink-liquid');if(liquid&&ritual.color)liquid.material.color.set(ritual.color);const lift=ritual.stage==='sipping'?Math.sin(Math.PI*ritual.elapsed/2.4):0;teaCup.current.position.set(.28*(1-lift),.55+.48*lift,.61);teaCup.current.rotation.z=-.22*lift}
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
  ghostPaw.current.visible=Boolean(cinema&&snack&&character==='ghost')
  rig.mouthPoint.set(0,character==='ghost'?.82:character==='fox'?.73:.82,.55)
  if(rig.mouth){rig.mouth.updateWorldMatrix(true,true);rig.box.setFromObject(rig.mouth).applyMatrix4(rig.inverse);rig.box.getCenter(rig.mouthPoint);rig.mouthPoint.z=rig.box.max.z+.025}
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
  }else {poseCinemaArm(arms.current.left,rig.target,0);poseCinemaArm(arms.current.right,rig.target,0)}
  if(cup.current&&drink){
   cup.current.visible=!bathing&&!q&&!ritual&&!pose?.current?.climbing&&!pose?.current?.cinema
   if(rig.hand){rig.hand.updateWorldMatrix(true,true);rig.box.setFromObject(rig.hand).applyMatrix4(rig.inverse);rig.box.getSize(rig.size);rig.box.getCenter(rig.center);cup.current.position.set(rig.center.x-.06,rig.box.min.y+rig.size.y*.3,rig.box.max.z+.06)}
   else cup.current.position.set(.27,.75-(pose?.current?.amount||0)*.25,.52)
  }
 },-1)
 return <group ref={root} userData={{noCameraCollision:true}}>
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
