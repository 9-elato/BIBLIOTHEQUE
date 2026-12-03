import React,{useMemo,useEffect} from 'react'
import {furnitureShell} from './furnitureShell.js'
import {cushionDimple} from './seatDetails.js'
export default function BlenderShell({size,radius=.035,soft=false,dimple=0}){
 const geometry=useMemo(()=>{const g=furnitureShell(size,radius,soft);return dimple?cushionDimple(g,size,dimple):g},[...size,radius,soft,dimple])
 useEffect(()=>()=>geometry.dispose(),[geometry])
 return <primitive object={geometry} attach="geometry"/>
}
