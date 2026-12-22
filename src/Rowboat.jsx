import React,{useEffect,useMemo} from 'react'
import {BufferGeometry,Float32BufferAttribute,DoubleSide} from 'three'
import {B,Hoop,Link,Orb,Rod,seq,ivory,gold} from './arts/Decor.jsx'
import StaticBatch from './StaticBatch.jsx'
import {Touch} from './between/Details.jsx'

const oak='#8d5536',teal='#204f54',trim='#dca765'
function plank(u,v,side){
 const width=.99-.44*(1-v)**2
 const flare=Math.abs(u)**2.2
 return [side*width*(1-flare*.97),-.32+1.02*v+.27*flare,u*2.28]
}
function Strake({side,start,end,color}){
 const geometry=useMemo(()=>{
  const g=new BufferGeometry(),vertices=[],indices=[]
  for(let i=0;i<=24;i++){
   for(const v of [start,end])vertices.push(...plank((i-12)/12,v,side))
   const n=i*2
   if(i)indices.push(n-2,n-1,n,n,n-1,n+1)
  }
  g.setAttribute('position',new Float32BufferAttribute(vertices,3))
  g.setIndex(indices);g.computeVertexNormals()
  return g
 },[side,start,end])
 useEffect(()=>()=>geometry.dispose(),[geometry])
 return <mesh geometry={geometry}><meshStandardMaterial color={color} side={DoubleSide}/></mesh>
}
export function Hull(){
 return <StaticBatch>
  {[-1,1].map(s=><group key={s}>
   {[teal,'#2b6461',ivory,teal,trim].map((c,i)=>{
    const cuts=[0,.43,.51,.58,.94,1]
    return <Strake key={i} side={s} start={cuts[i]} end={cuts[i+1]} color={c}/>
   })}
   {seq(20,i=><Link key={i} a={plank((i-10)/10,1,s)} b={plank((i-9)/10,1,s)} w={.044} c={oak}/>)}
   {seq(7,i=><Link key={i} a={plank((i-3)*.23,.2,s)} b={plank((i-3)*.23,.97,s)} c={oak} w={.034}/>)}
   <Link a={[0,-.19,s*2.28]} b={[0,1.06,s*2.28]} w={.064} c={oak}/>
   <Hoop p={[s*.96,.75,.56]} w={.082} t={.019} r={[0,Math.PI/2,0]}/>
   <Rod p={[s*.965,.692,.56]} h={.17} w={.029}/>
  </group>)}
  {seq(17,i=><B key={i} p={[0,.242,(i-8)*.22]} s={[1.72*(1-((i-8)/10.2)**2),.063,.211]} c={i%2?oak:'#ae7148'}/>)}
  {[-1,0,1].map(k=><group key={k} position={[0,.51,k*1.21]}>
   <B p={[0,0,0]} s={[1.94-.49*k*k,.097,.44]} c={trim}/>
   {!k&&<B p={[0,.061,0]} s={[1.36,.073,.39]} c="#a35237"/>}
   {[-1,1].map(s=><Rod key={s} p={[s*(.77-.23*k*k),.05,0]} w={.023} h={.012}/>)}
  </group>)}
  {seq(4,i=><Hoop key={i} p={[-.12,.578+i*.034,-1.21]} r={[Math.PI/2,0,0]} w={.162+.014*i} t={.027} c="#e1c99b"/>)}
 </StaticBatch>
}

export default function Rowboat({vessel,oars,wake}){
 return <group ref={vessel} name="나룻배" userData={{noCameraCollision:true}}>
  <Touch id="rowboat">
   <Hull/>
   {[-1,1].map((s,i)=><group key={s} position={[s*.99,.74,.56]} ref={el=>oars.current[i]=el}>
    <Rod p={[s*.54,0,0]} w={.043} h={2.53} r={[0,0,Math.PI/2]} c={trim}/>
    <Rod p={[-s*.64,0,0]} w={.053} h={.24} r={[0,0,Math.PI/2]} c={oak}/>
    <Orb p={[s*1.79,0,0]} s={[.46,.052,.164]} c={oak}/>
    <B p={[s*1.98,0,0]} s={[.066,.083,.24]} c={gold}/>
   </group>)}
  </Touch>
  <group ref={wake}>
   {seq(8,i=><mesh key={i} rotation={[-Math.PI/2,0,0]}>
    <ringGeometry args={[.947,1,32]}/><meshBasicMaterial transparent depthWrite={false} color="#ebfffb"/>
   </mesh>)}
  </group>
 </group>
}
