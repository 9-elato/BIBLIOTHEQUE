import {BOOKMARK_TRAY,GOODS_SHELF} from './cafeGoodsDisplay.js'
import CafeKeyringDisplay from './CafeKeyringDisplay.jsx'
import {Box as B} from './GroundFloor'
import CharacterBookmarks from './CharacterBookmarks.jsx'
import BlenderPropGeometry from './BlenderPropGeometry.jsx'
import {canReachEvent} from './interactionReach.js'
import React from 'react'
import * as THREE from 'three'
import MiniatureSurface from './MiniatureSurface.jsx'
// Six hero pieces only; the complete catalogue stays in the click-open gallery.
export default function CafeGoodsDetails({onSelect}){
 return <group position={[0,0,0]}>
 <mesh position={[-22.75,2.45,15.71]} onClick={e=>{e.stopPropagation();if(canReachEvent(e))onSelect?.(null)}}><BlenderPropGeometry kind="plane" args={[5,2.5]}/><meshBasicMaterial transparent opacity={0} depthWrite={false} side={THREE.DoubleSide}/></mesh>
 <CharacterBookmarks onSelect={onSelect}/>
 <CafeKeyringDisplay onSelect={onSelect}/>
 <MiniatureSurface p={BOOKMARK_TRAY.position} s={BOOKMARK_TRAY.size} c="#7d6349"/>
 {[-.5,.5].map(side=><B key={side} p={[-22.75+side*4.56,1.51,16.02]} s={[.04,.06,.96]} c="#947149"/>)}
 {[-.46,.46].map(side=><B key={side} p={[-22.75,1.51,16.02+side]} s={[4.52,.06,.04]} c="#947149"/>)}
 {[-24.85,-22.15].map(x=><group key={x}><B p={[x,1.82,15.70]} s={[.06,.82,.07]} c="#69503a"/><B p={[x,2.23,15.89]} s={[.06,.07,.45]} c="#69503a"/></group>)}
 <MiniatureSurface p={GOODS_SHELF.position} s={GOODS_SHELF.size} c="#947149"/>
 </group>
}
