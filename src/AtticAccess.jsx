import React from 'react'
import {Box as B} from './GroundFloor.jsx'
import {slab} from './floorSurfaces.js'
import {ATTIC_GALLERY_LINK,ATTIC_MID_LANDING,ROOF_REST,ROOF_RAILS} from './atticAccess.js'
export default function AtticAccess(){return <group>
 {[ATTIC_GALLERY_LINK,ATTIC_MID_LANDING,ROOF_REST].map(({rect,level})=><B key={level} {...slab(rect,level,.18)} c={level===7.8?'#777c7c':'#886c50'}/>)}
 {ROOF_RAILS.map(({rect:[l,r,b,f],floor},i)=><group key={i}><B p={[(l+r)/2,floor+.55,(b+f)/2]} s={[r-l,1.1,f-b]} c="#4a5454"/><B p={[(l+r)/2,floor+1.12,(b+f)/2]} s={[r-l+.04,.06,f-b+.04]} c="#c2b18f"/></group>)}
 <B p={[-9.55,7.42,-1.05]} s={[3.05,.4,3.45]} c="#b1aa96"/>
 <B p={[-9.55,7.86,-2.32]} s={[1.7,.08,.08]} c="#e4c385"/>
 {/* Lamps sit in the parapet, leaving the small roof entirely walkable. */}
 {[-10.9,-8.2].map(x=><mesh key={x} position={[x,8.48,-2.2]}><sphereGeometry args={[.065,12,8]}/><meshStandardMaterial color="#fff1ce" emissive="#fbd9a3" emissiveIntensity={1}/></mesh>)}
 </group>}
