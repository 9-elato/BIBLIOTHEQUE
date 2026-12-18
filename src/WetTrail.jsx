import React,{useMemo,useRef,useSyncExternalStore} from 'react'
import {useFrame} from '@react-three/fiber'
import {Object3D} from 'three'
import {spaSnapshot,subscribeSpa} from './forestSpaState.js'
import {BASEMENT_HEIGHT} from './basementLayout.js'
import {DROP_COUNT,FOOT_COUNT,PRINT_LIFE,WET_TIME} from './wetTrail.js'

const floor=(x,z)=>z>=27?.044:z>=8.5&&z<20&&x<9?.039:.027
// Mould the wet pad, heel and toes on one small quad per stride.
const foot=`
 varying vec2 q;
 float oval(vec2 p,vec2 c,vec2 r){return 1.-smoothstep(.76,1.,length((p-c)/r));}
 void main(){
  float a=oval(q,vec2(.044,-.265),vec2(.238,.165));
  a=max(a,oval(q,vec2(.133,-.061),vec2(.148,.222)));
  a=max(a,oval(q,vec2(0.,.123),vec2(.349,.153)));
  for(int j=0;j<5;j++){
   float i=float(j);
   a=max(a,oval(q,vec2(-.273+i*.146,.363-i*i*.006),vec2(.107,.077)-vec2(.014,.008)*i));
  }
  gl_FragColor=vec4(.105,.184,.193,.68*a);
 }`
const vertex='varying vec2 q; void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}'
const inert={frustumCulled:false,raycast:()=>null,userData:{noCameraCollision:true}}
export default function WetTrail({trail}){
 const {effects,lightEffects}=useSyncExternalStore(subscribeSpa,spaSnapshot)
 const prints=useRef(),drops=useRef(),rings=useRef()
 const obj=useMemo(()=>new Object3D(),[])
 useFrame(()=>{
  if(!prints.current)return
  const time=trail.elapsed
  let count=0,falling=0,hits=0
  for(const p of trail.prints){
   const scale=Math.sqrt(Math.max(0,1-(time-p.born)/PRINT_LIFE)*(1-p.born/WET_TIME)*effects)
   obj.position.set(p.x,floor(p.x,p.z),p.z)
   obj.rotation.set(Math.PI/2,p.yaw,0,'YXZ')
   obj.scale.set(.267*scale*p.side,.363*scale,1)
   obj.updateMatrix()
   prints.current.setMatrixAt(count++,obj.matrix)
  }
  if(!lightEffects)for(const d of trail.drops){
   const t=time-d.born,h=d.h-4.9*t*t,r=.042*effects*(1-d.born/21)
   if(h>0){
    obj.position.set(d.x,h+.042,d.z)
    obj.rotation.set(0,0,0)
    obj.scale.set(r,r*(1.32+2.9*t),r)
    obj.updateMatrix()
    drops.current.setMatrixAt(falling++,obj.matrix)
   }else{
    const age=(t-Math.sqrt(d.h/4.9))/.38
    if(age>=1)continue
    obj.position.set(d.x,floor(d.x,d.z)+.004,d.z)
    obj.rotation.set(-Math.PI/2,0,0)
    obj.scale.setScalar((1+3*age)*r)
    obj.updateMatrix()
    rings.current.setMatrixAt(hits++,obj.matrix)
   }
  }
  for(const [mesh,n] of [[prints.current,count],[drops.current,falling],[rings.current,hits]]){
   mesh.visible=n>0;mesh.count=n
   if(n)mesh.instanceMatrix.needsUpdate=true
  }
 })
 if(!effects)return null
 return <group name="물에서 나온 뒤" position={[0,BASEMENT_HEIGHT,0]}>
  <instancedMesh {...inert} ref={prints} args={[null,null,FOOT_COUNT]}>
   <planeGeometry/><shaderMaterial side={2} transparent depthWrite={false} vertexShader={vertex} fragmentShader={foot}/>
  </instancedMesh>
  <instancedMesh {...inert} ref={drops} args={[null,null,DROP_COUNT]}>
   <sphereGeometry args={[1,8,6]}/><meshStandardMaterial color="#91e1ff" roughness={.08} emissive="#54869b" transparent opacity={.84} depthWrite={false}/>
  </instancedMesh>
  <instancedMesh {...inert} ref={rings} args={[null,null,DROP_COUNT]}>
   <ringGeometry args={[.78,1,14]}/><meshBasicMaterial color="#dfedef" transparent opacity={.69} depthWrite={false}/>
  </instancedMesh>
 </group>
}
