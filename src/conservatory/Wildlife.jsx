import React,{useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import {MathUtils} from 'three'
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
 const body=useRef(),tail=useRef(),neck=useRef(),head=useRef(),legs=useRef(),travel=useRef(twin*PI)
 const large=kind==='giant',runner=kind==='runners',dipper=kind==='drink'
 const skin=large?'#65857a':dipper?'#9b784f':twin?'#bd7142':'#608e87'
 const back=large?'#3c6258':dipper?'#684b36':twin?'#733e34':'#355464'
 const crest=large?'#c8b66d':dipper?'#ef9764':twin?'#f5bc73':'#c5724f'
 const size=large?1.91:dipper?1.24:twin?.74:.91,length=large?2.14:runner?.72:1.16
 const y=.242+size*(runner?.82:.88)
 useFrame(({clock},dt)=>{
  const t=clock.elapsedTime,p=player.current,o=body.current,pos=o.position
  const near=Math.hypot(p.x-pos.x,p.z-pos.z)<5.4
  const step=runner?Math.max(0,sin(t*.73+twin*.35)+.45)*(near?.16:.58):0
  const a=travel.current+=dt*step
  if(runner){
   pos.x=30.75+2.65*sin(a)
   pos.z=(twin?-37.58:-40.31)+.74*cos(a)
   o.rotation.y=Math.atan2(.74*sin(a),2.65*cos(a))
   pos.y=y+Math.abs(sin(a*11))*.047*step
  }
  const drink=Math.max(0,cos(.91*t))**1.65
  const angle=dipper?.49-1.2*drink:large?1.16+.29*sin(.63*t):.67+.17*sin(2.8*t)+.29*(near?1:0)
  neck.current.rotation.z=angle
  head.current.rotation.z=-angle+.069*sin(2.8*t)-(dipper?.33*drink:0)
  const yaw=Math.atan2(pos.z-p.z,p.x-pos.x)-o.rotation.y
  head.current.rotation.y=MathUtils.damp(head.current.rotation.y,near?MathUtils.clamp(Math.atan2(sin(yaw),cos(yaw)),-1.17,1.17):.25*sin(t+twin),4,dt)
  tail.current.rotation.y=sin(t*(runner?3.1:.81)+twin)*.21
  legs.current.children.forEach((leg,i)=>leg.rotation.z=(i%2?1:-1)*sin(a*11)*step*.83)
  o.scale.y=size*(1+.014*sin(2*t+twin))
 })
 return <group ref={body} position={large?[34.87,y,-45.85]:dipper?[30.39,y,-34.95]:[30.75,y,-40]} rotation={[0,large?PI:dipper?0:PI,0]} scale={size} onClick={click('garden-'+kind)}>
  <StaticBatch>
   <mesh position={[0,runner?-.80:-.858,0]} rotation={[-PI/2,0,0]} scale={[1.11,.62,1]}>
    <planeGeometry args={[2,2]}/>
    <shaderMaterial transparent depthWrite={false}
     vertexShader="varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}"
     fragmentShader="varying vec2 p;void main(){gl_FragColor=vec4(.09,.14,.08,.34*(1.-smoothstep(.02,1.,dot(p,p))));}"/>
   </mesh>
   <Orb p={[0,0,0]} s={[.82,.49,.44]} c={skin}/>
   <Orb p={[.1,-.18,0]} s={[.67,.34,.382]} c="#cfbd90"/>
   {seq(9,i=><group key={i} position={[(i-4)*.171,.44-.18*((i-4)/4)**2,0]}>
    <Orb p={[0,.043,0]} s={[.095,.085+(i%3)*.039,.062]} r={[0,0,.36]} c={runner?crest:back}/>
    {[-1,1].map(k=><Orb key={k} p={[0,-.19,k*(.373-.171*((i-4)/4)**2)]} s={[.057,.085,.052]} c={back}/>)}
   </group>)}
  </StaticBatch>
  <group ref={tail} position={[-.55,.08,0]}><StaticBatch>
   {seq(9,i=><Orb key={i} p={[-i*.16,.04*i+.08*sin(i*.56),0]} s={[.27,.267-i*.027,.237-i*.024]} c={i>5?back:skin}/>)}
   {runner&&seq(5,i=><Orb key={i} p={[-1.39,.33,(i-2)*.063]} s={[.42,.07,.078]} r={[0,(i-2)*.16,-.18]} c={i%2?crest:skin}/>)}
  </StaticBatch></group>
  <group ref={legs}>{(runner?[-1,1]:[-1,1,-1,1]).map((k,i)=><group key={i} position={[i<2?-.31:.46,-.05,k*.289]}>
   <StaticBatch>
    <Orb p={[-.02,-.22,0]} s={[.196,.361,.182]} c={skin}/>
    <Link a={[-.06,-.42,0]} b={[-.115,-.724,0]} w={runner?.078:.143} c={skin}/>
    <Orb p={[-.016,runner?-.709:-.755,0]} s={[.234,.081,.143]} c={back}/>
    {runner&&<Link a={[.84,.13,0]} b={[1,-.24,0]} w={.063} c={skin}/>}
   </StaticBatch>
  </group>)}</group>
  <group ref={neck} position={[.48,.14,0]}>
   <Orb p={[length*.45,0,0]} s={[length*.61,.246,.241]} c={skin}/>
   <group ref={head} position={[length,0,0]}>
    <StaticBatch>
     <Orb p={[0,0,0]} s={[.36,.278,.257]} c={skin}/>
     <Orb p={[.29,-.048,0]} s={[.242,.147,.193]} c={dipper?'#cf9f5b':skin}/>
     <Orb p={[.295,-.152,0]} s={[.205,.056,.145]} c="#d6bb86"/>
     <Eyes x={.127} y={.067} z={.214} r={runner?.093:.069}/>
     {[-1,1].map(s=><Orb key={s} p={[.442,.02,s*.107]} s={[.026,.018,.027]} c={back}/>)}
     {!large&&seq(4,i=><Orb key={i} p={[-.082-i*.09,.258-i*.024,0]} s={[.091,dipper?.44-.062*i:.16,.065]} r={[0,0,.79]} c={crest}/>)}
    </StaticBatch>
   </group>
  </group>
 </group>
}
function Reptile({id,p,turn=0,player,still=false}){
 const root=useRef(),head=useRef(),tail=useRef()
 const turtle=id==='moss',coil=id==='coil',crown=id==='crown',moon=id==='lunar'
 const skin=still?stone:moon?'#87babc':coil?'#b28245':turtle?'#7a8c5e':crown?'#9db962':'#509c85'
 const pattern=still?'#8a9282':moon?'#99e7dc':crown?'#ea9d98':turtle?'#4c7545':'#a1ba77'
 useFrame(({clock},dt)=>{
  if(still)return
  const time=clock.elapsedTime,visitor=player.current,g=root.current
  const d=Math.hypot(visitor.x-p[0],visitor.z-p[2])
  if(turtle){g.position.x=p[0]+.59*sin(time*.33);g.position.z=p[2]+.417*cos(time*.33);g.rotation.y=time*.33}
  if(id==='gecko'){g.position.y=p[1]+.437*sin(time*.61);g.rotation.z=1.32+.12*sin(time)}
  head.current.rotation.y=MathUtils.damp(head.current.rotation.y,d<3.5?-.73:.31*sin(time*1.16),3,dt)
  head.current.position.y=.092+.05*sin(time*1.56)
  if(tail.current)tail.current.rotation.y=sin(time*1.76)*.28
 })
 return <group ref={root} position={p} rotation={[0,turn,0]} onClick={still?undefined:click('garden-'+id)}>
  <StaticBatch>
   {coil?seq(3,i=><Hoop key={i} p={[0,.096*i,0]} w={.392-.072*i} t={.084} c={skin} r={flat}/>):<>
    <Orb p={[0,0,0]} s={[.399,turtle?.28:.16,.211]} c={skin}/>
    {[-1,1].flatMap(k=>[-1,1].map(j=><group key={k+':'+j}>
     <Link a={[j*.19,0,k*.094]} b={[j*.273,-.105,k*.288]} w={.06} c={skin}/>
     <Orb p={[j*.28,-.141,k*.272]} s={[.097,.045,.072]} c={pattern}/>
    </group>))}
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
   {[[31.92,.249,-34.95,1.58,1.12],[14.55,.247,-45.33,1.99,1.32]].map(([x,y,z,a,b])=><Orb key={x} p={[x,y,z]} s={[a,.042,b]} c="#6ba5a0"/>)}
   {[[12.85,-36.6],[16.45,-36.12],[11.95,-47.16]].map(([x,z])=><Orb key={x} p={[x,.41,z]} s={[.89,.58,.71]} c="#938e72"/>)}
   <Link a={[16,.26,-43.8]} b={[16.51,2.86,-43.8]} w={.19} c="#785936"/>
   <Link a={[16.4,2.2,-43.8]} b={[17.3,3,-44.1]} w={.112} c="#785936"/>
   <Link a={[11.44,.58,-47.12]} b={[12.39,1.73,-47.16]} w={.115} c="#785936"/>
   {seq(6,i=><Orb key={i} p={[16.5+.55*cos(i),2.96+.18*sin(i),-44+.37*sin(i)]} s={[.55,.089,.225]} c="#547a56" r={[.4,i,0]}/>)}
  </StaticBatch>
  <group onClick={click('garden-silence')}>
   <Orb p={[-23.56,.43,-37.48]} s={[.916,.53,.521]} c="#92907d"/>
   <Reptile id="gecko" still p={[-23.61,1.06,-37.61]}/>
   <Reptile id="coil" still p={[-24.46,.52,-37.62]}/>
  </group>
  <Reptile id="crown" p={[12.85,1.11,-36.6]} turn={.43} player={player}/>
  <Reptile id="coil" p={[16.45,1.01,-36.12]} turn={2.1} player={player}/>
  <Reptile id="moss" p={[12.91,.43,-43.9]} player={player}/>
  <Reptile id="gecko" p={[16.33,1.52,-43.52]} player={player}/>
  {night&&<Reptile id="lunar" p={[11.95,1.42,-47.16]} player={player}/>}
  <Dinosaur kind="runners" player={player}/><Dinosaur kind="runners" twin={1} player={player}/>
  <FeedingBough/>
  <Dinosaur kind="giant" player={player}/><Dinosaur kind="drink" player={player}/>
 </>
}
