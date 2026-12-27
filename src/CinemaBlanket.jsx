import React,{useEffect,useMemo,useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import {Matrix4,MathUtils} from 'three'
import {upholstery} from './cafeUpholstery.js'
import {blanketProfile,BLANKETS} from './blanketStyles.js'
import {fitCinemaBlanket} from './cinemaBlanket.js'
import {cinemaSnackMotion} from './cinemaActions.js'
export default function CinemaBlanket({model,character,pose,enabled}){
 const mesh=useRef(),geometry=useRef(),fittedProfile=useRef(),fittedModel=useRef(),opacity=useRef(0),inverse=useMemo(()=>new Matrix4(),[])
 const folds=useRef(null),lap=useRef(null)
 const material=useMemo(()=>{const m=upholstery('#815060','knit').clone();m.transparent=true;return m},[])
 useEffect(()=>()=>{geometry.current?.dispose();material.dispose()},[material])
 useFrame((_,dt)=>{
  if(!mesh.current)return
  const p=pose.current,active=p.seatId&&(p.cinema?enabled:p.blanket)&&!p.bathing&&!p.transport&&!p.climbing&&(p.amount||0)>.985
  const profile=active?blanketProfile(p.seatId):null
  if(active&&(!geometry.current||fittedProfile.current!==profile||fittedModel.current!==model)){
   mesh.current.parent.updateWorldMatrix(true,false)
   inverse.copy(mesh.current.parent.matrixWorld).invert()
   geometry.current?.dispose();folds.current=lap.current=null
   geometry.current=fitCinemaBlanket(model,inverse,character,profile)
   mesh.current.geometry=geometry.current;fittedProfile.current=profile;fittedModel.current=model
   const {color,weave}=BLANKETS[profile]
   material.copy(upholstery(color,weave));material.transparent=true;material.needsUpdate=true
  }
  const sleeping=profile!=='bookbar'&&profile!=='cinema'&&(profile==='bed'||p.recline>.44||folds.current?.source===geometry.current)
  if(active&&(profile==='cinema'||sleeping)){
   if(folds.current?.source!==geometry.current){
    mesh.current.parent.updateWorldMatrix(true,false)
    inverse.copy(mesh.current.parent.matrixWorld).invert()
    const lower=fitCinemaBlanket(model,inverse,character,sleeping?'lying':'cinema-snack',profile)
    folds.current={source:geometry.current,rest:geometry.current.attributes.position.array.slice(),lower:lower.attributes.position.array.slice(),blend:-1};lower.dispose()
   }
   const f=folds.current,blend=sleeping?MathUtils.smoothstep(p.recline||0,.44,Math.PI/2):cinemaSnackMotion(p.snack).upright
   if(Math.abs(f.blend-blend)>1e-5){
    const attr=geometry.current.attributes.position
    for(let i=0;i<attr.array.length;i++)attr.array[i]=f.rest[i]+(f.lower[i]-f.rest[i])*blend
    attr.needsUpdate=true;geometry.current.computeVertexNormals();geometry.current.computeBoundingSphere();f.blend=blend
   }
  }
  // Only gather the fabric above the knees. The fitted toe clearance and
  // bottom hem must stay exactly in place while both paws are busy.
  const eating=active&&p.winter?.kind==='orange'
  if(eating||lap.current){
   const attr=geometry.current.attributes.position
   const f=lap.current??={rest:attr.array.slice(),amount:0}
   const amount=MathUtils.damp(f.amount,eating?1:0,14,dt)
   const blend=!active||amount<.001&&!eating?0:amount>.999?1:amount
   if(blend!==f.amount){
    for(let i=1;i<f.rest.length;i+=3){
     const fold=Math.max(0,f.rest[i]-.3)*blend
     attr.array[i]=f.rest[i]-.62*fold
     attr.array[i+1]=f.rest[i+1]+.22*fold
    }
    f.amount=blend
    // The double-sided cloth shares smooth normals across split triangles.
    // Keep them intact through the tuck and the return to the resting pose.
    attr.needsUpdate=true
   }
   if(!blend)lap.current=null
  }
  opacity.current=MathUtils.damp(opacity.current,active?1:0,12,dt);material.opacity=opacity.current;mesh.current.visible=!!geometry.current&&opacity.current>.01
 },-.5)
 return <mesh ref={mesh} visible={false} material={material} receiveShadow userData={{noCameraCollision:true}}/>
}
