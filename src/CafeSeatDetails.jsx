import React from 'react'
import {CAFE_SEAT_TABLES} from './cafeLayout.js'
import MiniatureSurface from './MiniatureSurface.jsx'
import BlenderPropGeometry from './BlenderPropGeometry.jsx'
// Coasters sit on existing side tables. No new props intrude into seat approaches.
export default function CafeSeatDetails(){return <group>{CAFE_SEAT_TABLES.map(t=><group key={t.seatId} position={t.local}>
 <MiniatureSurface p={[0,-.007,0]} s={[.32,.014,.32]} kind="wood" c="#b79b71"/>
 <mesh position={[0,.0005,0]} rotation={[-Math.PI/2,0,0]}><BlenderPropGeometry kind="ring" args={[.115,.12,24]}/><meshStandardMaterial color="#765e42" roughness={.9}/></mesh>
 </group>)}</group>}
