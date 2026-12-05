import React,{useMemo,useRef,useEffect} from 'react'
import * as THREE from 'three'
import {Ball,Tube,Ring} from './AlleyPrimitives.jsx'
import {SoftBlock} from './CandyFactoryPrimitives.jsx'
import {useFactoryMotion} from './CandyFactoryMachines.jsx'
import {chocolateCenter,candyBridgeLift,CHOCOLATE_RIVER as R} from './alleyInteriorLayout.js'
import StaticBatch from './StaticBatch.jsx'

function ChocolateFall(){
 const root=useRef(),shader=useRef(),z=chocolateCenter(8.2)
 const geometry=useMemo(()=>{const vertices=[],uv=[],indices=[];for(let i=0;i<=32;i++){const t=i/32;for(const side of [-1,1]){vertices.push(8.65-.65*t,3.55*(1-t)+.07,z+side*.68);uv.push((side+1)/2,t)}if(i<32){const a=i*2;indices.push(a,a+2,a+1,a+1,a+2,a+3)}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();return g},[z])
 useEffect(()=>()=>geometry.dispose(),[geometry])
 useFactoryMotion(root,t=>{if(shader.current)shader.current.uniforms.fallTime.value=t})
 return <group ref={root} name="flowing-chocolate-waterfall" userData={{noCameraCollision:true}}>
  <StaticBatch><SoftBlock p={[8.82,1.75,z]} s={[.48,3.5,1.7]} c="#b68a62"/><SoftBlock p={[8.58,3.52,z]} s={[.9,.18,1.8]} c="#d4b77f"/>{[-1,1].map(a=><SoftBlock key={a} p={[8.85,2,z+a*.84]} s={[.35,4,.2]} c="#e9d0a0"/>)}<Ring p={[8.1,.08,z]} r={.75} t={.035} c="#b58456" rot={[Math.PI/2,0,0]}/></StaticBatch>
  <mesh geometry={geometry} userData={{noBatch:true}}><meshPhysicalMaterial color="#78462e" roughness={.17} clearcoat={1} side={THREE.DoubleSide} onBeforeCompile={s=>{s.uniforms.fallTime={value:0};s.vertexShader='varying vec2 fallUv;\n'+s.vertexShader;s.vertexShader=s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nfallUv=uv;');s.fragmentShader='varying vec2 fallUv;uniform float fallTime;\n'+s.fragmentShader;s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nfloat stream=sin(fallUv.x*43.+sin(fallUv.y*14.-fallTime*1.5));float ripple=sin(fallUv.y*39.-fallTime*2.);diffuseColor.rgb*=.9+.12*stream+.06*ripple;');shader.current=s}} customProgramCacheKey={()=>'bonbon-chocolate-waterfall-v1'}/></mesh>
 </group>
}
function SweetIslands(){const root=useRef();useFactoryMotion(root,t=>{root.current.children.forEach((island,i)=>{island.position.y=.06+Math.sin(t*.55+i)*.025;island.rotation.y=Math.sin(t*.16+i)*.06})});return <group ref={root} name="floating-marshmallow-jelly-islands" userData={{noBatch:true,noCameraCollision:true}}>
 {[-4.1,3.4,5.8].map((x,i)=><group key={x} position={[x,.06,chocolateCenter(x)+(i%2?.25:-.2)]}>
  <Ball s={[.68,.20,.52]} c={i===1?'#dcaac7':'#fff0d7'}/>{[-1,0,1].map((a,j)=><group key={a} position={[a*.25,.16,(j%2-.5)*.2]}>{i===1?<mesh position={[0,.17,0]} scale={[.2,.28,.18]}><sphereGeometry args={[1,12,8]}/><meshPhysicalMaterial color={j%2?'#a5d5b0':'#d9a0bd'} transparent opacity={.8} clearcoat={1} roughness={.12}/></mesh>:<Tube p={[0,.12,0]} r={.19} h={.25} c={j%2?'#f3d2dc':'#fff0de'}/>}</group>)}
 </group>)}
 </group>}
function CookieBridge(){return <StaticBatch><group name="round-cookie-bridge-details">
 {Array.from({length:4},(_,i)=>{const z=R.bridgeBack+.76+i*1.4,y=candyBridgeLift(0,z);return <group key={i} position={[0,y,z]} scale={[1.7,1,1]}><Tube p={[0,.007,0]} r={.64} h={.022} c={i%2?'#d8b784':'#cfa56f'}/><Ring p={[0,.021,0]} r={.55} t={.014} c="#b98d59" rot={[Math.PI/2,0,0]}/>{[-1,1].flatMap(a=>[-1,1].map(b=><Ball key={a+':'+b} p={[a*.3,.024,b*.3]} s={[.045,.008,.05]} c="#74503c"/>))}</group>})}
 {[-1,1].flatMap(a=>[R.bridgeBack+.2,R.bridgeFront-.2].map(z=><group key={a+':'+z} position={[a*1.31,1.1,z]}><Tube r={.23} h={.10} rot={[Math.PI/2,0,0]} c="#d2ad76"/><Ring p={[0,0,.06]} r={.18} t={.016} c="#b88c57"/><Ball p={[0,0,.07]} s={[.05,.05,.025]} c="#75513e"/></group>))}
 </group></StaticBatch>}
export default function CandyFactoryGarden(){return <><ChocolateFall/><SweetIslands/><CookieBridge/></>}
