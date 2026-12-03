import {miniatureModel} from './miniatureModel.js'
import BookBarLighting from './BookBarLighting.jsx'
import React,{useMemo,Suspense} from 'react'
import {useLibraryModel} from './useLibraryModel'
import BookBar from './BookBar.jsx'
import MiniatureSurface from './MiniatureSurface.jsx'
import {READING_SOFA_SEATS} from './readingLoungeLayout.js'
import {BOOKBAR_COASTER as tray} from './bookBarRest.js'
function Furniture(){const {scene}=useLibraryModel(import.meta.env.BASE_URL+'models/bookbar_furniture.glb');const model=useMemo(()=>miniatureModel(scene),[scene]);return <primitive object={model} dispose={null}/>}
export default function ReadingLounge(){return <group position={[0,7.2,0]} userData={{noBatch:true}}><Suspense fallback={null}><Furniture/></Suspense>{READING_SOFA_SEATS.map(s=><group key={s.id} position={[s.x,0,s.z]} rotation={[0,s.turn,0]}><MiniatureSurface p={[tray.side,.81,tray.front]} s={[.35,.06,.36]} c="#5e4030"/><MiniatureSurface p={[tray.side,.845,tray.front]} s={[.25,.01,.25]} c="#b5a281" kind="leather"/></group>)}<BookBar/><BookBarLighting/></group>}
