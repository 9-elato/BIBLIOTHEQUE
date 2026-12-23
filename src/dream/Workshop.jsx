import React,{useRef,useMemo} from 'react'
import {useFrame} from '@react-three/fiber'
import * as THREE from 'three'
import {miniatureMaterial} from '../miniatureMaterials.js'
import {upholstery} from '../cafeUpholstery.js'

export const gold='#c49a59',wood='#60402e',ink='#22304a',cream='#eee0bc',stone='#baa88d'
export function Finish({c=wood,m}){
 if(m==='lit')return <meshBasicMaterial color={c} toneMapped={false}/>
 if(m==='glass')return <meshStandardMaterial color={c} metalness={.12} roughness={.16} transparent opacity={.36} side={2} depthWrite={false}/>
 if(m==='brass'||c===gold&&!m)return <meshStandardMaterial color={c} metalness={.53} roughness={.32}/>
 if(!m)return <meshStandardMaterial color={c} roughness={.83}/>
 const mat=['knit','velvet','linen','plush'].includes(m)?upholstery(c,m):miniatureMaterial(c,m)
 return <primitive object={mat} attach="material" dispose={null}/>
}
export function Box({p,s,c,m,rot}){return <mesh position={p} rotation={rot} receiveShadow><boxGeometry args={s}/><Finish c={c} m={m}/></mesh>}
export function Ball({p,r=.1,s,c,m,rot}){return <mesh position={p} scale={s} rotation={rot}><sphereGeometry args={[r,16,10]}/><Finish c={c} m={m}/></mesh>}
export function Post({p,r=.1,b=r,h=1,c,m,rot,n=16}){return <mesh position={p} rotation={rot} receiveShadow><cylinderGeometry args={[r,b,h,n]}/><Finish c={c} m={m}/></mesh>}
export function Ring({p,r,w=.02,c=gold,m,rot=[Math.PI/2,0,0],arc=Math.PI*2}){return <mesh position={p} rotation={rot}><torusGeometry args={[r,w,6,40,arc]}/><Finish c={c} m={m}/></mesh>}
export function Rod({a,b,r=.018,c=gold,m}){
 const v=new THREE.Vector3(...b).sub(new THREE.Vector3(...a)),q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),v.clone().normalize())
 return <mesh position={a.map((value,i)=>(value+b[i])*.5)} quaternion={q.toArray()}><cylinderGeometry args={[r,r,v.length(),8]}/><Finish c={c} m={m}/></mesh>
}
export function Star({p,r=.1,c='#ffdf97',rot,m='lit'}){
 const shape=useMemo(()=>{const s=new THREE.Shape()
  for(let i=0;i<10;i++){const t=i*Math.PI/5,l=i%2?.43:1;s[i?'lineTo':'moveTo'](l*Math.sin(t),l*Math.cos(t))}
  s.closePath();return s},[])
 return <mesh position={p} rotation={rot} scale={r}><extrudeGeometry args={[shape,{depth:.12,bevelEnabled:false}]}/><Finish c={c} m={m}/></mesh>
}
export function Sparkles({p=[0,0,0],span=[2,2,2],count=36,color='#ffe9ac',size=.05,rate=1}){
 const group=useRef(),positions=useMemo(()=>Float32Array.from({length:count*3},(_,i)=>Math.sin(7.48*i+35*Math.cos(i*98.134))*.45),[count])
 useFrame(({clock})=>{if(!group.current)return;const t=clock.elapsedTime*rate;group.current.rotation.y=t*.095;group.current.position.y=p[1]+Math.sin(t*.56)*span[1]*.08;group.current.material.opacity=.68+.25*Math.cos(t*1.8)})
 return <points ref={group} position={p} scale={span} userData={{noCameraCollision:true}}><bufferGeometry><bufferAttribute attach="attributes-position" args={[positions,3]}/></bufferGeometry><pointsMaterial size={size} transparent depthWrite={false} color={color}/></points>
}
export function Book({p=[0,0,0],rot,c='#723548',open=false}){
 return <group position={p} rotation={rot}>
 {(open?[-1,1]:[0]).map(k=><group key={k} position={[k*.188,0,0]} rotation={[0,0,k*.13]}>
 <Box s={[.39,.085,.53]} c={cream} m="paper"/><Box p={[-.198,0,0]} s={[.036,.118,.56]} c={c}/>
 {[-1,1].map(d=><Box key={d} p={[0,d*.053,0]} s={[.426,.017,.57]} c={open&&d>0?cream:c}/>)}
 {open?Array.from({length:6},(_,i)=><Box key={i} p={[0,.064,-.17+i*.065]} s={[i%3?.29:.22,.004,.009]} c="#927950"/>):<Star p={[0,.066,0]} r={.117} rot={[-Math.PI/2,0,0]} c={gold} m="brass"/>}
 </group>)}
 </group>
}
export function FlyingBook({c=ink}){
 const root=useRef(),wing=useRef()
 useFrame(({clock})=>{const t=clock.elapsedTime;root.current.position.y=1.43+.14*Math.sin(t*1.7);root.current.rotation.y=.4*Math.sin(t*.7);wing.current.rotation.z=.34*Math.sin(t*3)})
 return <group ref={root} rotation={[.64,0,0]} scale={1.55}><Book open c={c}/><group ref={wing}><Box p={[-.18,.07,0]} s={[.36,.009,.51]} c="#fcf1d2"/></group><Sparkles count={12} size={.022} span={[.96,.84,.8]}/></group>
}
export function Shelf({p,rot,width=2.4,rows=4,potions=false}){
 const cols=Math.floor((width-.18)/.235),h=rows*.63+.14,colors=['#693746','#36555a','#87613e','#414864','#889266','#8a5742']
 return <group position={p} rotation={rot}>
 <Box p={[0,h/2,-.19]} s={[width,h,.1]} c="#392c2c"/>
 {[-1,1].map(k=><Box key={k} p={[k*(width-.09)/2,h/2,0]} s={[.09,h,.47]} c={wood} m="wood"/>)}
 {Array.from({length:rows+1},(_,i)=><group key={i} position={[0,.07+i*.63,0]}>
  <Box s={[width+.04,.105,.52]} c="#81563b" m="wood"/>
  <Box p={[0,.025,.264]} s={[width+.04,.014,.014]} c={gold}/>
  {i<rows&&Array.from({length:cols},(_,j)=>{
   const h=.33+((i*3+j*7)%6)*.032,c=colors[(i*7+j*5)%6]
   return <group key={j} position={[(j-(cols-1)/2)*.235,.055,.046]}>
   {potions?<Bottle color={['#89ccb6','#d88b85','#bd9bdd','#8baddc'][(i+j)%4]} scale={.76+h*.4}/>:<>
   <Box p={[0,h/2,0]} s={[.218,h,.32]} c={c}/><Box p={[0,h*.77,.164]} s={[.183,.033,.012]} c={gold}/></>}
   </group>
  })}
 </group>)}</group>
}
export function Bottle({p,color,scale=1}){return <group position={p} scale={scale}>
 <Ball p={[0,.14,0]} s={[1,1.32,1]} r={.102} c={color} m="glass"/><Ball p={[0,.12,0]} s={[1,1.12,1]} r={.085} c={color} m="lit"/>
 <Post p={[0,.295,0]} r={.046} h={.145} c={color} m="glass"/><Post p={[0,.38,0]} r={.058} h={.068} c="#b78955"/></group>}
