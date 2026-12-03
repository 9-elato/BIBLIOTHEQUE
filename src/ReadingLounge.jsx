import {miniatureModel} from './miniatureModel.js'
import BookBarLighting from './BookBarLighting.jsx'
import {upholstery} from './cafeUpholstery.js'
import BlenderPropGeometry from './BlenderPropGeometry.jsx'
import React,{useMemo,Suspense} from 'react'
import {useLibraryModel} from './useLibraryModel'
import BookBar from './BookBar.jsx'
import {Box as B} from './GroundFloor'
function Furniture(){const {scene}=useLibraryModel(import.meta.env.BASE_URL+'models/bookbar_furniture.glb');const model=useMemo(()=>miniatureModel(scene),[scene]);return <primitive object={model} dispose={null}/>}
export default function ReadingLounge(){return <group position={[0,7.2,0]} userData={{noBatch:true}}><Suspense fallback={null}><Furniture/></Suspense><BookBar/><BookBarLighting/><mesh position={[11.3,.04,0]} receiveShadow><BlenderPropGeometry kind="box" args={[4.7,.035,6.2]}/><primitive object={upholstery('#642b3b','velvet')} attach="material" dispose={null}/></mesh></group>}
