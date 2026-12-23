import React,{useMemo,useRef,useEffect} from 'react'
import {useFrame} from '@react-three/fiber'
import * as T from 'three'
import StaticBatch from '../StaticBatch.jsx'
import {B,Orb,Rod,Link,Hoop,seq,click,ivory,gold,wood,sage} from '../arts/Decor.jsx'
import {beds,FLOOR,waterBed} from './plan.js'
import {catalog,flowering} from './catalog.js'
import {foliage} from './foliage.js'

const flat=[Math.PI/2,0,0],tau=2*Math.PI
function Understory({night,season,weather,open}){
 const leaves=useMemo(()=>foliage(season,night,open),[season,night,open])
 useEffect(()=>()=>leaves.dispose(),[leaves])
 const drops=useRef(),wind=useMemo(()=>({value:0}),[])
 const shader=useMemo(()=>s=>{
  s.uniforms.breeze=wind
  s.vertexShader='uniform float breeze;attribute float flex;\n'+s.vertexShader.replace('#include <begin_vertex>',
   'vec3 transformed=position+flex*vec3(.046*sin(1.8*breeze+position.z),.031*cos(breeze*2.+position.x*2.),.03*sin(breeze+position.y));')
 },[wind])
 useFrame(({clock},dt)=>{
  wind.value+=dt*(weather==='rain'?1.72:1)
  drops.current?.children.forEach((o,i)=>{o.position.y=.24+2*(1-((clock.elapsedTime*.65+i*.37)%1)**2)})
 })
 return <>
  <mesh geometry={leaves} userData={{noCameraCollision:true}}>
   <meshStandardMaterial onBeforeCompile={shader} side={2} vertexColors roughness={.79}/>
  </mesh>
  {weather==='rain'&&<group ref={drops}>{beds.map(([l,r,n,s],i)=><Orb key={l} p={[(l+r)/2+.26,1,(n+s)/2]} s={[.024,.061,.024]} c="#accdd6" lit/>)}</group>}
  <StaticBatch>
   {beds.filter(([l])=>l<10).map(([l,r,n,s])=><group key={l} position={[(l+r)/2,0,(n+s)/2]}>
    <B p={[0,.127,0]} s={[r-l,.25,s-n]} c="#a79e85"/>
    <B p={[0,.241,0]} s={[r-l-.18,.08,s-n-.18]} c="#645440"/>
    {seq(7,i=><Orb key={i} p={[(r-l)*Math.sin(i*2.17)*.44,.31,(s-n)*Math.cos(i*1.86)*.45]} s={[.18,.105,.17]} c={i%2?'#8e9273':'#a8957e'}/>)}
   </group>)}
   {seq(13,i=>{
    const x=-10.9+i*1.9
    return x>3&&x<7?null:<group key={i} position={[x,6.66,-44.5]}>
     <mesh position={[0,-.06,0]} scale={[.385,.38,.385]}>
      <sphereGeometry args={[1,16,10]}/><meshStandardMaterial color="#addcd0" transparent depthWrite={false} opacity={.29} roughness={.2}/>
     </mesh>
     <Orb p={[0,-.167,0]} s={[.27,.165,.27]} c="#617a58"/>
     <Hoop p={[0,0,0]} w={.39} r={flat}/>
     {[-1,1].map(k=><Link key={k} a={[.38*k,0,0]} b={[0,1,0]} w={.014}/>)}
     <Rod p={[0,3,0]} w={.012} h={4}/>
    </group>
   })}
  </StaticBatch>
 </>
}
const colors={mist:'#98d2cd',pendulum:'#ecc7d6',chorus:'#a4ca95',sun:'#ffc466',drift:'#c5ace7',bellJar:'#d0eafe',seed:'#e0e8aa',lily:'#ffe8c8'}
function Specimen({item,player,climate}){
 const {key:k,x,z,level,id}=item, petals=useRef(),plant=useRef(),head=useRef(),leaves=useRef()
 const pond=k==='lily',drift=k==='drift',jar=k==='bellJar'||k==='seed',clock=k==='pendulum',fern=k==='chorus'
 const y=pond?.31:jar?.99:drift?1.45:.67,stem=pond?.025:jar?.53:clock?1.28:.94
 const night=climate.night,lit=night&&['bellJar','seed','drift'].includes(k)
 useFrame(({clock:timer},dt)=>{
  const t=timer.elapsedTime,p=player.current,near=Math.hypot(p.x-x,p.z-z,p.level-level)<2.5
  const active=flowering(k,{...climate,near})
  const damp=(from,to)=>T.MathUtils.damp(from,to,3,dt)
  const body=plant.current,cap=head.current
  if(drift)body.position.y=y+Math.sin(t*.93)*.17
  cap.rotation.z=damp(cap.rotation.z,k==='sun'?({morning:-.73,noon:0,afternoon:.63,evening:.94}[climate.time]??1.15):clock?(near?.88:.31):.06*Math.sin(t))
  if(clock)body.scale.y=damp(body.scale.y,near?.82:1)
  petals.current.children.forEach((o,i)=>o.rotation.z=damp(o.rotation.z,active?.25+.13*Math.cos(i*1.83+t):1.27))
  leaves.current.children.forEach((o,i)=>o.rotation.z=.37+(fern&&active?.46*Math.sin(t*4+i*1.25):.095*Math.sin(t+i)))
 })
 return <group onClick={click(id)} position={[x,level-FLOOR,z]}>
  {!pond&&<StaticBatch>
   <Rod p={[0,.103,0]} h={.206} w={.58} top={.52} c="#918e7c"/>
   <Rod p={[0,y*.5,0]} h={drift?.25:y-.09} w={.36} top={.31} c={drift?gold:wood}/>
   <Rod p={[0,drift?.24:y-.1,0]} h={.12} w={.54} c={gold}/>
   {!drift&&<Rod p={[0,y-.02,0]} h={.08} w={.49} c="#514438"/>}
   {jar&&<>
    <B p={[0,.44,0]} s={[1,.85,.95]} c={wood}/>
    <mesh position={[0,y,0]} scale={[.53,1.18,.53]}><sphereGeometry args={[1,24,16,0,tau,0,Math.PI/2]}/><meshStandardMaterial color="#c9eeee" transparent opacity={.18} roughness={.19} depthWrite={false}/></mesh>
    <Orb p={[0,y+1.19,0]} s={[.074,.081,.074]} c={gold}/>
   </>}
   <B p={[0,.38,.405]} s={[.37,.175,.036]} c={gold} r={[-.3,0,0]}/>
  </StaticBatch>}
  <group ref={plant} position={[0,y,0]} scale={jar?.78:1}>
   <StaticBatch>
    {!pond&&<Rod p={[0,stem/2,0]} w={.039} top={.022} h={stem} c="#506c45"/>}
    {drift&&<>
     <Rod p={[0,-.14,0]} h={.29} w={.22} top={.46} c="#617e71"/><Hoop p={[0,0,0]} w={.46} r={flat}/>
     {seq(6,i=><group key={i} rotation={[0,i*1.05,0]}>
      <Link a={[.17,-.25,0]} b={[.27,-.47-.085*i,.07]} w={.014} c={ivory}/>
      <Orb p={[.27,-.47-.085*i,.07]} s={[.053,.063,.053]} c={colors.drift} lit={night}/>
     </group>)}
    </>}
   </StaticBatch>
   <group ref={leaves}>{!pond&&seq(fern?10:5,i=><group key={i} position={[0,stem*(.08+i*(fern?.081:.13)),0]} rotation={[0,i*2.4,0]}>
    <Orb p={[.263,0,0]} s={[.32,.048,.102]} c={i%2?sage:'#72985a'}/>
   </group>)}</group>
   <group ref={head} position={[0,stem,0]}>
    <group ref={petals}>{seq(8,i=><group key={i} rotation={[0,i*Math.PI/4,.26]}>
     <Orb p={[.24,0,0]} s={[.27,.067,.114]} c={colors[k]} lit={lit}/>
    </group>)}</group>
    <Orb p={[0,.081,0]} s={[.14,.119,.14]} c="#d5a54d" lit={lit}/>
    {clock&&<StaticBatch>
     <Hoop p={[.37,-.5,0]} w={.28} t={.021}/>
     <Link a={[0,0,0]} b={[.37,-.22,0]} w={.018} c={sage}/>
     <Link a={[.37,-.5,0]} b={[.25,-.34,0]} w={.018}/><Link a={[.37,-.5,0]} b={[.54,-.49,0]} w={.015}/>
     {seq(12,i=><Orb key={i} p={[.37+.28*Math.cos(i*tau/12),-.5+.28*Math.sin(i*tau/12),0]} s={[.032,.036,.032]} c={ivory}/>)}
    </StaticBatch>}
   </group>
  </group>
 </group>
}
function Pond(){
 const {x,z,rx,rz}=waterBed,fish=useRef()
 useFrame(({clock})=>fish.current.children.forEach((g,i)=>{
  const a=clock.elapsedTime*(.48+i*.055)+i*2.12
  g.position.set((1.66-i*.22)*Math.sin(a),.163,(1.26-i*.16)*Math.cos(a))
  g.rotation.y=a;g.children[1].rotation.y=Math.sin(a*15)*.52
 }))
 return <group position={[x,0,z]} onClick={click('garden-lily')}>
  <StaticBatch>
   <group scale={[rx,1,rz]}>
    <Rod p={[0,.065,0]} h={.128} w={1} c="#507d71"/>
    <mesh position={[0,.239,0]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[1,56]}/><meshStandardMaterial color="#91d6cc" roughness={.22} transparent depthWrite={false} opacity={.42}/></mesh>
   </group>
   {seq(42,i=><Orb key={i} p={[rx*Math.cos(i*tau/42),.18,rz*Math.sin(i*tau/42)]} s={[.248,.19+.064*Math.cos(i*1.75),.24]} c={['#9d9e81','#b2ae92','#788863','#a4a193'][i%4]}/>)}
   {seq(13,i=><Orb key={i} p={[1.64*Math.sin(i*3.6),.25,1.18*Math.cos(i*2.4)]} s={[.237,.025,.196]} c={i%2?'#758d5a':'#99aa68'}/>)}
  </StaticBatch>
  <group ref={fish}>{seq(5,i=><group key={i}>
   <Orb p={[0,0,0]} s={[.16,.052,.072]} c={i%2?'#ed8754':ivory}/>
   <Orb p={[-.175,0,0]} s={[.065,.018,.076]} c="#efba79"/>
  </group>)}</group>
 </group>
}
export function Flora({player,...climate}){
 return <>
  <Understory {...climate}/><Pond/>
  {catalog.filter(c=>c.kind==='식물').map(item=><Specimen key={item.key} {...{item,player,climate}}/>)}
 </>
}
