import React,{useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import StaticBatch from '../StaticBatch.jsx'
import {Dragon} from './Guardians.jsx'
import {Land,Rock} from './Islands.jsx'
import {Waterfall,Tree} from './Garden.jsx'
import {SKY_LEVEL} from './atlas.js'
import {Ball,Post,Ring,Star,Sparkles,gold} from './Workshop.jsx'

function CirclingDragon({ride}){
 const pivot=useRef()
 useFrame(({clock,camera})=>{
  const t=clock.elapsedTime,a=t*.17,y=18+Math.sin(t*.72)*1.65
  pivot.current.rotation.y=a
  pivot.current.position.y=y
  // A fixed saddle view tracks the animated dragon. Keep the walking pose
  // parked by the keeper, ready for the visitor to step down at any time.
  if(ride){
   const point=(x,z)=>[-x*Math.cos(a)+z*Math.sin(a),x*Math.sin(a)+z*Math.cos(a)]
   const [x,z]=point(18,-2.1),[u,v]=point(11,10)
   camera.position.set(x,SKY_LEVEL+y+6.44+Math.sin(t*.89)*.42,z)
   camera.lookAt(u,SKY_LEVEL+y-2.35,v)
  }
 })
 return <group ref={pivot}><group position={[-18,0,0]} rotation={[.17,0,-.27]}><Dragon flying/></group></group>
}
export default function Valley({season,weather,dragonFlight}){
 return <>
 <StaticBatch revision={season+weather}>
 <Land r={13} c="#52665d"/>
 {Array.from({length:33},(_,i)=><group key={i} rotation={[0,.29+i*.18,0]}>
 <Rock p={[0,2.1,14.6]} s={[3.2,4+i%5*1.6,2.9]} c={i%2?'#485664':'#544e62'}/>
 <Post p={[0,4,17.6]} h={11+i%6*2.1} b={4.6} r={1} n={7} c="#394452"/>
 {i%2===0&&<Tree p={[0,.08,11.32]} season={season} weather={weather} green scale={1.34}/>}
 </group>)}
 {[-1,1].map(k=><group key={k}>
 <Post p={[k*5.82,2.38,-3.6]} r={.41} b={.54} h={4.76} n={10} c="#515463"/>
 {[.26,4.29].map(h=><Post key={h} p={[k*5.82,h,-3.6]} r={.639} b={.68} h={.25} n={10} c="#898073"/>)}
 <Ring p={[k*5.82,2.56,-3.07]} r={.32} w={.023} rot={[0,0,0]} c={gold}/>
 <Star p={[k*5.82,2.56,-3.05]} r={.22}/>
 {[0,1,2].map(i=><Post key={i} p={[k*(3.23+i*.49),.56,-8.12+i*.22]} r={.013} b={.46} h={1.7+i*.42} rot={[0,0,k*(i-1)*.31]} n={5} c="#9281e8" m="lit"/>)}
 <Rock p={[k*7.36,2,-6.97]} s={[2.7,5.92,4]} c="#383648"/>
 {Array.from({length:8},(_,i)=><Post key={i} p={[k*(2.15+i*.52),5.32,-4.56+Math.cos(i)]} h={1.45+i%4*.51} r={.48} b={.04} n={6} c="#555563"/>)}
 </group>)}
 <Rock p={[0,6.79,-8.18]} s={[10,2.4,5.9]} c="#454453"/>
 <Ball p={[-8.43,0,.41]} r={1} s={[3.62,.12,4.78]} c="#418588"/>
 {Array.from({length:16},(_,i)=><Rock key={i} p={[Math.sin(i*1.3)*.41,-.023,9.26-.86*i]} s={[1.45,.09,.55]} c={i%2?'#8d887e':'#777875'}/>)}
 </StaticBatch>
 <Waterfall p={[-10.79,6.7,.36]} h={6.7}/>
 <CirclingDragon ride={dragonFlight}/>
 <pointLight position={[2,3,-5]} intensity={36} distance={11} color="#ffa75b"/>
 <Sparkles p={[0,2.17,-6.31]} span={[10,4.2,5]} count={100} color="#ffa969"/>
 </>
}
