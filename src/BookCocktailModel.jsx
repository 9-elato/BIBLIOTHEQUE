import React,{Suspense,useMemo} from 'react'
import {useLibraryModel} from './useLibraryModel.js'
import {cocktailDesign} from './bookBarMenu.js'
function Glass({design}){
 const {scene}=useLibraryModel(import.meta.env.BASE_URL+design.model)
 const model=useMemo(()=>{const copy=scene.clone(true);copy.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});return copy},[scene])
 return <primitive object={model} dispose={null}/>
}
export default function BookCocktailModel({drink}){const design=cocktailDesign(drink);return design?<Suspense fallback={null}><Glass design={design}/></Suspense>:null}
