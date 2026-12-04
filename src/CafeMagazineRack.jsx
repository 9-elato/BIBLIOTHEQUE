import React from 'react'
import {Text} from '@react-three/drei'
import {Box as B} from './GroundFloor'
import BlenderPropGeometry from './BlenderPropGeometry.jsx'
import {BookCoverMesh} from './BookCover'
import {canReachEvent} from './interactionReach.js'
import {cafeMagazinePages} from './cafeMagazine.js'
import {posterSource} from './cafePoster.js'
import {MAGAZINE_RACK} from './cafeZoning.js'
export default function CafeMagazineRack({config,onOpen}){
 const pages=cafeMagazinePages(config).slice(0,3)
 return <group position={[MAGAZINE_RACK.x,0,MAGAZINE_RACK.z]} rotation={[0,Math.PI/2,0]} onClick={e=>{e.stopPropagation();if(canReachEvent(e))onOpen('cafe-posters')}}>
  {[-.7,.7].map(x=><B key={x} p={[x,.63,0]} s={[.08,1.26,.6]} c="#292e29"/>)}
  <B p={[0,1.28,0]} s={[1.65,.09,.7]} c="#947354"/>
  <B p={[0,.65,-.22]} s={[1.5,.1,.1]} c="#947354"/>
  <group position={[0,1.35,-.1]} rotation={[-.25,0,0]}>
   <B p={[0,.33,-.06]} s={[1.6,.7,.07]} c="#614832"/>
   {pages.map((page,i)=><group key={page.id} position={[(i-1)*.5,.33,0]}>
    <B p={[0,0,0]} s={[.44,.62,.045]} c="#eee1c8"/>
    {posterSource(page.image)&&<BookCoverMesh url={posterSource(page.image)} position={[.02,0,.027]} size={[.37,.55]}/>}
    {[-.2,-.1,0,.1,.2].map(y=><mesh key={y} position={[-.2,y,.015]} rotation={[0,Math.PI/2,0]}><BlenderPropGeometry kind="torus" args={[.035,.008,6,12]}/><meshStandardMaterial color="#ad9670" metalness={.6} roughness={.4}/></mesh>)}
   </group>)}
   <B p={[0,0,.07]} s={[1.65,.07,.17]} c="#947354"/>
  </group>
  <Text position={[0,1.03,.36]} fontSize={.13} color="#f2e4cb" maxWidth={1.5}>BOOk · 소식 파일철</Text>
 </group>
}
