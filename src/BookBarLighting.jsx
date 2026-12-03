import React from 'react'
import {BOOKBAR_LIGHTS} from './spaceFinishes.js'
import {Box as B} from './GroundFloor'
import BlenderPropGeometry from './BlenderPropGeometry.jsx'
export default function BookBarLighting(){return <group>
 {/* Low table lantern, fixed to the existing stone tabletop (top .56). */}
 <B p={[10.75,.58,0]} s={[.20,.04,.20]} c="#7e6947"/>
 <mesh position={[10.75,.76,0]}><BlenderPropGeometry kind="cylinder" args={[.12,.15,.32,16]}/><meshStandardMaterial color="#f1d8ad" roughness={.9} emissive="#dbb782" emissiveIntensity={.55}/></mesh>
 {/* Wall light is backed by the east bookshelf, outside the sofa footprint. */}
 <B p={[14.22,1.7,-1.9]} s={[.10,.42,.23]} c="#7e6947"/>
 <B p={[14.12,1.7,-1.9]} s={[.12,.32,.20]} c="#ead5b0" glow="#8b6f43"/>
 <B p={[11.2,1.94,-4.69]} s={[5.35,.025,.045]} c="#ffe3b3" glow="#b49461"/>
 {BOOKBAR_LIGHTS.map(({position,intensity,distance},i)=><pointLight key={i} position={position} intensity={intensity} distance={distance} decay={2} color="#ffe0b1"/>)}
 </group>}
