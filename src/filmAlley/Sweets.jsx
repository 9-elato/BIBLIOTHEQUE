import React,{useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import {Box,Tube,Ball,Ring,StaticBatch,Glass,Staff,Lit,Sign,Entry,Strut,repeat,brass,pi,sides,hotspot} from './Kit.jsx'
import {useFilm} from './useFilm.js'
import {hotelFloors,stairRun,stairX,stairWidth,railX,railZ,stairHeight} from './hotelLayout.js'
import {byFilm,openAt} from './places.js'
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
const walnut='#50262a',peach='#efafa2',carpet='#951f37'
function Balcony({p,width,turn=0}){
 return <group position={p} rotation={[0,turn,0]}>
  <Box p={[0,-.27,-1.11]} s={[width,.55,2.24]} c={ivory}/>
  <Box p={[0,-.12,.041]} s={[width,.08,.14]} c={brass}/>
  <Box p={[0,-.51,.033]} s={[width,.078,.11]} c={walnut}/>
  {[.085,1.01,1.19].map(y=><Box key={y} p={[0,y,0]} s={[width,.084,.117]} c={walnut}/>)}
  {repeat(Math.floor(width/.24),i=><Tube key={i} p={[.12-width/2+i*.24,.6,0]} r={i%6?.036:.073} h={1.22} c={walnut}/>)}
 </group>
}
function Chandelier({z,y,on}){
 return <group position={[0,y,z]} name="hotel-chandelier">
  <Tube p={[0,(16-y)/2,0]} r={.072} h={16-y} c={walnut}/>
  {repeat(5,i=><Ball key={i} p={[0,i*.39,0]} s={[.14,.24,.14]} c={brass}/>)}
  {[1.68,1.08,.54].map((r,j)=><group key={r} position={[0,-.63*j,0]}>
   <Ring r={r} t={.074} c={walnut} rot={[pi/2,0,0]}/>
   <Ring p={[0,.12,0]} r={r} t={.03} c={brass} rot={[pi/2,0,0]}/>
   {repeat(18-j*5,i=><group key={i} rotation={[0,2*pi*i/(18-j*5),0]}>
    <Strut a={[0,j*.63+1.41,0]} b={[0,0,r]} r={.027} c={brass}/>
    <Tube p={[0,-.085,r]} r={.092} h={.22} c={walnut}/>
    <Lit p={[0,-.273,r]} s={[.118,.146,.118]} c="#ffdfad" power={on?1.65:.4}/>
   </group>)}
  </group>)}
 </group>
}
function GalleryStairs({side}){
 const steps=32,run=stairRun*2/steps
 return <group name={side<0?'west-stair':'east-stair'} position={[side*stairX,0,0]}>
  {hotelFloors.slice(1).map((top,i)=>{
   const bottom=hotelFloors[i],rise=(top-bottom)/steps
   return <group key={top}>
    {repeat(steps,j=>{
     const z=stairRun-(j+.5)*run,h=stairHeight(i,z)
     return <group key={j} position={[0,h,z]}>
      <Box p={[0,-rise,0]} s={[stairWidth,rise*2,run+.012]} c={walnut}/>
      <Box p={[0,.012,0]} s={[stairWidth*.74,.027,run+.01]} c={carpet} finish="fabric"/>
      <Box p={[0,.024,run*.46]} s={[stairWidth*.8,.023,.033]} c={brass}/>
     </group>
    })}
    {sides.map(a=><group key={a} position={[a*stairWidth*.49,0,0]}>
     {repeat(steps+1,j=><Tube key={j} p={[0,bottom+j*rise+.48,stairRun-j*run]} r={j%4?.025:.059} h={1.02} c={j%4?brass:walnut}/>)}
     <Strut a={[0,bottom+1,stairRun]} b={[0,top+1,-stairRun]} r={.083} c={walnut}/>
     <Strut a={[0,bottom+1.07,stairRun]} b={[0,top+1.07,-stairRun]} r={.029} c={brass}/>
     {sides.map(d=><Lit key={d} p={[0,(d>0?bottom:top)+1.16,d*stairRun]} s={[.128,.16,.128]} c="#ffd492"/>)}
    </group>)}
    {sides.map(d=><Box key={d} p={[0,top-.26,d*10.5]} s={[3.36,.52,5]} c={ivory}/>)}
    <Box p={[-side*1.34,top-.26,0]} s={[.25,.52,16]} c={walnut}/>
    <Box p={[-side*1.34,top+.49,0]} s={[.065,1,16]} c={walnut}/>
    <Box p={[-side*1.34,top+1,0]} s={[.14,.07,16]} c={brass}/>
   </group>
  })}
  <Box p={[0,hotelFloors[2]+.52,stairRun]} s={[stairWidth,1.04,.1]} c={walnut}/>
  <Box p={[0,hotelFloors[2]+1.06,stairRun]} s={[stairWidth,.07,.15]} c={brass}/>
 </group>
}
function Atrium({on}){
 return <group name="grand-budapest-atrium">
  <Entry width={28} z={13} ink={plum}/>
  <Box p={[0,11.93,13]} s={[28,8.16,.24]} c={peach}/>
  <Box p={[0,16.1,0]} s={[28,.26,26]} c={ivory} finish="plaster"/>
  <Box p={[0,-.117,0]} s={[28,.22,26]} c="#e4b297" finish="plaster"/>
  <Box p={[0,8,-13]} s={[28,16,.2]} c={peach} finish="plaster"/>
  <Box p={[0,.008,1.32]} s={[13.31,.031,22.98]} c={carpet} finish="fabric"/>
  {sides.map(a=><group key={a}>
   {[6.15,6.44,2.66].map(x=><Box key={x} p={[a*x,.027,1.32]} s={[.069,.009,22.92]} c="#e2a15e"/>)}
   {repeat(9,i=><Box key={i} p={[a*2.26,.029,11.6-i*2.42]} s={[.285,.011,.285]} rot={[0,pi/4,0]} c={brass}/>)}
   <Box p={[a*14,8,0]} s={[.24,16,26]} c={peach} finish="plaster"/>
   {repeat(5,i=><group key={i} position={[a*13.71,0,10-i*5]} rotation={[0,-a*pi/2,0]}>
    <Box p={[0,2.39,0]} s={[4.87,4.79,.235]} c="#aa6852" finish="plaster"/>
    <Box p={[0,2.26,.14]} s={[3.88,4.36,.12]} c={walnut}/>
    {repeat(3,j=><Box key={j} p={[(j-1)*1.22,2.41,.22]} s={[1.13,3.55,.095]} c="#c58c78" glow={on?'#ffd29d':'#5b3438'}/>)}
    {[7.32,12.12].map(y=><group key={y}>
     <Box p={[0,y,0]} s={[2.24,3.61,.242]} c={ivory}/>
     <Box p={[0,y,.116]} s={[1.98,3.37,.135]} c={walnut}/>
     <Box p={[0,y+.43,.196]} s={[1.6,2.23,.048]} c="#e39589"/>
    </group>)}
   </group>)}
   <GalleryStairs side={a}/>
   {hotelFloors.slice(1).map(y=><Balcony key={y} p={[a*railX,y,0]} width={26} turn={-a*pi/2}/>)}
   {[-8,0,8].map(z=><group key={z} position={[a*7.59,0,z]}>
    <Box p={[0,8,0]} s={[1.03,16,1.05]} c={ivory} finish="plaster"/>
    <Box p={[0,2.35,0]} s={[1.22,4.7,1.21]} c="#b47453" finish="plaster"/>
    {[.22,4.68,9.6,15.56].map(y=><group key={y}>
     <Box p={[0,y,0]} s={[1.38,.245,1.37]} c={walnut}/>
     <Box p={[0,y+.176,0]} s={[1.44,.09,1.41]} c={brass}/>
    </group>)}
    <Lit p={[-a*.642,3.44,0]} s={[.216,.37,.24]} c="#ffdf9d" power={on?1:.26}/>
    <Box p={[-a*1.6,14.65,0]} s={[.74,4.7,.94]} c={ivory} rot={[0,0,-a*.85]}/>
   </group>)}
   <group position={[a*6.07,0,-8.73]}>
    <Tube r={.54} top={.79} h={1.32} p={[0,.66,0]} c={walnut}/>
    <Tube r={.86} h={.16} p={[0,1.34,0]} c={brass}/>
    {repeat(13,i=><group key={i} rotation={[0,i*2.39,0]}>
     <Strut a={[0,1.18,0]} b={[0,2.88+i%3*.45,1.19]} r={.048} c="#375443"/>
     <mesh position={[0,2.67+i%3*.51,.89]} scale={[.302,1.32,.128]} rotation={[.87,0,0]}>
      <sphereGeometry args={[1,10,9]}/><meshStandardMaterial color={i%2?'#284433':'#3b674c'}/>
     </mesh>
    </group>)}
   </group>
  </group>)}
  {hotelFloors.slice(1).map(y=>sides.map(a=><Balcony key={y+'-'+a} p={[0,y,a*railZ]} width={railX*2} turn={a>0?pi:0}/>))}
  {repeat(3,i=><group key={i} position={[(i-1)*4.83,0,-12.69]}>
   {[0,5.16,9.96].map(y=><group key={y} position={[0,y,0]}>
    <Box p={[0,1.866,0]} s={[3.15,3.75,.25]} c={walnut}/>
    <Ball p={[0,3.71,0]} s={[1.57,.79,.14]} c={walnut}/>
    <Ball p={[0,3.72,.04]} s={[1.32,.59,.144]} c={ivory}/>
    {sides.map(a=><group key={a}>
     <Box p={[a*.726,1.74,.16]} s={[1.38,3.48,.09]} c="#ad6068"/>
     <Box p={[a*.726,2.17,.214]} s={[1.06,1.89,.066]} c="#bd9490" glow={on?'#ffc38d':undefined}/>
     <Tube p={[a*.16,1.16,.31]} r={.048} h={.57} c={brass}/>
    </group>)}
   </group>)}
  </group>)}
  <Chandelier z={-4.58} y={8.52} on={on}/><Chandelier z={4.21} y={9.24} on={on}/>
  <group position={[0,0,-4.65]}>
   {[3.41,3.59,3.95].map(r=><Ring key={r} p={[0,.045,0]} r={r} t={.035} rot={[pi/2,0,0]} c={brass}/>)}
   {repeat(28,i=><group key={i} rotation={[0,pi*i/14,0]}>
    <Box p={[0,.59,2.26]} s={[.513,1.16,.16]} c={walnut}/>
    <Box p={[0,.6,2.36]} s={[.44,.816,.064]} c="#9c4940"/>
    <Box p={[0,1.2,2.26]} s={[.593,.126,.595]} c={ivory}/>
   </group>)}
   <Ring p={[0,1.074,0]} r={2.384} t={.046} rot={[pi/2,0,0]} c={brass}/>
  </group>
 </group>
}
export function Boutique({time,open}){
 const m=useFilm().memories,on=openAt('mendls',time),glaze=Math.max(0,actions.pastry.indexOf(m.pastry))
 const station=id=>hotspot(open,'mendls:'+id)
 return <group name="mendls-salon">
  <StaticBatch revision={String(on)}>
   <Atrium on={on}/>
   {sides.map(a=><group key={a} position={[a*8.84,.2,-12.2]}>
    <Box p={[0,2.21,-.26]} s={[3.57,4.46,.49]} c={plum}/>
    {repeat(4,i=><group key={i} position={[0,.16+i*1.09,0]}>
     <Box s={[3.6,.115,1.23]} c={ivory}/>
     {repeat(3,j=><Parcel key={j} p={[(j-1)*1,.066,.24]} ribbon={ribbons[(i+j)%3]} scale={.83}/>)}
    </group>)}
   </group>)}
  </StaticBatch>
  <Sign text={byFilm.mendls.name} sub="P Â T I S S E R I E" ink={ivory} color={plum} position={[0,.63,-2.18]} width={2.51} height={.64}/>
  <Sign text="GRAND BUDAPEST HOTEL" ink={plum} color={ivory} position={[0,4.91,-10.59]} width={6.13} height={.64}/>
  {sides.map(a=>hotelFloors.map((y,i)=><Sign key={a+'-'+i} text={i<2?(i+2)+'층 회랑 ↑':'3층 회랑'} ink={ivory} color={plum} position={[a*12.26,y+2.05,-12.72]} width={2.85} height={.62}/>))}
  {sides.map(a=>hotelFloors.slice(0,2).map((y,i)=><Sign key={a+'-'+i} text={(i+2)+'층 ↑'} position={[a*11,y+.59,8.09]} width={1.21} height={.44} color={plum}/>))}
  <Staff role="chef" open={on} p={[-.6,.01,-3.36]} onClick={station('tasting')}/>
  <group onClick={station('tasting')}><Cake p={[.66,1.26,-2.49]} flavour={glaze}/></group>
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
  <pointLight position={[0,10.85,-1.6]} color="#ffceac" intensity={on?121:44} distance={22}/>
  <pointLight position={[0,4.64,1.6]} color="#fff4df" intensity={on?74:21} distance={19}/>
  <pointLight position={[0,4.5,-5]} color="#ffe6cf" intensity={on?50:13} distance={14}/>
 </group>
}
