import React,{useLayoutEffect,useMemo,useRef} from 'react'
import {Color,Object3D} from 'three'

// A single draw call for the lobes of the popped kernels or condensation on the cup.
function Details({bubbles=false}){
 const ref=useRef()
 const count=bubbles?26:126
 useLayoutEffect(()=>{
  const o=new Object3D(),mesh=ref.current
  for(let i=0;i<count;i++){
   const k=Math.floor(i/3),t=(bubbles?i:k)*2.4
   const y=.04+(i*17%29)*.01,r=bubbles?.084+.046*y:Math.sqrt(k/42)*.154
   o.position.set(Math.cos(t)*r,bubbles?y:.176+.046*(1-k/42),Math.sin(t)*r)
   if(!bubbles){o.position.x+=Math.cos(i*2.1)*.013;o.position.y+=.009*(i%3);o.position.z+=Math.sin(i*2.1)*.014}
   o.rotation.set(i*.8,t,i)
   const size=bubbles?.0025+i%4*.001:.021+(i%5)*.0015
   o.scale.set(size,size*1.12,size*.92)
   o.updateMatrix()
   mesh.setMatrixAt(i,o.matrix)
   mesh.setColorAt(i,new Color(bubbles?'#f6c785':['#fff3ce','#ffe5a0','#ffefc1','#fff7df'][i%4]))
  }
  mesh.instanceMatrix.needsUpdate=true
  mesh.instanceColor.needsUpdate=true
 },[bubbles,count])
 return <instancedMesh ref={ref} args={[null,null,count]}><sphereGeometry args={[1,8,6]}/><meshStandardMaterial roughness={bubbles?.16:.88}/></instancedMesh>
}
export function PopcornTub(){
 const stripes=useMemo(()=>Array.from({length:12},(_,i)=>i*Math.PI/6),[])
 return <>
  <mesh><cylinderGeometry args={[.18,.13,.35,48]}/><meshStandardMaterial color="#fff2d7"/></mesh>
  {stripes.map(t=><mesh key={t}><cylinderGeometry args={[.181,.131,.347,3,1,true,t,Math.PI/12]}/><meshStandardMaterial color="#a82a24"/></mesh>)}
  {[-1,1].map(s=><mesh key={s} position={[0,.173*s,0]} rotation={[Math.PI/2,0,0]}><torusGeometry args={[.155+s*.025,.008,6,40]}/><meshStandardMaterial color="#fff2d7"/></mesh>)}
  <mesh position={[0,.006,0]}><cylinderGeometry args={[.165,.153,.08,48,1,true]}/><meshStandardMaterial color="#812127"/></mesh>
  <Details/>
 </>
}
export function SodaLid(){
 return <>
  <mesh position={[0,.381,0]}><cylinderGeometry args={[.102,.112,.017,32]}/><meshStandardMaterial color="#fff1da" roughness={.32}/></mesh>
  <mesh position={[0,.394,0]}><cylinderGeometry args={[.079,.094,.011,32]}/><meshStandardMaterial color="#d7c7af"/></mesh>
  <mesh position={[0,.20,0]}><cylinderGeometry args={[.099,.093,.09,32,1,true]}/><meshStandardMaterial color="#a02220"/></mesh>
  {[.16,.24].map(y=><mesh key={y} position={[0,y,0]} rotation={[Math.PI/2,0,0]}><torusGeometry args={[.084+y*.062,.003,6,28]}/><meshStandardMaterial color="#fff2df"/></mesh>)}
  <Details bubbles/>
 </>
}
