import React,{useMemo,useRef} from 'react'
import * as THREE from 'three'
import {useFrame} from '@react-three/fiber'
import {Box,Ball,Tube,Ring,StaticBatch,Lit,repeat,sides,pi,brass} from './filmAlley/Kit.jsx'

export const ink='#49242b',cream='#ffe7b8',gold='#e6ac54',mint='#63b7ae'
export const drops=['#ef547c','#69d2bd','#f7be48','#ab77e5','#fe8353','#63adf0']
export const flat=[pi/2,0,0]
export function useMotion(update){
 const root=useRef()
 useFrame(({clock},dt)=>{
  if(!root.current)return
  for(let node=root.current;node;node=node.parent)if(!node.visible)return
  update(root.current,clock.elapsedTime,dt)
 })
 return root
}
export function Pipe({points,r=.08,c=gold,glass=false}){
 const curve=useMemo(()=>points.isCatmullRomCurve3?points:new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p))),[points])
 return <mesh><tubeGeometry args={[curve,Math.max(22,curve.points.length*4),r,9,false]}/><meshStandardMaterial color={c} transparent={glass} opacity={glass?.25:1} depthWrite={!glass} roughness={.23} metalness={glass?.05:.26}/></mesh>
}
export function Swirl({p,scale=1,c=drops[0],angle=0}){
 const curl=useMemo(()=>repeat(32,i=>{const a=i*.54,r=.026+i*.026;return [Math.sin(a)*r,Math.cos(a)*r,.158]}),[])
 return <group position={p} rotation={[0,angle,0]} scale={scale}>
  <Tube p={[0,-1.82,0]} r={.071} h={3.65} c={cream}/>
  <Tube r={1} h={.32} c={c} rot={flat} roughness={.26}/><Ring r={.94} t={.074} c={cream}/>
  <Pipe points={curl} r={.082} c="#fff3d0"/>
  {sides.map(a=><Box key={a} p={[a*.19,-1.06,.07]} s={[.44,.24,.14]} rot={[0,0,a*.34]} c={gold}/>)}
 </group>
}
export function Jar({p,i=0,scale=1}){
 const c=drops[i%6],h=1.05+(i%3)*.15
 return <group position={p} scale={scale}>
  <mesh position={[0,h/2,0]}><cylinderGeometry args={[.39,.4,h,16]}/><meshStandardMaterial color="#d6faff" transparent opacity={.19} roughness={.13} depthWrite={false}/></mesh>
  <Tube p={[0,h,0]} r={.42} top={.28} h={.15} c={gold} metal={.45}/>
  <Ball p={[0,h+.16,0]} s={[.103,.12,.103]} c={c}/>
  <Tube p={[0,.06,0]} r={.41} h={.1} c={brass}/>
  <Tube p={[0,h*.36,0]} r={.328} h={h*.61} c={c} roughness={.22}/>
  {repeat(7,j=><Ball key={j} p={[.219*Math.sin(j*2.4),h*(.61+j*.031),.219*Math.cos(j*2.4)]} s={[.145,i%2?.09:.16,.13]} c={j%3?c:drops[(i+1)%6]}/>)}
  <Box p={[0,h*.37,.368]} s={[.39,.22,.035]} c={cream}/><Box p={[0,h*.37,.39]} s={[.23,.043,.008]} c={ink}/>
  <Box p={[-.25,h*.57,.314]} s={[.026,h*.55,.022]} c="#fbfffa"/>
 </group>
}
export function Cabinet({p,turn=0,cols=6,rows=4,start=0}){
 const w=cols*1.14+.4,h=rows*1.94+.55
 return <group position={p} rotation={[0,turn,0]}>
  <Box p={[0,h/2,-.57]} s={[w,h,.16]} c={ink}/>
  {sides.map(a=><Tube key={a} p={[a*w/2,h/2,0]} h={h} r={.14} c={gold}/>)}
  {repeat(rows+1,j=><group key={j} position={[0,j*1.94+.29,0]}>
   <Box s={[w,.16,1.15]} c="#803d30"/><Box p={[0,0,.56]} s={[w,.075,.04]} c={gold}/>
   {j<rows&&repeat(cols,i=><Jar key={i} p={[(i-(cols-1)/2)*1.14,.08,0]} i={start+j*2+i}/>)}
  </group>)}
 </group>
}
export function Wheel({p,scale=1,rate=1,c=gold}){
 const ref=useMotion((g,t)=>{g.rotation.z=t*rate})
 return <group ref={ref} position={p} scale={scale}><StaticBatch>
  <Ring r={.85} t={.12} c={c}/><Tube r={.24} rot={flat} h={.34} c={brass}/>
  {repeat(12,i=><group key={i} rotation={[0,0,i*pi/6]}><Box p={[0,.96,0]} s={[.18,.26,.18]} c={c}/>{i%2===0&&<Box p={[0,.46,0]} s={[.095,.84,.12]} c={c}/>}</group>)}
 </StaticBatch></group>
}
export function BoxedSweet({p,box='#9e3b53',ribbon=gold,pattern='plain',scale=1}){
 return <group position={p} scale={scale}>
  <Box p={[0,.27,0]} s={[1,.54,.81]} c={box}/><Box p={[0,.53,0]} s={[1.07,.15,.88]} c={box}/>
  {pattern!=='plain'&&repeat(5,i=>pattern==='dot'?<Ball key={i} p={[(i-2)*.19,.29,.41]} s={[.039,.039,.021]} c={cream}/>:<Box key={i} p={[(i-2)*.19,.22,.41]} s={[.037,.41,.014]} c={cream}/>)}
  <Box p={[0,.32,0]} s={[.127,.61,.905]} c={ribbon}/><Box p={[0,.32,0]} s={[1.08,.621,.1]} c={ribbon}/>
  {sides.map(a=><group key={a} position={[a*.13,.696,0]} rotation={[0,0,a*.38]} scale={[1.6,.76,1]}><Ring r={.093} c={ribbon}/></group>)}
  <Lit p={[0,.46,.465]} s={[.089,.09,.02]} c={gold} power={.17}/>
 </group>
}
