import React,{useEffect,useMemo,useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import {Color,DoubleSide,Float32BufferAttribute,MathUtils,PlaneGeometry} from 'three'
import {RoundedBox} from '@react-three/drei'
import {B,Hoop,Link,Orb,Rod,seq,ivory,wood,gold,iron} from './arts/Decor.jsx'
import StaticBatch from './StaticBatch.jsx'
import {Touch} from './between/Details.jsx'
import {BEACH,CAMP_SCALE,firePit,SHORE_STOPS} from './seaWalk.js'

const [,tent,van]=SHORE_STOPS
const pine='#457069',canvas='#e4c291',rust='#b8603f',glass='#315363'
function Cushion({p,s,c,radius=.08}){
 return <RoundedBox args={s} radius={radius} smoothness={2} position={p}><meshStandardMaterial color={c} roughness={.83}/></RoundedBox>
}
function Bedding({height,z,color}){
 return <group position={[0,height,z]}>
  <Cushion p={[0,-.087,0]} s={[1.83,.17,2.29]} c={ivory}/>
  <Cushion p={[0,.006,-.28]} s={[1.82,.075,1.72]} c={color} radius={.036}/>
  {[-1,1].map(s=><group key={s}>
   <Cushion p={[s*.417,.055,.746]} s={[.77,.19,.5]} c={s>0?canvas:ivory}/>
   {[0,1,2].map(i=><B key={i} p={[s*(.66+.063*i),.046,-.28]} s={[.026,.006,1.62]} c={i===1?canvas:ivory}/>)}
  </group>)}
  {seq(23,i=><B key={i} p={[(i-11)*.075,.007,-1.16]} s={[.024,.026,.124]} c={ivory}/>)}
 </group>
}
function Lamp({p,lit}){
 return <group position={p}>
  <Hoop p={[0,.195,0]} t={.012} w={.093}/>
  <Rod p={[0,0,0]} h={.28} w={.1} c={lit?'#ffc56d':ivory}/>
  <Orb p={[0,0,0]} s={[.106,.147,.106]} c={lit?'#ffbf6c':ivory} lit={lit}/>
  {[-1,1].map(k=><Rod key={k} p={[0,.147*k,0]} h={.063} w={.13} c={iron}/>)}
 </group>
}
// An arched quilt over the traveller's legs. The striped hem stays on the
// mattress while the head end rolls up towards the chest.
function Quilt({rest,vanBed,character}){
 const roll=useRef(),displacement=useRef(0)
 const cloth=useMemo(()=>{
  const g=new PlaneGeometry(1,1,36,24),v=g.attributes.position
  const dyes=[new Color(vanBed?'#8f493a':'#49665b'),new Color('#f5dba9')]
  const colors=[]
  const wide=['labrador','jindo','fox','saha'].includes(character)
  const ghost=character==='ghost'||character==='noa'
  const long=['labrador','jindo','rabbit','oat'].includes(character)
  for(let i=0;i<v.count;i++){
   const u=v.getX(i)*2,t=v.getY(i)+.5
   const strap=character==='saha'?.17*Math.exp(-((t-.76)**2)/.022):0
   const crest=(ghost?1.04:wide?.90:.86)+.028*Math.sin(t*7)+strap
   const shoulder=1-(ghost?.04:.12)*MathUtils.smoothstep(t,.82,1)
   const height=crest*(1-MathUtils.smoothstep(Math.abs(u),.23,1))*MathUtils.smoothstep(t,.04,.32)*shoulder
   v.setXYZ(i,(wide?1.15:1.06)*u,.136+height+.017*Math.sin(u*18+t*2)+.013*Math.cos(t*20),(ghost?1.76:long?1.89:1.82)*t-.065+.06*u*u)
   colors.push(...dyes[[1,3,20,22].includes(i/37|0)?1:0].toArray())
  }
  g.setAttribute('color',new Float32BufferAttribute(colors,3))
  g.computeVertexNormals()
  return g
 },[vanBed,character])
 useEffect(()=>()=>cloth.dispose(),[cloth])
 useFrame((_,dt)=>{
  const r=displacement.current=MathUtils.damp(displacement.current,rest?1:0,5,dt)
  const t=MathUtils.smoothstep(r,.42,.96)
  roll.current.visible=t>.01
  roll.current.scale.set(1/CAMP_SCALE,t/CAMP_SCALE,t/CAMP_SCALE)
 })
 return <mesh ref={roll} visible={false} position={[0,vanBed?.998:.223,vanBed?-1.97:-1.2]} geometry={cloth}>
  <meshStandardMaterial side={DoubleSide} vertexColors roughness={.97}/>
 </mesh>
}
function Tent({rest,character}){
 return <Touch id="camp" scale={CAMP_SCALE} position={[tent.tx,BEACH.y,tent.tz]} name="해변의 텐트">
  <StaticBatch>
   <mesh position={[0,0,1.5]}>
    <bufferGeometry><bufferAttribute attach="attributes-position" args={[new Float32Array([-1.69,0,0,0,2.63,0,1.69,0,0]),3]}/></bufferGeometry>
    <meshBasicMaterial color="#b79066" side={DoubleSide}/>
   </mesh>
   <B p={[0,.032,0]} s={[3.29,.08,3.11]} c={wood}/>
   <B p={[0,1.23,1.49]} s={[.03,2.36,.044]} c={wood}/>
   {[-1,1].map(s=><group key={s}>
    <B p={[s*.836,1.32,0]} s={[.046,3.08,3.29]} r={[0,0,s*.58]} c={canvas}/>
    <B p={[s*1.607,.153,0]} s={[.084,.31,3.34]} r={[0,0,s*.58]} c={pine}/>
    <Link a={[s*1.677,.021,-1.56]} b={[-s*.14,2.823,-1.56]} w={.048} c={wood}/>
    <Link a={[s*.95,1.17,-1.613]} b={[s*.29,2.18,-1.613]} c={rust} w={.079}/>
    <Link a={[0,2.63,-1.65]} b={[s*1.98,.03,-1.97]} w={.014} c={ivory}/>
    <Rod p={[s*1.98,.08,-1.97]} h={.17} w={.033} c={iron}/>
    {seq(6,i=><Orb key={i} p={[s*(.12+i*.244),2.39-i*.381,-1.65]} s={[.046,.061,.046]} c="#ffcb75" lit/>)}
   </group>)}
   <Link a={[0,2.602,-1.69]} b={[0,2.602,1.69]} w={.045} c={wood}/>
   <B p={[0,.034,-1.88]} s={[1.85,.038,.691]} c={rust}/>
   <Lamp p={[1.35,.236,-1.8]} lit/>
   <Bedding height={.223} z={-.12} color="#7f9583"/>
  </StaticBatch>
  <Quilt character={character} rest={rest}/>
 </Touch>
}
function Camper({lit,rest,character}){
 return <Touch id="camper" scale={CAMP_SCALE} position={[van.tx,BEACH.y,van.tz]} name="바닷가 캠핑카">
  <StaticBatch revision={lit}>
   <Cushion p={[0,.59,0]} s={[2.51,.54,4.24]} c={pine} radius={.16}/>
   <Cushion p={[0,2.63,0]} s={[2.58,.24,4.34]} c={ivory} radius={.118}/>
   <Cushion p={[0,1.05,1.47]} s={[2.43,1.04,1.32]} c={pine}/>
   <B p={[0,2.03,2.01]} s={[2.21,1.11,.105]} r={[-.21,0,0]} c={glass}/>
   <B p={[0,1.61,.86]} s={[2.19,1.86,.06]} c={wood}/>
   {seq(10,i=><B key={i} p={[(i-4.5)*.21,1.56,.82]} s={[.202,1.56,.053]} c={i%2?'#ac794a':'#966543'}/>)}
   {[-1,1].map(s=><group key={s}>
    <B p={[s*1.16,1.569,-.019]} s={[.154,2.06,4.076]} c={ivory}/>
    <B p={[s*1.247,.963,-.018]} s={[.035,.526,4.053]} c={pine}/>
    <B p={[s*1.254,1.298,0]} s={[.033,.044,4.07]} c={rust}/>
    {[-1.28,.036,1.32].map(z=><Cushion key={z} p={[s*1.244,1.87,z]} s={[.067,.816,1.117]} c={glass} radius={.031}/>)}
    {[-1,1].map(k=><group key={k} position={[s*1.181,.421,k*1.395]}>
     <Rod r={[0,0,1.571]} p={[0,0,0]} w={.424} h={.31} c="#252c2e"/>
     <Rod r={[0,0,1.571]} p={[s*.165,0,0]} w={.285} h={.031} c={ivory}/>
     <Orb p={[s*.192,0,0]} s={[.047,.183,.183]} c={pine}/>
    </group>)}
    <B p={[s*1.154,.81,-2.118]} s={[.126,.319,.038]} c={rust}/>
    <Link a={[s*1.095,1.79,-2.013]} b={[s*1.095,2.79,-2.933]} w={.031} c={iron}/>
    <B p={[s*1.049,1.693,-.54]} s={[.062,1.86,2.7]} c={canvas}/>
    <Lamp p={[s*.872,1.73,.594]} lit={lit}/>
   </group>)}
   <B p={[0,2.764,-2.932]} s={[2.394,.122,1.88]} r={[.207,0,0]} c={pine}/>
   <B p={[0,.369,-2.18]} s={[2.35,.121,.214]} c={iron}/>
   <Bedding height={.998} z={-.886} color="#bd7254"/>
  </StaticBatch>
  <Quilt character={character} vanBed rest={rest}/>
  {lit&&<pointLight position={[0,1.81,-.97]} intensity={9.6} color="#ffc683" distance={7.8}/>}
 </Touch>
}
function Fire({lit}){
 const flames=useRef()
 useFrame(({clock})=>{
  if(!flames.current)return
  const t=clock.elapsedTime
  flames.current.children.forEach((o,i)=>{o.scale.y=.83+.14*Math.sin(t*7+i)+.13*Math.cos(t*4+i*2);o.rotation.z=.12*Math.sin(t*4+i)})
 })
 return <group position={[firePit.x,BEACH.y,firePit.z]}>
  <StaticBatch>
   {seq(13,i=><Orb key={i} p={[.603*Math.cos(i*.483),.103,.603*Math.sin(i*.483)]} s={[.187,.143,.169]} c={['#897464','#6b625a','#ae9783'][i%3]}/>)}
   {seq(5,i=><Rod key={i} p={[0,.153+i*.033,0]} h={.816} w={.064} c={wood} r={[0,i*1.984,1.46]}/>)}
  </StaticBatch>
  {lit&&<><group ref={flames}>
   {seq(7,i=><group key={i} position={[Math.sin(i*2)*.175,.19,Math.cos(i*2)*.175]}>
    <mesh position={[0,.212,0]}><coneGeometry args={[.128,.472+.119*(i%3),8]}/><meshBasicMaterial color={i%2?'#ff8a34':'#ffd462'}/></mesh>
   </group>)}
  </group><pointLight position={[0,.78,0]} color="#ff983e" distance={6.5} intensity={6.2}/></>}
 </group>
}
export default function BeachCamp({action,vehicle,character}){
 return <><Tent character={character} rest={action?.kind==='camp'&&action.rest}/><group ref={vehicle} position={[van.tx,0,van.tz]}><group position={[-van.tx,0,-van.tz]}><Camper character={character} rest={action?.kind==='camper'&&action.rest} lit={action?.kind!=='camper'||action.light}/></group></group><Fire lit={action?.kind!=='camp'||action.light}/></>
}
