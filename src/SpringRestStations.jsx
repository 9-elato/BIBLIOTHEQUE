import React,{useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import MiniatureSurface from './MiniatureSurface.jsx'
import CeramicCup from './CeramicCup.jsx'
import {SoftPad} from './CafeSoftSeat.jsx'
import {SPRING_TEA,SPRING_TOWELS,springVisit} from './springRest.js'
import {canReachEvent} from './interactionReach.js'
const open=(e,kind)=>{e.stopPropagation();if(canReachEvent(e))window.dispatchEvent(new CustomEvent('quiet-open',{detail:kind}))}
export default function SpringRestStations(){const clean=useRef(),returned=useRef();useFrame(()=>{clean.current.visible=!springVisit.stored;returned.current.visible=springVisit.returned});return <group>
 <group position={[SPRING_TOWELS.x,-5.2,SPRING_TOWELS.z]} onClick={e=>open(e,'quiet-spring')}>
  {[0,1].map(i=><SoftPad key={i} p={[-.65,.56+i*.085,0]} s={[.46,.08,.54]} c="#e9dfca" fabric="plush" seam/>)}
  <group ref={clean}><SoftPad p={[-.65,.73,0]} s={[.46,.08,.54]} c="#e9dfca" fabric="plush" seam/></group>
  <group ref={returned} visible={false}><SoftPad p={[.65,.60,0]} s={[.42,.10,.43]} c="#d4cbb9" fabric="plush" seam/></group>
  {/* Open wooden tray rests on the existing bench; its base is not floating. */}
  <MiniatureSurface p={[.65,.53,0]} s={[.55,.04,.57]} c="#887154"/>
  {[-1,1].map(a=><MiniatureSurface key={a} p={[.65+a*.26,.64,0]} s={[.03,.22,.57]} c="#887154"/>)}
  {[-1,1].map(a=><MiniatureSurface key={a} p={[.65,.64,a*.27]} s={[.55,.22,.03]} c="#887154"/>)}
 </group>
 <group position={[SPRING_TEA.x,-5.2,SPRING_TEA.z]} onClick={e=>open(e,'quiet-spring-tea')}>
  <MiniatureSurface p={[0,.86,0]} s={[1,.08,.8]} c="#877258"/>
  {[-.4,.4].map(x=><MiniatureSurface key={x} p={[x,.41,0]} s={[.08,.82,.64]} c="#504b3c"/>)}
  <MiniatureSurface p={[0,.92,0]} s={[.82,.04,.62]} c="#61523f"/>
  {[-.22,.22].map(x=><group key={x} position={[x,.945,.13]}><CeramicCup height={.16} radius={.085}/></group>)}
  <group position={[.12,.945,-.18]}><CeramicCup height={.25} radius={.12}/></group>
  <MiniatureSurface p={[-.25,.965,-.18]} s={[.22,.04,.19]} c="#b6ac86" kind="paper"/>
 </group>
 </group>}
