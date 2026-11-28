import React,{useMemo,useEffect} from 'react'
import {furnitureShell} from './furnitureShell.js'
export default function BlenderShell({size,radius=.035,soft=false}){
 const geometry=useMemo(()=>furnitureShell(size,radius,soft),[...size,radius,soft])
 useEffect(()=>()=>geometry.dispose(),[geometry])
 return <primitive object={geometry} attach="geometry"/>
}
