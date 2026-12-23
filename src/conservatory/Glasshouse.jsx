import React,{useMemo,useEffect} from 'react'
import * as T from 'three'
import {useFrame} from '@react-three/fiber'
import StaticBatch from '../StaticBatch.jsx'
import {B,Orb,Rod,Link,Rail,Hoop,Floor,seq,gold,wood} from '../arts/Decor.jsx'
import {FLOOR,LOFT,spiral,spiralPoint,aisles,seedWalls,balcony,transept,archCenters,archRadius,glassEnd} from './plan.js'


import Wetlands from './Wetlands.jsx'

const bronze='#8d7549',iron='#43594e',celadon='#aed6c9',h=LOFT-FLOOR
const west=transept[0],span=glassEnd-west,center=west+span/2
const ribs=[west,-23,-17,-11,-5.35,0,5.35,glassEnd]
function Arc({x}){
 return <group position={[x,7.4,-40.15]} rotation={[0,Math.PI/2,0]} scale={[9.84,4.9,1]}>
  <Hoop p={[0,0,0]} w={1} t={.012} arc={Math.PI} c={iron}/>
  <Hoop p={[0,0,0]} w={.965} t={.005} arc={Math.PI} c={gold}/>
 </group>
}
function Roof({weather,time,season}){
 const clock=useMemo(()=>({value:0}),[])
 useFrame(({clock:c})=>clock.value=c.elapsedTime)
 const rain=weather==='rain',winter=season==='winter'||weather==='snow'
 const uniforms=useMemo(()=>({clock,glass:{value:new T.Color(time==='night'?'#6c93ad':time==='evening'?'#f2c698':'#caece5')},rain:{value:+rain},snow:{value:+winter}}),[time,clock,rain,winter])
 return <mesh position={[center,7.4,-40.15]} rotation={[0,0,-Math.PI/2]} scale={[4.9,1,9.84]} userData={{noCameraCollision:true}}>
  <cylinderGeometry args={[1,1,span,48,1,true,Math.PI,Math.PI]}/>
  <shaderMaterial transparent side={T.DoubleSide} depthWrite={false} uniforms={uniforms}
    vertexShader="varying vec2 film;void main(){film=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}"
    fragmentShader={`uniform vec3 glass;uniform float clock,rain,snow;varying vec2 film;
     void main(){
      vec2 g=vec2(film.y*192.,abs(film.x-.5)*95.);float id=fract(sin(floor(g.x)*47.3)*8321.);
      g.y-=clock*(.42+id);vec2 cell=fract(g)-.5;
      float drop=rain*(1.-smoothstep(.04,.17,length(cell*vec2(1.6,.65))))*step(.63,id);
      float frost=snow*(1.-smoothstep(.05,.23,abs(film.x-.5)+.014*sin(g.x*.43)));
      float light=.045*pow(abs(sin(film.x*7.)),8.);
      gl_FragColor=vec4(mix(glass,vec3(1.),.23+frost*.72+drop*.5),.16+light+drop*.61+frost*.64);
      #include <colorspace_fragment>
     }`}/>
 </mesh>
}

