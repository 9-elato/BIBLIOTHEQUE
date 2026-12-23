import VoyageNature from '../VoyageNature.jsx'
import {boughs,newWalker,roam} from './wander.js'
import React,{useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import {MathUtils} from 'three'
import {useLibraryModel} from '../useLibraryModel.js'
import StaticBatch from '../StaticBatch.jsx'
import {Orb,Link,Hoop,click,seq,ivory} from '../arts/Decor.jsx'

function FeedingBough(){
 const leaves=useRef()
 useFrame(({clock})=>{
  // The long-necked animal closes its mouth over the tip on each low sweep.
  const amount=1-.77*Math.max(0,-Math.sin(.63*clock.elapsedTime))**6
  leaves.current.scale.setScalar(amount)
 })
 return <group position={[31.42,5.09,-45.87]}>
  <Link a={[-.1,-2.87,-2.7]} b={[0,0,0]} w={.083} c="#67513d"/>
  <group ref={leaves}>{seq(9,i=><Orb key={i} p={[.41*Math.sin(i*2.4),.07*i-.28,.34*Math.cos(i*2.4)]} s={[.53,.064,.152]} c={i%2?'#749845':'#708651'} r={[0,i*2.4,-.46]}/>)}</group>
 </group>
}
const {sin,cos,PI}=Math,flat=[PI/2,0,0],stone='#bcb9a6'
function Eyes({x,y,z,r=.062,pale=false}){
 return [-1,1].map(k=><group key={k} position={[x,y,k*z]} scale={r}>
  <Orb p={[0,0,0]} s={[1,1,.72]} c={pale?stone:'#edc984'}/>
  <Orb p={[.16,0,k*.39]} s={[.57,.73,.5]} c={pale?'#8c897d':'#222e29'}/>
  {!pale&&<Orb p={[.36,.31,k*.77]} s={[.14,.14,.14]} c={ivory}/>}
 </group>)
}
// All animals face their local +X. The neck pivots at the shoulder, so the
// muzzle follows a real arc and the head can compensate to stay level.
function Dinosaur({kind,player,twin=0}){
 const body=useRef(),tail=useRef(),neck=useRef(),head=useRef(),legs=useRef(),walker=useRef(null)
 if(!walker.current)walker.current=newWalker(twin?'twin':kind)
 const large=kind==='giant',runner=kind==='runners',dipper=kind==='drink'
 const {scene}=useLibraryModel(import.meta.env.BASE_URL+'models/prehistoric.glb')
 const jaw=useRef()
 const shape=part=><mesh geometry={scene.getObjectByName((twin?'twin':kind)+'_'+part).geometry} receiveShadow dispose={null}>
  <meshStandardMaterial vertexColors roughness={.8} side={2}/>
 </mesh>
 const size=large?1.55:dipper?1.12:twin?.74:.91,length=large?2.14:runner?.72:1.16
 const y=.242+size*(runner?.82:.88)
 useFrame(({clock},dt)=>{
  const t=clock.elapsedTime,p=player.current,o=body.current,pos=o.position
  const near=Math.hypot(p.x-pos.x,p.z-pos.z)<5.4
  const mood=(t+(twin?13:0))%(runner?23:31)
  const resting=mood>17&&!near,feeding=mood<7&&!near
  const walk=roam(walker.current,p,dt),a=walk.phase*(runner?.74:.36)
  const step=Math.min(.65,walk.speed*.72)
  pos.set(walk.x,y+walk.h-.24+Math.abs(sin(a*11))*.061*step,walk.z)
  o.rotation.set(0,walk.yaw,walk.slope,'YXZ')
  const drink=(resting?0:near?.26:feeding?1:.55)*Math.max(0,cos(.91*t))**1.65
  const angle=dipper?.49-1.2*drink:large?1.16+.29*sin(.63*t):.67+.17*sin(2.8*t)+.29*(near?1:0)
  neck.current.rotation.z=MathUtils.damp(neck.current.rotation.z,resting?(large?1.16:.21):runner&&feeding?-.1:angle,6,dt)
  head.current.rotation.z=-angle+.069*sin(2.8*t)-(dipper?.33*drink:0)
  const yaw=Math.atan2(pos.z-p.z,p.x-pos.x)-o.rotation.y
  head.current.rotation.y=MathUtils.damp(head.current.rotation.y,near?MathUtils.clamp(Math.atan2(sin(yaw),cos(yaw)),-1.17,1.17):.25*sin(t+twin),4,dt)
  const bite=resting?0:large?Math.max(0,-sin(.63*t))**5:dipper?drink:0
  jaw.current.rotation.z=-.012-bite*(.085+.083*sin(8*t))
  tail.current.rotation.y=sin(t*(runner?3.1:.81)+twin)*.21
  legs.current.children.forEach((leg,i)=>leg.rotation.z=(i%2?1:-1)*sin(a*11)*step*.83)
  o.scale.y=size*(1+.014*sin(2*t+twin))
 })
 return <group ref={body} position={large?[34.87,y,-45.85]:dipper?[30.39,y,-34.95]:[30.75,y,-40]} rotation={[0,large?PI:dipper?0:PI,0]} scale={size} onClick={click('garden-'+kind)}>
  <mesh position={[0,runner?-.80:-.858,0]} rotation={[-PI/2,0,0]} scale={[1.11,.62,1]}>
    <planeGeometry args={[2,2]}/>
    <shaderMaterial transparent depthWrite={false}
     vertexShader="varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}"
     fragmentShader="varying vec2 p;void main(){gl_FragColor=vec4(.09,.14,.08,.34*(1.-smoothstep(.02,1.,dot(p,p))));}"/>
   </mesh>
  {shape('body')}
  <group ref={tail} scale={[large?.62:dipper?.89:1,1,1]} position={[-.55,.08,0]}>{shape('tail')}</group>
  <group ref={legs}>{(runner?[-1,1]:[-1,1,-1,1]).map((k,i)=>
   <group key={i} position={[i<2?-.31:.46,-.05,k*.289]}>{shape(i<2?'hind':'front')}</group>
  )}</group>
  <group ref={neck} position={[.48,.14,0]}>
   {shape('neck')}
   <group ref={head} position={[length,0,0]}>
    {shape('head')}
    <group ref={jaw}>{shape('jaw')}</group>
   </group>
  </group>
 </group>
}
function Reptile({id,p,turn=0,player,still=false}){
 const root=useRef(),head=useRef(),tail=useRef()
 const walker=useRef(null),feet=useRef()
 if(!still&&!walker.current)walker.current=newWalker(id)
 const turtle=id==='moss',coil=id==='coil',crown=id==='crown',moon=id==='lunar'
 const skin=still?stone:moon?'#87babc':coil?'#b28245':turtle?'#7a8c5e':crown?'#9db962':'#509c85'
 const pattern=still?'#8a9282':moon?'#99e7dc':crown?'#ea9d98':turtle?'#4c7545':'#a1ba77'
 useFrame(({clock},dt)=>{
  if(still)return
  const time=clock.elapsedTime,visitor=player.current,g=root.current
  const w=roam(walker.current,visitor,dt),d=Math.hypot(visitor.x-w.x,visitor.z-w.z)
  g.position.set(w.x,w.h+(turtle?.22:coil?.11:.187),w.z)
  g.rotation.set(0,w.yaw,w.slope,'YXZ')
  feet.current?.children.forEach((leg,i)=>{
   const stride=Math.sin(w.phase*13+(i===1||i===2?Math.PI:0))*w.speed
   leg.position.x=stride*.23
   leg.position.y=Math.max(0,stride)*.14
  })
  if(coil)g.rotation.y+=Math.sin(w.phase*8)*.29
  head.current.rotation.y=MathUtils.damp(head.current.rotation.y,d<3.5?-.73:.31*sin(time*1.16),3,dt)
  head.current.position.y=.092+.05*sin(time*1.56)
  if(tail.current)tail.current.rotation.y=sin(time*1.76)*.28
 })
 return <group ref={root} position={p} rotation={[0,turn,0]} onClick={still?undefined:click('garden-'+id)}>
  <StaticBatch>
   {coil?seq(3,i=><Hoop key={i} p={[0,.096*i,0]} w={.392-.072*i} t={.084} c={skin} r={flat}/>):<>
    <Orb p={[0,0,0]} s={[.399,turtle?.28:.16,.211]} c={skin}/>
    </>}
  </StaticBatch>
  {!coil&&<group ref={feet}>{[-1,1].flatMap(k=>[-1,1].map(j=><group key={k+':'+j}>
     <Link a={[j*.19,0,k*.094]} b={[j*.273,-.105,k*.288]} w={.06} c={skin}/>
     <Orb p={[j*.28,-.141,k*.272]} s={[.097,.045,.072]} c={pattern}/>
    </group>))}</group>}
  <StaticBatch>
   {!coil&&<>
    {turtle&&<Orb p={[0,.082,0]} s={[.52,.33,.371]} c={pattern}/>}
    {seq(8,i=><Orb key={i} p={[(i-3.5)*.077,turtle?.38:.155,i%2?.038:-.038]} s={[.061,crown?.158:.086,.043]} c={pattern} lit={moon} r={[0,0,.65]}/>)}
   </>}
  </StaticBatch>
  {!turtle&&!coil&&<group ref={tail} position={[-.24,0,0]}><StaticBatch>
   {seq(10,i=><Orb key={i} p={[-.32*sin(i*.39),crown?.27-.25*cos(i*.39):-.045,crown?0:.29*(1-cos(i*.39))]} s={[.116-i*.006,.082-i*.005,.09-i*.004]} c={skin}/>)}
  </StaticBatch></group>}
  <group ref={head} position={[.273,.09,0]}>
   <Orb p={[.157,0,0]} s={[.227,.157,.151]} c={skin}/>
   <Eyes x={.207} y={.068} z={.124} r={crown?.076:.045} pale={still}/>
  </group>
 </group>
}
export function Wildlife({player,night}){
 return <>
  <StaticBatch>
   {[[12.85,-36.6],[16.45,-36.12],[11.95,-47.16]].map(([x,z])=><Orb key={x} p={[x,.41,z]} s={[.89,.58,.71]} c="#938e72"/>)}
   {Object.entries(boughs).map(([id,path])=>{
    const log=id==='twin',radius=log?.31:.119
    return <group key={id}>
     {path.slice(2).map(([x,h,z],i)=>{
      const [ax,ah,az]=path[i+1]
      return <group key={i}>
       <Link a={[ax,ah-radius,az]} b={[x,h-radius,z]} w={radius} c="#785936"/>
       {!i&&<Link a={[x-.25,.16,z]} b={[x,h-radius,z]} w={radius*1.47} c="#59432e"/>}
       {i===path.length-3&&seq(6,j=><Orb key={j} p={[x+.83*cos(j),h-.16+.18*sin(j),z+.75*sin(j)]} s={[.53,.09,.26]} c="#597944" r={[.42,j,0]}/>)}
      </group>
     })}
    </group>
   })}
  </StaticBatch>
  <group onClick={click('garden-silence')}>
   <Orb p={[-13.56,.43,-37.48]} s={[.916,.53,.521]} c="#92907d"/>
   <Reptile id="gecko" still p={[-13.61,1.06,-37.61]}/>
   <Reptile id="coil" still p={[-14.46,.52,-37.62]}/>
  </group>
  <Reptile id="crown" p={[12.85,1.11,-36.6]} turn={.43} player={player}/>
  <Reptile id="coil" p={[16.45,1.01,-36.12]} turn={2.1} player={player}/>
  <Reptile id="moss" p={[12.91,.43,-43.9]} player={player}/>
  <Reptile id="gecko" p={[16.33,1.52,-43.52]} player={player}/>
  {night&&<Reptile id="lunar" p={[11.95,1.42,-47.16]} player={player}/>}
  <React.Suspense fallback={null}>
  <VoyageNature model="BankFern" plants={[[12.3,.21,-37.06,1,.95],[16.5,.19,-47.6,.9,1.18],[17.22,.22,-42.79,2,.78],
   [27.1,.21,-41.43,1,1.36],[29,.21,-33.97,3,.82],[37.1,.24,-35.8,.6,1.16],[36.3,.24,-42,1.9,1.16],[31.8,.21,-48,.22,1.51]]}/>
  <Dinosaur kind="runners" player={player}/><Dinosaur kind="runners" twin={1} player={player}/>
  <FeedingBough/>
  <Dinosaur kind="giant" player={player}/><Dinosaur kind="drink" player={player}/>
  </React.Suspense>
 </>
}
