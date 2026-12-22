import React,{useMemo,useRef} from 'react'
import * as THREE from 'three'
import {Box,Tube,Ball,Glass,Ring,StaticBatch,Sign,Lit,Mist,repeat,pi,sides,brass} from './filmAlley/Kit.jsx'
import {BoxedSweet,Jar,Pipe,Wheel,ink,cream,gold,drops,flat,mint,useMotion} from './CandyFactoryPrimitives.jsx'
import {FACTORY_WORKBENCHES,CANDY_PIPE_PATHS} from './candyFactoryLayout.js'
import {colours,defaultStyle} from './candyFactoryState.js'

function PneumaticLine({rate}){
 const paths=useMemo(()=>CANDY_PIPE_PATHS.map(path=>new THREE.CatmullRomCurve3(path.map(p=>new THREE.Vector3(...p)))),[])
 const matrix=useMemo(()=>new THREE.Matrix4(),[]),pos=useMemo(()=>new THREE.Vector3(),[])
 const ref=useMotion((g,t)=>{
  paths.forEach((path,i)=>{
   for(let j=0;j<24;j++){
    path.getPointAt((t*.026*rate+j/24)%1,pos)
    matrix.makeScale(.202,.202,.202).setPosition(pos)
    g.setMatrixAt(i*24+j,matrix)
    if(!g.instanceColor||!g.userData.painted)g.setColorAt(i*24+j,new THREE.Color(drops[(i+j)%6]))
   }
  })
  g.userData.painted=true
  g.instanceMatrix.needsUpdate=true
 })
 return <group name="working-glass-pipe-network">
  <StaticBatch>{paths.map((curve,i)=><group key={i}>
   <Pipe points={curve} r={.327} glass c="#cdf9ff"/>
   <Pipe points={curve} r={.091} c={i?'#bb663a':'#7e3823'}/>
   {curve.points.map((p,k)=><Ball key={k} p={p.toArray()} s={[.431,.431,.431]} c={gold} metal={.53}/>)}
  </group>)}</StaticBatch>
  <instancedMesh name="candies-travelling-through-pipes" ref={ref} args={[null,null,paths.length*24]} frustumCulled={false} userData={{noBatch:true}}><sphereGeometry args={[1,12,7]}/><meshStandardMaterial roughness={.18}/></instancedMesh>
 </group>
}
function ChocolateLine({rate}){
 const stamp=useRef(),paddles=useRef(),matrix=useMemo(()=>new THREE.Matrix4(),[])
 const belt=useMotion((g,time)=>{
  const t=time*rate
  for(let i=0;i<8;i++)g.setMatrixAt(i,matrix.makeTranslation(-19,1.42,-.69+((i+t*.74)%8)*1.163))
  g.instanceMatrix.needsUpdate=true
  stamp.current.position.y=2.19+.45*Math.cos(t*.74*2*pi)
  paddles.current.rotation.y=t*1.25
 })
 return <group name="chocolate-production-line">
  <StaticBatch>
   <Glass p={[-20.6,.78,7.63]} s={[10,1.54,.08]}/>
   {repeat(5,i=><Tube key={i} p={[-25.6+i*2.5,.79,7.63]} h={1.58} r={.055} c={brass}/>)}
   <Box p={[-20.6,1.54,7.63]} s={[10,.085,.15]} c={gold}/>
   <group position={[0,0,-3]}>
   <Tube p={[-20,1.38,-7]} r={1.78} h={2.76} top={2.57} c="#ae5d38" metal={.34}/>
   <Ring p={[-20,2.81,-7]} r={2.55} t={.136} c={gold} rot={flat}/>
   <Tube p={[-20,2.74,-7]} h={.17} r={2.49} c="#682f23" roughness={.1}/>
   </group>
   <Pipe points={[[-20,2.14,-8],[-22,5,-8],[-25.3,7,-7.4],[-25.6,13,-6.83],[-25.75,19.33,-4.78],[-25.75,19.33,4.78],[-25.6,12.3,6.65],[-24.6,5.57,8],[-25,1.76,9.71]]} r={.35} c="#af6c37"/>
   <group position={[-24.6,0,-9.29]} rotation={[0,pi/2,0]}>
   <Box p={[-19,.63,4]} s={[3.4,1.26,10]} c={ink}/>
   {repeat(33,i=><Tube key={i} p={[-19,1.182,-.79+i*.296]} r={.135} h={2.9} rot={[0,0,pi/2]} c={i%2?mint:'#61a097'}/>)}
   {sides.map(a=><group key={a}><Box p={[-19+a*1.51,1.24,4]} s={[.12,.16,10]} c={gold}/><Box p={[-19+a*1.27,2,4]} s={[.4,3.88,1.49]} c="#a45245"/></group>)}
   <Box p={[-19,3.54,4]} s={[3,.86,1.58]} c="#a45245"/>
   <Sign text="01    •    TEMPÉRAGE" position={[-17.22,.73,3.9]} rotation={[0,pi/2,0]} width={4.8} height={.61} color={ink}/>
   </group>
  </StaticBatch>
  <group ref={paddles} position={[-20,2.91,-10]}><Box s={[4.18,.17,.25]} c={gold}/>{sides.map(a=><Box key={a} p={[1.93*a,0,0]} s={[.3,.67,.88]} c={cream}/>)}</group>
  <Mist p={[-20,2.93,-10]} size={2.9} width={2.77} depth={2.77} rise={3.68} speed={rate*.26}/>
  <group position={[-24.6,0,-9.29]} rotation={[0,pi/2,0]}>
  <Wheel p={[-17.46,3.46,4]} scale={.64} rate={rate}/>
  <group ref={stamp} position={[-19,2.39,4]}><Tube h={1.3} p={[0,.81,0]} r={.26} c={gold}/><Box s={[1.57,.34,.83]} c={gold}/></group>
  <instancedMesh ref={belt} name="moving-chocolate-conveyor" args={[null,null,8]} frustumCulled={false}><boxGeometry args={[1.38,.2,.68]}/><meshStandardMaterial color="#8b4228" roughness={.25}/></instancedMesh>
  </group>
 </group>
}
function Mixer({bench,index,rate}){
 const fan=useRef(),liquid=useRef(),lamp=useRef()
 const ref=useMotion((g,time)=>{
  const t=time*rate
  g.rotation.y=t*1.43
  fan.current.rotation.z=t*(index===2?4.7:-1)
  lamp.current.material.emissiveIntensity=.55+.43*Math.sin(3*t+index)
  liquid.current.children.forEach((o,i)=>{o.position.y=2.23+((i*.43+t*.69)%3.8)})
 })
 return <group position={[bench.x,0,bench.z]} rotation={[0,index===1?0:-pi/2,0]}>
  <StaticBatch>
   <Box p={[0,.56,0]} s={[3.4,1.11,4.74]} c={ink}/>
   <Box p={[0,1.13,0]} s={[3.47,.17,4.93]} c={gold}/>
   <Box p={[0,3.48,-1.7]} s={[3.42,4.47,.85]} c={bench.color}/>
   <Tube p={[0,1.72,.49]} r={.75} top={1.21} h={1.04} c="#c57545" metal={.31}/>
   <Tube p={[0,2.24,.49]} r={1.16} h={.06} c={drops[index]} roughness={.158}/>
   <Ring p={[0,2.24,.49]} rot={flat} r={1.21} t={.085} c={gold}/>
   <Box p={[0,5.14,-.38]} s={[1.18,.68,2.66]} c={ink}/>
   {sides.map(a=><group key={a}>
    <Pipe points={[[a*1.39,1.37,0],[a*1.39,5.95,0],[a*1.07,6.27,0],[0,6.28,0],[0,5.37,0]]} r={.21} c="#c3edff" glass/>
    <Tube p={[a*1.39,3.94,0]} h={5.02} r={.116} c={drops[index+(a===1?2:0)]} roughness={.145}/>
    {[1.46,2.67,5.28,6.1].map(y=><Tube key={y} p={[a*1.39,y,0]} h={.18} r={.263} c={gold}/>)}
    <Jar p={[a*1.08,1.24,1.75]} scale={.82} i={index+1}/>
   </group>)}
   <Sign text={['02    •    배합','03    •    모양 틀','04    •    냉각'][index]} position={[0,.65,2.39]} width={2.93} height={.64} color={ink}/>
  </StaticBatch>
  <group ref={liquid}>{repeat(12,i=><Ball key={i} p={[i%2?1.39:-1.39,2,0]} s={[.168,.264,.164]} c={cream}/>)}</group>
  <mesh ref={lamp} position={[0,5.17,.99]}><sphereGeometry args={[.257,16,10]}/><meshStandardMaterial color={cream} emissive={rate<1?'#e85f38':'#72ffbf'}/></mesh>
  <group ref={ref} position={[0,2.33,.49]}>
   <Tube p={[0,1.07,0]} h={2.88} r={.11} c={brass}/>
   {repeat(index===1?6:3,i=><group key={i} rotation={[0,i*pi*2/(index===1?6:3),0]}>
    {index===1?<Tube p={[0,0,.72]} r={.31} h={.29} c={cream}/>:<Box p={[0,0,.48]} s={[.16,.5,.95]} c={gold}/>}
   </group>)}
  </group>
  <group ref={fan} position={[0,3.62,-.95]}>{repeat(6,i=><group key={i} rotation={[0,0,i*pi/3]}><Ball p={[0,.51,0]} s={[.18,.47,.05]} c={cream}/></group>)}</group>
  {index===2&&<Mist p={[0,2.29,.54]} width={2.16} rise={1.55} depth={1.28} size={1.65} color="#a2eaff" speed={rate*.38}/>}
 </group>
}
function Workshop({rate}){
 const drum=useMotion((o,t)=>{o.rotation.z=t*rate})
 return <group>
  {FACTORY_WORKBENCHES.map((b,i)=><Mixer key={b.id} bench={b} index={i} rate={rate}/>)}
  <group name="rotating-sugar-coating-drum" position={[22,1.83,-11.8]} rotation={[0,-pi/2,0]}>
   <Box s={[3.17,.64,3.17]} p={[0,-1.5,0]} c={ink}/>
   <group ref={drum}><StaticBatch>
    <Tube r={1.49} h={1.84} rot={flat} c={mint}/><Ring r={1.35} p={[0,0,.95]} t={.18} c={gold}/>
    {repeat(22,i=><Ball key={i} p={[Math.sin(i*3.29)*(1.15-i*.049),Math.cos(i*3.29)*(1.15-i*.049),.978]} s={[.197,.19,.19]} c={drops[i%6]}/>)}
   </StaticBatch></group>
   <Glass p={[0,0,1.13]} s={[2.36,2.36,.09]}/>
  </group>
 </group>
}
function Packing({progress,rate}){
 const selected=progress?.boxes.find(b=>b.id===progress.displayId),design=selected?.style||defaultStyle
 const ref=useMotion((o,t)=>{o.rotation.y=t*rate*.4})
 return <group name="bonbon-packing-room">
  <StaticBatch>
   <Box p={[19,.65,-28]} s={[10,1.3,2.2]} c={ink}/>
   <Box p={[19,1.3,-28]} s={[10.11,.1,2.25]} c={gold}/>
   <Box p={[25,3,-26]} s={[.7,6,10]} c={ink}/>
   {repeat(5,j=><group key={j} position={[24.72,.11+j*1.23,-26]}>
    <Box s={[.91,.134,10]} c={gold}/>
    {repeat(7,i=><BoxedSweet key={i} p={[0,.072,(i-3)*1.36]} box={drops[(i+j)%6]} scale={.68+(i+j)%3*.16}/>)}
   </group>)}
   {repeat(7,i=><group key={i} position={[15+i*1.3,1.36,-28]}>
    <Tube p={[0,.76,-.38]} h={1.54} r={.27} c={drops[i%6]}/>
    {[0,1.45].map(y=><Tube key={y} p={[0,y,-.38]} h={.097} r={.38} c={cream}/>)}
    <BoxedSweet p={[0,0,.36]} box={i%2?cream:ink} ribbon={drops[i%6]} scale={.78}/>
   </group>)}
   <Box p={[18,4.75,-31.3]} s={[11.47,9.5,.52]} c="#914957"/>
   <Sign text="포장 아틀리에" sub="L’ATELIER DU RUBAN" position={[18,6.12,-31]} width={7.41} height={1.98} color={ink}/>
   <Tube p={[14.35,.52,-23]} r={1.39} top={1.14} h={1.04} c={mint}/><Ring p={[14.35,1.05,-23]} r={1.15} t={.11} rot={flat} c={gold}/>
   <Sign text="작은 골목으로" position={[25.62,2.07,-18.5]} rotation={[0,-pi/2,0]} width={3.05} height={.78} color={ink}/>
   {sides.map(a=><Tube key={a} p={[25.61,1.7,-18.5+a*1.65]} h={3.4} r={.15} c={gold}/>)}
  </StaticBatch>
  <group ref={ref} position={[14.35,1.08,-23]}>
   <BoxedSweet scale={1.68} box={colours[design.box]} ribbon={colours[design.ribbon]} pattern={design.pattern}/>
  </group>
  <Sign text={selected?'내가 만든 선물':'선물 상자 견본'} position={[14.35,.57,-21.58]} width={2.1} height={.43} color={ink}/>
 </group>
}
export default function CandyFactoryMachines({time,progress}){
 const rate=time==='night'?.23:time==='evening'?.84:1
 return <><PneumaticLine rate={rate}/><ChocolateLine rate={rate}/><Workshop rate={rate}/><Packing progress={progress} rate={rate}/></>
}
