import React,{useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import {Box,Tube,Ball,Ring,StaticBatch,Sign,Staff,Lit,Lantern,Strut,Entry,Mist,repeat,brass,wood,pi,sides,hotspot} from './Kit.jsx'
import {galleryY as top} from './terrain.js'
import {openAt} from './places.js'
import {useFilm} from './useFilm.js'

const red='#923220',tile='#444348',cedar='#995832',oat='#edc990'
export function Screen({p,turn=0,on=true,w=2.7,h=3.5}){
 return <group position={p} rotation={[0,turn,0]}>
  <Box s={[w,h,.09]} c={on?'#f3c07e':'#ad7451'} glow={on?'#ed9b4b':undefined}/>
  {repeat(5,i=><Box key={i} p={[(i-2)*w/4,0,.07]} s={[.055,h,.05]} c={wood}/>)}
  {repeat(7,i=><Box key={i} p={[0,(i-3)*h/6,.07]} s={[w,.055,.05]} c={wood}/>)}
 </group>
}
export function Water({color}){
 const g=useRef()
 useFrame(({clock})=>{
  g.current?.children.forEach((o,i)=>{
   const k=(clock.elapsedTime*.34+i*.281)%1
   o.scale.setScalar(.18+k*1.7)
   o.material.opacity=.47*(1-k)
  })
 })
 return <group userData={{noCameraCollision:true}}>
  <mesh position={[0,.045,-1.5]} rotation={[-pi/2,0,0]}><planeGeometry args={[7.38,8.81]}/><meshStandardMaterial color={color} transparent opacity={.78} roughness={.17} metalness={.18} depthWrite={false}/></mesh>
  <group ref={g}>
   {repeat(12,i=><mesh key={i} position={[(i%3-1)*1.8,.064,-4.2+1.67*Math.floor(i/3)]} rotation={[-pi/2,0,0]}>
    <ringGeometry args={[.73,.75,48]}/><meshBasicMaterial color="#feffe9" transparent depthWrite={false}/>
   </mesh>)}
  </group>
  {repeat(7,i=><Tube key={i} p={[(i-3)*.122,.48,-5.54]} r={.061} h={.86} c="#a9d2b8"/>)}
  <Mist p={[0,.1,-1.5]} count={32} size={2.7} width={6.9} depth={7.2} rise={2.5} speed={.21} opacity={.28}/>
 </group>
}
function Architecture({on}){
 return <StaticBatch revision={String(on)}>
  <Entry width={20} z={13} ink={red}/>
  <Box p={[0,9.1,13]} s={[20,2.4,.24]} c={red}/>
  <Box p={[0,10.2,0]} s={[20,.3,26]} c={wood}/>
  <Box p={[0,5,-13]} s={[20,10,.3]} c={red}/>
  <Box p={[0,-.16,7.95]} s={[20,.32,10.1]} c={cedar}/>
  <Box p={[0,-.16,-9.45]} s={[20,.32,7.1]} c={tile} finish="plaster"/>
  <Box p={[0,-1.18,-1.5]} s={[7.5,.21,8.8]} c="#464244"/>
  {sides.map(a=><group key={a}>
   <Box p={[a*6.85,-.16,-1.5]} s={[6.3,.32,8.8]} c={tile} finish="plaster"/>
   <Box p={[a*10,5,0]} s={[.25,10,26]} c={red}/>
   {repeat(5,i=><group key={i} position={[0,0,(i-2)*5]}>
    <Tube p={[a*9.6,5,0]} r={.31} h={10} c="#602219"/>
    <Tube p={[a*9.6,.41,0]} r={.4} h={.82} c={wood}/>
    <Tube p={[a*9.6,4.05,0]} r={.34} h={.24} c={brass}/>
    {i<4&&<Screen p={[a*9.8,6.6,2.5]} turn={-a*pi/2} w={4.3} h={3.6} on={on}/>}
    <Box p={[0,9.6,0]} s={[20,.46,.45]} c={red}/>
    <Lantern p={[a*4.8,5.72,0]} on={on||i%2===0}/>
    <Tube p={[a*4.8,7.7,0]} h={3.78} r={.034} c={wood}/>
   </group>)}
   {repeat(7,i=><Box key={i} p={[a*3.95,.043,-5.3+i*1.26]} s={[.48,.1,1.23]} c="#9b8970" finish="plaster"/>)}
   {repeat(5,i=><group key={i}>
    <Box p={[a*(3.7-(i+.5)*.33),-.21*i-.21,-1.5]} s={[.33,.21,8.8]} c="#8a8475"/>
    <Box p={[0,-.21*i-.21,-1.5+a*(4.4-(i+.5)*.33)]} s={[7.4-(i+1)*.66,.21,.33]} c="#878277"/>
   </group>)}
  </group>)}
  {repeat(22,i=><Box key={i} p={[(i-10.5)*.9,.006,7.95]} s={[.012,.01,10]} c="#683623"/>)}
  <Box p={[0,top-.18,-9.5]} s={[20,.36,7]} c={cedar}/>
  <Box p={[0,top-.32,-6]} s={[20,.54,.35]} c={red}/>
  {repeat(5,i=><Screen key={i} p={[(i-2)*3.7,6.66,-12.82]} w={3.26} on={on}/>)}
  {repeat(22,i=><Tube key={i} p={[-5.31+i*.71,top+.53,-6.1]} r={.062} h={1.06} c={red}/>)}
  {[.25,1.05].map(y=><Box key={y} p={[2.14,top+y,-6.1]} s={[15.2,.13,.2]} c={y>1?brass:red}/>)}
  {repeat(22,i=><Box key={i} p={[-7.27,top*(i+.5)/22-.125,4.75-i*.5]} s={[3.3,.25,.505]} c={i%2?'#ab6438':'#995a34'}/>)}
  {[-8.97,-5.55].map(x=><group key={x}>
   <Strut a={[x,1,5]} b={[x,top+1,-6]} r={.1} c={red}/>
   {repeat(12,i=><Tube key={i} p={[x,.48+i*top/11,5-i]} r={.073} h={1.1} c={red}/>)}
  </group>)}
  <Box p={[0,.45,-6.52]} s={[2.9,.9,1.1]} c="#4d4341"/>
  <Box p={[0,.89,-6.12]} s={[1.45,.13,1.39]} c={cedar}/>
  <Ring p={[0,2.5,-12.7]} r={1.28} t={.086} c={brass}/>
  <Lit p={[0,2.48,-12.79]} s={[1.21,1.21,.05]} c="#f5b653"/>
  <Sign text="湯" position={[0,2.52,-12.62]} width={2.6} height={1.94} ink={wood} plain/>
  <Sign text="찻자리  ↑" sub="二 階" position={[-7.27,2.8,4.6]} width={2.36} height={.65} color={wood}/>
  <Box p={[-6,1.5,11.94]} s={[4,3,1.8]} c={wood}/>
  {repeat(16,i=><Box key={i} p={[-7.47+(i%4)*.98,.4+.72*Math.floor(i/4),10.98]} s={[.91,.64,.16]} c={cedar}/>)}
  {repeat(6,i=><group key={i} position={[8.95,0,-5.9+i*1.78]}>
   <Tube p={[0,.35,0]} r={.45} h={.7} top={.53} c="#dda971"/>
   <Ring p={[0,.5,0]} r={.51} t={.036} rot={[pi/2,0,0]} c={wood}/>
   <Box p={[0,.81,0]} s={[.61,.17,.8]} c="#ffedd0"/>
  </group>)}
 </StaticBatch>
}
export default function Bath({time,open}){
 const on=openAt('akari',time),m=useFilm().memories
 const handler=id=>hotspot(open,'akari:'+id)
 return <group name="akari-courtyard">
  <Architecture on={on}/>
  <Water color={({유자:'#beb452',편백:'#67baa5',쑥:'#879e57'})[m.herbs]||'#71adac'}/>
  {m.herbs==='유자'&&repeat(8,i=><Ball key={i} p={[2.8*Math.cos(i*.9),.11,-1.6+3.3*Math.sin(i*.9)]} s={[.145,.136,.145]} c="#ffc02e"/>)}
  <group onClick={handler('herbs')} position={[6.4,0,7.3]}>
   <Box p={[0,.54,0]} s={[3.96,1.08,1.55]} c={red}/>
   <Box p={[0,1.1,0]} s={[4.16,.095,1.72]} c={wood}/>
   <Sign text="오늘의 약탕" sub="유자 · 편백 · 쑥" position={[0,.67,.8]} width={2.5} height={.55} color={wood}/>
   {['#f4c550','#639178','#95a75d'].map((c,i)=><group key={i} position={[.28+i*.62,1.17,.2]}><Tube h={.37} r={.21} top={.26} c="#c78b55"/><Ball p={[0,.21,0]} s={[.21,.11,.21]} c={c}/></group>)}
   <Staff p={[-1.1,0,-.99]} turn={-.43} role="host" open={on}/>
  </group>
  <Staff p={[1,-1.18,-2.35]} role="guest" open={on} onClick={handler('bather')}/>
  <group position={[3,top,-10]} onClick={handler('tea')}>
   <Box p={[0,.32,0]} s={[3,.64,1.7]} c={wood}/>
   {sides.map(a=><group key={a}>
    <Tube p={[a*.48,.81,0]} r={.165} h={.31} c="#ece7cc"/>
    <Tube p={[a*.48,.97,0]} r={.14} h={.01} c="#885943"/>
   </group>)}
   <Mist p={[0,1,0]} width={1} rise={.86} depth={.3} size={.5} opacity={.38}/>
  </group>
  <pointLight position={[0,5,3]} intensity={on?69:23} distance={19} color="#ffba79"/>
  <pointLight position={[1,6,-9]} intensity={on?33:12} distance={13} color="#ffdb91"/>
 </group>
}
