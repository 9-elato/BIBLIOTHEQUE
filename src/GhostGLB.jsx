import {avatarActionState,heldProps} from './avatarActionState.js'
import BlenderPropGeometry from './BlenderPropGeometry.jsx'
import AvatarCafeAccessories from './AvatarCafeAccessories'
import {useCarriedDrink} from './useCarriedItem.js'
import {companionMotion,liftProgress} from './companionMotion.js'
import {bookDimensions} from './bookAppearance'
import {BookCoverMesh} from './BookCover'
import React,{useMemo,useRef,useEffect,useState} from 'react'
import {useFrame} from '@react-three/fiber'
import {useLibraryModel} from './useLibraryModel'
import {Box3,Matrix4,Vector3,MathUtils,DoubleSide} from 'three'
import {detailedAvatarMaterial} from './avatarSurface'
import {createMouthProbe,avatarMouthPoint} from './avatarHandPose.js'
import {characterProfile} from './avatarCharacters.js'

export function FloatingBook({book,...props}){
 // Keep the previous volume just long enough to close and lower it.
 const [last,setLast]=useState(book)
 React.useLayoutEffect(()=>{if(book)setLast(book)},[book])
 const volume=book||last
 return volume?<BookMotion key={volume.id} {...props} book={volume} returning={!book} onReturned={()=>setLast(null)}/>:null
}

function BookMotion({book,pose,drink,model,character,returning,onReturned}){
 const root=useRef(),leaf=useRef(),left=useRef(),right=useRef()
 const [backColor,setBackColor]=useState(book.color||'#795440')
 useEffect(()=>setBackColor(book.color||'#795440'),[book.cover,book.color])
 const pageDepth=bookDimensions(book.pages).thickness*.24
 const opened=useRef(0)
 const contact=useMemo(()=>({probe:createMouthProbe(),inverse:new Matrix4(),mouth:new Vector3()}),[])
 useFrame(({clock},dt)=>{
  if(!root.current)return
  root.current.visible=heldProps(pose?.current,book,drink).book
  if(!root.current.visible)opened.current=0
  if(returning&&opened.current<=0){root.current.visible=false;onReturned();return}
  if(!root.current.visible)return
  const sit=pose?.current?.amount||0,t=clock.elapsedTime
  opened.current=liftProgress(opened.current,!returning,dt,companionMotion(character))
  const lift=MathUtils.smoothstep(opened.current,0,.86),open=MathUtils.smoothstep(opened.current,.23,1)
  root.current.scale.setScalar(.96+.04*lift)
  root.current.parent.updateWorldMatrix(true,false)
  contact.inverse.copy(root.current.parent.matrixWorld).invert()
  avatarMouthPoint(model,character,contact.inverse,contact.mouth,contact.probe)
  root.current.position.set(0,contact.mouth.y-.33+Math.sin(t*1.2)*.012-(1-lift)*.34,contact.mouth.z+.14+sit*.09+.08*Math.sin(lift*Math.PI))
  root.current.rotation.set(.15+.43*sit+.42*(1-lift),Math.PI,.012*Math.sin(t*.7))
  // Pivot each cover around the spine. The paws follow the outer edges.
  const fold=(1-open)*.98+.12
  left.current.position.set(-.18*Math.cos(fold),0,-.18*Math.sin(fold))
  right.current.position.set(.18*Math.cos(fold),0,-.18*Math.sin(fold))
  root.current.userData.fold=fold
  root.current.userData.pageDepth=pageDepth
  left.current.rotation.y=-fold;right.current.rotation.y=fold
  const phase=(t%9-7.5)/1.5
  leaf.current.visible=open===1&&sit>.8&&!book.isKey&&phase>0
  leaf.current.rotation.y=-Math.PI*MathUtils.smoothstep(phase,0,1)
 },-1.5)
 return <group name="Carried book" ref={root} position={[0,1,.86]} rotation={[.15,Math.PI,0]}>
  {[-1,1].map(side=><group key={side} ref={side<0?left:right} position={[side*.18,0,0]}>
   {side===1&&<BookCoverMesh url={book.cover} position={[0,0,-.026]} rotation={[0,Math.PI,0]} size={[.345,.505]} onColor={setBackColor}/>}
   <mesh castShadow><BlenderPropGeometry kind="box" args={[.36,.52,.045]}/><meshStandardMaterial color={backColor} roughness={.8}/></mesh>
   <mesh position={[0,0,.023+pageDepth/2]}><BlenderPropGeometry kind="box" args={[.33,.48,pageDepth]}/><meshStandardMaterial color="#f2e4c8" roughness={.92}/></mesh>
   {[0,1,2,3,4].map(i=><mesh key={i} position={[0,.12-i*.055,.026+pageDepth]}><BlenderPropGeometry kind="box" args={[i===4?.13:.23,.006,.003]}/><meshStandardMaterial color="#a69a81"/></mesh>)}
  </group>)}
  <mesh position={[0,0,.015]}><BlenderPropGeometry kind="box" args={[.024,.53,.045+pageDepth]}/><meshStandardMaterial color="#b89b6c"/></mesh>
  <group ref={leaf} position={[0,0,.03+pageDepth]}><mesh position={[-.16,0,0]}><BlenderPropGeometry kind="plane" args={[.32,.48]}/><meshStandardMaterial color="#f4e8d0" side={DoubleSide} roughness={.92}/></mesh></group>
 </group>
}

