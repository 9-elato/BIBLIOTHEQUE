import React,{useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import {Box,Ring,Post,Star,Shelf,wood,gold} from './Workshop.jsx'
import StaticBatch from '../StaticBatch.jsx'

export function Dome({open,r}){
 const halves=useRef()
 useFrame((_,dt)=>halves.current.children.forEach((o,i)=>{o.position.x+=((i?1:-1)*(open?r*.63:0)-o.position.x)*(1-Math.exp(-dt*2.6))}))
 return <group ref={halves} position={[0,r*.8,0]}>
 {[0,1].map(i=><group key={i} rotation={[0,i*Math.PI+Math.PI/2,0]}>
 <mesh><sphereGeometry args={[r,24,14,0,Math.PI,0,Math.PI/2]}/><meshStandardMaterial side={2} transparent opacity={.19} depthWrite={false} color="#7079b9"/></mesh>
 {[0,.78,1.57,2.36,3.14].map(angle=><group key={angle} rotation={[0,angle,0]}><Ring r={r} w={.042} rot={[0,0,0]} arc={Math.PI/2}/></group>)}
 </group>)}</group>
}
export default function Tower({realm,state}){
 const dome=realm==='dome',lab=realm==='lab',summit=realm==='summit',r=dome?3.7:6.6,h=r*.8
 return <>
 <StaticBatch revision={realm}>
 <Post p={[0,-.14,0]} r={r+.45} h={.28} c={dome?'#87644d':'#56433c'} m="wood" n={48}/>
 <Post p={[0,.02,0]} r={r*.61} h={.04} n={48} c={lab?'#405450':'#50394c'} m="velvet"/>
 {[.57,.593,.85].map(q=><Ring key={q} p={[0,.046,0]} r={r*q} w={.016}/>)}
 {Array.from({length:24},(_,i)=>{
 const door=(i===0||i===12)&&!dome,window=dome||i%3===0,angle=i*Math.PI/12,w=2*r*Math.tan(Math.PI/24)
 return <group key={i} rotation={[0,angle,0]}><group position={[0,0,r]}>
 <Box p={[-w/2,h/2,0]} s={[.115,h,.27]} c={gold}/>
 {!door&&<Box p={[0,.42,0]} s={[w+.02,.84,.26]} c="#705554"/>}
 {window&&!door?<><Box p={[0,(h+.82)/2,0]} s={[w,h-.84,.056]} c={dome?'#799fc2':i%2?'#583d8e':'#364e91'} m="glass"/>
 <Box p={[0,h/2,-.04]} s={[.036,h,.05]} c={gold}/><Ring p={[0,h*.73,-.09]} rot={[0,0,0]} r={w*.34} w={.021}/><Star p={[0,h*.73,-.13]} r={w*.145}/>
 </>:<Box p={[0,h/2,.07]} s={[w+.033,h,.21]} c={i%2?'#635657':'#786569'} m="stone"/>}
 </group></group>})}
 <Ring p={[0,h,0]} r={r} w={.147} c={gold}/>
 {!dome&&!summit&&<><Post p={[0,h+.12,0]} r={r+.2} h={.25} c={wood} m="wood" n={32}/>
 {[.75,2.04,3.95,5.17].map(t=><group key={t} rotation={[0,t,0]}>
 <Shelf p={[0,0,5.94]} rot={[0,Math.PI,0]} width={2.79} rows={lab?4:7} potions={lab}/>
 </group>)}</>}
 </StaticBatch>
 {(summit||dome)&&<Dome r={r} open={summit&&state.openDome}/>}
 {[-1,1].map(k=><pointLight key={k} position={[k*r*.46,2.83,0]} intensity={dome?6:15} distance={10} color={k>0?'#ffd497':'#c9b7ff'}/>)}
 </>
}
