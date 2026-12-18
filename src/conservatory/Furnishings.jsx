import React from 'react'
import StaticBatch from '../StaticBatch.jsx'
import {B,Orb,Rod,Link,Hoop,Settle,seq,click,ivory,gold,wood,sage,rose} from '../arts/Decor.jsx'
import {seatDrinkCoaster} from '../bookBarRest.js'
import {FLOOR,LOFT,seats} from './plan.js'

const h=LOFT-FLOOR,flat=[Math.PI/2,0,0]
function Pedestal({r}){
 return <>
  <Rod p={[0,.048,0]} w={r*.75} top={r*.53} h={.096} c={wood}/>
  <Rod p={[0,.39,0]} w={.097} top={.066} h={.71} c={wood}/>
  <Rod p={[0,.72,0]} w={.117} top={r*.78} h={.061}/>
  <Rod p={[0,.777,0]} w={r} h={.066} c={wood}/>
  <Hoop p={[0,.8,0]} w={r-.031} t={.009} r={flat}/>
 </>
}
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
function Salon(){
 return <>
  {seats.slice(0,2).map(({id,x,turn,z},i)=>{
   const table=seatDrinkCoaster(id)
   return <group key={id}>
    <Settle seat={[i?'salon-seat':'glass-chair',null,x,z,turn,-.057]}/>
    <group position={[table.x,0,table.z]}><Pedestal r={.307}/></group>
   </group>
  })}
  <B p={[-5.1,.463,-35.85]} s={[.82,.152,2.26]} c="#c4bba2"/>
  {[-.82,.82].map(d=><Rod key={d} p={[-5.1,.206,-35.85+d]} w={.251} h={.406} c="#a6a68f"/>)}
  <group position={[-13.59,0,-33.92]}>
   <Pedestal r={.642}/>
   <Rod p={[-.35,.832,0]} h={.034} w={.152} c={ivory}/>
   <Rod p={[-.35,.924,0]} h={.153} w={.072} top={.105} c={ivory}/>
   <Rod p={[-.35,1.005,0]} h={.008} w={.092} c="#965a34"/>
   <Hoop p={[-.248,.94,0]} w={.058} t={.012}/>
   <B p={[0,.839,.276]} s={[.451,.054,.286]} c={sage}/>
   <B p={[.087,.883,.271]} s={[.36,.03,.22]} c={ivory} r={[0,.32,0]}/>
   <Orb p={[.168,.911,.289]} s={[.033,.012,.038]} c="#953c33"/>
   <Orb p={[.24,.932,-.22]} s={[.136,.17,.136]} c="#99ae99"/>
   {seq(5,i=><group key={i} rotation={[0,i*2.4,0]}>
    <Link a={[0,1,-.01]} b={[.15,1.33+i*.039,0]} w={.013} c={sage}/>
    <Orb p={[.15,1.33+i*.039,0]} s={[.089,.08,.078]} c={i%2?rose:ivory}/>
   </group>)}
  </group>
  <Pressed p={[-11.49,1.92,-37.31]}/>
  <Rod p={[-11.42,.95,-31.44]} w={.046} h={1.9}/>
  <Rod p={[-11.42,1.78,-31.44]} w={.37} h={.46} top={.198} c={ivory}/>
 </>
}
function Herbarium(){
 return <>
  <group position={[-15,0,-48.07]}>
   <B p={[0,.935,0]} s={[3.73,.136,1.18]}/>
   {[-1,1].flatMap(a=>[-1,1].map(b=><Rod key={a+':'+b} p={[a*1.66,.447,b*.48]} h={.9} w={.087} top={.117} c={wood}/>))}
   <Vials p={[-1.07,1.012,-.17]} n={4}/>
   <Books p={[1.27,1.012,-.231]} n={7}/>
   {[-1,1].map(k=><B key={k} p={[k*.174,1.049,.145]} s={[.339,.033,.487]} r={[0,0,k*.18]} c={ivory}/>)}
   <Hoop p={[.627,1.035,.217]} r={flat} w={.139} t={.022}/>
   <Link a={[.759,1.035,.23]} b={[1.062,1.035,.332]} c={wood} w={.036}/>
   <Rod p={[.345,1.081,-.311]} w={.088} h={.155} c="#344136"/>
   <Orb p={[.456,1.334,-.313]} s={[.064,.233,.034]} r={[0,0,-.46]} c={ivory}/>
  </group>
  {seq(4,i=><Pressed key={i} p={[-16.76+1.17*i,2.37,-49.74]}/>)}
  <group position={[-19.24,0,-46.87]} rotation={[0,Math.PI/2,0]}>
   <B p={[0,1.37,-.24]} s={[5.37,2.74,.15]}/>
   {seq(4,i=><group key={i} position={[0,.54+i*.63,0]}>
    <B p={[0,0,0]} s={[5.39,.074,.57]}/>
    <Books p={[-1.35,.043,0]} n={18}/>
    <Vials p={[1.1,.05,0]} n={5}/>
   </group>)}
  </group>
 </>
}
export default function Furnishings(){
 return <>
  <group onClick={click('garden-teaGlass')}><StaticBatch><Salon/></StaticBatch></group>
  <group onClick={click('garden-desk')}><StaticBatch><Herbarium/></StaticBatch></group>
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
