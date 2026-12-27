import React,{Suspense,useRef} from 'react'
import WinterHandProps from './WinterHandProps.jsx'
import {winterHands} from './winterPlay.js'
import {useFrame} from '@react-three/fiber'
import {characterProfile} from './avatarCharacters.js'
import {cameraSettings} from './cameraPreferences.js'
import {BookCoverMesh} from './BookCover.jsx'
import CafeDrinkModel from './CafeDrinkModel.jsx'
import {useCarriedDrink,useCarriedItem} from './useCarriedItem.js'
import {companionMotion,liftProgress} from './companionMotion.js'
import {MathUtils} from 'three'
import {heldProps} from './avatarActionState.js'
import {bookBarGlassMotion} from './bookBarRest.js'
import {cinemaSnackMotion} from './cinemaActions.js'
import {reducedMotion} from './interfacePreferences.js'

function Paw({character}){const p=characterProfile(character),sleeve=character==='labrador'?'#a72d37':character==='jindo'?p.color:'#bcb59f';return <group scale={[companionMotion(character).width,1,companionMotion(character).width]}>
 <mesh position={[0,-.21,.10]} rotation={[.6,0,0]}><capsuleGeometry args={[.068,.32,4,10]}/><meshStandardMaterial color={p.family==='ghost'?p.color:sleeve} roughness={.9}/></mesh>
 <mesh scale={[.092,.07,.13]}><sphereGeometry args={[1,12,8]}/><meshStandardMaterial color={p.color} roughness={.72}/></mesh>
 {p.family!=='ghost'&&[-1,0,1].map(i=><mesh key={i} position={[i*.047,.015,-.08]} scale={[.031,.044,.067]}><sphereGeometry args={[1,10,7]}/><meshStandardMaterial color={p.color} roughness={.72}/></mesh>)}
 {p.family!=='ghost'&&<mesh position={[-.077,-.015,-.02]} scale={[.045,.045,.075]} rotation={[0,0,-.5]}><sphereGeometry args={[1,10,7]}/><meshStandardMaterial color={p.color} roughness={.72}/></mesh>}
 </group>}
