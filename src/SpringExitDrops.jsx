import React,{useMemo,useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import {Matrix4,Object3D,Vector3} from 'three'
import BlenderPropGeometry from './BlenderPropGeometry.jsx'
import {springVisit,SPRING_DROP_TIMES,springDropFrame} from './springRest.js'
// Twelve one-shot drops; emitted positions stay in world space as the visitor walks.
export default function SpringExitDrops({player}){
 const mesh=useRef(),visit=useRef(null),particles=useMemo(()=>SPRING_DROP_TIMES.map(()=>({origin:new Vector3(),emitted:false})),[])
 const scratch=useMemo(()=>({inverse:new Matrix4(),point:new Vector3(),dummy:new Object3D()}),[])
 useFrame(()=>{
  const m=mesh.current,p=player?.current,started=springVisit.dryStarted
  if(!m)return
  const elapsed=started===null?-1:(Date.now()-started)/1000
  m.visible=Boolean(p&&p.level<0&&elapsed>=0&&elapsed<3.8)
  if(!m.visible)return
  if(visit.current!==started){visit.current=started;particles.forEach(a=>a.emitted=false)}
  m.updateWorldMatrix(true,false);scratch.inverse.copy(m.matrixWorld).invert()
  particles.forEach((a,i)=>{
   const age=elapsed-SPRING_DROP_TIMES[i],frame=springDropFrame(age)
   if(age>=0&&!a.emitted){scratch.point.set(Math.sin(i*2.4)*.28,.48+(i%3)*.14,Math.cos(i*2.4)*.23);a.origin.copy(scratch.point).applyMatrix4(m.matrixWorld);a.emitted=true}
   scratch.point.copy(a.origin);scratch.point.y-=frame.fall
   const visible=frame.visible&&scratch.point.y>p.level+.02
   scratch.dummy.position.copy(scratch.point.applyMatrix4(scratch.inverse));const size=visible?.012*(frame.opacity/.48):0
   scratch.dummy.scale.set(size,size*1.8,size);scratch.dummy.updateMatrix();m.setMatrixAt(i,scratch.dummy.matrix)
  });m.instanceMatrix.needsUpdate=true
 })
 return <instancedMesh ref={mesh} args={[null,null,SPRING_DROP_TIMES.length]} visible={false} frustumCulled={false} userData={{noCameraCollision:true}}><BlenderPropGeometry kind="sphere" args={[1,8,6]}/><meshBasicMaterial color="#c2ddd8" transparent opacity={.48} depthWrite={false}/></instancedMesh>
}
