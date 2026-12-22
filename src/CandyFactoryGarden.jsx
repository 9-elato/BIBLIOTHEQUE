import React,{useMemo} from 'react'
import * as THREE from 'three'
import {Box,Tube,Ball,StaticBatch,Strut,Lit,Mist,repeat,sides,pi} from './filmAlley/Kit.jsx'
import {CHOCOLATE_RIVER as river,chocolateCenter,candyBridgeLift,bridgeArch} from './alleyInteriorLayout.js'
import {Pipe,Wheel,gold,cream,mint,ink,useMotion} from './CandyFactoryPrimitives.jsx'

const {left,right,width,level,bottom,bridgeBack,bridgeFront,bridgeHalfWidth,crossings}=river
const bankZ=(x,side)=>chocolateCenter(x)+side*width/2
// A continuous set of ribbons follows the same banks as the collision tests.
// The floor ends at the rim. No ground plane passes through the channel.
function ribbon(point,segments=1){
 const g=new THREE.PlaneGeometry(1,1,144,segments),uv=g.attributes.uv
 for(let i=0;i<uv.count;i++)g.attributes.position.setXYZ(i,...point(left+(right-left)*uv.getX(i),1-uv.getY(i)))
 g.computeVertexNormals()
 return g
}
const mossHeight=(x,a)=>.43+.29*Math.sin(x*2+a)+.21*Math.cos(x*1.57)
const openBank=(x,a)=>crossings.some(cx=>Math.abs(x-cx)<1.91)||a===1&&Math.abs(x-7.7)<1.75

