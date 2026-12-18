import React from 'react'
import {Link,Orb,Rod,Hoop,seq} from './arts/Decor.jsx'
import StaticBatch from './StaticBatch.jsx'

const {sin,cos,PI}=Math
const sides=[-1,1],horizontal=[PI/2,0,0]
function Cluster({p,blossom=false}){
 return <group position={p}>
  {seq(7,i=><group key={i} rotation={[0,i*2.4,0]}>
   <Orb p={[.15,.18+i%3*.049,0]} s={[.075,.26,.037]} r={[0,0,-.89+i%3*.19]} c={i%2?'#4f7750':'#85a156'}/>
   {blossom&&<>
    <Link a={[0,0,0]} b={[.24,.59+.19*sin(i),0]} w={.012} c="#698452"/>
    {seq(3,k=><Orb key={k} p={[.24+k*.019,.58+.19*sin(i)+.068*k,0]} s={[.047-k*.009,.068,.043-k*.008]} c={k===2?'#e3caef':'#a688c3'}/>)}
   </>}
  </group>)}
 </group>
}
function MossFalls(){
 return <>
  {sides.map(k=><group key={k} position={[.86*k,1.45,2.18]}>
   <Cluster p={[0,0,0]}/>
   {seq(10,i=><group key={i} position={[(i%5-2)*.14,.08-.23*Math.floor(i/5),-.29-.08*sin(i)]}>
    <Orb p={[0,0,0]} s={[.244,.143,.19]} c={i%2?'#637831':'#7b9042'}/>
    <Link a={[0,0,0]} b={[.036,-.41-.17*sin(3*i),-.09]} w={.018} c="#496941"/>
    {seq(4,j=><Orb key={j} p={[.03,-.08-j*.094,-.062-j*.017]} s={[.062,.101,.022]} r={[0,0,j%2?.7:-.75]} c="#8aa54c"/>)}
   </group>)}
  </group>)}
 </>
}
function LotusLights(){
 // Ivory lotus-shaped ceramic lamps at the back lip of the milky pool.
 return sides.map(k=><group key={k} position={[k*1.85,.1,k>0?1.64:1.48]} scale={k>0?1:.74}>
  <Rod p={[0,.32,0]} h={.7} w={.29} top={.21} c="#aa9775"/>
  <Hoop p={[0,.62,0]} r={horizontal} w={.27} t={.051}/>
  <Orb p={[0,.94,0]} s={[.218,.33,.218]} c="#ffdfa4" lit/>
  {seq(16,i=><group key={i} rotation={[0,i*PI/4+(i<8?.39:0),0]}>
   <Orb p={[i<8?.23:.389,i<8?.88:.74,0]} s={[.074,.323,.134]} r={[0,0,i<8?-.51:-1.23]} c={i<8?'#fff5db':'#e8cfaf'}/>
  </group>)}
 </group>)
}
function HerbSpring(){
 return <>
  {sides.map(k=><group key={k} position={[k*2.23,.32,1.04]}>
   {seq(3,i=><Cluster key={i} p={[k*(i-1)*.34,.08*sin(i),-.26*i+.2]} blossom/>)}
  </group>)}
  <group position={[-1,.05,1.38]}>
   {seq(3,i=><group key={i} position={[.16*i,0,.079*i]}>
    <Rod p={[0,.84-.087*i,0]} h={1.68-.174*i} w={.082} c="#8c9953"/>
    {seq(4,j=><Rod key={j} p={[0,.24+j*.332,0]} h={.032} w={.087} c="#c2b467"/>)}
   </group>)}
   <Rod p={[.15,1.018,-.317]} h={1.01} w={.119} r={[PI/2-.19,0,0]} c="#aeac63"/>
   <Rod p={[.15,.922,-.813]} h={.012} w={.087} r={[PI/2-.19,0,0]} c="#3b4130"/>
   {seq(4,i=><Hoop key={i} p={[.149,.771+i*.031,.082]} r={horizontal} w={.269} t={.017} c="#80613b"/>)}
   <Link a={[.15,.912,-.82]} b={[.15,.09,-.97]} w={.034} c="#d1ebe1"/>
  </group>
 </>
}
function FloweringBough(){
 return <group position={[2.04,.07,1.04]}>
  <Link a={[0,0,0]} b={[.21,1.34,.09]} w={.131} c="#5e4134"/>
  {seq(6,i=>{
   const p=[.21-.47*i,1.26+.19*i+.16*sin(2*i),.09-.116*i]
   return <group key={i}>
    <Link a={[.21,1.24,.09]} b={p} w={.068-i*.008} c="#704937"/>
    {seq(6,j=><group key={j} position={[p[0]+.35*cos(j*2.4),p[1]+.24*sin(j*4),p[2]+.36*sin(j*2.4)]}>
     <mesh scale={[.293,.213,.242]}><icosahedronGeometry args={[1,1]}/><meshStandardMaterial color={['#e39193','#f4bcb4','#ffded2'][j%3]}/></mesh>
     {seq(5,k=><Orb key={k} p={[.073*cos(k*1.257),.073*sin(k*1.257),-.222]} s={[.063,.058,.03]} c={j%2?'#fff0e7':'#ffbcae'}/>)}
     <Orb p={[0,0,-.229]} s={[.042,.04,.038]} c="#d69238"/>
    </group>)}
   </group>
  })}
 </group>
}
function SunsetReeds(){
 return <>
  <group position={[.19,.4,2.54]}>
   <Rod p={[0,.387,0]} h={.94} w={.055} c="#764221"/>
   <Hoop p={[0,1.124,0]} w={.684} t={.035} c="#9e6434"/>
   <Rod p={[0,1.124,0]} h={.067} w={.584} r={horizontal} c="#f29035"/>
   <Orb p={[0,1.124,-.039]} s={[.56,.56,.069]} c="#ff9c44" lit/>
   {seq(4,i=><Link key={i} a={[-.49-i*.05,.748+.115*i,-.12]} b={[.41+i*.069,.748+.115*i,-.12]} w={.02} c="#895930"/>)}
  </group>
  {sides.map(k=><group key={k} position={[k*1.59,.09,1.48]}>
   {seq(17,i=><group key={i} position={[.38*sin(i*4),0,.53*cos(i*4)]} rotation={[0,0,.34*sin(i*5)]}>
    <Rod p={[0,.63+.17*sin(i),0]} h={1.26+.34*sin(i)} w={.014} c="#b5914d"/>
    <Orb p={[0,1.29+.34*sin(i),0]} s={[.052,.241,.057]} c={i%2?'#e6bb77':'#f8db98'}/>
   </group>)}
  </group>)}
 </>
}
const plants={brook:MossFalls,milk:LotusLights,herb:HerbSpring,bloom:FloweringBough,dusk:SunsetReeds}
export default function BathPlantings({id}){
 const Specimen=plants[id]
 return <group name={id+' shoreline'} userData={{noCameraCollision:true}}>
  <StaticBatch><Specimen/></StaticBatch>
 </group>
}
