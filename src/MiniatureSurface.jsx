import React from 'react'
import BlenderShell from './BlenderShell.jsx'
import {miniatureMaterial} from './miniatureMaterials.js'
export default function MiniatureSurface({p,s,c,kind='wood'}){
 return <mesh position={p} receiveShadow><BlenderShell size={s} radius={Math.min(.025,Math.min(...s)*.18)}/><primitive object={miniatureMaterial(c,kind)} attach="material" dispose={null}/></mesh>
}
