import React,{useMemo,useEffect} from 'react'
import {propGeometry} from './propGeometry.js'
export default function BlenderPropGeometry({kind,args=[]}){
 const key=JSON.stringify(args),geometry=useMemo(()=>propGeometry(kind,args),[kind,key])
 useEffect(()=>()=>geometry.dispose(),[geometry])
 return <primitive object={geometry} attach="geometry"/>
}
