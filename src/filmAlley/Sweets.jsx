import React,{useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import {Box,Tube,Ball,Ring,StaticBatch,Glass,Staff,Lit,Sign,Entry,Strut,repeat,brass,pi,sides,hotspot} from './Kit.jsx'
import {useFilm} from './useFilm.js'
import {openAt} from './places.js'
import {actions} from './records.js'
const blush='#edb6be',ivory='#fff0da',plum='#873856',sea='#469fa3'
const glazes=['#d35d81','#91ac72','#ffe6ac'],ribbons=['#4574a2','#e9919f','#874672']
export function Parcel({p,ribbon=sea,scale=1}){
 return <group position={p} scale={scale}>
  <Box p={[0,.32,0]} s={[1,.62,.87]} c={blush}/>
  <Box p={[0,.62,0]} s={[1.05,.105,.91]} c="#f9cbd2"/>
  <Box p={[0,.35,0]} s={[.11,.69,.926]} c={ribbon}/>
  <Box p={[0,.35,0]} s={[1.06,.69,.096]} c={ribbon}/>
  {sides.map(a=><group key={a} position={[a*.145,.76,0]} rotation={[0,0,a*.34]} scale={[1,.5,1]}>
   <Ring r={.14} t={.035} c={ribbon}/>
  </group>)}
 </group>
}
export function Cake({p,flavour=0,scale=1}){
 return <group position={p} scale={scale}>
  <Tube r={.47} h={.066} c={ivory}/>
  <Ring r={.456} t={.016} p={[0,.037,0]} rot={[pi/2,0,0]} c={brass}/>
  {repeat(flavour===1?2:3,i=><group key={i} position={[0,.19+i*.267,0]}>
   <Ball s={[.36-.067*i,.174,.36-.067*i]} c={i%2?'#dfa762':'#be7e43'}/>
   <Ball p={[0,.083,0]} s={[.346-i*.067,.123,.346-i*.067]} c={glazes[(flavour+i)%3]}/>
   <Ring p={[0,.164,0]} r={.272-i*.067} t={.037} c={ivory} rot={[pi/2,0,0]}/>
  </group>)}
  <Ball p={[0,flavour===1?.72:.99,0]} s={[.086,.095,.086]} c="#ad3444"/>
 </group>
}
export function Boutique({time,open}){
 const m=useFilm().memories,on=openAt('mendls',time),glaze=Math.max(0,actions.pastry.indexOf(m.pastry))
 const station=id=>hotspot(open,'mendls:'+id)
 return <group name="mendls-salon">
  <StaticBatch revision={String(on)}>
   <Entry width={16} z={9.5} ink={plum}/>
   <Box p={[0,7.7,0]} s={[16,.26,19]} c={ivory} finish="plaster"/>
   <Box p={[0,-.117,0]} s={[16,.22,19]} c="#f5dec7" finish="plaster"/>
   {repeat(120,i=><Box key={i} p={[(i%8-3.5)*2+(Math.floor(i/8)%2?-.44:.44),0,(Math.floor(i/8)-7)*1.24]} s={[.28,.015,.28]} c="#ab7568" rot={[0,pi/4,0]}/>)}
   <Box p={[0,4,-9.5]} s={[16,8,.2]} c={blush} finish="plaster"/>
   {sides.map(a=><group key={a}>
    <Box p={[a*8,4,0]} s={[.2,8,19]} c={blush} finish="plaster"/>
    {[.3,1.28,5.62,6.97].map(y=><group key={y}>
     <Box p={[a*7.78,y,0]} s={[.36,.22,19]} c={ivory}/>
     <Box p={[a*7.58,y+.13,0]} s={[.035,.054,19]} c={brass}/>
     <Box p={[a*4,y,-9.2]} s={[8,.27,.27]} c={ivory}/>
    </group>)}
    {repeat(4,i=><group key={i} position={[a*7.76,0,i*4.3-6.45]} rotation={[0,-a*pi/2,0]}>
     <Box p={[0,3.48,.02]} s={[3.1,3.56,.21]} c={ivory}/>
     <Box p={[0,3.48,.16]} s={[2.96,3.4,.08]} c="#d88d9e"/>
     <Box p={[0,3.48,.22]} s={[2.75,3.2,.09]} c={ivory} glow={on?'#e8c59d':undefined}/>
     <Ring p={[0,3.5,.3]} r={1.07} t={.055} c={brass}/>
     <Ball p={[0,3.5,.29]} s={[1.04,1.04,.045]} c="#e7c0bf"/>
     <Box p={[1.94,3.42,.13]} s={[.23,6.86,.36]} c={ivory}/>
    </group>)}
    <group position={[a*5.45,.2,-8.94]}>
     <Box p={[0,2.55,0]} s={[4.35,5.1,.54]} c={plum}/>
     {repeat(4,i=><group key={i} position={[0,.25+i*1.17,0]}>
      <Box s={[4.45,.115,1.3]} c={ivory}/>
      {repeat(4,j=><Parcel key={j} p={[(j-1.5)*1,.066,.62]} ribbon={ribbons[(i+j)%3]} scale={.86}/>)}
     </group>)}
    </group>
   </group>)}
   <Ring p={[0,3.74,-9.29]} r={1.98} t={.084} c={brass}/>
   <Ball p={[0,3.74,-9.32]} s={[1.91,1.91,.045]} c={ivory}/>
   <Box p={[0,.57,-4.64]} s={[6.36,1.14,2.05]} c={blush}/>
   {repeat(5,i=><Box key={i} p={[(i-2)*1.22,.59,-3.58]} s={[1.08,.73,.06]} c={ivory}/>)}
   <Box p={[0,1.18,-4.64]} s={[6.51,.092,2.13]} c="#fff2e6"/>
   {[-4,2].map(z=><group key={z} position={[0,5.2,z]}>
    <Tube p={[0,1.2,0]} r={.049} h={2.43} c={brass}/>
    <Ring r={1.28} c={brass} t={.072} rot={[pi/2,0,0]}/>
    {repeat(10,i=><group key={i} rotation={[0,.2*pi*i,0]}>
     <Strut a={[0,.7,0]} b={[1.28,0,0]} r={.03} c={brass}/>
     <Lit p={[1.28,-.21,0]} s={[.16,.23,.16]} c="#ffe5ae" power={on?1:.08}/>
    </group>)}
   </group>)}
  </StaticBatch>
  <Sign text="Mendl’s" sub="P Â T I S S E R I E" ink={plum} plain position={[0,3.73,-9.15]} width={4.7} height={1.52} handwritten/>
  <Staff role="chef" open={on} p={[-.9,.2,-5.8]} onClick={station('tasting')}/>
  <group onClick={station('tasting')}><Cake p={[.66,1.26,-4.45]} flavour={glaze}/></group>
  {sides.map(a=><group key={a} position={[a*4.65,0,2]} onClick={station(a===1?'wrap':'tasting')}>
   <StaticBatch>
    <Box p={[0,.53,0]} s={[2.57,1.06,5.72]} c={plum}/>
    <Box p={[0,.55,0]} s={[2.64,.88,5.8]} c={blush}/>
    <Box p={[0,1.1,0]} s={[2.74,.135,5.94]} c={ivory}/>
    {repeat(4,i=><Cake key={i} p={[0,1.22,i-2.22]} flavour={i%3} scale={.8}/>)}
    <Glass p={[0,1.73,-.87]} s={[2.48,1.2,4]} opacity={.105}/>
    {sides.map(x=><group key={x}>
     {sides.map(z=><Tube key={z} p={[x*1.22,1.74,-.87+z*2]} r={.033} h={1.16} c={brass}/>)}
     <Box p={[x*1.22,2.33,-.87]} s={[.074,.062,4]} c={brass}/>
    </group>)}
   </StaticBatch>
   <Sign text={a===1?'리본 포장':'오늘의 디저트'} position={[0,.61,2.94]} width={1.93} height={.49} color={plum}/>
   {a===1?<Parcel p={[0,1.18,2]} ribbon={ribbons[actions.ribbon.indexOf(m.ribbon)]} scale={m.ribbon?1.52:.9}/>:<Cake p={[0,1.22,2]} flavour={glaze} scale={1.35}/>}
  </group>)}
  <pointLight position={[0,4.64,1.6]} color="#fff4df" intensity={on?74:21} distance={19}/>
  <pointLight position={[0,4.5,-5]} color="#ffe6cf" intensity={on?50:13} distance={14}/>
 </group>
}
