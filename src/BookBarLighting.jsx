import React from 'react'
import {BOOKBAR_LIGHTS} from './spaceFinishes.js'
export default function BookBarLighting(){return <group>
 {/* Lamp housings, diffusers and shelf strips are part of the Blender model. */}
 {BOOKBAR_LIGHTS.map(({position,intensity,distance},i)=><pointLight key={i} position={position} intensity={intensity} distance={distance} decay={2} color="#ffe0b1"/>)}
 </group>}