export default function FirstPersonArms({player,pose,moving,character,book}){
 const root=useRef(),rig=useRef(),left=useRef(),right=useRef(),held=useRef(),cup=useRef(),tea=useRef(),cola=useRef(),carry=useCarriedDrink(),drink=carry.item
 const winterPaws=useRef({})
 const volume=useCarriedItem(book),style=companionMotion(character),armLift=useRef(0),cupLift=useRef(0)
 useFrame(({camera,clock},dt)=>{
  if(!root.current)return;const p=player.current,prefs=cameraSettings();root.current.visible=!!p.firstCameraVisible&&prefs.showHands;if(!root.current.visible){winterPaws.current.left=winterPaws.current.right=null;if(volume.returning)volume.release();if(carry.returning)carry.release();return}
  root.current.position.copy(camera.position);root.current.quaternion.copy(camera.quaternion)
  // Keep the complete view model inside a portrait viewport, including zoomed
  // first-person views. Scale around a point in front of the eye, not the eye.
  const fovRatio=Math.tan(camera.fov*Math.PI/360)/Math.tan(35*Math.PI/180),scale=Math.min(1,camera.aspect/1.3)*Math.min(1,fovRatio)
  rig.current.scale.setScalar(scale);rig.current.position.set(0,-.22*fovRatio*(1-scale),-.55*(1-scale))
  const data=pose.current,bar=bookBarGlassMotion(data.bookbar||data.spaDrink),snack=cinemaSnackMotion(data.snack),ritual=data.ritual,teaLift=ritual?.stage==='sipping'?Math.sin(Math.PI*Math.min(1,(ritual.elapsed||0)/2.4)):0
  const {book:carryingBook,cup:hasDrink,tea:hasTea}=heldProps(data,volume.item,drink)
  armLift.current=liftProgress(armLift.current,carryingBook&&!volume.returning,dt,style)
  cupLift.current=liftProgress(cupLift.current,hasDrink&&!carry.returning,dt,style)
  if(volume.returning&&!armLift.current)volume.release()
  if(carry.returning&&!cupLift.current)carry.release()
  const lower=carryingBook?.35*(1-MathUtils.smoothstep(armLift.current,0,1)):0
  const put=hasDrink&&!data.bookbar&&!data.spaDrink?.36*(1-MathUtils.smoothstep(cupLift.current,0,1)):0
  const hasCola=data.snack?.kind==='cola',lift=hasCola?snack.lift:hasTea?teaLift:bar.sip||0
  const reach=p.handAction?Math.sin(Math.PI*Math.max(0,Math.min(1,(performance.now()-p.handAction)/700))):0,bob=prefs.shake&&!reducedMotion()&&moving.current?Math.sin(clock.elapsedTime*style.pace)*.008:0

  const swing=!hasDrink&&!carryingBook&&!hasTea&&!hasCola?bob*6:0
  held.current.position.y=-.29-lower+bob
  held.current.rotation.x=.55-lower
  left.current.position.set(carryingBook?-.21:-.28,-.36+bob-lower+reach*.05,carryingBook?-.67:-.48-reach*.13+swing)
  const shelf=hasDrink?bar.shelf:0
  right.current.position.set(carryingBook?.21:.28-lift*.13+shelf*.12,-.36+bob-lower-put+lift*.23+reach*.08-shelf*.10,carryingBook?-.67:-.48-swing-lift*.08-reach*.25-shelf*.3)
  right.current.rotation.x=-lift*.35
  if(data.winter){
   const a=data.winter,h=winterHands(a)
   if(a.kind==='orange'){
    left.current.position.set(-.145,-.315,-.51)
    right.current.position.set(.08+.092*Math.sin(h.peel*Math.PI*3)**2,-.27+.18*h.lift,-.51+.21*h.lift)
   }else{
    const raised=h.pack??.65,forward=h.toss||0
    for(const [node,side] of [[left.current,-1],[right.current,1]])
     node.position.set(side*(h.held?.104:.20),-.36+.134*raised+forward*.12,-.55-forward*.16)
   }
   winterPaws.current.left=left.current.position
   winterPaws.current.right=right.current.position
  }
  held.current.visible=carryingBook;cup.current.visible=hasDrink&&!hasCola&&!hasTea;tea.current.visible=hasTea;cola.current.visible=hasCola
 },-2)
 return <group ref={root} name="first-person-hands" userData={{player:true,noBatch:true,noCameraCollision:true}} visible={false}>
  <group ref={rig} name="first-person-view-model">
  <WinterHandProps pose={pose} paws={winterPaws} first/>
  <group ref={left}><Paw character={character}/></group>
  <group ref={right}><Paw character={character}/><group position={[-.09,.01,-.05]}>
   <group ref={cup}><Suspense fallback={null}><CafeDrinkModel drink={drink||{vessel:'cup',color:'#855533'}}/></Suspense></group>
   <group ref={tea}><CafeDrinkModel drink={{vessel:'cup',color:'#a48448'}}/></group>
   <group ref={cola}><CafeDrinkModel drink={{vessel:'glass',color:'#493025',straw:'cinema'}}/></group>
  </group></group>
  <group ref={held} position={[0,-.29,-.68]} rotation={[.55,0,0]}>
   <mesh><boxGeometry args={[.43,.025,.48]}/><meshStandardMaterial color={volume.item?.color||'#795546'}/></mesh><mesh position={[0,.018,0]}><boxGeometry args={[.40,.018,.45]}/><meshStandardMaterial color="#e8dcc2"/></mesh>
   {volume.item&&<BookCoverMesh url={volume.item.cover} position={[0,.029,0]} rotation={[-Math.PI/2,0,0]} size={[.39,.44]}/>}
  </group>
  </group></group>
}
