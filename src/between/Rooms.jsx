import React,{useRef,useState} from 'react'
import {useFrame} from '@react-three/fiber'
import StaticBatch from '../StaticBatch.jsx'
import {B,Orb,Rod,Hoop,Link,Bouquet,Mirror,Settle,Floor,seq,gold,ivory,wood,sage,iron,rose} from '../arts/Decor.jsx'
import {Blossom,Clock,Folio,Picture,Plaque,Portal,Touch,Tree} from './Details.jsx'
import {BOTANY,BETWEEN_SEATS,STAND_X,STAND_Z} from './plan.js'
import {china,teas,shelfEcho} from './journal.js'
import {seasonProfile} from '../seasonPalette.js'

function Shoes({p,scale=1}){
 return <group position={p} scale={scale}>
  {[-1,1].map(a=><group key={a} position={[0,0,.083*a]}>
   <Orb p={[0,.063,0]} s={[.166,.064,.067]} c="#884934"/>
   <Orb p={[-.07,.121,0]} s={[.082,.081,.065]} c="#884934"/>
   <Rod p={[-.07,.171,0]} h={.036} w={.06} c={gold}/>
   <Orb p={[.06,.117,0]} s={[.031,.022,.052]} c={gold}/>
  </group>)}
 </group>
}
function Entrance({active,time}){
 return <>
  <group position={[0,0,9.58]} scale={[.32,1,.32]}><Floor rect={[-8.35,8.35,-6.32,6.32]} level={.018} kind="check"/></group>
  <Touch id="bell" position={[-1.525,1.61,12.12]}>
   <B p={[0,0,0]} s={[.24,.52,.06]} c={wood}/><Hoop p={[0,0,.057]} w={.098} t={.017}/>
   <Orb p={[0,0,.064]} s={[.081,.081,.054]} c={gold}/><Rod p={[0,.145,.113]} w={.118} top={.051} h={.134}/>
  </Touch>
  <Touch id="glass">
   <Mirror p={[-2.109,2.53,9.55]} turn={Math.PI/2} w={.91} h={1.13} active={active}/>
   <Shoes p={[-2.24,1.77,9.54]}/>
   <group position={[-2.086,2.03,9.74]} rotation={[0,Math.PI,0]}><Shoes p={[0,0,0]} scale={.6}/></group>
  </Touch>
  <Clock p={[2.656,2.62,8.79]} turn={-Math.PI/2} offset={7}/>
  <Picture p={[-2.62,2.46,8.31]} turn={Math.PI/2} w={.76}/>
  <StaticBatch>
   {[-1,0,1].map((a,i)=><group key={a} position={[2.29,.52,9.2]} rotation={[.18*a,0,.12]}>
    <Rod p={[0,.43,0]} h={.79} w={.06} top={.102} c={[iron,rose,sage][i]}/>
    <Rod p={[0,.895,0]} h={.22} w={.022}/><Hoop p={[.067,1,0]} w={.066} t={.021} arc={Math.PI}/>
   </group>)}
  </StaticBatch>
  {time==='morning'&&<pointLight position={[0,3.65,7.25]} color="#ffe4b1" distance={8} intensity={6}/>}
 </>
}
function Portrait({player}){
 const eye=useRef()
 useFrame(()=>{eye.current.position.x=.137+Math.tanh((player.current.x+4.6)/3)*.016})
 return <Picture p={[-4.62,2.86,-6.53]} w={2.45} kind="portrait" id="portrait">
  <Orb p={[.137,.301,.103]} s={[.043,.022,.009]} c="#efd8bc"/>
  <mesh ref={eye} position={[.137,.301,.116]}><sphereGeometry args={[.019,10,7]}/><meshBasicMaterial color="#2b241f"/></mesh>
 </Picture>
}
function Hall({player,time,visible,season}){
 return <>
  <Portrait player={player}/><Picture p={[-4.36,2.68,6.96]} turn={Math.PI} w={2.46} id="willow"/>
  <Clock p={[6.74,1.9,-5.81]} size={.232} stopped={time==='evening'}/>
  <StaticBatch revision={season}>
   {[-1,1].map(a=><group key={a}>
    <Floor rect={a<0?[-4.63,-2.65,-3.22,5.75]:[2.65,4.63,-2.45,5.75]} level={.011} kind="marble"/>
    <B p={[a*2.61,.015,1.68]} s={[.037,.013,8.15]} c={gold}/>
    {[1.11,4.77,5.03].map((y,i)=><B key={i} p={[4.74*a,y,6.997]} s={[5.31,i===1?.14:.066,.123]} c={i===2?gold:wood}/>)}
    {seq(4,i=><B key={i} p={[a*(2.55+i*1.37),2.91,7.01]} s={[.088,3.74,.11]} c={wood}/>)}
   </group>)}
   <Bouquet p={[-1.66,1.13,2.48]} season={season}/>
   <group position={[-1.06,1.14,2.72]} rotation={[0,-.31,0]}>
    <B p={[0,0,0]} s={[.51,.02,.27]} c={ivory}/><Rod p={[0,.017,0]} h={.016} w={.047} c="#874735"/>
   </group>
  </StaticBatch>
  <Touch id="folio"><Folio p={[.96,1.14,2.7]} scale={.88}/></Touch>
  {visible('handle')&&<Touch id="handle" position={[4.52,1.38,6.9]}>
   <B p={[0,0,0]} s={[.175,.46,.054]} c={gold}/><Rod p={[0,0,-.126]} h={.32} w={.043}/>
   {[-1,1].map(a=><Orb key={a} p={[0,a*.16,-.087]} s={[.06,.06,.109]} c={gold}/>)}
   <B p={[-.54,-1.35,0]} s={[1.34,.036,.13]} c="#ffdfa1" lit/>
  </Touch>}
 </>
}
function Northern({visible,player,time}){
 const [passed,pass]=useState(false)
 useFrame(()=>{const z=player.current.z;if(!passed&&z<-10.7)pass(true);else if(passed&&z>-9)pass(false)})
 return <>
  <Picture p={[-2.035,1.91,-9.97]} turn={Math.PI/2} w={1.47} id={passed?'dusk':'basin'} kind={passed?'dream':'land'}/>
  <Mirror p={[-2,2,-12.13]} w={.81} h={1.48} turn={Math.PI/2}/>
  <group position={[2.015,0,-9.72]} rotation={[0,-Math.PI/2,0]}>
   <Picture p={[0,1.92,0]} w={1.84} id="rehearsal" kind="ballet"/>
   <B p={[0,1.92,.112]} s={[.048,1.63,.04]} c={ivory}/><B p={[0,2.18,.112]} s={[2.01,.049,.038]} c={ivory}/>
   <B p={[0,1.08,.112]} s={[2.25,.09,.24]} c={ivory}/>
   {visible('north')&&<Touch id="north"><B p={[0,1.92,.127]} s={[1.83,1.43,.026]} c="#bae5e5" alpha={.15}/><Orb p={[0,1.57,.191]} s={[.085,.061,.092]} c={gold}/></Touch>}
  </group>
  <StaticBatch revision={time}>
   {[-1,1].map((a,i)=><group key={a} position={[a*2.075,0,-7.74]} rotation={[0,-a*Math.PI/2,0]} scale={i?1.12:.63}>
    <B p={[0,1.32,0]} s={[1.24,2.64,.06]} c="#936d4c"/>
    {[.64,1.93].map(y=><group key={y}><B p={[0,y,.04]} s={[1.08,1.08,.04]} c={gold}/><B p={[0,y,.07]} s={[1.025,1.025,.04]}/></group>)}
    <Orb p={[.43,1.27,.154]} s={[.067,.067,.077]} c={gold}/>
   </group>)}
  </StaticBatch>
 </>
}
function Stacks({books,end,player,visible}){
 const [near,toggle]=useState(false)
 useFrame(()=>{const s=player.current,d=Math.hypot(s.x-17.12,s.z-4.39);if(!near&&d<2.3)toggle(true);if(near&&d>2.7)toggle(false)})
 const echo=shelfEcho(books)
 return <>
  <Floor rect={[7.91,end-1.25,-4.24,4.24]} level={.007} kind="parquet"/>
  <StaticBatch revision={end}>
   {seq(Math.max(1,Math.floor((end-14)/5)),i=><group key={i} position={[12.64+5*i,0,4.85]}>
    <B p={[0,2.68,0]} s={[.128,5.36,.23]} c={wood}/>
    <B p={[0,.68,-.04]} s={[.23,1.34,.32]} c={wood}/>
    <Link a={[0,2.73,-.08]} b={[0,2.68,-.51]} w={.038}/>
    <Rod p={[0,2.55,-.51]} h={.25} w={.37} top={.12} c="#345e44"/>
    <Orb p={[0,2.4,-.51]} s={[.206,.076,.132]} c="#ffde93" lit/>
    <B p={[0,4.45+i%3*.24,0]} s={[.89,.144,.68]} c={wood}/>
   </group>)}
  </StaticBatch>
  <Touch id="spine" position={[17.12,0,4.58]} rotation={[0,Math.PI,0]}>
   <B p={[0,1.12,0]} s={[.91,2.24,.41]} c={wood}/>
   <B p={[0,1.415,.22]} s={[.59,.97,.14]} c={iron}/>
   <Plaque p={[0,1.42,.305]} w={.54} h={.44} text={near?(echo?.title||'여백'):'無 題'}/>
   {[.99,1.84,2.24].map(y=><B key={y} p={[0,y,.27]} s={[.67,.027,.16]} c={gold}/>)}
  </Touch>
  {visible('crack')&&<group position={[18.13,0,4.32]} rotation={[0,Math.PI,0]}>
   {seq(6,i=><group key={i} position={[0,.24*i,-.09*i]} scale={1-i*.085}><B p={[0,1.76,-.41]} s={[1.05,3.52,.065]} c="#233c3a"/>
   <B p={[0,3.54,0]} s={[1.04,.055,.13]} c={gold}/></group>)}
   <Portal id="crack" p={[0,0,.041]} w={.83} h={3.16} light/>
  </group>}
 </>
}
function Hearth({visible,time,season}){
 const sparks=useRef(),breeze=useRef()
 useFrame(({clock})=>{
  sparks.current.children.forEach((m,i)=>m.scale.setScalar(.62+.36*Math.sin(clock.elapsedTime*1.5+i*5)))
  if(breeze.current)breeze.current.rotation.y=.22*Math.sin(clock.elapsedTime)
 })
 return <>
  <Clock p={[-13.8,3.285,-5.51]} size={.307} reverse={time==='night'}/>
  <group ref={sparks} position={[-13.8,.84,-5.48]}>{seq(7,i=><group key={i} position={[Math.sin(i*4)*.89,.47*Math.cos(i*8),0]}>
   {[0,1].map(j=><B key={j} p={[0,0,0]} s={[.019,.163,.021]} r={[0,0,j*Math.PI/2]} c="#fff2b8" lit/>)}
  </group>)}</group>
  {season==='summer'&&<group ref={breeze} position={[-15.6,1.63,6.34]}>
   {[-1,1].map(a=><group key={a} position={[1.1*a,0,0]} rotation={[0,a*.74,0]}>
    <B p={[-.52*a,1.46,0]} s={[1.07,2.97,.044]} c="#cfece4" alpha={.23}/>
    {[0,1.47,2.95].map(y=><B key={y} p={[-.52*a,y,0]} s={[1.08,.065,.09]} c={ivory}/>)}
    <B p={[-1.014*a,1.47,0]} s={[.065,2.94,.09]} c={ivory}/>
   </group>)}
  </group>}
  {visible('tiny')&&<Portal id="tiny" p={[-18.9,0,-6.21]} w={.72} h={1.18} light/>}
 </>
}
function WindowTree({season}){
 const growth=useRef()
 useFrame(({clock})=>growth.current.scale.setScalar(.71+.23*Math.sin(clock.elapsedTime*.2)))
 return <group position={[9.4,0,-26.06]} ref={growth}><Tree p={[0,0,0]} leaf={seasonProfile(season).leaf} snow={season==='winter'}/></group>
}
function Study({d,season}){
 const stand=STAND_X[d.stand]
 return <>
  <Touch id="notes">
   <Folio p={[.83,1.139,-28.35]} scale={.56}/>
   {d.notes.slice(0,7).map(({id,kind},i)=><B key={id} p={[1.29,1.19+.063*i,-28.72]} r={[0,.14*i,0]} s={[.415,.056,.52]} c={[sage,rose,iron,wood,'#91642d','#86708d'][kind]}/>)}
  </Touch>
  <Touch id="drawer" position={[3.95,0,-28.43]}>
   <B p={[0,.5,0]} s={[1.83,.866,.92]} c={wood}/>
   {seq(3,i=><group key={i} position={[0,.235+i*.288,i===2&&d.found.drawer?.29:0]}>
    <B p={[0,0,.454]} s={[1.66,.26,.094]} c="#8b6042"/><B p={[0,0,.522]} s={[.245,.068,.079]} c={gold}/>
    {i===2&&d.found.drawer&&<><B p={[0,.12,.27]} s={[1.58,.035,.34]} c="#34251c"/>
    <Hoop p={[-.24,.162,.32]} w={.078} t={.02} r={[Math.PI/2,0,0]}/><B p={[-.06,.16,.32]} s={[.26,.03,.036]} c={gold}/><B p={[.062,.16,.36]} s={[.034,.034,.087]} c={gold}/></>}
   </group>)}
   {d.notes.some(n=>n.kind===4)&&<group position={[-.59,1.01,0]}>
    <Rod p={[0,.04,0]} w={.178} h={.08} c={wood}/><Rod p={[0,.24,0]} w={.105} top={.055} h={.37} c={ivory}/>
    <Rod p={[0,.47,0]} w={.16} top={.016} h={.15} c="#983e32"/>
   </group>}
  </Touch>
  <group position={[stand,0,STAND_Z]}>
   <Rod p={[0,.47,0]} h={.93} w={.079} c={wood}/><Rod p={[0,.98,0]} h={.094} w={.357} c={wood}/>
   <Rod p={[.12,1.16,0]} h={.25} w={.09} c={iron}/>
   {[-1,0,1].map(i=><Rod key={i} p={[.12+i*.051,1.34,0]} h={.34} w={.014} r={[0,0,-.28*i]}/>)}
  </group>
  <group position={[[1.32,1.15,-28.06],[4.59,1,-28.58],[stand-.13,1.03,STAND_Z]][d.vase]} scale={.61}><Bouquet p={[0,0,0]} season={season}/></group>
 </>
}
function Tea({d,season}){
 const steam=useRef(),flower=Object.values(BOTANY)[d.flower][3],leaf=teas[d.tea][2],pot=china[d.pot][1],cup=china[d.cup][1]
 useFrame(({clock})=>steam.current.children.forEach((m,i)=>{const t=(clock.elapsedTime*.49+i*.25)%1;m.position.y=t*.49;m.position.x=.047*Math.sin(i+t*4);m.scale.setScalar(1-t)}))
 return <>
  <Settle seat={BETWEEN_SEATS.find(s=>s[0]==='study-tea')}/>
  <Floor rect={[-7.13,-1.75,-18.9,-15.44]} level={.013} kind="boards"/>
  <Touch id="tea" position={[-4.61,1.244,-18.12]}>
   <Rod p={[0,0,0]} w={.44} h={.058} c={ivory}/>
   <Orb p={[-.159,.16,-.048]} s={[.155,.128+d.pot*.018,.137]} c={pot}/>
   <Hoop p={[-.275,.169,-.048]} w={.091} t={.021} c={gold}/>
   <Rod p={[-.16,.282+d.pot*.015,-.048]} w={.096} top={.06} h={.046} c={gold}/>
   <Link a={[-.057,.119,-.048]} b={[.067,.256,-.048]} w={.034} c={pot}/>
   <group position={[.157,.04,.115]}>
    <Rod p={[0,0,0]} h={.02} w={.143} c={cup}/><Rod p={[0,.08,0]} h={.145} w={.062+d.cup*.013} top={.108} c={cup}/>
    <Hoop p={[.096,.091,0]} w={.051} t={.012}/><Rod p={[0,.154,0]} w={.095} h={.005} c={leaf}/>
    <group ref={steam} position={[0,.2,0]}>{seq(4,i=><group key={i}><Orb p={[0,0,0]} s={[.018,.047,.018]} c={leaf}/></group>)}</group>
   </group>
   <Rod p={[.19,.115,-.202]} w={.093} top={.042} h={.18} c={sage}/><Blossom p={[.19,.136,-.202]} size={.68} c={flower}/>
  </Touch>
  <group position={[-5.23,2.47,-18.82]}>
   <Picture p={[0,0,0]} w={1.58} kind={d.found.teaPrint?'dream':'leaf'} id={d.found.teaPrint?'dusk':'herbarium'}/>
   <group scale={[1,1,.07]}><Blossom p={[0,-.45,2]} size={1.28} c={flower}/></group>
  </group>
  <B p={[-5.31,1.42,-18.67]} s={[1.7,.086,.46]}/>
  <Bouquet p={[-5.46,1.46,-18.64]} season={season}/>
 </>
}
export function Rooms(props){
 const {zone,gateReady}=props
 return <>
  {['현관','저택 정원','중앙 홀'].includes(zone)&&<Entrance time={props.time} active={zone==='현관'}/>}
  {['현관','중앙 홀','중앙 계단','서가','벽난로 라운지','북쪽 복도'].includes(zone)&&<Hall {...props}/>}
  {['북쪽 복도','중앙 홀','비밀 통로'].includes(zone)&&<Northern {...props}/>}
  {['서가','중앙 홀','북바'].includes(zone)&&<Stacks {...props}/>}
  {['벽난로 라운지','중앙 홀','바다 마루'].includes(zone)&&<Hearth {...props}/>}
  {(gateReady||zone==='동쪽 잔디 들판')&&<WindowTree season={props.season}/>}
  {gateReady&&<><Study {...props}/><Tea {...props}/></>}
 </>
}
