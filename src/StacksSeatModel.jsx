import React,{Suspense,useMemo} from 'react'
import {useLibraryModel} from './useLibraryModel'
import {miniatureModel} from './miniatureModel.js'
function Model({id}){
 const {scene}=useLibraryModel(import.meta.env.BASE_URL+'models/stacks_seating.glb')
 const object=useMemo(()=>miniatureModel(scene.getObjectByName(id)),[scene,id])
 return <primitive object={object} dispose={null}/>
}
export default function StacksSeatModel({id}){return <Suspense fallback={null}><group userData={{noBatch:true}}><Model id={id}/></group></Suspense>}
