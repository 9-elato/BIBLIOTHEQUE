import {useFrame} from '@react-three/fiber'
import React,{useMemo,useContext,useSyncExternalStore} from 'react'
import {DoubleSide} from 'three'
import {useLibraryModel} from './useLibraryModel.js'
import {BASEMENT_HEIGHT as H} from './basementLayout.js'
import {SeasonContext} from './SeasonContext.js'
import {seasonProfile,hasSnowCover} from './seasonPalette.js'
import {spaSnapshot,subscribeSpa} from './forestSpaState.js'

// The GLB is batched by material family. Only geometry is shared with the
// loader cache, so changing a season never mutates the imported materials.
export default function SpaCraft({player,time,weather}){
 // Only thin the branches between the third-person camera and the bather.
 // Nearby plants remain intact when viewed at eye height.
 const foliage=useMemo(()=>{
  const radius={value:0}
  function onBeforeCompile(shader){
   shader.uniforms.bathView=radius
   shader.fragmentShader='uniform float bathView;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>',`
    #include <clipping_planes_fragment>
    if(bathView>0.){
     float keep=smoothstep(bathView*.945,bathView,vViewPosition.z);
     float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
     if(keep<=grain)discard;
    }`)
  }
  return {radius,onBeforeCompile}
 },[])
 useFrame(({camera})=>{
  const p=player?.current
  const range=p?.z>=27?Math.hypot(camera.position.x-p.x,camera.position.z-p.z):0
  foliage.radius.value=range>1.2?Math.min(6.3,range*1.06):0
 })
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
   const lamp=name==='LampGlass',tree=['Woodland','Birch','Maple','Evergreen'].includes(tone)
   return <mesh key={name} name={name} geometry={geometry} userData={{noCameraCollision:tree||['Gravel','Understory','Footpath','Flowers'].includes(tone)}}>
    <meshStandardMaterial {...(tree?{onBeforeCompile:foliage.onBeforeCompile}:{})} vertexColors color={palette[tone]||'#ffffff'} roughness={.89} side={DoubleSide}
     emissive={lamp?'#ffe3a7':'#000000'} emissiveIntensity={lamp?(night?1.45:.48)*settings.lights.deck:0}/>
   </mesh>
  })}
 </group>
}
