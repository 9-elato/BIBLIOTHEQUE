import {Color,Float32BufferAttribute,SphereGeometry,MathUtils} from 'three'
import React,{useMemo,useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import StaticBatch from '../StaticBatch.jsx'
import {Rock} from './Islands.jsx'
import {Ball,Box,Post,Ring,Rod,Sparkles} from './Workshop.jsx'

const series=(n,draw)=>Array.from({length:n},(_,i)=>draw(i))
function Rover(){
 return <group position={[-8.6,0,-3.5]} rotation={[0,1.08,0]}>
  <Box p={[0,.86,0]} s={[2.04,.78,3.23]} c="#e0c7a1"/>
  <Box p={[0,1.54,.51]} s={[1.88,1.16,1.94]} c="#e4dacc"/>
  <Box p={[0,1.67,.55]} s={[1.92,.55,1.97]} c="#293649"/>
  <Box p={[0,2.13,.5]} s={[2,.12,2.04]} c="#b97041"/>
  <Post p={[-.74,2.71,.23]} r={.032} h={1.15} c="#6a5854"/>
  <Ball p={[-.74,3.32,.23]} r={.085} m="lit" c="#ffc464"/>
  {[-1,1].map(side=><group key={side}>
   <Ball p={[side*.67,1,1.59]} r={.14} m="lit" c="#fff1bf"/>
   {[-1.12,0,1.12].map(z=><group key={z} position={[side*1.06,.47,z]} rotation={[0,0,1.57]}>
    <Post h={.48} r={.47} c="#403537"/><Post h={.51} r={.23} c="#c3976b"/>
   </group>)}
  </group>)}
 </group>
}
function Mars(){
 return <>
 <Rover/>
 <Ball p={[-14,13,-33]} r={2.4} c="#ffebbd" m="lit"/>
 <group position={[-3,0,-12]} rotation={[0,.38,0]}>
  <Post p={[0,1.28,0]} h={2.56} r={3.4} c="#dad4c3"/>
  <Ball p={[0,2.49,0]} r={3.41} s={[1,.37,1]} c="#f8ecce"/>
  {[.28,2.2,2.59].map(y=><Ring key={y} p={[0,y,0]} r={3.4} w={.095} c="#a24e24"/>)}
  <Post p={[0,1.33,3.3]} rot={[Math.PI/2,0,0]} h={.7} r={1.22} c="#b35d31"/>
  <Post p={[0,1.33,3.66]} rot={[Math.PI/2,0,0]} h={.1} r={.95} c="#455569"/>
  <Ring p={[0,1.33,3.74]} rot={[0,0,0]} r={.67} w={.039} c="#ffe6ac" m="lit"/>
  <Post p={[-1.73,3.9,0]} h={4.2} r={.055} c="#554d49"/>
  <Ball p={[-1.73,6,0]} r={.127} c="#ff9764" m="lit"/>
 </group>
 {series(4,i=><group key={i} position={[8+i*1.04,0,-4.8+i*3.25]} rotation={[0,-1.12,0]}>
  <Post p={[0,.84,0]} r={.096} h={1.7} c="#6b5a52"/>
  <group position={[0,1.77,0]} rotation={[-.86,0,0]}>
   <Box s={[3,1.89,.08]} c="#253553"/>
   {series(7,k=><Box key={k} p={[k*.49-1.47,0,.052]} s={[.023,1.85,.02]} c="#97afca"/>)}
   {series(5,k=><Box key={k} p={[0,k*.46-.92,.052]} s={[2.98,.023,.02]} c="#97afca"/>)}
  </group>
 </group>)}
 <group position={[4.7,0,-9.4]} rotation={[0,-.37,0]}>
  <Box p={[0,.26,0]} s={[4.42,.52,2.25]} c="#754437"/>
  {series(6,i=><Ring key={i} p={[i*.88-2.2,.54,0]} r={1.14} w={.044} rot={[0,Math.PI/2,0]} c="#efe0b9" arc={Math.PI}/>)}
  {series(18,i=><group key={i} position={[(i%6)*.7-1.77,.65,Math.floor(i/6)*.6-.6]}>
   <Ball r={.29} s={[1,.74,.91]} c="#788542"/><Ball p={[.12,.13,0]} r={.22} c="#a1b965"/>
  </group>)}
 </group>
 </>
}

// Paint land, ice and cloud bands on the sphere itself. Sampling in
// model space keeps the colour continuous across the longitude seam.
function Earth(){
 const globe=useMemo(()=>{
  const sphere=new SphereGeometry(4,96,64)
  const positions=sphere.attributes.normal,colors=[]
  const sea=new Color('#2365ad'),land=new Color('#6aaa90'),cloud=new Color('#f3fcff'),pixel=new Color()
  const {sin,cos}=Math
  for(let i=0;i<positions.count;i++){
   const x=positions.getX(i),y=positions.getY(i),z=positions.getZ(i)
   const ridges=sin(5*x+2*y+sin(4*z))*cos(6*y+sin(7*x))+.24*cos(14*x+12*z)*sin(16*y)+.11*sin(32*(y+x))
   const wisps=sin(19*y+2.8*sin(x*4+2*z)+sin(21*x+y))+.33*sin(41*(x+y))+.34*cos(26*x-15*y)
   pixel.copy(sea).lerp(land,MathUtils.smoothstep(ridges,.12,.31))
   pixel.lerp(cloud,Math.max(MathUtils.smoothstep(Math.abs(y),.78,.93),MathUtils.smoothstep(wisps,.62,1.52)*.86))
   pixel.multiplyScalar(.24+.84*MathUtils.smoothstep(y-x*.63+z*.67,-.27,.42))
   colors.push(pixel.r,pixel.g,pixel.b)
  }
  sphere.setAttribute('color',new Float32BufferAttribute(colors,3))
  return sphere
 },[])
 return <mesh geometry={globe} position={[-6,8,-24]} rotation={[.2,0,.31]}><meshBasicMaterial vertexColors/></mesh>
}

function Artemis(){
 return <>
 {series(5,i=><group key={i} rotation={[0,(i-2)*.66,0]}>
  <group position={[0,0,-13]} scale={i===2?1.24:.89}>
   <Post p={[0,.5,0]} r={3.47} h={1} c="#686374"/>
   <Ball p={[0,.96,0]} r={3.34} c="#6e8fa7"/>
   {[0,.36,.72,1.08].map(a=><Ring key={a} p={[0,1+3.34*Math.sin(a),0]} r={3.34*Math.cos(a)} w={.066} c="#e5ddd1"/>)}
   {series(10,k=><Ring key={k} p={[0,1,0]} r={3.35} w={.044} arc={Math.PI} rot={[0,k*.314,0]} c="#c9c6b9"/>)}
   {series(24,k=><group key={k} rotation={[0,k*.262,0]}><Box p={[0,.56,3.48]} s={[.59,.31,.1]} m="lit" c={k%3?'#ffd894':'#b3f1ff'}/></group>)}
  </group>
  {i<4&&<Rod a={[0,.62,-13]} b={[-8,.62,-10.27]} r={.66} c="#d6cfd2"/>}
 </group>)}
 {series(10,i=><group key={i} rotation={[0,i*2.4,0]}>
  <group position={[0,0,5+i%3]} scale={.47+i%4*.14}>
   <Post p={[0,.002,0]} h={.015} r={.89} n={28} c="#807f8b"/>
   <Ring p={[0,-.086,0]} r={.98} w={.16} c="#bebac0"/>
  </group>
 </group>)}
 </>
}

function Erid(){
 const pulses=useRef()
 useFrame(({clock})=>pulses.current.children.forEach((ring,i)=>{
  const phase=(clock.elapsedTime*.29+i/3)%1
  ring.scale.setScalar(.6+phase*7)
  ring.material.opacity=Math.sin(phase*Math.PI)*.67
 }))
 return <>
 <pointLight position={[0,1.85,-3]} color="#ffbc66" intensity={24} distance={13}/>
 <pointLight position={[-3,4,-7]} color="#cb9675" intensity={83} distance={17}/>
 <pointLight position={[6,2,-4]} color="#b896e9" intensity={49} distance={15}/>
 <group ref={pulses} position={[0,.047,-3]}>
 {series(3,i=><mesh key={i} rotation={[-Math.PI/2,0,0]}>
  <ringGeometry args={[.987,1,84]}/><meshBasicMaterial color="#ffce77" transparent depthWrite={false}/>
 </mesh>)}
 </group>
 <StaticBatch>
 {series(40,i=><group key={i} rotation={[0,i*2.4,0]}>
  <group position={[0,0,9+i%5*2.4]} rotation={[Math.sin(i)*.15,0,0]}>
   <Post p={[0,1,0]} h={5+i%9*1.8} r={.42+i%3*.34} b={2.1} n={6} c={i%2?'#423440':'#54404a'}/>
   {[0,1,2].map(k=><Ring key={k} p={[0,1.24+k*.27,0]} r={1.23+i%3*.17} w={.039} m="lit" c={k===2?'#ffc783':'#ac7445'}/>)}
   <Post p={[0,3.55+i%9*.9,0]} h={.12} r={.49+i%3*.34} n={6} m="lit" c="#e6a965"/>
   <Post p={[0,4.3+i%9*.9,0]} h={1.4} r={.01} b={.47+i%3*.34} n={6} c="#866151"/>
  </group>
 </group>)}
 </StaticBatch>
 </>
}

export default function Planets({realm}){
 const mars=realm==='luna',moon=realm==='rings'
 const ground=mars?'#b96542':moon?'#acaab2':'#493948',ridge=mars?'#913f28':moon?'#7b7985':'#342c3f'
 return <>
 <StaticBatch revision={realm}>
  <Post p={[0,-.5,0]} r={47} h={1} n={64} c={ground} m="stone"/>
  {series(38,i=><group key={i} rotation={[0,i*2.4,0]}>
   <Rock p={[0,-1,24+i%6*3]} rot={[i*.33,i,.23]} s={[9,3+i%7*.78,6]} c={i%2?ridge:ground}/>
   <Rock p={[0,-.21,7.95+i%3*.51]} s={[.3+i%5*.11,.28+i%5*.18,.51]} c={i%2?ridge:ground}/>
   {series(5,j=><Rock key={j} p={[Math.sin(i*j)*2.3,-.036,1.4+(j*3+i*7)%11]} rot={[i,j,i+j]} s={[.05+j*.041,.064,.12]} c={i%2?ridge:ground}/>)}
   <Rock p={[0,-.058,2+i%6]} s={[.12,.09,.14]} c={ridge}/>
  </group>)}
  {mars&&<Mars/>}{moon&&<Artemis/>}
 </StaticBatch>
 {moon&&<Earth/>}
 {!moon&&!mars&&<Erid/>}
 <Sparkles p={[0,1.3,-2]} span={[13,3,13]} color={moon?'#e3ffff':'#ffd69d'}/>
 </>
}
