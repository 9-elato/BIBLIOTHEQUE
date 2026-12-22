import React from 'react'
import {Tube,Ball,Lit,Strut,StaticBatch,repeat,pi} from './filmAlley/Kit.jsx'
import {cream,drops,useMotion} from './CandyFactoryPrimitives.jsx'

export function CandyTree({item:{x,z,fruit}}){
 const i=['orange','strawberry','pear'].indexOf(fruit),c=['#ff9b28','#f44369','#d9dc51'][i]
 const sway=useMotion((o,t)=>{o.rotation.y=Math.sin(t*.43+x)*.046})
 return <group name={'fruit-candy-'+fruit} position={[x,0,z]}>
  <Tube h={3.87} p={[0,1.93,0]} r={.25} top={.15} c="#894328"/>
  <group ref={sway}>
   {repeat(6,j=><group key={j} rotation={[0,j*pi/3,0]}>
    <Strut a={[0,2,0]} b={[0,3.92,1.38]} c="#783321" r={.137} tip={.085}/>
    <mesh name={'candy-canopy-'+j} position={[0,4.25+(j%2)*.27,1.17]} scale={[1.22,.93,1.32]}>
     <sphereGeometry args={[1,14,10]}/><meshStandardMaterial color={j%2?['#54b08c','#ef8aae','#85c1bf'][i]:['#8fcea0','#ffb4c1','#aeddd3'][i]} roughness={.46}/>
    </mesh>
   </group>)}
   <Ball p={[0,5,0]} s={[1.51,1.24,1.5]} c={cream}/>
   {repeat(10,j=><group key={j} rotation={[0,j*pi/5,0]}>
    <Tube p={[0,3.46,1.72]} h={1.48} r={.021} c="#9c6535"/>
    <mesh name={'hanging-fruit-'+j} position={[0,2.72-j%3*.18,1.72]} scale={[.23,i===2?.37:.25,.23]}>
     {i===1?<icosahedronGeometry args={[1,1]}/>:<sphereGeometry args={[1,15,10]}/>}
     <meshStandardMaterial color={c} roughness={.14} emissive={c} emissiveIntensity={.18}/>
    </mesh>
    <Ball p={[.076,2.81-j%3*.18,1.924]} s={[.041,.052,.023]} c="#fffde3"/>
   </group>)}
  </group>
 </group>
}
export function SugarBed({bed:{x,z,rx,rz},focus,seed}){
 const sway=useMotion((g,t)=>{
  const near=Math.hypot(x-focus.current.x,z-focus.current.z)<4.25
  g.position.y=.42;g.rotation.y=.039*Math.sin(t*1.3+x)
  g.scale.y=1+Math.sin(t*1.43+z)*.044+(near?.16:0)
 })
 return <group position={[x,0,z]}>
  <StaticBatch>
   <Ball p={[0,-.18,0]} s={[rx,.67,rz]} c="#6e9b31"/>
   {repeat(5,i=><Ball key={i} p={[Math.sin(i*4)*rx*.46,.09,Math.cos(i*4)*rz*.44]} s={[rx*.51,.54+.29*Math.cos(i*5),rz*.48]} c={i%2?'#77a328':'#669129'}/>)}
   {repeat(18,i=><group key={i} rotation={[0,i*pi/9,0]}>
    <Tube p={[0,.17,Math.min(rx,rz)]} r={.26+i%3*.064} h={.4+i%4*.12} rot={[.26,.2,.21]} c={i%3?'#fff2d7':'#ffc1cb'}/>
   </group>)}
  </StaticBatch>
  <group ref={sway}><StaticBatch>
   {repeat(13,i=><group key={i} position={[Math.sin(i*7.1)*rx*.77,.1,Math.cos(i*4.7)*rz*.72]} rotation={[0,Math.sin(i)*1.22,Math.sin(i*5)*.28]} scale={.63+i%3*.18}>
    <Tube h={1} r={.041} c="#478d63" p={[0,.49,0]}/>
    {repeat(5,j=><group key={j} position={[0,.94,0]} rotation={[0,0,pi*j*.4]}>
     <mesh position={[0,.21,0]} scale={[.133,.234,.115]}><sphereGeometry args={[1,10,7]}/><meshStandardMaterial color={drops[(i+seed)%6]} transparent opacity={.78} roughness={.14}/></mesh>
    </group>)}
    <Lit p={[0,.94,.08]} s={[.139,.14,.118]} c="#ffce55"/>
   </group>)}
  </StaticBatch></group>
 </group>
}
