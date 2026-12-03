import React,{useMemo} from 'react'
import {useLibraryModel} from './useLibraryModel'
import {miniatureModel} from './miniatureModel.js'
export default function AtticFurnishings(){
 const {scene}=useLibraryModel(import.meta.env.BASE_URL+'models/attic_furnishings.glb')
 const model=useMemo(()=>miniatureModel(scene),[scene])
 return <primitive object={model} dispose={null}/>
}
