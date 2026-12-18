import React,{Suspense,useRef,useSyncExternalStore} from 'react'
import {useFrame} from '@react-three/fiber'
import {characterProfile} from './avatarCharacters.js'
import {cameraSettings} from './cameraPreferences.js'
import {BookCoverMesh} from './BookCover.jsx'
import CafeDrinkModel from './CafeDrinkModel.jsx'
import {drinkSnapshot,subscribeDrink} from './cafeDrink.js'
import {bookBarGlassMotion} from './bookBarRest.js'
import {cinemaSnackMotion} from './cinemaActions.js'
import {reducedMotion} from './interfacePreferences.js'

function Paw({character}){const p=characterProfile(character),sleeve=character==='labrador'?'#a72d37':character==='jindo'?'#74797e':'#bcb59f';return <group>
 <mesh position={[0,-.21,.10]} rotation={[.6,0,0]}><capsuleGeometry args={[.068,.32,4,10]}/><meshStandardMaterial color={p.family==='ghost'?p.color:sleeve} roughness={.9}/></mesh>
 <mesh scale={[.092,.07,.13]}><sphereGeometry args={[1,12,8]}/><meshStandardMaterial color={p.color} roughness={.72}/></mesh>
 {[-1,0,1].map(i=><mesh key={i} position={[i*.047,.015,-.08]} scale={[.031,.044,.067]}><sphereGeometry args={[1,10,7]}/><meshStandardMaterial color={p.color} roughness={.72}/></mesh>)}
 <mesh position={[-.077,-.015,-.02]} scale={[.045,.045,.075]} rotation={[0,0,-.5]}><sphereGeometry args={[1,10,7]}/><meshStandardMaterial color={p.color} roughness={.72}/></mesh>
 </group>}
export default function FirstPersonArms({player,pose,moving,character,book}){
 const root=useRef(),rig=useRef(),left=useRef(),right=useRef(),held=useRef(),cup=useRef(),tea=useRef(),cola=useRef(),drink=useSyncExternalStore(subscribeDrink,drinkSnapshot,drinkSnapshot)
 useFrame(({camera,clock})=>{
  if(!root.current)return;const p=player.current,prefs=cameraSettings();root.current.visible=!!p.firstCameraVisible&&prefs.showHands;if(!root.current.visible)return
  root.current.position.copy(camera.position);root.current.quaternion.copy(camera.quaternion)
  // Keep the complete view model inside a portrait viewport, including zoomed
  // first-person views. Scale around a point in front of the eye, not the eye.
  const fovRatio=Math.tan(camera.fov*Math.PI/360)/Math.tan(35*Math.PI/180),scale=Math.min(1,camera.aspect/1.3)*Math.min(1,fovRatio)
  rig.current.scale.setScalar(scale);rig.current.position.set(0,-.22*fovRatio*(1-scale),-.55*(1-scale))
  const data=pose.current,bar=bookBarGlassMotion(data.bookbar||data.spaDrink),snack=cinemaSnackMotion(data.snack),ritual=data.ritual,teaLift=ritual?.stage==='sipping'?1:ritual?.stage==='lifting'?.5:0
  const hasDrink=!!drink&&(data.bookbar||data.spaDrink)?.stage!=='parked',hasCola=data.snack?.kind==='cola',hasTea=ritual?.kind==='tea',lift=hasCola?snack.lift:hasTea?teaLift:bar.sip||0
  const reach=p.handAction?Math.sin(Math.PI*Math.max(0,Math.min(1,(performance.now()-p.handAction)/700))):0,bob=prefs.shake&&!reducedMotion()&&moving.current?Math.sin(clock.elapsedTime*8)*.008:0
  const carryingBook=!!book&&!hasDrink&&!hasCola&&!hasTea
  left.current.position.set(carryingBook?-.21:-.28,-.36+bob+reach*.05,carryingBook?-.67:-.48-reach*.13)
  const shelf=hasDrink?bar.shelf:0
  right.current.position.set(carryingBook?.21:.28-lift*.13+shelf*.12,-.36+bob+lift*.23+reach*.08-shelf*.10,carryingBook?-.67:-.48-lift*.08-reach*.25-shelf*.3)
  right.current.rotation.x=-lift*.35
  held.current.visible=carryingBook;cup.current.visible=hasDrink&&!hasCola&&!hasTea;tea.current.visible=hasTea;cola.current.visible=hasCola
 },-2)
 return <group ref={root} name="first-person-hands" userData={{player:true,noBatch:true,noCameraCollision:true}} visible={false}>
  <group ref={rig} name="first-person-view-model">
  <group ref={left}><Paw character={character}/></group>
  <group ref={right}><Paw character={character}/><group position={[-.09,.01,-.05]}>
   <group ref={cup}><Suspense fallback={null}><CafeDrinkModel drink={drink||{vessel:'cup',color:'#855533'}}/></Suspense></group>
   <group ref={tea}><CafeDrinkModel drink={{vessel:'cup',color:'#a48448'}}/></group>
   <group ref={cola}><CafeDrinkModel drink={{vessel:'glass',color:'#493025',straw:'cinema'}}/></group>
  </group></group>
  <group ref={held} position={[0,-.29,-.68]} rotation={[.55,0,0]}>
   <mesh><boxGeometry args={[.43,.025,.48]}/><meshStandardMaterial color={book?.color||'#795546'}/></mesh><mesh position={[0,.018,0]}><boxGeometry args={[.40,.018,.45]}/><meshStandardMaterial color="#e8dcc2"/></mesh>
   {book&&<BookCoverMesh url={book.cover} position={[0,.029,0]} rotation={[-Math.PI/2,0,0]} size={[.39,.44]}/>}
  </group>
  </group></group>
}
