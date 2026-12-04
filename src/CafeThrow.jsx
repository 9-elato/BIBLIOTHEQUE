import BlenderShell from './BlenderShell.jsx'
import {propGeometry} from './propGeometry.js'
import {clothThickness} from './clothThickness.js'
import {fitPrivateThrow} from './privateCloth.js'
import React,{useMemo,useEffect} from 'react'
import * as THREE from 'three'
import {upholstery} from './cafeUpholstery'
export default function CafeThrow({privateSeat=false}){
 const geometry=useMemo(()=>{const source=propGeometry('cafe_throw');if(privateSeat)fitPrivateThrow(source);const thick=clothThickness(source,.022);source.dispose();return thick},[privateSeat])
 const material=useMemo(()=>{const m=upholstery('#b6b09a','knit').clone();m.side=THREE.DoubleSide;return m},[])
 useEffect(()=>()=>{geometry.dispose();material.dispose()},[geometry,material])
 return <group userData={{noCameraCollision:true}}><mesh geometry={geometry} material={material}/><mesh position={[.42,privateSeat?1.014:.946,.08]}><BlenderShell size={[.36,.045,.68]} radius={.01} soft/><primitive object={upholstery('#b6b09a','knit')} attach="material" dispose={null}/></mesh></group>
}
