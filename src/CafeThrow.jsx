import {propGeometry} from './propGeometry.js'
import React,{useMemo,useEffect} from 'react'
import * as THREE from 'three'
import {upholstery} from './cafeUpholstery'
export default function CafeThrow(){
 const geometry=useMemo(()=>propGeometry('cafe_throw'),[])
 const material=useMemo(()=>{const m=upholstery('#b6b09a').clone();m.side=THREE.DoubleSide;return m},[])
 useEffect(()=>()=>{geometry.dispose();material.dispose()},[geometry,material])
 return <mesh geometry={geometry} material={material} userData={{noCameraCollision:true}}/>
}
