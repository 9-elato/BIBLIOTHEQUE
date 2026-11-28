import React,{useMemo,Suspense} from 'react'
import {useLibraryModel} from './useLibraryModel'
import BookBar from './BookBar.jsx'
import {Box as B} from './GroundFloor'
function Furniture(){const {scene}=useLibraryModel(import.meta.env.BASE_URL+'models/bookbar_furniture.glb');const model=useMemo(()=>{const c=scene.clone(true);c.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true});return c},[scene]);return <primitive object={model}/>}
export default function ReadingLounge(){return <group position={[0,7.2,0]} userData={{noBatch:true}}><B p={[11.3,.055,0]} s={[4.7,.035,6.2]} c="#642b3b"/><Suspense fallback={null}><Furniture/></Suspense><BookBar/></group>}
