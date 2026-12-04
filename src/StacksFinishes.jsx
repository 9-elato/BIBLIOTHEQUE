import React from 'react'
import {Box as B} from './GroundFloor'
import {stacksFinishes} from './spaceFinishes.js'
import {upholstery} from './cafeUpholstery.js'
import BlenderPropGeometry from './BlenderPropGeometry.jsx'
// The stem remains book-dense; only low textile islands mark the empty reading wing.
export default function StacksFinishes({layout}){return <group>
 {stacksFinishes(layout.end).map(({p,s},i)=><B key={i} p={p} s={s} c="#79583e"/>)}
 {layout.sections.flatMap(section=>section.cases.map(c=><group key={`${section.genre.id}-${c.number}`} position={[c.x,0,c.z]} rotation={[0,c.z>0?Math.PI:0,0]}>
  <B p={[0,.05,.417]} s={[2.98,.10,.06]} c={section.genre.trim}/>
 </group>))}
 {[-9,-5.7,5.7,9].map(z=><B key={z} p={[layout.end+11.48,.13,z]} s={[.75,.26,3.2]} c="#79583e"/>)}
 <mesh position={[layout.end+4.7,.02,10.4]} rotation={[-Math.PI/2,0,0]}><BlenderPropGeometry kind="plane" args={[8.4,5.6]}/><primitive object={upholstery('#99957a')} attach="material" dispose={null}/></mesh>
 </group>}