export default function GhostGLB({moving,book=null,pose,player,character='ghost'}){
 const carry=useCarriedDrink(),drink=carry.item,style=companionMotion(character)
 const {scene}=useLibraryModel(import.meta.env.BASE_URL+characterProfile(character).model)
 const model=useMemo(()=>{
  const copy=scene.clone(true),bounds=new Box3().setFromObject(copy)
  const size=bounds.getSize(new Vector3()),center=bounds.getCenter(new Vector3())
  const scale=1.45/Math.max(size.y,.001)
  copy.scale.multiplyScalar(scale);copy.position.set(-center.x*scale,-bounds.min.y*scale,-center.z*scale)
  const sheet=copy.getObjectByName('GHOST_OnePiece_Sheet')
  let original=null,minY=0
  if(sheet?.isMesh){
   sheet.geometry=sheet.geometry.clone()
   sheet.material=detailedAvatarMaterial(sheet.material,'ghost','cotton')
   sheet.material.color.set(characterProfile(character).color)
   original=sheet.geometry.attributes.position.array.slice()
   sheet.geometry.computeBoundingBox();minY=sheet.geometry.boundingBox.min.y
   sheet.geometry.boundingSphere=null
  }
  const eyes=['GHOST_Eye_L','GHOST_Eye_R'].map(name=>copy.getObjectByName(name)).filter(Boolean).map(object=>{
   object.position.z+=.035
   object.material=object.material.clone()
   object.material.roughness=.29
   return {object,y:object.position.y,scale:object.scale.y}
  })
  return {copy,sheet,original,minY,eyes}
 },[scene,character])
 useEffect(()=>()=>{
  model.sheet?.geometry.dispose()
  model.sheet?.material.dispose()
  model.eyes.forEach(({object})=>object.material.dispose())
 },[model])
 const root=useRef(),body=useRef(),lastAmount=useRef(-1),reading=useRef(0),glide=useRef(0)
 useFrame(({clock},dt)=>{
  if(!root.current)return
  const t=clock.elapsedTime,amount=pose?.current?.amount||0
  const step=pose?.current?.arts?.step||0
  glide.current=MathUtils.damp(glide.current,moving?.current&&!amount?1:0,7,dt)
  const drift=glide.current*Math.sin(t*style.pace)
  reading.current=MathUtils.damp(reading.current,book&&!book.isKey&&avatarActionState(pose?.current).carry?1:0,5,dt)
  root.current.position.y=.14*(1-amount)+.015*amount+style.bounce*drift+.052*step*step*style.flair+Math.sin(t*1.8)*(.045*(1-amount)+.008*amount)
  root.current.rotation.z=.012*Math.sin(t*1.3)*(1-amount*.8)+.045*step*style.flair+.025*drift
  body.current.rotation.x=amount*(.035+.07*reading.current)
  if(model.original&&Math.abs(lastAmount.current-amount)>.001){
   const array=model.sheet.geometry.attributes.position.array,source=model.original
   for(let i=0;i<array.length;i+=3){
    const h=source[i+1]-model.minY,lower=1-MathUtils.smoothstep(h,0,1)
    const theta=Math.atan2(source[i+2],source[i])
    const folds=(1+lower**3*(.026*Math.sin(theta*9+.8)+.014*Math.sin(theta*15-h*4)))
    array[i]=source[i]*folds*(1-amount*.16+amount*.04*lower*lower)
    array[i+1]=source[i+1]-amount*.34*MathUtils.smoothstep(h,0,.85)
    array[i+2]=source[i+2]*folds*(1+amount*.1*lower*lower)
   }
   model.sheet.geometry.attributes.position.needsUpdate=true
   model.sheet.geometry.computeVertexNormals();model.sheet.geometry.computeBoundingSphere()
   model.eyes.forEach(({object,y})=>{object.position.y=y-.34*amount})
   lastAmount.current=amount
  }
  const blink=1-Math.max(0,1-Math.abs(t%5.3-5.11)/.115)**2*.92
  model.eyes.forEach(({object,scale})=>{object.scale.y=scale*blink*(1-.85*avatarActionState(pose?.current).eyeRest)})
 },-2)
 return <group ref={root} rotation={[0,Math.PI,0]}>
  <group ref={body}><primitive object={model.copy}/><AvatarCafeAccessories carry={carry} model={model.copy} character={character} player={player} pose={pose} book={book}/><FloatingBook book={book} pose={pose} drink={drink} model={model.copy} character={character}/></group>
 </group>
}
