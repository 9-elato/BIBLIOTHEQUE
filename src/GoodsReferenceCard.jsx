import React,{useMemo,useEffect} from 'react'
import {useTexture} from '@react-three/drei'
import {SRGBColorSpace,DoubleSide} from 'three'
import BlenderPropGeometry from './BlenderPropGeometry.jsx'
import {goodsAsset} from './goodsReferences.js'
export default function GoodsReferenceCard({sheet,x=0,y=0,position,size}){
 const original=useTexture(goodsAsset(sheet)),texture=useMemo(()=>{const t=original.clone();t.colorSpace=SRGBColorSpace;t.repeat.set(.5,.5);t.offset.set(x*.5,(1-y)*.5);t.needsUpdate=true;return t},[original,x,y])
 useEffect(()=>()=>texture.dispose(),[texture])
 return <mesh position={position}><BlenderPropGeometry kind="plane" args={size}/><meshStandardMaterial map={texture} roughness={.9} side={DoubleSide}/></mesh>
}