export function Table({r=1,h=.9,c=wood}){
 return <group><Post p={[0,h-.065,0]} r={r} h={.13} m="wood" c={c} n={36}/><Ring p={[0,h-.04,0]} r={r} w={.017}/>
 <Post p={[0,h*.45,0]} r={.13} b={.23} h={h*.89} c={wood}/><Post p={[0,.072,0]} r={r*.56} b={r*.69} h={.134} c={wood}/><Ring p={[0,.14,0]} r={r*.51}/></group>
}
export function GlassOrb({p,active=true}){
 return <group position={p}><Post r={.19} b={.27} h={.15} c={gold}/><Ring p={[0,.105,0]} r={.235} w={.034}/>
 <Ball p={[0,.363,0]} r={.34} c={active?'#a3bfff':'#5a6886'} m="glass"/>
 <Ball p={[0,.36,0]} r={.195} c={active?'#b0a9ff':'#797899'} m={active?'lit':undefined}/>
 <Sparkles p={[0,.36,0]} span={[.41,.45,.41]} size={.027}/>{active&&<pointLight position={[0,.46,.1]} color="#a297fe" intensity={1.7} distance={2.7}/>}</group>
}
export function Telescope({scale=1,turn=.6}){
 return <group scale={scale} rotation={[0,turn,0]}>
 {[0,2.094,4.189].map(t=><group key={t} rotation={[0,t,0]}>
 <Rod a={[0,1.23,0]} b={[0,.06,.53]} r={.047} c={wood}/><Rod a={[0,.67,0]} b={[0,.47,.344]} r={.022}/><Ball p={[0,.055,.53]} r={.065} c={gold}/></group>)}
 <Post p={[0,1.35,0]} r={.112} b={.156} h={.33} c={gold}/><Ball p={[0,1.47,0]} r={.135} c={ink}/>
 <group position={[0,1.68,0]} rotation={[-1.03,0,0]}>
 <Post r={.18} b={.117} h={1.24} c={gold}/><Post p={[0,-.71,0]} r={.076} h={.37} c={ink}/>
 {[-.62,-.44,.02,.49,.61].map(y=><Post key={y} p={[0,y,0]} r={.159+y*.046+.013} h={.063} c={ink}/>)}
 <Post p={[0,.65,0]} r={.164} h={.017} c="#74c5d9" m="lit"/><Ring p={[0,.66,0]} r={.188}/>
 <Post p={[.23,.035,0]} r={.042} h={.63} c={wood}/><Rod a={[0,0,0]} b={[.23,0,0]}/>
 </group></group>
}
export function Orrery({scale=1,spin=true}){
 const root=useRef()
 useFrame((_,dt)=>{if(spin)root.current.rotation.y+=dt*.34})
 return <group scale={scale}><Table r={.66}/><Post p={[0,1.16,0]} r={.04} h={.61} c={gold}/>
 <group ref={root} position={[0,1.55,0]} rotation={[.17,0,.31]}>
 <Ball r={.212} c="#ffda8b" m="lit"/>{[.44,.67,.93].map((r,i)=><group key={r} rotation={[.17*i,i*2,i*.26]}>
 <Ring r={r} w={.013}/><Ball p={[r,0,0]} r={.081+i*.026} c={['#d4784e','#d7d3ca','#624651'][i]}/></group>)}
 </group></group>
}
