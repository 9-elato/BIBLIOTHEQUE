import React from 'react'
import * as THREE from 'three'
import {Box,Tube} from './AlleyPrimitives.jsx'
import {shopFixtures} from './villageLayout.js'

function BayWindow({shop:s}){
 const x=-(s.w+(s.kind==='pub'?3:1.9))/4,z=s.d/2,width=(s.w-1.9)/2-.12,forward=.42,frontWidth=width-.55
 return <group name="projecting-display-window" position={[x,0,z]}>
  {[.84,2.82].map(y=><Box key={y} p={[0,y,forward/2]} s={[width+.12,.12,forward+.4]} c={s.trim}/>)}
  <mesh position={[0,1.82,forward]}><planeGeometry args={[frontWidth,1.9]}/><meshPhysicalMaterial color="#ddd8d0" transparent opacity={.09} roughness={.13} side={THREE.DoubleSide} depthWrite={false}/></mesh>
  {[-1,0,1].map(a=><Box key={a} p={[a*frontWidth/2,1.82,forward]} s={[.065,1.98,.09]} c={s.trim}/>)}
  <Box p={[0,1.85,forward]} s={[frontWidth,.055,.08]} c={s.kind==='candy'?s.gold:s.trim}/>
  {[-1,1].map(a=><group key={a}><Box p={[a*(width+frontWidth)/4,1.82,forward/2]} s={[.06,2.0,Math.hypot(.275,forward)]} rot={[0,a*Math.atan2(.275,forward),0]} c={s.trim}/><Box p={[a*width/2,1.82,0]} s={[.07,2,.1]} c={s.trim}/></group>)}
 </group>
}
export default function AlleyArchitecture({shop:s,snow=false}){
 const pub=s.kind==='pub',minimal=s.kind==='pottery',front=s.d/2,hearth=shopFixtures(s).find(f=>['fireplace','kiln','oven'].includes(f.type))
 const flueX=hearth?hearth.x+(pub?hearth.w*.25:0):0,flueZ=hearth?hearth.z-(pub?0:hearth.d*.25):0,roofY=s.height+1.1*(1-Math.abs(flueX)/(s.w/2))
 return <group name={'shop-architecture-'+s.kind}>
  {hearth&&<group name="shop-chimney" position={[flueX,roofY,flueZ]}><Box p={[0,.6,0]} s={[.65,1.2,.7]} c={pub?'#936e58':s.wall} finish="plaster"/><Box p={[0,1.23,0]} s={[.8,.12,.85]} c={snow?'#edf1ec':s.roof}/></group>}
  {s.kind==='candy'?Array.from({length:8},(_,i)=>Array.from({length:8},(_,j)=><Box key={i+':'+j} p={[-3.5+i,.008,-3.5+j]} s={[.985,.016,.985]} c={(i+j)%2?'#b99cb6':'#5a4c62'} finish="plaster"/>)):Array.from({length:Math.floor(s.d/.52)},(_,i)=><Box key={i} p={[0,.006,-front+.28+i*.52]} s={[s.w-.24,.012,.013]} c={minimal?'#b8b1a6':'#6f6253'} finish="none"/>)}
  {[-1,1].map(a=><group key={a}><Box p={[a*(s.w/2-.13),.38,0]} s={[.065,.76,s.d-.25]} c={minimal?s.wall:s.trim}/><Box p={[a*(s.w/2-.18),.79,0]} s={[.10,.055,s.d-.25]} c={minimal?s.trim:s.accent}/><Box p={[a*(s.w/2-.15),s.height-.20,0]} s={[.14,.18,s.d-.2]} c={s.trim}/></group>)}
  {[-front+.65,0,front-.65].map(z=><Box key={z} p={[0,s.height-.13,z]} s={[s.w-.2,.2,.15]} c={s.trim}/>)}
  {!pub&&<Box p={[0,.28,-front+.13]} s={[s.w-.23,.56,.07]} c={minimal?s.wall:s.trim}/>}
  {['gifts','candy'].includes(s.kind)&&<BayWindow shop={s}/>}
  {[-1,1].map(a=><Box key={'cornice'+a} p={[0,s.height-.04,a*(front+.08)]} s={[s.w+.28,.14,.22]} c={s.trim}/>)}
  {!minimal&&Array.from({length:Math.floor(s.w/.65)},(_,i)=>-s.w/2+.35+i*.65).filter(x=>Math.abs(x)>(pub?1.65:1.07)).map(x=><Box key={x} p={[x,.46,front+.12]} s={[.035,.63,.035]} c={s.kind==='candy'?s.accent:s.trim}/>)}
  {s.kind==='candy'&&[-1,1].map(a=><group key={a}><Tube p={[a*(s.w/2-.18),2.15,front+.16]} r={.06} h={3.8} c={s.trim}/>{[.6,1.2,1.8,2.4,3].map((y,i)=><Box key={y} p={[a*(s.w/2-.18),y,front+.2]} s={[.13,.15,.06]} c={i%2?s.accent:s.pink}/>)}</group>)}
  {s.kind==='gifts'&&<group position={[2.8,1.95,-3.85]}><Box s={[1.4,.8,.065]} c={s.trim}/><Box p={[0,0,.045]} s={[1.25,.65,.02]} c={s.top}/>{[-.38,0,.38].map(x=><Box key={x} p={[x,0,.065]} s={[.17,.36,.016]} c="#b2a38a"/>)}</group>}
 </group>
}
