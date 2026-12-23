import React,{useLayoutEffect,useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import {DoubleSide,Object3D} from 'three'
import {useLibraryModel} from './useLibraryModel.js'

// The .blend is laid out like a plant nursery. Reuse each species' local
// geometry and pigment; the preview locations in the source file stay there.
export default function VoyageNature({model,plants,tint='white',sky=false}){
 const {scene}=useLibraryModel(import.meta.env.BASE_URL+'models/voyage_nature.glb')
 const instances=useRef(),geometry=scene.getObjectByName(model).geometry
 useLayoutEffect(()=>{
  const object=new Object3D(),group=instances.current
  plants.forEach(([x,y,z,yaw=0,size=1],i)=>{
   object.position.set(x,y,z)
   object.rotation.set(0,yaw,0)
   if(Array.isArray(size))object.scale.fromArray(size)
   else object.scale.setScalar(size)
   object.updateMatrix()
   group.setMatrixAt(i,object.matrix)
  })
  group.instanceMatrix.needsUpdate=true
  group.computeBoundingSphere()
 },[plants])
 return <instancedMesh key={model} name={model} ref={instances} args={[geometry,undefined,plants.length]}
   userData={{noBatch:true,noCameraCollision:true}}>
  {sky?<meshBasicMaterial vertexColors color={tint} fog={false}/>:<meshStandardMaterial vertexColors color={tint} roughness={.88} side={DoubleSide}/>}
 </instancedMesh>
}

// Keep the high, procedural sky. A lower, slowly drifting cloud layer
// gives the silhouettes on the horizon volume when the camera turns.
const coastClouds=Array.from({length:11},(_,i)=>{
 const a=i*2.4,d=79+i%4*6
 return [Math.sin(a)*d,12+i%5*3.9,Math.cos(a)*d,a,[2.8+i%3,1.6,2.7]]
})
export function ManorClouds({time,weather}){
 const layer=useRef()
 useFrame(({camera},dt)=>{
  layer.current.position.copy(camera.position)
  layer.current.rotation.y+=dt*.004
 })
 const tint=time==='night'?'#29304a':time==='evening'?'#e8ad8b':weather==='sunny'?'#f9f6ed':'#a3b0bb'
 return <group ref={layer} userData={{noCameraCollision:true}}>
  <VoyageNature model="Cumulus" sky plants={coastClouds} tint={tint}/>
 </group>
}
