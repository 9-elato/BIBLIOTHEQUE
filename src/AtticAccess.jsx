import React from 'react'
import {Box as B} from './GroundFloor.jsx'
import {SoftPad} from './CafeSoftSeat.jsx'
import CeramicCup from './CeramicCup.jsx'
import {slab} from './floorSurfaces.js'
import {ATTIC_GALLERY_LINK,ATTIC_MID_LANDING,ROOF_REST,ROOF_REGIONS,ROOF_RAILS} from './atticAccess.js'
export default function AtticAccess(){return <group name="west-roof-reading-garden">
 {[ATTIC_GALLERY_LINK,ATTIC_MID_LANDING,...ROOF_REGIONS.map(rect=>({rect,level:ROOF_REST.level}))].map(({rect,level},i)=><B key={i} {...slab(rect,level,.18)} c={level===7.8?'#777c70':'#886c50'}/>)}
 {ROOF_RAILS.map(({rect:[l,r,b,f],floor},i)=><group key={i}><B p={[(l+r)/2,floor+.44,(b+f)/2]} s={[r-l,.88,f-b]} c="#4a5454"/><B p={[(l+r)/2,floor+.91,(b+f)/2]} s={[r-l+.04,.06,f-b+.04]} c="#c2b18f"/></group>)}
 <group name="roof-reading-bench" position={[-14.6,7.8,-7.4]} rotation={[0,Math.PI,0]}><B p={[0,.4,0]} s={[4.8,.14,.9]} c="#806d52"/>{[-2,0,2].map(x=><B key={x} p={[x,.2,0]} s={[.14,.4,.72]} c="#4d5144"/>)}<B p={[0,.9,-.36]} s={[4.8,.9,.12]} c="#806d52"/>{[-1.2,1.2].map(x=><group key={x}><SoftPad p={[x,.525,0]} s={[2.25,.11,.75]} c="#bac2ab" seam fabric="linen"/><SoftPad p={[x,.93,-.21]} s={[1.9,.65,.18]} c="#b4baa4" seam fabric="linen"/></group>)}</group>
 <B p={[-11.8,8.35,-9.1]} s={[.6,.12,.6]} c="#8b7556"/><B p={[-11.8,8.04,-9.1]} s={[.18,.48,.4]} c="#4d5144"/>
 <group position={[-11.8,8.41,-9.1]} scale={.65}><CeramicCup/></group>
 {[0,1,2].map(i=><SoftPad key={i} p={[-16.45,8.43+i*.08,-7.35]} s={[.52,.075,.55]} c={i%2?'#b4b99d':'#d6ccb2'} fabric="knit" seam/>)}
 {[-16.9,-12,-8.3].map(x=><mesh key={x} position={[x,8.48,-9.6]}><sphereGeometry args={[.065,12,8]}/><meshStandardMaterial color="#fff1ce" emissive="#fbd9a3" emissiveIntensity={1}/></mesh>)}
 <pointLight position={[-14.4,9.5,-8.2]} intensity={5} distance={9} color="#ffe3b9"/>
 </group>}
