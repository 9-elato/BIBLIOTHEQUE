import React,{useEffect,useMemo,useRef,useSyncExternalStore} from 'react'
import {useFrame} from '@react-three/fiber'
import {Box3,Matrix4,Vector3} from 'three'
import {characterProfile} from './avatarCharacters.js'
import {avatarHandNodes} from './avatarHandPose.js'
import {spaOutfit,spaVisitSnapshot,subscribeSpaVisit} from './forestSpaState.js'
import {isThermalSeat,ROBES,LINENS,wardrobeItem} from './spaRest.js'
import {CarvedBox as Soft} from './StorybookDecor.jsx'

// Local dimensions are in the imported model's display metres, before the
// player's world rotation. All cloth and face props inherit the recline pivot.
const fit={
 ghost:[.583,.625,.75,.39],dog:[.36,.346,.704,.36],
 fox:[.352,.395,.68,.36],rabbit:[.439,.487,.69,.36]
}
function robeRig(model,character,family){
 const items=[],eyes=[]
 model.traverse(node=>{
  const item=wardrobeItem(node,character)
  if(item)items.push({node,item,original:node.visible,hidden:false})
  if(node.isMesh&&/^(?:GHOST_Eye_|Eye_|LabradorEye)[LR]$/.test(node.name))eyes.push(node)
 })
 return {items,eyes,hand:avatarHandNodes(model,character).right,box:new Box3(),matrix:new Matrix4(),local:new Matrix4(),point:new Vector3(),family}
}
function EyePad(){
 return <group rotation={[Math.PI/2,0,0]}>
  <mesh><cylinderGeometry args={[.094,.094,.026,24]}/><meshStandardMaterial color="#789552"/></mesh>
  <mesh position={[0,.015,0]}><cylinderGeometry args={[.082,.082,.007,24]}/><meshStandardMaterial color="#d3df9c"/></mesh>
  {[0,2.09,4.19].map(a=><mesh key={a} position={[Math.cos(a)*.038,.019,Math.sin(a)*.038]} scale={[.013,.004,.019]}>
   <sphereGeometry args={[1,6,5]}/><meshBasicMaterial color="#f3eecc"/>
  </mesh>)}
 </group>
}
function Wrap({style,color}){
 if(style==='horns')return <>
  <Soft p={[0,0,0]} s={[.49,.115,.25]} r={.055} c={color}/>
  {[-1,1].map(sign=><group key={sign} position={[sign*.255,0,0]}>
   <mesh rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[.112,.112,.22,20]}/><meshStandardMaterial color={color} roughness={1}/></mesh>
   <mesh position={[0,0,.11]}><torusGeometry args={[.069,.026,8,20]}/><meshStandardMaterial color={color} roughness={1}/></mesh>
  </group>)}
 </>
 if(style==='neck'||style==='shoulder')return <>
  <mesh rotation={[Math.PI/2,0,0]}><torusGeometry args={[.376,.064,8,28]}/><meshStandardMaterial color={color} roughness={1}/></mesh>
  {(style==='neck'?[-1,1]:[1]).map(d=><Soft key={d} p={[d*.235,-.162,.352]} s={[.178,.48,.098]} r={.046} c={color}/>)}
 </>
 return <Soft p={[0,0,0]} s={style==='hand'?[.18,.36,.09]:[.65,.095,.39]} r={.043} c={color}/>
}
export default function SpaOutfit({model,character,player,pose,book,drink}){
 const visit=useSyncExternalStore(subscribeSpaVisit,spaVisitSnapshot),kit=spaOutfit(character,visit)
 const family=characterProfile(character).family,[width,depth,height,head]=fit[family]
 const rig=useMemo(()=>robeRig(model,character,family),[model,character,family])
 const root=useRef(),robe=useRef(),towel=useRef(),pads=useRef([]),ease=useRef(0)
 const style=kit.towel||(isThermalSeat(visit.rest?.id)?'lap':null)
 const towelStyle=style==='lap'&&!visit.rest?'shoulder':style==='hand'&&visit.rest?'lap':style==='hand'&&(book||drink)?'shoulder':style
 const fabric=ROBES[kit.robe]?.[1]||ROBES.cream[1]
 useEffect(()=>()=>{for(const part of rig.items)if(part.hidden)part.node.visible=part.original},[rig])
 useFrame((_,dt)=>{
  const p=pose?.current||{},inside=player?.current?.level< -5&&(player.current.z>0||player.current.x>=0),sit=p.amount||0
  const pack=inside&&visit.pack&&(p.recline||0)>1.15
  ease.current+=((pack?1:0)-ease.current)*(1-Math.exp(-10*dt))
  for(const part of rig.items){
   const hide=inside&&(kit.stored.includes(part.item)||p.bathing||ease.current>.01&&/안경|선글라스/.test(part.item))
   if(hide){if(!part.hidden)part.original=part.node.visible;part.node.visible=false}
   else if(part.hidden)part.node.visible=part.original
   part.hidden=!!hide
  }
  root.current.visible=inside
  if(!inside)return
  const scale=1-(family==='ghost'?.30:.17)*sit
  robe.current.visible=!!kit.robe&&!p.bathing
  robe.current.scale.set(width*(family==='ghost'?1-sit*.12:1),height*scale,depth*(family==='ghost'?1+sit*.065:1))
  robe.current.position.y=(height*.5+(family==='ghost'?.09:.16))*scale-.045*sit
  towel.current.visible=!!towelStyle&&towelStyle!=='shelf'&&(!p.bathing||towelStyle==='horns')
  if(!towel.current.visible&&ease.current<=.01){pads.current.forEach(pad=>pad.visible=false);return}
  root.current.updateWorldMatrix(true,false)
  rig.matrix.copy(root.current.matrixWorld).invert()
  const center=node=>{
   node.updateWorldMatrix(true,false)
   if(!node.geometry.boundingBox)node.geometry.computeBoundingBox()
   rig.local.multiplyMatrices(rig.matrix,node.matrixWorld)
   rig.box.copy(node.geometry.boundingBox).applyMatrix4(rig.local).getCenter(rig.point)
   return rig.point
  }
  let y=0,z=0
  pads.current.forEach((pad,i)=>{
   const eye=rig.eyes[i]
   pad.visible=!!eye&&ease.current>.01
   if(!eye)return
   const pt=center(eye)
   y+=pt.y*.5;z+=pt.z*.5
   pad.position.set(pt.x,pt.y,rig.box.max.z+.019+(1-ease.current)*.16)
   pad.scale.setScalar(ease.current*(family==='ghost'?1.24:1))
  })
  const wrap=towel.current,lying=(p.recline||0)>.6
  wrap.scale.setScalar(width/.38)
  wrap.rotation.set(0,0,0)
  if(towelStyle==='horns'){wrap.scale.setScalar(family==='ghost'?1.28:1);wrap.position.set(0,y+head*scale,z-depth*.49)}
  else if(towelStyle==='hand'&&!p.seatId){
   wrap.scale.setScalar(1)
   const grip=rig.hand?.isMesh?rig.hand:rig.hand?.children.find(n=>n.isMesh)
   if(grip){wrap.position.copy(center(grip));wrap.position.z=rig.box.max.z+.035}
   else wrap.position.set(-width-.07,.55*scale,.25)
  }else if(towelStyle==='lap'||towelStyle==='hand'){
   wrap.position.set(0,(lying?.43:.38)*scale,depth+.105);wrap.rotation.x=lying?1.45:.18
  }else wrap.position.set(0,.79*scale,0)
 },-.25)
 return <group ref={root} visible={false}>
  <group ref={robe} name="Spa cotton robe" visible={false}>
   <mesh><cylinderGeometry args={[.94,1.065,1,36]}/><meshStandardMaterial color={fabric} roughness={1}/></mesh>
   <mesh rotation={[Math.PI/2,0,0]}><torusGeometry args={[1.01,.060,8,36]}/><meshStandardMaterial color="#bfae91" roughness={1}/></mesh>
   <mesh rotation={[Math.PI/2,0,0]} position={[0,-.461,0]}><torusGeometry args={[1.061,.014,6,32]}/><meshStandardMaterial color="#f9f0d8"/></mesh>
   <Soft p={[.14,-.091,1.05]} s={[.108,.264,.08]} r={.031} c="#d3c5ae" rot={[0,0,-.37]}/>
   <Soft p={[-.046,-.127,1.064]} s={[.116,.304,.08]} r={.031} c="#d3c5ae" rot={[0,0,.19]}/>
   {[-1,1].map(d=><group key={d} position={[d*.33,.24,.939]} rotation={[.18,0,d*-.92]}>
    <Soft p={[0,0,0]} s={[.177,.87,.092]} r={.041} c="#fff5df"/>
   </group>)}
  </group>
  <group ref={towel} visible={false}>{towelStyle&&towelStyle!=='shelf'&&<Wrap style={towelStyle} color={LINENS[kit.linen][1]}/>}</group>
  {[0,1].map(i=><group key={i} ref={node=>pads.current[i]=node} visible={false}><EyePad/></group>)}
 </group>
}
