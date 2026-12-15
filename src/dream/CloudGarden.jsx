import React,{useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import StaticBatch from '../StaticBatch.jsx'
import {Land} from './Islands.jsx'
import {FlowerPot,Tree} from './Garden.jsx'
import {Ball,Ring,Post,Sparkles} from './Workshop.jsx'

function Flutter({i}){
 const root=useRef(),bird=i<3
 useFrame(({clock})=>{
  const t=clock.elapsedTime,a=t*(bird?.39:.24)+i*2.4,r=bird?8:3.5+Math.sin(t+i)*1.8
  root.current.position.set(r*Math.sin(a),(bird?5:1.3)+.62*Math.cos(t*1.6+i),r*Math.cos(a))
  root.current.rotation.y=a+1.57
  root.current.children.forEach((wing,n)=>wing.rotation.z=(n?1:-1)*(.48+.65*Math.sin(t*(bird?5:13)+i)))
 })
 return <group ref={root} scale={bird?.31:.11}>{[-1,1].map(k=><group key={k}>
 <Ball p={[k*.61,0,0]} r={1} s={[.68,.071,bird?.32:.61]} c={bird?'#fdf5e0':i%2?'#c7acff':'#ffcca2'} m="lit"/>
 </group>)}</group>
}
export default function CloudGarden({season,weather}){
 return <>
 <StaticBatch revision={season+weather}>
 <Land r={8} c="#8cab7f"/>
 <Ring p={[0,.018,0]} r={2.97} w={.045} c="#f4dca8"/>
 {[-1,1].map(k=><group key={k}>
 <Tree p={[k*5.47,0,-3.36]} scale={1.33} season={season} weather={weather}/>
 {Array.from({length:18},(_,i)=><group key={i} rotation={[0,k*(.26+i*.154),0]}>
 <FlowerPot p={[0,0,6.94]} scale={1.16} season={season} weather={weather} i={i}/>
 {i%3===0&&<><Post p={[0,1.45,7.51]} h={2.94} r={.117} c="#e6d9ba"/><Ball p={[0,3,7.51]} r={.18} c="#fff6ca" m="lit"/></>}
 </group>)}
 </group>)}
 </StaticBatch>
 {Array.from({length:11},(_,i)=><Flutter key={i} i={i}/>)}
 <Sparkles p={[0,1.42,0]} span={[12,2.7,12]} count={116}/>
 </>
}