function Walls({night}){
 return <>
  {ribs.map((x,i)=>{
   return <group key={x}>
    <Arc x={x}/>
    {[-49.92,-30.4].map(z=><group key={z} position={[x,0,z]}>
     <Rod p={[0,3.72,0]} w={.121} h={7.44} c={iron}/>
     {[.27,.7,5.8,7.15].map(y=><Rod key={y} p={[0,y,0]} w={y<1?.23:.174} h={y===.27?.54:.12} c={bronze}/>)}
     <Link a={[0,5.85,0]} b={[0,8.81,z< -40?1.2:-1.2]} w={.055} c={iron}/>
     {i%2===0&&<Orb p={[0,5.53,z< -40?.15:-.15]} s={[.24,.38,.24]} c="#ffdda5" lit={night}/>}
    </group>)}
   </group>
  })}
  {seq(11,i=>{const a=i*Math.PI/10;return <B key={i} p={[center,7.39+4.9*Math.sin(a),-40.15+9.83*Math.cos(a)]} s={[span,.086,.098]} c={i%2?iron:bronze}/>})}
  {[-49.93,-30.36].map((z,i)=><group key={z}>
   {(i?[[west,-5.35],[5.35,glassEnd]]:[[west,glassEnd]]).map(([l,r])=><group key={l}>
    <B p={[(l+r)/2,.36,z]} s={[r-l,.72,.27]} c="#c0b89f"/>
    <B p={[(l+r)/2,4.02,z]} s={[r-l,6.75,.046]} alpha={.25} c={celadon}/>
    {[.76,2.75,5.72,7.36].map(y=><B key={y} p={[(l+r)/2,y,z]} s={[r-l,.09,.11]} c={y===.76?bronze:iron}/>)}
    {seq(Math.ceil((r-l)/2),k=><B key={k} p={[l+2*k,4,z]} s={[.048,6.7,.05]} c={iron}/>)}
   </group>)}
  </group>)}
  {[west+.05].map(x=><group key={x}>
   <B p={[x,.38,-40.13]} s={[.26,.76,19.6]} c="#b8ae94"/>
   <B p={[x,4,-40.13]} s={[.06,6.8,19.6]} c={celadon} alpha={.23}/>
   <mesh position={[x,7.4,-40.15]} rotation={[0,Math.PI/2,0]} scale={[9.84,4.9,1]}><circleGeometry args={[1,36,0,Math.PI]}/><meshStandardMaterial color={celadon} side={2} transparent opacity={.25} depthWrite={false}/></mesh>
   {seq(11,i=><B key={i} p={[x,4,-49.9+1.95*i]} s={[.12,6.81,.06]} c={iron}/>)}
   {[.75,3.91,7.4].map(y=><B key={y} p={[x,y,-40.14]} s={[.14,.105,19.63]} c={iron}/>)}
   {seq(11,i=><Link key={i} a={[x,7.4,-40.15]} b={[x,7.4+4.88*Math.sin(i*Math.PI/10),-40.15+9.84*Math.cos(i*Math.PI/10)]} w={.038} c={bronze}/>)}
  </group>)}
  {aisles.map(([l,r,n,s],i)=><group key={i}>
   <B p={[(l+r)/2,.49,(n+s)/2]} s={[r-l,.98,s-n]} c={wood}/>
   <B p={[(l+r)/2,2.31,(n+s)/2]} s={[r-l,2.6,s-n]} c={celadon} alpha={.28}/>
   {[1,3.63].map(y=><B key={y} p={[(l+r)/2,y,(n+s)/2]} s={[r-l+.06,.094,s-n+.06]} c={bronze}/>)}
   <Rod p={[r,1.82,s]} w={.085} h={3.64} c={iron}/>
  </group>)}
  {archCenters.map(x=><group key={x} position={[x,0,-30.35]}>
   {[-archRadius,archRadius].map(u=><Rod key={u} p={[u,1.16,0]} h={2.32} w={.087} c={iron}/>)}
   <Hoop p={[0,2.31,0]} w={archRadius} arc={Math.PI} t={.082} c={bronze}/>
  </group>)}
 </>
}

