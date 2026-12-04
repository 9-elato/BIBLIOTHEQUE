import React,{useMemo,useEffect,useContext} from 'react'
import * as THREE from 'three'
import {Box,Tube,AlleyMaterials} from './AlleyPrimitives.jsx'
import {shopDoor} from './villageLayout.js'

function canopyGeometry(width){
 const g=new THREE.BufferGeometry(),p=[],uv=[],index=[],nx=24,nz=8
 for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const u=i/nx,t=j/nz;p.push((u-.5)*width,.10*Math.sin(t*Math.PI)-t*.12+.018*Math.sin(u*Math.PI*16)*Math.sin(t*Math.PI),t);uv.push(u,t)}
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+nx+1;index.push(a,b,a+1,a+1,b,b+1)}
 g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(index);g.computeVertexNormals();return g
}
function Awning({shop:s}){
 const geometry=useMemo(()=>canopyGeometry(s.w-.35),[s.w]),maps=useContext(AlleyMaterials)
 const texture=useMemo(()=>{const data=new Uint8Array(128*4),base=new THREE.Color(s.awning),stripe=new THREE.Color(s.kind==='candy'?s.trim:s.kind==='gifts'?s.awning:'#eee2c7');for(let i=0;i<128;i++){const c=Math.floor(i/8)%2?base:stripe;data.set([c.r*255,c.g*255,c.b*255,255],i*4)}const t=new THREE.DataTexture(data,128,1);t.needsUpdate=true;return t},[s.awning,s.trim,s.kind])
 useEffect(()=>()=>{geometry.dispose();texture.dispose()},[geometry,texture])
 return <group name="fabric-shop-awning" position={[0,2.45,s.d/2+.05]}>
  <mesh geometry={geometry} castShadow receiveShadow><meshStandardMaterial map={texture} bumpMap={maps.fabric} bumpScale={.012} side={THREE.DoubleSide} roughness={.98}/></mesh>
  <Box p={[0,-.21,1]} s={[s.w-.35,.18,.035]} c={s.awning} finish="fabric"/>
  {s.kind!=='gifts'&&Array.from({length:8},(_,i)=><Box key={i} p={[-(s.w-.35)/2+(i+.25)*(s.w-.35)/8,-.21,1.022]} s={[(s.w-.35)/16,.18,.008]} c={s.kind==='candy'?s.trim:'#eee2c7'} finish="fabric"/>)}
  {[-1,1].map(a=><group key={a}><Box p={[a*(s.w/2-.42),-.08,.48]} s={[.045,.05,1.0]} rot={[.12,0,0]} c={s.trim} metal={.25}/><Box p={[a*(s.w/2-.42),-.22,.3]} s={[.04,.04,.72]} rot={[-.5,0,0]} c={s.trim} metal={.25}/></group>)}
 </group>
}
export default function AlleyFacadeDetails({shop:s}){
 const pub=s.kind==='pub',gap=pub?3:1.9,front=s.d/2,door=shopDoor(s),width=(s.w-gap)/2
 return <group name="shop-facade-finishes">
  {!pub&&s.kind!=='pottery'&&<Awning shop={s}/>}
  <Box p={[0,-.025,front-.1]} s={[gap+.25,.05,.75]} c="#b8b0a0" finish="plaster"/>
  {[-1,1].map(a=><group key={a} position={[a*(s.w+gap)/4,0,front+.13]}><Box p={[0,2.86,0]} s={[width+.08,.07,.13]} c={s.trim}/><Box p={[0,.82,0]} s={[width+.08,.065,.12]} c={s.trim}/>{[-1,1].map(b=><Box key={b} p={[b*(width/2-.10),1.82,0]} s={[.025,1.96,.04]} c={s.kind==='pottery'?'#a7a79d':s.accent} metal={.2}/>)}</group>)}
  {door&&<group name="open-shop-door" position={[door.x,0,door.z]}>
   <Box p={[0,1.32,0]} s={[door.w,2.64,door.d]} c={s.trim}/><Box p={[-door.w/2-.008,1.73,0]} s={[.018,1.42,door.d-.24]} c={s.kind==='pottery'?'#c8c9bc':s.wall} finish="plaster"/>
   <Box p={[-door.w/2-.012,.48,0]} s={[.025,.70,door.d-.23]} c={s.trim}/>
   <Tube p={[-.14,1.21,.58]} r={.023} h={.25} c={s.accent} metal={.65}/>{[-.1,.1].map(y=><Box key={y} p={[-.10,1.21+y,.58]} s={[.1,.025,.025]} c={s.accent} metal={.65}/>)}
   {[.35,1.35,2.35].map(y=><Tube key={y} p={[.02,y,-door.d/2]} r={.035} h={.16} c={s.accent} metal={.5}/>)}
  </group>}
 </group>
}
