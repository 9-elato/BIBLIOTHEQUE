import {miniatureModel} from './miniatureModel.js'
import BookBarLighting from './BookBarLighting.jsx'
import React,{useMemo,Suspense} from 'react'
import {useLibraryModel} from './useLibraryModel'
import BookBar from './BookBar.jsx'
function Furniture(){const {scene}=useLibraryModel(import.meta.env.BASE_URL+'models/bookbar_furniture.glb');const model=useMemo(()=>miniatureModel(scene),[scene]);return <primitive object={model} dispose={null}/>}
export default function ReadingLounge(){return <group position={[0,7.2,0]} userData={{noBatch:true}}><Suspense fallback={null}><Furniture/></Suspense><BookBar/><BookBarLighting/></group>}
