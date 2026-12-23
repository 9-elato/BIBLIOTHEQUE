import React from 'react'
import StaticBatch from '../StaticBatch.jsx'
import {B,Orb,Rod,Link,seq,click,ivory,gold,wood,sage,rose} from '../arts/Decor.jsx'
import {FLOOR,LOFT} from './plan.js'

const h=LOFT-FLOOR
function Pressed({p}){
 return <group position={p}>
  <B p={[0,0,0]} s={[.84,1.2,.066]} c={wood}/><B p={[0,0,.039]} s={[.77,1.13,.031]} c={gold}/>
  <B p={[0,0,.064]} s={[.68,1.036,.026]} c={ivory}/>
  <Link a={[-.09,-.39,.09]} b={[.09,.39,.09]} w={.009} c={sage}/>
  {seq(7,i=><Orb key={i} p={[(i%2?.095:-.095)+(i-3)*.022,(i-3)*.102,.098]} s={[.125,.047,.013]} c={i===6?rose:sage} r={[0,0,i%2?.39:-.39]}/>)}
 </group>
}
function Vials({p,n}){
 return <group position={p}>{seq(n,i=><group key={i} position={[.36*(i-(n-1)/2),0,0]} scale={.72+.14*(i%3)}>
  {seq(5,k=><Orb key={k} p={[.05*Math.sin(k*2),.046+.032*k,.036*Math.cos(k)]} s={[.053,.038,.042]} c={[rose,'#b3a175',sage][i%3]}/>)}
  <mesh position={[0,.162,0]}><cylinderGeometry args={[.122,.122,.32,12]}/><meshStandardMaterial color="#9dccc5" transparent opacity={.29} depthWrite={false}/></mesh>
  <Rod p={[0,.35,0]} h={.056} w={.106} c="#9b7551"/>
  <B p={[0,.173,.121]} s={[.153,.08,.014]} c={ivory}/>
 </group>)}</group>
}
function Books({p,n}){
 return <group position={p}>{seq(n,i=><group key={i} position={[(i-(n-1)/2)*.111,0,0]}>
  <B p={[0,.18,0]} s={[.104,.354+.05*(i%3),.273]} c={[wood,'#845445','#526d55','#67566c'][i%4]}/>
  <B p={[0,.229,.141]} s={[.076,.052,.012]} c={gold}/>
 </group>)}</group>
}
export default function Furnishings(){
 return <>
  <group position={[8.92,h,-48.84]} onClick={click('garden-press')}><StaticBatch>
   <B p={[0,.49,0]} s={[3,.98,1.12]}/><Books p={[.69,1,0]} n={10}/><Vials p={[-.74,1,0]} n={3}/>
   {[-.91,.06,1.03].map(x=><Pressed key={x} p={[x,2,-.59]}/>)}
  </StaticBatch></group>
  <group position={[-8.87,h,-48.89]} onClick={click('garden-seed')}><StaticBatch>
   <B p={[0,.416,0]} s={[4.85,.832,1.13]}/><Vials p={[-1.27,.846,0]} n={5}/><Books p={[1.69,.846,0]} n={8}/>
   <Pressed p={[-1.61,1.92,-.665]}/>
  </StaticBatch></group>
 </>
}