function Stair(){
 const at=(t,r,dy)=>{const p=spiralPoint(t,r);return [p.x,p.level-FLOOR+dy,p.z]}
 return <>
  {seq(spiral.steps,i=>{
   const t=(i+.5)/spiral.steps,a=t*Math.PI*1.5-Math.PI/2,p=spiralPoint(t)
   return <group key={i}>
    <group position={[p.x,p.level-FLOOR-.082,p.z]} rotation={[0,a,0]}>
     <B p={[0,0,0]} s={[.55,.164,2.04]} c="#78533a"/>
     <B p={[.255,.084,0]} s={[.035,.012,2.02]} c="#bda163"/>
    </group>
    {[spiral.inner,spiral.outer].map(r=><group key={r}>
     <Link a={at(i/30,r,1.09)} b={at((i+1)/30,r,1.09)} w={.052} c={wood}/>
     <Link a={at(t,r,-.13)} b={at(t,r,1.07)} w={.03} c={gold}/>
     {i%3===0&&<Orb p={at(t,r,1.09)} s={[.083,.079,.083]} c={gold}/>}
    </group>)}
   </group>
  })}
  <Rod p={[spiral.x,h/2,spiral.z]} w={.28} h={h} c={bronze}/>
  {seq(10,i=><Link key={i} a={[spiral.x,i*h/10-.14,spiral.z]} b={at(i/10,1.56,-.11)} w={.09} c={iron}/>)}
  <B p={[4.91,h-.1,-41.49]} s={[3.58,.2,3.15]} c={wood}/>
  <Rail a={[3.15,h,-43]} b={[3.15,h,-40]}/><Rail a={[3.15,h,-40]} b={[6.7,h,-40]}/>
  <Rail a={[-12,h,-43]} b={[3.12,h,-43]}/><Rail a={[6.7,h,-43]} b={[12,h,-43]}/>
  {[-12,12].map(x=><Rail key={x} a={[x,h,-49.9]} b={[x,h,-43]}/>)}
  <B p={[0,h-.097,-44.045]} s={[24,.18,2.09]} alpha={.34} c="#a9dacf"/>
  {seq(17,i=><B key={i} p={[-12+i*1.5,h-.108,-44.045]} s={[.085,.194,2.11]} c={gold}/>)}
  <B p={[0,h-.21,-43.06]} s={[24,.34,.16]} c={iron}/>
  {[-11.7,-5.55,2.73,10.8].map(x=><Rod key={x} p={[x,h/2,-49.6]} h={h} w={.125} c={iron}/>)}
 </>
}
function GardenPath({points,width}){
 const mesh=useMemo(()=>{
  const line=new T.CatmullRomCurve3(points.map(([x,z])=>new T.Vector3(x,.018,z)))
  const p=[],idx=[]
  for(let i=0;i<=144;i++){
   const q=line.getPoint(i/144),t=line.getTangent(i/144)
   for(const k of [-1,1])p.push(q.x+k*t.z*width,q.y,q.z-k*t.x*width)
   const a=i*2
   if(i)idx.push(a-2,a,a-1,a-1,a,a+1)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(idx);g.computeVertexNormals()
  return g
 },[points,width])
 useEffect(()=>()=>mesh.dispose(),[mesh])
 return <mesh geometry={mesh} receiveShadow><meshStandardMaterial side={2} color="#e3d6b7"/></mesh>
}
const path=[[-24,-38.4],[-19,-40],[-13,-39.6],[-9.9,-40.55],[-4,-36.64],[0,-36],[3.07,-42.6],[8,-44.85],[10.25,-41.82]]
export function House({time,weather,season,open}){
 const night=time==='night'||time==='evening'
 return <>
  <Floor rect={[west,glassEnd,transept[2],-30.4]} level={0} kind="marble"/>
  <Floor rect={[19,30,-50,-44]} level={.025} kind="boards"/>
  <Wetlands night={night}/>
  <Floor rect={[-12,12,balcony[2],-45.08]} level={h} kind="boards"/>
  <GardenPath points={path} width={.91}/>
  <Roof {...{time,weather,season}}/>
  <StaticBatch revision={String(night)}>
   <Walls night={night}/><Stair/>
   {seedWalls.map(([l,r,n,s])=><B key={n} p={[-5.5,h+1.64,(n+s)/2]} s={[.16,3.28,s-n]} c={iron}/>)}
  </StaticBatch>
  <group position={[-5.5,h,-46.4]}>
   {!open?<B p={[0,1.63,0]} s={[.18,3.26,2.32]} c="#375840"/>:<pointLight color="#ffdb96" intensity={3} distance={4} position={[0,2,0]}/>}
   {[-1.16,1.16].map(z=><Rod key={z} p={[0,1.54,z]} w={.08} h={3.08} c={gold}/>)}
   <Hoop p={[0,3.05,0]} r={[0,Math.PI/2,0]} w={1.14} t={.075} arc={Math.PI}/>
  </group>
 </>
}
