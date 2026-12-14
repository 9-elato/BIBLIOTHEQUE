import React,{useRef,useMemo,useEffect} from 'react'
import {CanvasTexture,SRGBColorSpace} from 'three'
import {useFrame} from '@react-three/fiber'
import MiniatureSurface from './MiniatureSurface.jsx'
import CeramicCup from './CeramicCup.jsx'
import CafeDrinkModel from './CafeDrinkModel.jsx'
import BlenderPropGeometry from './BlenderPropGeometry.jsx'
import {SoftPad} from './CafeSoftSeat.jsx'
import {SPRING_TEA,SPRING_TOWELS,springVisit,SPRING_CUP_SHELF,SPRING_HERB,springTea} from './springRest.js'
import {canReachEvent} from './interactionReach.js'
import {SPRING_DRY_BENCH as bench} from './basementLayout.js'
const open=(e,kind)=>{e.stopPropagation();if(canReachEvent(e))window.dispatchEvent(new CustomEvent('quiet-open',{detail:kind}))}
function BasketLabel({text,p,dark=false}){const map=useMemo(()=>{const c=document.createElement('canvas');c.width=384;c.height=96;const x=c.getContext('2d');x.fillStyle=dark?'#3f5149':'#eee4ce';x.fillRect(0,0,384,96);x.fillStyle=dark?'#f3ead7':'#4b4437';x.font='500 40px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(text,192,48);const t=new CanvasTexture(c);t.colorSpace=SRGBColorSpace;return t},[text,dark]);useEffect(()=>()=>map.dispose(),[map]);return <mesh position={p}><BlenderPropGeometry kind="plane" args={[.46,.115]}/><meshBasicMaterial map={map} toneMapped={false}/></mesh>}
export default function SpringRestStations(){const clean=useRef(),returned=useRef(),shelfCup=useRef();useFrame(()=>{clean.current.visible=!springVisit.stored;returned.current.visible=springVisit.returned;shelfCup.current.visible=springTea.stage==='shelf'});return <group>
 <group position={[bench.x,bench.level,bench.z]} rotation={[0,bench.turn,0]}>
  <MiniatureSurface p={[0,.39,0]} s={[2.18,.10,.78]} c="#857058"/>
  {[-.85,.85].map(x=><MiniatureSurface key={x} p={[x,.19,0]} s={[.12,.38,.68]} c="#544b3b"/>)}
  <MiniatureSurface p={[0,.86,-.34]} s={[2.18,.9,.10]} c="#857058"/>
  <SoftPad p={[0,.49,.03]} s={[2.05,.10,.70]} c="#d4cbb4" fabric="linen" seam/>
  {[-.53,.53].map(x=><SoftPad key={x} p={[x,.91,-.21]} s={[.98,.64,.18]} c="#b3bc9e" fabric="linen" seam dimple={.012}/>)}
 </group>
 <group position={[SPRING_TOWELS.x,-5.2,SPRING_TOWELS.z]} onClick={e=>open(e,'quiet-spring')}>
  {[0,1].map(i=><SoftPad key={i} p={[-.65,.56+i*.085,0]} s={[.46,.08,.54]} c="#e9dfca" fabric="plush" seam/>)}
  <group ref={clean}><SoftPad p={[-.65,.73,0]} s={[.46,.08,.54]} c="#e9dfca" fabric="plush" seam/></group>
  <group ref={returned} visible={false}><SoftPad p={[.65,.60,0]} s={[.42,.10,.43]} c="#d4cbb9" fabric="plush" seam/></group>
  <MiniatureSurface p={[-.65,.53,0]} s={[.55,.04,.57]} c="#cdbd9e"/>
  <BasketLabel text="깨끗한 수건" p={[-.65,.60,.30]}/>
  {/* Open wooden tray rests on the existing bench; its base is not floating. */}
  <MiniatureSurface p={[.65,.53,0]} s={[.55,.04,.57]} c="#887154"/>
  {[-1,1].map(a=><MiniatureSurface key={a} p={[.65+a*.26,.67,0]} s={[.03,.28,.57]} c="#514c3d"/>)}
  {[-1,1].flatMap(a=>[0,1,2].map(i=><MiniatureSurface key={a+':'+i} p={[.65,.56+i*.10,a*.27]} s={[.55,.055,.03]} c="#514c3d"/>))}
  <BasketLabel text="사용한 수건" p={[.65,.67,.295]} dark/>
 </group>
 <group position={[SPRING_TEA.x,-5.2,SPRING_TEA.z]} onClick={e=>{e.stopPropagation();if(canReachEvent(e))window.dispatchEvent(new CustomEvent('forest-spa-open',{detail:'tea'}))}}>
  <MiniatureSurface p={[0,.86,0]} s={[1,.08,.8]} c="#877258"/>
  {[-.4,.4].map(x=><MiniatureSurface key={x} p={[x,.41,0]} s={[.08,.82,.64]} c="#504b3c"/>)}
  <MiniatureSurface p={[0,.92,0]} s={[.82,.04,.62]} c="#61523f"/>
  <group position={[.28,.945,.16]}><CeramicCup height={.16} radius={.085}/></group>
  <group position={[.12,.945,-.18]}><CeramicCup height={.25} radius={.12}/></group>
  <MiniatureSurface p={[-.25,.965,-.18]} s={[.22,.04,.19]} c="#b6ac86" kind="paper"/>
 </group>
 <group onClick={e=>open(e,'quiet-spring-tea')} position={[0,-5.2,0]}>
  <MiniatureSurface p={SPRING_CUP_SHELF.position} s={SPRING_CUP_SHELF.size} c="#8b775b"/>
  {[-.25,.25].map(x=><MiniatureSurface key={x} p={[SPRING_TEA.x+x,.99,1.98]} s={[.035,.15,.08]} c="#5c5140"/>)}
  <group ref={shelfCup} position={SPRING_CUP_SHELF.cup}><CafeDrinkModel drink={{vessel:'mug',color:SPRING_HERB.color}}/></group>
 </group>
 </group>}
