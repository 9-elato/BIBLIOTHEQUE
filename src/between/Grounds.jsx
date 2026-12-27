import React,{useRef,useMemo,useEffect} from 'react'
import {stationWalk,pathGeometry,pathSections,atFork} from './gardenPath.js'
import {useFrame} from '@react-three/fiber'
import StaticBatch from '../StaticBatch.jsx'
import {B,Orb,Rod,Hoop,Link,Floor,Settle,Arch,seq,gold,ivory,wood,sage,iron,rose} from '../arts/Decor.jsx'
import {Blossom,Clock,Lantern,Picture,Plaque,Portal,Touch,Tree} from './Details.jsx'
import {MARU_Z,SEA_ZONES} from '../seaWalk.js'
import BeachDetails from '../SeaShore.jsx'
import {BETWEEN_SEATS,BOTANY,TRAINS,WORLDS,hillLevel,twinSea} from './plan.js'
import {meadowHeight} from '../meadowLayout.js'
import {seasonProfile,hasSnowCover} from '../seasonPalette.js'

function Bird({p,stone='#b3b197'}){
 return <group position={p}>
  <Rod p={[0,.56,0]} h={1.12} w={.31} top={.219} c={stone}/>
  {[.12,.28,1.16].map(y=><B key={y} p={[0,y,0]} s={[.73,.146,.73]} c={stone}/>)}
  <Orb p={[0,1.55,0]} s={[.192,.29,.39]} c={stone}/>
  <Orb p={[0,1.81,.235]} s={[.16,.16,.16]} c={stone}/>
  <Rod p={[0,1.79,.406]} h={.18} w={.083} top={.008} c={gold} r={[Math.PI/2,0,0]}/>
  {[-1,1].map(a=><group key={a}>
   <Orb p={[.15*a,1.85,.246]} s={[.025,.027,.027]} c={iron}/>
   <Orb p={[.255*a,1.764,-.17]} s={[.096,.369,.234]} c={sage} r={[-.53,0,-a*.44]}/>
  </group>)}
 </group>
}
function FlowerBed({x,z,n=12,color=ivory,turn=0}){
 return <group position={[x,0,z]} rotation={[0,turn,0]}>
  {seq(n,i=><group key={i} position={[(i-n/2)*.282,0,Math.sin(i*4)*.21]}>
   <Rod p={[0,.19,0]} h={.38+.15*Math.sin(i)} w={.085} top={.012} r={[0,0,.28*Math.sin(i)]} c={i%3?sage:'#819948'}/>
   <Orb p={[0,.4+.066*Math.sin(i),0]} s={[.116,.097,.117]} c={i%3?color:ivory}/>
  </group>)}
 </group>
}
const gardenCurve=i=>Math.sin(i*.298)*Math.sin(i*.134)*1.34
const arrowCurve=i=>.28*Math.sin(i*.67)
const shoreCurve=i=>Math.sin(i*.4)*.24
function Path({start,n=24,curve,width=2.1,step=.7,wet=false,angle=0,main=false,station=false}){
 const sections=useMemo(()=>station?stationWalk:pathSections(n,curve,width,step),[station,n,curve,width,step])
 const mainStart=main?start[2]:undefined
 const geometry=useMemo(()=>pathGeometry(sections,wet,mainStart),[sections,wet,mainStart])
 useEffect(()=>()=>geometry.dispose(),[geometry])
 return <group position={start} rotation={[0,angle,0]}>
  <mesh geometry={geometry} receiveShadow><meshStandardMaterial vertexColors roughness={.62}/></mesh>
  {!station&&seq(n,i=>{
   const x=curve(i),w=width*(.94+.107*Math.sin(.41*i)),a=Math.atan((curve(i+1)-curve(i-1))/(step*2))
   return <group key={i} position={[x,.012,i*step]} rotation={[0,a,0]}>
    {[-1,1].map(side=>main&&side===-1&&atFork(mainStart+i*step+Math.sin(a)*w/2)?null:
     <Orb key={side} p={[side*(w*.5+.22),-.033,.17*Math.cos(i)]} s={[.098,.065,.071]} c={i%2?'#998872':'#d4be99'}/>
    )}
    {wet&&i%5===3&&<Orb p={[.1,.012,0]} s={[w*.28,.012,.242]} c="#94a7ab"/>}
   </group>
  })}
 </group>
}
function GardenWalk({weather,d,season,time}){
 const wet=weather==='rain',lit=time==='night'||time==='evening'
 return <StaticBatch revision={[season,weather,time,!!d.found.arrow].join()}>
  <Path main start={[0,0,12.36]} curve={gardenCurve} n={28} width={3.21} wet={wet}/>
  <Path station start={[0,-.009,0]} wet={wet}/>
  {[-1,1].map((a,i)=><group key={a}>
   <Lantern p={[a*3.35,0,17.2+i*4.6]} lit={lit}/>
   <FlowerBed x={a*3.3} z={19.5+i*4.45} n={10} turn={Math.PI/2} color={seasonProfile(season).flower}/>
  </group>)}
  <group position={[-2.66,0,22.24]} rotation={[0,2.85,0]}>
   <Rod p={[0,1.04,0]} h={2.08} w={.071} c={wood}/>
   <Plaque p={[-.22,1.82,.14]} w={1.32} h={.336} text="← 서쪽"/>
   <Plaque p={[.19,1.44,.14]} w={1.28} h={.336} text="북쪽 →"/>
   <Plaque p={[0,1.82,-.128]} w={1.31} h={.353} text="집으로 ↑" turn={Math.PI}/>
  </group>
  {d.found.arrow&&<Path start={[-11.78,.025,37.22]} angle={-.92} curve={arrowCurve} step={.52} n={10} width={1.25} wet={wet}/>}
  {time==='morning'&&seq(32,i=><Orb key={i} p={[Math.sin(i)*2.3,.091+(i%4)*.054,16+i*.3]} s={[.025,.035,.025]} c="#e8fffa" lit/>)}
 </StaticBatch>
}
function Station({time,weather,snow}){
 const lit=time==='night'||time==='evening',fog=weather==='fog'
 return <>
  <StaticBatch revision={[snow,lit].join()}>
   <B p={[-13,-.175,30]} s={[5.7,.304,5.5]} c="#978771"/>
   {seq(11,i=><group key={i} position={[-12.96,0,27.58+i*.489]}>
    {seq(6,j=><B key={j} p={[(j-2.55)*.87+.24*(i%2),-.046,0]} s={[.857,.125,.471]} c={['#bb8764','#9c6049','#af7255','#c59276'][(i*3+j)%4]}/>)}
   </group>)}
   <B p={[-13.91,1.67,27.59]} s={[2.927,3.3,.17]} c="#714a33"/>
   <B p={[-15.33,1.67,28.8]} s={[.188,3.3,2.45]} c={sage}/>
   {seq(13,i=><B key={i} p={[-15.29+i*.218,1.6,27.72]} s={[.188,3.2,.07]} c={i%2?'#936344':'#87553b'}/>)}
   {[-15.3,-12.49].flatMap(x=>[27.68,32.23].map(z=><group key={x+','+z}>
    <B p={[x,1.71,z]} s={[.21,3.42,.21]} c={iron}/>
    {[.17,3.01,3.21].map(y=><B key={y} p={[x,y,z]} s={[.295,.113,.295]} c={gold}/>)}
    <Link a={[x,2.62,z]} b={[x,3.33,z+(z<30?1:-1)*.77]} c={ivory} w={.071}/>
   </group>))}
   {[-1,1].map(a=><group key={a}>
    <B p={[-13.88,3.66,29.98+1.28*a]} s={[3.67,.223,2.88]} r={[a*.352,0,0]} c={iron}/>
    {snow&&<B p={[-13.88,3.827,29.98+1.28*a]} s={[3.76,.158,2.87]} r={[a*.352,0,0]} c="#edf5f7"/>}
    <B p={[-13.88,3.18,29.98+2.38*a]} s={[3.65,.18,.189]} c={ivory}/>
    <Link a={[-12.04,3.25,29.98+2.61*a]} b={[-12.04,4.185,29.98]} c={ivory} w={.084}/>
   </group>)}
   <Settle seat={BETWEEN_SEATS[0]}/>
   {[-1,1].map(a=><group key={a}>
    <B p={[-12.107,3.182,29.944+a*1.493]} s={[.139,.137,1.963]} c={wood}/>
    <Link a={[-12.149,3.98,29.98]} b={[-12.149,3.239,29.98+a*1.82]} w={.058} c={gold}/>
    <Link a={[-12.41,3.47,29.98+a*.789]} b={[-12.41,2.93,29.98+a*.789]} w={.031} c={iron}/>
   </group>)}
   <B p={[-15.158,1.99,28.766]} s={[.052,1.673,1.92]} c={ivory}/>
   <B p={[-15.111,1.99,28.766]} s={[.048,1.452,1.725]} c="#749898"/>
   <B p={[-15.079,1.99,28.766]} s={[.052,1.452,.071]} c={ivory}/>
   <B p={[-15.079,1.99,28.766]} s={[.052,.079,1.725]} c={ivory}/>
   <B p={[-15.025,1.163,28.766]} s={[.291,.116,2.05]} c={wood}/>
   <FlowerBed x={-15.81} z={27.18} color="#9895c0" n={8}/>
   <Lantern p={[-15.82,0,29.17]} lit={lit}/>
   <FlowerBed x={-14.31} z={27.17} color={rose} n={9}/>
   <group position={[-16.54,-.08,29.58]} rotation={[0,.21,0]}>
    <B p={[0,-.242,-18]} s={[2.1,.33,37]} c="#807665"/>
    {seq(44,i=><B key={i} p={[0,-.043,-.838*i]} s={[1.92,.162,.25]} c={wood}/>)}
    {[-.623,.623].map(x=><B key={x} p={[x,.096,-18]} s={[.095,.125,36.56]} c={iron}/>)}
   </group>
  </StaticBatch>
  <Clock p={[-12.12,3.56,29.98]} turn={Math.PI/2} size={.326} offset={13}/>
  <Plaque p={[-12.365,2.82,29.96]} turn={Math.PI/2} w={2.31} h={.56} text={fog?'어제와 오늘 사이':'작은 정거장'}/>
  <Touch id="timetable">
   <Plaque p={[-13.49,1.817,27.896]} w={1.847} h={1.73} text={['―  時 刻 表  ―',...TRAINS.map(([t,key])=>t+'   '+WORLDS[key].name)].join('|')}/>
  </Touch>
  {lit&&<pointLight position={[-12.62,2.88,29.97]} intensity={6} distance={6} color="#ffd496"/>}
 </>
}
function IvyLane({time}){
 const lit=['evening','night'].includes(time)
 return <>
  <StaticBatch revision={lit}>
   <Floor rect={[-24.51,-15.3,29.79,33.71]} level={.015} kind="marble"/>
   {[-1,1].map(a=><group key={a}>
    <B p={[-19.94,1.51,31.74+a*1.91]} s={[9.43,3.06,.22]} c="#bba28a"/>
    {seq(10,i=><group key={i}>{seq(12,j=><B key={j} p={[-24.39+j*.741+.3*(i%2),.15+i*.307,31.74+a*1.862]} s={[.718,.285,.184]} c={['#b87954','#975840','#a46145','#874735'][(i+j*3)%4]}/>)}</group>)}
    <B p={[-19.94,3.073,31.74+a*1.91]} s={[9.47,.18,.41]} c="#94765e"/>
    {seq(18,i=><group key={i} position={[-24.37+i*.526,3.22,31.74+a*1.705]}>
     {seq(3+i*5%7,j=><Orb key={j} p={[.107*Math.sin(i+j),-.176*j,0]} s={[.132,.194,.071]} r={[0,0,j%2?.52:-.48]} c={j%3?'#475d3c':'#71814d'}/>)}
    </group>)}
   </group>)}
   <B p={[-24.58,1.72,31.71]} s={[.22,3.42,3.87]} c="#b28869"/>
   {seq(12,i=><group key={i}>{seq(5,j=><B key={j} p={[-24.458,.143+i*.285,30.14+j*.763+.193*(i%2)]} s={[.161,.267,.74]} c={(i+j)%3?'#985a41':'#834a39'}/>)}</group>)}
   <Lantern p={[-22.48,0,30.46]} lit={lit}/>
   <B p={[-20.4,1.51,30.19]} s={[.805,.92,.26]} c="#873e2e"/><B p={[-20.4,1.74,30.33]} s={[.582,.074,.034]} c={iron}/>
   <B p={[-20.4,2.01,30.19]} s={[.95,.106,.46]} c={wood}/><Hoop p={[-20.4,1.395,30.34]} w={.13} t={.026}/>
   {[-1,1].map(a=><group key={a} position={[-15.75,0,31.72+1.62*a]} rotation={[0,.21*a,0]}>
    {seq(4,i=><Rod key={i} p={[-i*.282,1.06,0]} h={2.21-.11*i} w={.035} c={iron}/>)}
    {[.28,1.72].map(y=><B key={y} p={[-.47,y,0]} s={[1.13,.059,.09]} c={iron}/>)}
   </group>)}
  </StaticBatch>
  <Picture p={[-18.92,1.81,33.363]} turn={Math.PI} w={1.72} id="dusk" kind="dream"/>
  <Plaque p={[-20.4,1.55,30.356]} w={.629} h={.169} text="POST"/>
  <Touch id="brick"><B p={[-24.276,1.282,31.668]} s={[.294,.268,.719]} c="#c58c57"/>
   <Hoop p={[-24.108,1.26,31.68]} r={[0,Math.PI/2,0]} w={.106} t={.024}/></Touch>
 </>
}
function Court({d,time,visible,season,snow}){
 const night=time==='night',light=night||time==='evening'
 return <>
  <StaticBatch revision={[season,snow,light].join()}>
   <B p={[-20.98,-.153,40.2]} s={[12.12,.32,10.76]} c={snow?'#e1eae4':'#9fa86c'}/>
   {[[-21,35.03,12,0],[-21,45.35,12,0],[-26.88,40.2,10.32,Math.PI/2],[-15.07,36.83,3.53,Math.PI/2],[-15.07,43.31,3.92,Math.PI/2]].map(([x,z,w,r],i)=><group key={i} position={[x,0,z]} rotation={[0,r,0]}>
    <B p={[0,.272,0]} s={[w,.564,.278]} c="#928875"/>
    <B p={[0,.59,0]} s={[w,.124,.371]} c={snow?'#e9f0ef':'#bdb193'}/>
    <B p={[0,1.24,0]} s={[w,.053,.053]} c={iron}/>
    {seq(Math.floor(w/.38),j=><Rod key={j} p={[.204+j*.38-w/2,.975,0]} h={.92} w={.026} c={iron}/>)}
   </group>)}
   {seq(88,i=><group key={i} position={[-26.12+10.24*((i*.618)%1),.02,i%2?36.17+.62*Math.sin(i*1.76):44.28+.58*Math.cos(i*1.37)]} rotation={[0,i*2.4,0]}>
    <Orb p={[0,.1,0]} s={[.31,.177,.22]} c={snow?'#d6e6e1':i%2?'#708348':'#829355'}/>
    <Orb p={[.12,.27,0]} s={[.158,.048,.068]} r={[0,0,.58]} c={sage}/>
    <Orb p={[.204,.39,.025]} s={[.088,.077,.076]} c={i%5===1?ivory:seasonProfile(season).flower}/>
   </group>)}
   <Settle seat={BETWEEN_SEATS[1]}/>
   <Arch x={-15.07} z={40} w={2.79} h={3.28}/>
   <Lantern p={[-15.63,0,38.19]} lit={light}/>
   {seq(5,i=><FlowerBed key={i} x={-24.66+1.95*i} z={i%2?35.62:44.79} n={10} color={i%2?rose:'#ada0d2'}/>)}
   {seq(24,i=><group key={i} position={[-26.38,1.17+Math.sin(i*.44)*.712,35.55+i*.397]}>
    <Orb p={[0,0,0]} s={[.29,.364,.33]} c="#586947"/><Orb p={[.25,.14,0]} s={[.144,.157,.193]} c={i%3?rose:ivory}/>
   </group>)}
   <Tree p={[-26.36,0,44.9]} size={.8} leaf={seasonProfile(season).leaf} snow={snow}/>
   <group position={[-20.8,.062,39.8]}>
    <Rod p={[0,0,0]} h={.096} w={1.85} c="#647e75"/>
    <Rod p={[0,.055,0]} h={.019} w={1.689} c={night?'#273d48':'#80afaf'}/>
    {seq(21,i=><Orb key={i} p={[1.85*Math.sin(i*.299),.062,1.85*Math.cos(i*.299)]} s={[.32,.19,.298]} c={i%3?'#a69f83':'#7a8758'}/>)}
    {seq(5,i=><Orb key={i} p={[Math.sin(i*.55)*1.285,.08,Math.cos(i*.55)*1.285]} s={[.246,.032,.189]} c={sage}/>)}
   </group>
   <group position={[-23.53,0,35.38]}>
    <Arch w={1.69} h={2.52} turn={0} x={0} z={0}/>
    <B p={[1.18,.85,0]} s={[.92,1.7,.08]} c={iron}/><Hoop p={[1.15,1.18,.056]} w={.28}/>
   </group>
  </StaticBatch>
  {light&&<Picture p={[-23.53,1.15,35.35]} id="nocturne" kind="dream" w={1.35}/>}
  <Touch id="statue" position={[-25.05,0,37.24]} rotation={[0,d.found.statue?1.4:.4,0]}><Bird p={[0,0,0]}/></Touch>
  <Touch id="pond">
   <Rod p={[-20.8,.135,39.8]} w={1.62} h={.012} c={night?'#38506a':'#80aaa5'}/>
   {night&&<group position={[-20.8,.155,39.8]} rotation={[-Math.PI/2,0,0]} scale={[1,1,.123]}><Picture p={[0,0,0]} w={2.12} kind="ballet" id="rehearsal"/></group>}
   <Hoop p={[-20.43,.201,39.92]} w={.92} t={.009} c="#b4d1c5" r={[Math.PI/2,0,0]}/>
  </Touch>
  {Object.entries(BOTANY).map(([id,v])=>visible(id)&&<Touch key={id} id={id} position={id==='snowdrop'?[-26.26,0,40.15]:id==='violet'?[-20.55,0,44.64]:id==='briar'?[-16.92,0,35.66]:[-21.5,0,35.66]}>
   {[-1,0,1].map(a=><Blossom key={a} p={[a*.259,0,a*.169]} size={a?1.14:1.728} c={v[3]}/>)}
  </Touch>)}
  {visible('roseDoor')&&<Portal id="roseDoor" p={[-17.35,0,45.04]} turn={Math.PI} w={1.15} h={1.86} light/>}
 </>
}
function Wind({x,z,y=0,player,hill=false,time}){
 const grass=useRef(),shadow=useRef()
 useFrame(({clock})=>{
  const t=clock.elapsedTime,s=player.current
  grass.current.children.forEach((g,i)=>{
   const dist=Math.hypot(s.x-g.position.x-x,s.z-g.position.z-z)
   g.rotation.z=hill?.235+.071*Math.sin(t):.11*Math.sin(i+t)+Math.max(0,1-dist)*.89
   g.scale.y=hill?1:1+Math.max(0,1-dist/2)*.69
  })
  shadow.current.rotation.y=({morning:-1.6,noon:-.37,evening:1.48,night:2.3}[time]||0)-.22*Math.sin(t*.13)
 })
 return <group position={[x,y,z]}>
  <group ref={shadow}><B p={[0,.025,1.74]} s={[.49,.009,3.46]} c="#283723" alpha={.26}/><B p={[0,.027,4.43]} s={[2.71,.012,2.82]} c="#384827" alpha={.21}/></group>
  <group ref={grass}>{seq(19,i=><group key={i} position={[2.16*Math.cos(i*2.4),0,1.58*Math.sin(i*2.4)]}>
   <Rod p={[0,.142,0]} h={.332} w={.048} top={.004} c="#698038"/><Orb p={[0,.3,0]} s={[.058,.055,.06]} c={i%3?ivory:rose}/>
  </group>)}</group>
 </group>
}
function East({visible,season,snow,time,weather,player}){
 const chair=useRef()
 useFrame(({clock})=>{chair.current.rotation.y=-.85+.51*Math.sin(clock.elapsedTime*.076)})
 return <>
  <StaticBatch revision={[season,snow,time,weather].join()}>
   <Tree p={[34,0,-23]} size={1.62} snow={snow} leaf={seasonProfile(season).leaf}/>
   <Settle seat={BETWEEN_SEATS[3]}/><Bird p={[25,0,-24]}/>
   <Path start={[26,0,-18.56]} curve={shoreCurve} n={15} width={1.25} step={.54} angle={2.01} wet={weather==='rain'}/>
   {seq(5,i=><FlowerBed key={i} x={23.68+i*1.82} z={-28.27} n={6} color={seasonProfile(season).flower}/>)}
   <Lantern p={[26.35,0,-17.92]} lit={time==='night'||time==='evening'}/>
   {weather==='rain'&&seq(68,i=><Orb key={i} p={[20.1+6.3*Math.abs(Math.sin(i*12)),3.18,-17.72+3.53*Math.abs(Math.cos(i*4))]} s={[.056,.052,.074]} c="#d2e6e3"/>)}
   {weather==='sunny'&&seq(4,i=><B key={i} p={[20+i*1.7,.044,-15.86]} s={[.198,.012,3.79]} r={[0,time==='evening'?-.52:.53,0]} c={iron} alpha={.18}/>)}
  </StaticBatch>
  <Picture p={[25.3,2.33,-17.74]} w={1.08} kind="leaf" id="herbarium"/>
  <group ref={chair} position={[25.38,0,-25.96]}>
   <B p={[0,.489,0]} s={[.723,.12,.63]} c={ivory}/><B p={[0,.92,-.276]} s={[.73,.81,.085]} c={sage}/>
   {[-1,1].flatMap(a=>[-1,1].map(b=><Rod key={a+' '+b} p={[a*.25,.23,b*.23]} h={.46} w={.031} c={wood}/>))}
  </group>
  <Wind player={player} time={time} x={34} z={-23}/>
  {visible('oakDoor')&&<Portal id="oakDoor" p={[34,0,-22.089]} w={.87} h={1.362} light/>}
  {visible('rainDoor')&&<Portal id="rainDoor" p={[26.89,0,-15.95]} turn={-Math.PI/2} w={1.23} h={2.17} c="#5d8481" light/>}
 </>
}
export function Grounds(props){
 const {zone,season,weather,visible,time,player,d}=props,snow=hasSnowCover(season,weather)
 const hill=['잔디 동산','골목 산책길','정거장 정원','정거장 대합실','담쟁이 골목'].includes(zone)
 const garden=hill||['현관','저택 정원'].includes(zone)
 const east=['동쪽 잔디 들판','개인 작업실','지붕 있는 회랑','온실 계단','실내 온실','서가'].includes(zone)
 return <>
  {garden&&<>
   <GardenWalk {...props}/>
   <Station {...props} snow={snow}/>
   <IvyLane time={time}/>
   <Court {...props} snow={snow}/>
   <Touch id="arrow" position={[-12.76,0,36.7]} rotation={[0,2.45,0]}>
    <Rod p={[0,1.1,0]} h={2.18} w={.078} c={wood}/>
    <Plaque p={[0,1.83,.143]} w={2.52} h={.424} text={d.found.arrow?'오솔길   →':'아직 오지 않은 곳   →'}/>
    <Plaque p={[0,1.44,-.12]} w={1.28} h={.376} turn={Math.PI} text="집으로 ↑"/>
   </Touch>
  </>}
  {hill&&<>
   <StaticBatch revision={season+snow}>
    {seq(32,i=>{
     const z=31.7+i*.81,x=1.83*Math.sin((z-31.7)*.32)+i*.09
     return <Orb key={i} p={[x,meadowHeight(x,z)-.05,z]} s={[.68+.097*Math.sin(i),.112,.478]} r={[-.141,i*.162,0]} c={i%3?'#b9ad92':'#c9bfa2'}/>
    })}
    <Settle seat={BETWEEN_SEATS[2]}/><Tree p={[6.68,meadowHeight(6.68,59.4),59.4]} leaf={seasonProfile(season).leaf} snow={snow}/>
   </StaticBatch>
   <Wind hill player={player} time={time} x={5.82} z={59.4} y={hillLevel}/>
   {visible('summit')&&<group position={[1.92,hillLevel,59.37]} rotation={[0,Math.PI,0]}>
    {seq(3,i=><B key={i} p={[0,.091+i*.182,.65-.306*i]} s={[1.36,.181,.35]} c={ivory}/>)}
    <Portal id="summit" p={[0,.54,-.132]} w={1.304} h={2.49} c="#929eb3" light/>
   </group>}
  </>}
  {east&&<East {...props} snow={snow}/>}
  {(SEA_ZONES.includes(zone)||zone==='벽난로 라운지')&&<><group position={[0,0,MARU_Z]}><Sea {...props}/></group><BeachDetails {...props}/></>}
 </>
}
const sails=new Float32Array([-.07,.62,0,-1.36,.7,.18,-.07,3.05,0, .09,.61,0,1.25,.72,.19,.09,2.54,0])
function Sea({time,weather}){
 const boat=useRef()
 useFrame(({clock})=>{
  const t=clock.elapsedTime
  boat.current.position.x=-21+12*Math.sin(t*.052);boat.current.position.y=-6.95+.087*Math.sin(t);boat.current.rotation.z=.073*Math.sin(t*.73)

 })
 return <>
  <Floor rect={[-20.31,-9.14,-13.71,-7.27]} kind="boards" level={.016}/>
  <StaticBatch>
   {seq(15,i=><Rod key={i} p={[-20.16+i*.78,.365,-13.68]} h={.73} w={.028} c={ivory}/>)}
   <B p={[-14.7,.75,-13.68]} s={[11.31,.092,.126]} c={gold}/>
  </StaticBatch>
  <Touch id="sea"><Rod p={[-15,.96,-13.68]} h={.46} w={.041}/><Hoop p={[-15,1.216,-13.68]} w={.22} t={.034}/><Rod p={[-15,1.264,-13.726]} h={.466} w={.084} r={[Math.PI/2,0,0]}/></Touch>

  <group ref={boat} position={[-21,-6.95,-42]}>
   <group scale={[1.24,1,.57]}><Rod p={[0,.18,0]} h={.5} w={.6} top={1.24} c={wood}/><Rod p={[0,.44,0]} w={1.24} h={.08} c={ivory}/></group>
   <Rod p={[0,1.86,0]} h={2.92} w={.033} c={wood}/>
   <mesh><bufferGeometry><bufferAttribute attach="attributes-position" args={[sails,3]}/></bufferGeometry>
    <meshBasicMaterial color={time==='night'?'#819399':'#fff0d3'} side={2}/></mesh>
   <B p={[.26,3.16,0]} s={[.52,.22,.09]} c="#b95b38"/>
  </group>
  {twinSea({time,weather})&&<StaticBatch><group position={[-16,-7,-68]}>
   <Orb p={[0,0,0]} s={[8,.76,4.72]} c={sage}/>
   {[-1,0,1].map(a=><group key={a} position={[a*3.4,0,0]}>
    <B p={[0,2.27,0]} s={[3.62,a?3.4:4.5,3.6]} c={ivory}/><Rod p={[0,a?4.81:5.32,0]} h={2.31} w={3.05} top={.06} c={iron}/>
    {seq(6,i=><B key={i} p={[(i%3-1)*1.04,1.6+Math.floor(i/3)*1.51,1.82]} s={[.53,1,.074]} c={time==='evening'?'#ffd292':'#779ca7'} lit={time==='evening'}/>)}
   </group>)}
  </group></StaticBatch>}
 </>
}
