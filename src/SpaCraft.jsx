import React,{useContext,useSyncExternalStore} from 'react'
import {DoubleSide} from 'three'
import {useLibraryModel} from './useLibraryModel.js'
import {BASEMENT_HEIGHT as H} from './basementLayout.js'
import {SeasonContext} from './SeasonContext.js'
import {seasonProfile,hasSnowCover} from './seasonPalette.js'
import {spaSnapshot,subscribeSpa} from './forestSpaState.js'

// The GLB is batched by material family. Only geometry is shared with the
// loader cache, so changing a season never mutates the imported materials.
export default function SpaCraft({time,weather}){
 const {scene}=useLibraryModel(import.meta.env.BASE_URL+'models/spa_retreat.glb')
 const season=useContext(SeasonContext),snow=hasSnowCover(season,weather)
 const settings=useSyncExternalStore(subscribeSpa,spaSnapshot)
 const night=['night','evening'].includes(time)
 const palette={
  Birch:season==='autumn'?'#e9b347':season==='spring'?'#c8df84':'#78a65c',
  Maple:season==='autumn'?'#ce593c':season==='spring'?'#f3c4c2':'#75a34c',
  Evergreen:snow?'#9fb6a8':'#4b785d',Moss:snow?'#f1f6ff':'#838f4f',
  Flowers:seasonProfile(season).flower
 }
 return <group name="Blender spa retreat" position={[0,H,0]}>
  {scene.children.map(({name,geometry})=>{
   const tone=name.replace('Spray','')
   if(!geometry||snow&&['Maple','Birch','Flowers'].includes(tone))return null
   if(settings.lightEffects&&(name!==tone||['Gravel','Flowers'].includes(name)))return null
   const lamp=name==='LampGlass'
   return <mesh key={name} name={name} geometry={geometry} userData={{noCameraCollision:['Gravel','Understory','Footpath','Birch','Maple','Evergreen','Flowers'].includes(tone)}}>
    <meshStandardMaterial vertexColors color={palette[tone]||'#ffffff'} roughness={.89} side={DoubleSide}
     emissive={lamp?'#ffe3a7':'#000000'} emissiveIntensity={lamp?(night?1.45:.48)*settings.lights.deck:0}/>
   </mesh>
  })}
 </group>
}
