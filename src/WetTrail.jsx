import React,{useMemo,useRef,useSyncExternalStore} from 'react'
import {useFrame} from '@react-three/fiber'
import {Object3D} from 'three'
import {spaSnapshot,subscribeSpa} from './forestSpaState.js'
import {BASEMENT_HEIGHT} from './basementLayout.js'
import {DROP_COUNT,FOOT_COUNT,PRINT_LIFE,WET_TIME} from './wetTrail.js'

const floor=(x,z)=>z>=27 ? .044:z>=8.5&&z<20&&x<9 ? .039:.027
// One draw for damp hems, four-toed paws and long rabbit soles.
const foot=`
 varying vec2 q; varying float kind;
 float oval(vec2 p,vec2 c,vec2 r){return 1.-smoothstep(.76,1.,length((p-c)/r));}
 void main(){
  float a=0.;
  float shape=floor(kind+.5);
  if(kind<1.5){
   vec2 p=q;
   p.y+=.064*cos(20.*q.x+kind*2.);
   a=oval(p,vec2(0.,-.022),vec2(.436,.22));
   if(kind>.5)a*=1.-oval(p,vec2(-.07,.107),vec2(.374,.196));
   a=max(a,oval(q,vec2(.22,-.372),vec2(.043,.065)));
  }else if(kind>5.5){
   float r=kind>6.5 ? .258:.217;
   a=oval(q,vec2(.022,-.128),vec2(r,.332));
   a=max(a,oval(q,vec2(.0,.132),vec2(r+.076,.165)));
   for(int j=0;j<4;j++){
    float x=float(j)-1.5;
    a=max(a,oval(q,vec2(.17*x,.345-.026*x*x),vec2(.082,.104)));
   }
  }else{
   bool dog=kind>3.5;
   float w=shape==4. ? .138:shape==3. ? .107:.119;
   a=oval(q,vec2(0.,-.145),vec2(dog ? .264:.212,.183));
   for(int j=0;j<4;j++){
    float x=float(j)-1.5;
    vec2 c=vec2((dog ? .212:.201)*x,.298-(shape==5. ? .096:.078)*x*x);
    a=max(a,oval(q,c,vec2(w,dog ? .141:.122)));
    if(abs(x)>1.)a=max(a,oval(q,vec2(x*.093,-.246),vec2(w,.104)));
    if(shape==5.||shape==2.)a=max(a,oval(q,c+vec2(-x*.022,.159),vec2(.026,.042)));
   }
  }
  gl_FragColor=vec4(.105,.184,.193,.68*a);
 }`
const vertex='attribute float footprint; varying float kind; varying vec2 q; void main(){kind=footprint;q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}'
const inert={frustumCulled:false,raycast:()=>null,userData:{noCameraCollision:true}}
export default function WetTrail({trail}){
 const {effects,lightEffects}=useSyncExternalStore(subscribeSpa,spaSnapshot)
 const prints=useRef(),drops=useRef(),rings=useRef()
 const obj=useMemo(()=>new Object3D(),[])
 const shapes=useMemo(()=>new Float32Array(FOOT_COUNT),[])
 useFrame(()=>{
  if(!prints.current)return
  const time=trail.elapsed
  let count=0,falling=0,hits=0
  for(const p of trail.prints){
   const scale=Math.sqrt(Math.max(0,1-(time-p.born)/PRINT_LIFE)*(1-p.born/WET_TIME)*effects)
   obj.position.set(p.x,floor(p.x,p.z),p.z)
   obj.rotation.set(Math.PI/2,p.yaw,0,'YXZ')
   obj.scale.set(p.foot.width*scale*p.side,p.foot.length*scale,1)
   shapes[count]=p.foot.shape
   obj.updateMatrix()
   prints.current.setMatrixAt(count++,obj.matrix)
  }
  if(count)prints.current.geometry.attributes.footprint.needsUpdate=true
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
   <planeGeometry><instancedBufferAttribute attach="attributes-footprint" args={[shapes,1]}/></planeGeometry>
   <shaderMaterial side={2} transparent depthWrite={false} vertexShader={vertex} fragmentShader={foot}/>
  </instancedMesh>
  <instancedMesh {...inert} ref={drops} args={[null,null,DROP_COUNT]}>
   <sphereGeometry args={[1,8,6]}/><meshStandardMaterial color="#91e1ff" roughness={.08} emissive="#54869b" transparent opacity={.84} depthWrite={false}/>
  </instancedMesh>
  <instancedMesh {...inert} ref={rings} args={[null,null,DROP_COUNT]}>
   <ringGeometry args={[.78,1,14]}/><meshBasicMaterial color="#dfedef" transparent opacity={.69} depthWrite={false}/>
  </instancedMesh>
 </group>
}