// A single coloured mesh for the blades and trailing strands on both banks.
function LicoriceGrass(){
 const geometry=useMemo(()=>{
  const pos=[],colors=[]
  const vertex=(x,y,z,green)=>{
   pos.push(x,y,z)
   colors.push(.058+.254*green,.112+.394*green,.011+.026*green)
  }
  for(const side of sides)for(let bank=0;bank<71;bank++){
   const cx=left+.36+bank*.73,z=bankZ(cx,side)
   if(openBank(cx,side))continue
   const h=mossHeight(cx,side)+.24
   for(let j=0;j<61;j++){
    const u=j*2.398+bank,v=Math.sin(u),w=Math.cos(u)
    const hang=j%4===0,r=hang?.97:.82*Math.sqrt((j+1)/61)
    const x=cx+v*.52*r,depth=side*(.31+(hang?-.91:w*.93*r))
    const top=h*Math.sqrt(Math.max(0,1-(v*.52*r/.89)**2-((depth*side-.31)/.93)**2))-.073
    const bend=.057*Math.cos(41*u),len=(.6+.35*Math.sin(16*u))*(hang?-1.67:.39)
    const half=hang?.019:.028
    vertex(x-half,top,z+depth,.18)
    vertex(x+half,top,z+depth,.18)
    vertex(x+bend,top+len,z+depth+(hang?-.12*side:.076*w),.67+.32*Math.sin(23*u))
   }
  }
  const g=new THREE.BufferGeometry()
  g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3))
  g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3))
  g.computeVertexNormals()
  return g
 },[])
 return <mesh geometry={geometry} userData={{noCameraCollision:true}}>
  <meshStandardMaterial vertexColors side={THREE.DoubleSide} roughness={.84}/>
 </mesh>
}
function Banks(){
 const pieces=useMemo(()=>sides.map(a=>({
  path:ribbon((x,v)=>[x,.021,THREE.MathUtils.lerp(bankZ(x,a),a*(8.2+.48*Math.cos(x*1.2)),v)]),
  cliff:ribbon((x,v)=>[x,bottom*v,bankZ(x,a)-a*.19*Math.sin(7*v+2*x)*Math.sin(pi*v)],13)
 })),[])
 return <group name="mossy-ganache-banks">
  <LicoriceGrass/>
  <Box p={[0,bottom-.12,0]} s={[52,.24,12.5]} c={ink}/>
  {pieces.map(({path,cliff},i)=><group key={i}>
   <mesh geometry={path}><meshStandardMaterial color="#71952d" side={THREE.DoubleSide}/></mesh>
   <mesh geometry={cliff}><meshStandardMaterial color="#713921" side={THREE.DoubleSide}/></mesh>
   {repeat(71,j=>{
    const x=left+.36+.73*j,a=sides[i],z=bankZ(x,a)
    if(openBank(x,a))return null
    const h=mossHeight(x,a)
    return <group key={j} position={[x,0,z]}>
     <Ball p={[0,-.88,.19*a]} s={[.77,1.16,.51]} c={j%3?'#824322':'#633323'}/>
     <Ball p={[0,-.035,a*.31]} s={[.89,h+.24,.93]} c={['#699324','#7ca32d','#538521','#85b533'][j%4]}/>
     {j%7===1&&<group position={[.09,h+.27,-.18*a]}>
      {repeat(7,k=><Ball key={k} p={[.235*Math.cos(k*2*pi/7),0,.235*Math.sin(k*2*pi/7)]} s={[.25,.391,.25]} c={j%2?'#c64513':'#efa422'}/>)}
      <Tube p={[0,.37,0]} r={.088} top={.05} h={.27} rot={[.2,.1,.16]} c="#425024"/>
     </group>}
     {j%3===0&&j%7!==1&&<group position={[0,h+.16,0]}>
      <Tube p={[0,.32,0]} r={.094} top={.061} h={.69} c="#ffe7a3"/>
      <Ball p={[0,.74,0]} s={[.46,.33,.45]} c={j%2?'#d52f20':'#ff8831'}/>
      {repeat(6,k=><Lit key={k} p={[.318*Math.sin(k),.94,.318*Math.cos(k)]} s={[.06,.052,.063]} c={cream} power={.28}/>)}
     </group>}
    </group>
   })}
  </group>)}
  {sides.map(a=><Box key={a} p={[25.99*a,bottom/2,0]} s={[.21,-bottom,13]} c={ink}/>)}
 </group>
}
function Ganache({focus}){
 const surface=useMemo(()=>ribbon((x,v)=>[x,level,chocolateCenter(x)+(v-.5)*(width+.07)],29),[])
 const ref=useMotion((mesh,t)=>{
  const a=surface.attributes.position,p=focus.current,near=Math.abs(p.z-chocolateCenter(p.x))<8
  for(let i=0;i<a.count;i++){
   const x=a.getX(i),z=a.getZ(i),r=near?Math.hypot(x-p.x,z-p.z):0
   const curl=near?.123*Math.sin(4*r-3*t)*Math.max(0,1-r/6):0
   const boil=.19*Math.cos(3*x+z-t*5)*Math.max(0,1-(x-left)/9)
   a.setY(i,level+.063*Math.sin(x*2-t*1.5+z)+.04*Math.cos(z*3+x*.4-1.3*t)+curl+boil)
  }
  a.needsUpdate=true;surface.computeVertexNormals()
 })
 const current=useMotion((group,t)=>{
  group.children.forEach((o,i)=>{
   const u=(i*.618+t*.015)%1,x=left+u*(right-left)
   o.position.set(x,level+.065*Math.cos(x+t+i),chocolateCenter(x)+3.94*Math.cos(i*43))
   o.scale.x=.34+Math.sin(pi*u)*1.25
  })
 })
 return <>
  <mesh name="flowing-chocolate-river" ref={ref} geometry={surface}><meshStandardMaterial color="#72351e" metalness={.21} roughness={.143} emissive="#4a1a11" emissiveIntensity={.18}/></mesh>
  <group ref={current}>{repeat(33,i=><Ball key={i} s={[1,.038,i%2?.066:.12]} c={i%3?'#ad6436':'#efb36e'}/>)}</group>
 </>
}
// Shared surface for the entire spillway. Travel accelerates from the lip
// and stretches the broad folds near the plunge pool.
function Curtain({height,drop}){
 const geometry=useMemo(()=>new THREE.PlaneGeometry(1,1,58,54),[])
 const ref=useMotion((g,t)=>{
  const {position:a,uv}=geometry.attributes
  for(let i=0;i<a.count;i++){
   const u=uv.getX(i),v=1-uv.getY(i),z=(u-.5)*(8.66+.5*v)
   const wave=9*v-t*2.6+.36*Math.cos(z*2.3+v*6)
   const fold=.152*Math.sin(z*3.1+wave*.41)+.059*Math.cos(z*5.2-wave*.32)+.085*Math.cos(wave+z)
   a.setXYZ(i,.84+3.22*v+fold*(.38+v),height-drop*v*v,z+.08*Math.sin(wave+z)*v)
  }
  a.needsUpdate=true;geometry.computeVertexNormals()
 })
 return <mesh ref={ref} geometry={geometry} frustumCulled={false}>
  <meshStandardMaterial side={THREE.DoubleSide} color="#77391e" emissive="#38140b" emissiveIntensity={.37} roughness={.245} metalness={.14}/>
 </mesh>
}
function Falls(){
 const lip=17.7,drop=lip-level
 const flow=useMotion((g,t)=>{g.children.forEach((o,i)=>{
  const f=(i*.394+t*(.31+i%5*.017))%1
  o.position.set(1.02+3.27*f+.15*Math.sin(i*2.3),lip-drop*f*f,4.09*Math.sin(4*i))
  o.scale.y=.25+f*1.61
 })})
 return <group name="flowing-chocolate-waterfall" position={[left,0,chocolateCenter(left)]}>
  <Curtain height={lip} drop={drop}/>
  <StaticBatch>
   <Box p={[.41,lip*.5,0]} s={[.83,lip,10.55]} c={ink}/>
   <Box p={[.93,lip+.51,0]} s={[.62,1.06,10.89]} c={gold}/>
   {sides.map(a=><group key={a}>
    <Tube p={[1,8.9,a*4.96]} h={20.7} r={.59} c="#b66537" metal={.42}/>
    {repeat(6,i=><Tube key={i} p={[1,i*3.74,a*4.96]} h={.37} r={.83} c={gold} metal={.28}/>)}
    <Pipe points={[[.5,19.61,a*4.98],[1.53,20.42,a*3.97],[1.53,21,0]]} r={.26}/>
   </group>)}
   <Box p={[.35,lip/2,0]} s={[1.09,lip,8.77]} c="#5b2815"/>
   <Tube p={[1.1,lip-.05,0]} h={8.73} r={.217} rot={[pi/2,0,0]} c="#783a1b"/>
   {repeat(46,i=><Ball key={i} p={[3.86+i%4*.25,level,i*.193-4.32]} s={[.93,.28+i%5*.172,.51]} c={i%4?'#ac623b':'#d98e52'}/>)}
  </StaticBatch>
  <group ref={flow}>{repeat(54,i=><Ball key={i} s={[.082,.22,.129]} c={i%4?'#884420':'#a45227'}/>)}</group>
  <Mist p={[4.69,level+.39,0]} width={2.67} depth={8.17} rise={5.55} count={34} speed={.34} size={4.47} opacity={.38} color="#ffcd94"/>
  <pointLight position={[7,8,-2]} distance={21} intensity={77} color="#ffc378"/>
 </group>
}
function MillRace(){
 return <group position={[right-.33,0,chocolateCenter(right)]} rotation={[0,-pi/2,0]}>
  <StaticBatch>
   <Box p={[0,3.26,0]} s={[11.1,12,.25]} c="#73382a"/>
   <Box p={[0,-.9,.18]} s={[9,3.2,.12]} c="#260f12"/>
   <Tube p={[0,.71,.18]} h={.12} r={4.5} rot={[pi/2,0,0]} c="#260f12"/>
   <Pipe r={.32} points={[[-4.53,-2.54,.35],...repeat(19,i=>[-4.53*Math.cos(pi*i/18),.74+4.53*Math.sin(pi*i/18),.35]),[4.53,-2.54,.35]]}/>
   {repeat(15,i=><Box key={i} p={[(i-7)*.608,.53,.29]} s={[.119,6.26,.15]} c="#532c24"/>)}
   {sides.map(a=><group key={a}>
    <Tube p={[5.32*a,5,.47]} r={.45} h={14.5} c="#be7041"/>
    <Lit p={[5.32*a,12.31,.47]} s={[.56,.91,.56]} c="#ffc877" power={.58}/>
   </group>)}
   <Box p={[0,5.88,.38]} s={[10.96,.24,.57]} c={gold}/>
  </StaticBatch>
  <Wheel p={[0,.72,1.26]} rate={-.143} scale={3.48} c="#ae6833"/>
  <Wheel p={[-3.27,4.55,1.23]} rate={.31} scale={1.44}/>
  <pointLight position={[0,1.97,4]} color="#ff9853" distance={13} intensity={54}/>
 </group>
}
function BiscuitBridge({x}){
 const length=bridgeFront-bridgeBack
 const deck=u=>candyBridgeLift(x,bridgeBack+length*u)
 return <group name={x?'sugar-viaduct':'wafer-bridge'} position={[x,0,0]}>
  {repeat(44,i=>{
   const u=(i+.5)/44
   return <Box key={i} p={[0,deck(u)-.093,bridgeBack+length*u]} s={[2*bridgeHalfWidth,.19,Math.hypot(length/44,deck((i+1)/44)-deck(i/44))+.017]} rot={[-Math.atan2(deck((i+1)/44)-deck(i/44),length/44),0,0]} c={i%3?'#c47b40':'#e5a456'}/>
  })}
  <group name="round-cookie-bridge-details">
   {sides.map(a=><group key={a} position={[a*bridgeHalfWidth,0,0]}>
    {[-.2,1.03].map(y=><Pipe key={y} points={repeat(36,i=>[0,y+deck(i/35),bridgeBack+length*i/35])} r={y<0?.132:.085} c={y<0?ink:gold}/>)}
    {repeat(11,i=>{
     const z=(i-5)*.908,y=bridgeArch(z),height=candyBridgeLift(x,z)-.18-y
     return <Tube key={i} p={[0,y+height/2,z]} r={.059} h={height} c={gold}/>
    })}
    {repeat(13,i=><group key={i} position={[0,deck(i/12),bridgeBack+length*i/12]}>
     <Strut a={[0,0,0]} b={[0,1.03,0]} r={.049} c={gold}/>
     {i%2===0&&<><Tube p={[0,.5,0]} h={.132} r={.36} rot={[0,0,pi/2]} c="#e49846"/>
      {repeat(5,j=><Ball key={j} p={[-a*.067,.5+.213*Math.cos(j*1.27),.22*Math.sin(j*1.27)]} s={[.046,.06,.059]} c="#673327"/>)}</>}
    </group>)}
    <Pipe points={repeat(39,i=>[0,deck(i/38)-.106,bridgeBack+length*i/38])} r={.223} c="#638726"/>
    {repeat(23,i=>{
     const h=deck(i/22)
     return <Ball key={i} p={[a*.09,h-.057,bridgeBack+length*i/22]} s={[.261,.15+.122*Math.sin(i)**2,.48]} c={i%3?'#7ba328':'#578c29'}/>
    })}
    <Pipe points={repeat(41,i=>[0,bridgeArch((i-20)*.256),(i-20)*.256])} r={.236} c="#b96c3b"/>
   </group>)}
  </group>
 </group>
}
export default function CandyFactoryGarden({focus}){
 const islands=useMotion((g,t)=>{
  g.children.forEach((o,i)=>{o.position.y=level+.12+Math.sin(t*1.16+i)*.093;o.position.x=o.userData.anchor+.44*Math.sin(t*.43+i);o.rotation.y=.38*Math.sin(t*.43+i)})
 })
 return <group>
  <Ganache focus={focus}/><Falls/><MillRace/>
  <group ref={islands} name="floating-marshmallow-jelly-islands">
   {[-11.4,-8,-4.6,3.85,11.2,17.9].map((x,i)=><group key={x} userData={{anchor:x}} position={[x,level,chocolateCenter(x)+4.12*(i%2?1:-1)]}>
    <Tube r={.68} h={.4} c={cream}/><Ball p={[0,.22,0]} s={[.57,.57,.57]} c={i%2?mint:'#f09398'}/>
    <Ball p={[-.28,.49,.416]} s={[.1,.095,.047]} c={cream}/>
   </group>)}
  </group>
  <StaticBatch><Banks/>{crossings.map(x=><BiscuitBridge key={x} x={x}/>)}</StaticBatch>
 </group>
}
