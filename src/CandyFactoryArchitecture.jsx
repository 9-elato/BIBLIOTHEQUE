import React from 'react'
import {Box,Tube,Ball,Ring,StaticBatch,Sign,Strut,Lit,pi,repeat,sides,brass} from './filmAlley/Kit.jsx'
import {Cabinet,Pipe,Swirl,flat,ink,cream,gold,mint,drops,useMotion} from './CandyFactoryPrimitives.jsx'
import {interiorShell} from './alleyInteriorLayout.js'
import {balcony} from './candyFactoryLayout.js'

function Fountain(){
 const ref=useMotion((g,t)=>{g.children.forEach((b,i)=>{
  const f=(t*.48+i*.73)%1
  b.position.y=4.77-4*f*f;b.scale.y=.1+f*.21
 })})
 return <group name="chocolate-fountain" position={[0,0,21]}>
  <StaticBatch>
   <Tube r={2.49} h={.36} top={2.62} p={[0,.18,0]} c={mint}/>
   <Tube r={.49} h={5.18} p={[0,2.57,0]} c={gold}/>
   {[2.48,1.78,1.22,.74].map((r,j)=><group key={j} position={[0,.49+j*1.4,0]}>
    <Tube p={[0,-.15,0]} r={r*.65} top={r} h={.57} c={j%2?mint:'#e69387'}/>
    <Ring p={[0,.11,0]} r={r} rot={flat} t={.093} c={gold}/>
    <Tube p={[0,.178,0]} r={r*.995} h={.12} c="#783724" roughness={.14}/>
    {repeat(16,i=><group key={i} rotation={[0,i*pi/8,0]}>
     <Ball p={[0,-.16,r*.88]} s={[.075,.093,.072]} c={cream}/>
     {j>0&&<Pipe points={[[0,.19,r*.81],[0,.16,r+.04],[0,-.22,r+.18],[0,-1.18,r+.28]]} r={i%3?.074:.146} c="#803b22"/>}
    </group>)}
   </group>)}
   <Swirl p={[0,5.92,0]} scale={.83}/>
  </StaticBatch>
  <group ref={ref}>{repeat(18,i=><Lit key={i} p={[Math.sin(i*pi/9)*2.19,4,Math.cos(i*pi/9)*2.19]} s={[.083,.13,.083]} c="#9d4d23" power={.04}/>)}</group>
 </group>
}
function Stair(){
 const steps=32,point=(i,r,y)=>{const a=i*1.5*pi/steps;return [10+r*Math.sin(a),y+balcony.y*i/steps,22+r*Math.cos(a)]}
 return <group name="licorice-spiral-stair">
  <Tube p={[10,3.8,22]} h={7.6} r={.55} c={ink}/><Lit p={[10,7.82,22]} s={[.57,.64,.57]} c={cream}/>
  {repeat(steps,i=><group key={i}>
   <Box p={point(i+.5,2.06,-.09)} s={[.6,.19,3.44]} c={i%2?'#835049':'#985e49'} rot={[0,(i+.5)*1.5*pi/steps,0]}/>
   <Box p={point(i+.5,2.06,-.03)} s={[.62,.057,3.48]} c={i%2?cream:'#ecc49e'} rot={[0,(i+.5)*1.5*pi/steps,0]}/>
   {i%2===0&&[1.34,3.82].map(r=><Strut key={r} a={point(i,r,-.08)} b={point(i,r,1.05)} r={.042} c={brass}/>)}
  </group>)}
  {[1.34,3.82].map(r=><Pipe key={r} points={repeat(steps+1,i=>point(i,r,1.05))}/>)}
  <Box p={[7.36,4.66,24.38]} s={[3.04,.28,4.8]} c={mint}/>
  {sides.map(a=><group key={a}>
   <Box p={[7.36+a*1.48,5.85,24.38]} s={[.1,.1,4.8]} c={gold}/>
   {repeat(8,i=><Tube key={i} p={[7.36+a*1.48,5.27,22+i*.68]} r={.046} h={1.16} c={brass}/>)}
  </group>)}
  <Box p={[7.36,5.33,26.76]} s={[3,.99,.12]} c={ink}/>
  <Sign text="전망대  ↗" sub="LA CARTE POSTALE" position={[10,1.87,23.09]} width={1.74} height={.54} color={ink}/>
 </group>
}
function Clerestory({night}){
 const sky=night?'#644766':'#ffeac1',edge=night?'#95619d':'#fcc882'
 return <group>
  {sides.map(a=><group key={a}>
   {[-23,-10,10,23].map(z=><group key={z} position={[a*25.75,11.38,z]} rotation={[0,-a*pi/2,0]}>
    <Box p={[0,0,.09]} s={[7.42,6.7,.18]} c={ink}/>
    <Tube p={[0,3.26,.1]} r={3.72} h={.22} c={ink} rot={flat}/>
    <Tube p={[0,3.26,.229]} r={3.34} h={.12} c={edge} rot={flat}/>
    <Ring p={[0,3.26,.31]} r={3.38} t={.064} c={gold}/>
    {repeat(9,j=><Strut key={j} a={[0,3.26,.34]} b={[3.34*Math.cos(j*pi/8),3.26+3.34*Math.sin(j*pi/8),.34]} c={ink} r={.063}/>)}
    {repeat(4,j=>repeat(3,k=><Box key={3*j+k} p={[(j-1.5)*1.67,-1.93+k*2.04,.27]} s={[1.53,1.9,.08]} c={j%3?sky:edge} glow={night?undefined:'#fbe5ac'}/>))}
    <Box p={[0,-3.32,.21]} s={[7.69,.23,.74]} c={gold}/>
   </group>)}
   {[-10,10].map(z=><group key={z}>
    <Box p={[a*25.79,4,z]} s={[.25,8,7.26]} c="#ac5851"/>
    {repeat(8,i=><Box key={i} p={[a*25.61,3.94,z+(i-3.5)*.91]} s={[.16,7.97,.11]} c="#d28b56"/>)}
   </group>)}
  </group>)}
 </group>
}
function Canopy({night}){
 return <group name="glass-candy-chandelier">
  {repeat(5,i=><group key={i} position={[0,0,20-i*10]}>
   {sides.map(a=><group key={a}>
    <Tube p={[a*24.78,8,0]} r={.58} h={16} c="#b87352"/>
    <Pipe points={[[a*24.78,15,0],[a*22,18,0],[a*13,21,0],[0,22,0]]} r={.34} c={gold}/>
   </group>)}
  </group>)}
  {[21,1,-23].map(z=><group key={z} position={[0,0,z]}>
   <Tube p={[0,17,0]} r={.094} h={11.8} c={brass}/>
   {[4,2.56,1.25].map((r,j)=><group key={j} position={[0,14-j*1.52,0]}>
    <Ring rot={flat} r={r} t={.103} c={gold}/>
    {repeat(14,i=><group key={i} rotation={[0,i*pi/7,0]}>
     <Strut a={[0,4,0]} b={[0,0,r]} r={.023} c={gold}/>
     <Lit p={[0,-.46,r]} s={[.29,.73,.29]} c={i%3?cream:drops[(i+j)%6]} power={night?.53:.26}/>
    </group>)}
   </group>)}
  </group>)}
 </group>
}
export default function CandyFactoryArchitecture({shop,time}){
 const night=time==='night'
 return <group>
  <StaticBatch revision={time}>
   {interiorShell(shop).filter(v=>v.role!=='floor').map(v=><Box key={v.id} name={'interior-shell-'+v.id} p={v.p} s={v.s} c={v.role==='ceiling'?'#453143':v.role==='floor'?'#bf936f':night?'#81536c':'#ecb48d'} finish="plaster"/>)}
   {sides.map(a=><Box key={a} p={[0,-.16,a*20]} s={[52,.32,28]} c="#af7241"/>)}
   {repeat(17,j=>Math.abs(j-8)>1&&repeat(13,i=><Box key={j*13+i} p={[(i-6)*4,.003,(j-8)*4]} s={[3.97,.012,3.97]} c={(i+j)%2?'#e8c6a3':'#fae4be'} finish="plaster"/>))}
   {sides.map(a=><group key={a}>
    <Box p={[a*3.26,.018,23]} s={[.13,.013,21.77]} c={ink}/>
    <Box p={[a*3.5,.019,23]} s={[.055,.015,21.77]} c={gold}/>
    <Cabinet p={[a*8,0,33]} turn={pi} rows={5} cols={8}/>
    <Cabinet p={[a*7.5,0,13.3]} rows={5}/>
    <Cabinet p={[a*22,0,13.3]} rows={4}/>
    <Cabinet p={[a*24.93,0,24]} turn={-a*pi/2} rows={5} cols={9}/>
    <Box p={[a*15.07,8.78,13.3]} s={[7.44,3,.83]} c={mint}/>
    {[3.72,11.38,18.63].map(x=><group key={x}>
     <Tube p={[a*x,5.5,13.3]} r={.32} h={11} c={ink}/>
     {[.29,.84,7.39,10.27].map(y=><Tube key={y} p={[a*x,y,13.3]} r={.47} h={.25} c={gold}/>)}
    </group>)}
    <Sign text={a<0?'카카오 수로':'사탕 제조실'} sub={a<0?'CACAOTERIE':'CONFISERIE'} position={[a*15,8.58,13.84]} width={5.74} height={1.78} color={ink}/>
    <Swirl p={[a*3.77,4.01,14.19]} scale={1.13} c={a>0?mint:drops[0]}/>
    <Box p={[a*24,1,29]} s={[2,2,4]} c={ink}/>
    {repeat(5,i=><Swirl key={i} p={[a*(24-i*.77),4+i*.53,29+i*.64]} c={drops[i]} scale={1+i*.135}/>)}
   </group>)}
   <Pipe points={repeat(27,i=>[3.79*Math.cos(pi*i/26),7.88+3.72*Math.sin(pi*i/26),13.3])} r={.34}/>
   <Sign text="사탕 정원" sub="JARDIN DE SUCRE" position={[0,8.52,13.3]} width={6.7} height={1.57} color={ink}/>
   <Sign text="작은 골목" position={[0,3.76,33.8]} rotation={[0,pi,0]} width={3.1} height={.73} color={ink}/>
   <Clerestory night={night}/><Canopy night={night}/><Stair/>
  </StaticBatch>
  <Fountain/>
  {[[0,8,23,'#ffbd61'],[1,6,1,'#fc96b9'],[-15,6,4,'#ffad56'],[16,5,2,'#94d7ff'],[2,7,-20,'#c499ff'],[18,6,-23,'#ffcd84']].map(([x,y,z,c])=><pointLight key={z} position={[x,y,z]} intensity={night?55:109} color={c} distance={22}/>)}
 </group>
}
