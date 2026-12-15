import React,{useSyncExternalStore} from 'react'
import ForestTrees from '../ForestTrees.jsx'
import StaticBatch from '../StaticBatch.jsx'
import SeasonalGlass from '../SeasonalGlass.jsx'
import {hasSnowCover,seasonProfile} from '../seasonPalette.js'
import {UPPER,ART_SEATS,ARCADE,ROOMS,stairCenter,stairZ,rise,bridgeX,TABLE_POSITIONS,COURSES,LOFT,LOFT_ZONES} from './plan.js'
import {artsSnapshot,subscribeArts} from './collection.js'
import {B,Orb,Rod,Hoop,Link,Rail,Floor,Window,Wall,Arch,Chandelier,Bouquet,Settle,Mirror,TimeShadows,seq,click,gold,ivory,wood,sage,iron,rose} from './Decor.jsx'
import {Frames,BarTable,Atelier,CanvasGarden} from './Exhibits.jsx'
import {performanceSnapshot,subscribePerformance} from './performance.js'
const half=Math.PI/2
const grove=seq(20,i=>[-8+i*2.84,0,30.7+3.5*Math.sin(i*3.5)])
function Passages({weather,season,time}){
 const snow=hasSnowCover(season,weather)
 return <>
 <Floor rect={ARCADE} level={UPPER} kind="check"/>
 <StaticBatch revision={String(snow)}>
 {[-1,1].map(a=><group key={a}>
  <Rod p={[a*1.36,UPPER+.57,7.25]} h={1.14} w={.105} c={wood}/>
  <Orb p={[a*1.36,UPPER+1.19,7.25]} s={[.156,.16,.156]} c={gold}/>
  <Link a={[a*1.4,UPPER+1.12,6.65]} b={[a*1.36,UPPER+1.12,7.25]} c={wood}/>
 </group>)}
 <B p={[0,UPPER-.12,7.1]} s={[2.76,.24,.53]} c={ivory}/>
 <group position={[0,UPPER,7.48]}><Arch x={0} z={0} turn={0} w={2.9} h={3.4}/></group>
 {seq(24,i=>{
  const a=i/24,b=(i+1)/24,t=(a+b)/2
  return <group key={i}>
   <B p={[stairCenter(t),rise(t)-.117,stairZ(t)]} s={[2.76,.235,.26]} c={wood}/>
   <B p={[stairCenter(t),rise(t)+.008,stairZ(t)]} s={[1.8,.026,.26]} c="#9d5453"/>
   <B p={[stairCenter(t),rise(t)+.02,stairZ(a)]} s={[1.86,.024,.024]} c={gold}/>
   {[-1,1].map(s=><group key={s}>
    <Link a={[stairCenter(a)+s*1.33,rise(a)+1.02,stairZ(a)]} b={[stairCenter(b)+s*1.33,rise(b)+1.02,stairZ(b)]} w={.06} c={wood}/>
    <Rod p={[stairCenter(t)+s*1.33,rise(t)+.5,stairZ(t)]} h={1.07} w={.03}/>
   </group>)}
  </group>
 })}
 <group position={[0,UPPER,0]}>
  <B p={[10.3,3.7,-9.17]} s={[10,.08,3.38]} c={snow?'#eef5f5':'#b8dcd5'} alpha={snow?.77:.27}/>
  <B p={[9.15,1.54,-7.62]} s={[4.65,3.08,.13]} c="#bbbea5"/>
  {seq(6,i=><group key={i} position={[5.43+i*1.94,0,-9.17]}>
   {[-1,1].map(a=><group key={a}>
    <Rod p={[0,1.82,a*1.5]} w={.097} h={3.65} c={ivory}/>
    <B p={[0,3.5,a*1.5]} s={[.3,.22,.31]} c={ivory}/>
    <Orb p={[0,2.56,a*1.35]} s={[.09,.16,.09]} lit c="#ffdb9a"/>
   </group>)}
   <B p={[0,3.64,0]} s={[.088,.13,3.3]} c={iron}/>
  </group>)}
  {[-1,1].map(a=><Rail key={a} a={[5.5,0,-9.17+a*1.57]} b={[15.2,0,-9.17+a*1.57]}/>)}
  <Arch x={5.56} z={-9.15} w={2.14} h={3.52}/>
 </group>
 <group position={[bridgeX(.5),rise(.5),-9.2]} rotation={[0,0,Math.atan2(LOFT-UPPER,7)]}>
  <B p={[0,-.067,0]} s={[8.07,.13,2.55]} c="#8ac1c2" alpha={.62}/>
  {[-1,1].map(a=><B key={a} p={[0,-.098,a*1.2]} s={[8.1,.23,.16]} c={iron}/>)}
  {seq(13,i=><B key={i} p={[(i-6)*.66,-.09,0]} s={[.052,.1,2.4]} c={gold}/>)}
 </group>
 {[-1,1].map(a=><Rail key={a} a={[15.2,UPPER,-9.2+1.22*a]} b={[22.2,LOFT,-9.2+1.22*a]}/>)}
 <Rail a={[22.3,LOFT,-10.7]} b={[25.38,LOFT,-10.7]}/>
 <Rail a={[22.28,LOFT,-7.96]} b={[22.28,LOFT,11.06]}/>
 <Rail a={[19.4,LOFT,11.06]} b={[22.28,LOFT,11.06]}/>
 <Rail a={[19.4,LOFT,11.06]} b={[19.4,LOFT,13.2]}/>
 <Rail a={[25.4,LOFT,13.09]} b={[24,LOFT,13.09]}/>
 <group position={[0,LOFT,0]}><Wall x={25.51} z={1.2} turn={-half} w={24} h={3.5} c="#b9b6c1"/></group>
 {[-7,-1,5,10.9].map(z=><group key={z} position={[0,LOFT,z]}><Arch x={23.83} z={0} turn={0} w={3.15} h={3.65}/></group>)}
 <B p={[23.85,LOFT+3.7,0]} s={[3.35,.09,21.7]} alpha={.27} c="#bbdbde"/>
 </StaticBatch>
 <group position={[10.3,UPPER+3.63,-9.17]} rotation={[half,0,0]}><SeasonalGlass width={9.8} height={3.2} weather={weather}/></group>
 <group position={[0,UPPER,0]}><TimeShadows time={time} x={10.3} z={-9.15} n={5}/></group>
 </>
}
function BallroomShell({season,weather,lit}){
 return <StaticBatch revision={season+weather+lit}><group position={[0,LOFT,0]}>
  {/* Two gilded panels flank the stair. Keep the centre of the parquet free. */}
  {[-3.43,3.13,6.52].map(x=><group key={x} position={[x,0,13.39]}>
   {[-1,1].map(a=><group key={a}><B p={[a*1.31,3.36,0]} s={[.042,4.21,.046]} c={gold}/>
    <B p={[0,3.36+a*2.1,0]} s={[2.66,.042,.046]} c={gold}/></group>)}
   <Hoop p={[0,3.74,.08]} w={.46} t={.037}/>
   <Link a={[0,3.36,0]} b={[0,3.86,.37]} w={.053}/>
   <Orb p={[0,3.99,.37]} s={[.145,.24,.145]} lit={lit} c="#ffdda6"/>
  </group>)}
  {[-5.15,8.17].map((x,i)=><group key={x} position={[x,0,24.85]}>
   {seq(5,j=><group key={j} position={[(i?-1:1)*j*.145,0,0]}>
    <Link a={[0,6.29,0]} b={[(i?1:-1)*j*.093,2.32,-.27]} w={.17} c={j%2?'#c89386':'#bd8279'}/>
    <Link a={[(i?1:-1)*j*.093,2.32,-.27]} b={[0,.11,-.18]} w={.17} c={j%2?'#c89386':'#bd8279'}/>
   </group>)}
   <B p={[(i?-1:1)*.105,2.32,-.46]} s={[.59,.13,.1]} c={gold}/>
  </group>)}
  {[-3.8,-.72,2.4,5.47].map(x=><group key={x} position={[x,0,24.85]}>
    <Rod p={[.69,3.11,-.08]} h={6.23} w={.071} c={ivory}/>
    <B p={[.69,5.93,-.09]} s={[.32,.13,.29]} c={gold}/>
  </group>)}
  {[[1.5,14,6.5,'#efd6c5'],[18,12,5.45,'#ebe4d9'],[34.5,15,5.9,'#b6c0ac']].map(([x,w,h,c],i)=><group key={x}>
   <B p={[x,h,19.2]} s={[w,.22,12]} c={ivory}/>
   {seq(5,j=><Window key={j} x={x+(j-2)*w/5} w={w/5} z={25.2} h={h} turn={Math.PI} weather={weather}/>)}
   {[-1,1].map(a=>{
    const edge=x+a*w/2,turn=-a*half
    if(edge===-5.5||edge===42)return <Wall key={a} x={edge} z={19.2} turn={turn} w={12} h={h} c={c}/>
    return <group key={a}>
     <Wall x={edge} z={15.1} turn={turn} w={3.8} h={h} c={c}/>
     <Wall x={edge} z={23.1} turn={turn} w={4.2} h={h} c={c}/>
     <B p={[edge,(h+4.45)/2,19]} s={[.22,h-4.45,4]} c={c}/>
     <Arch x={edge} z={19}/>
    </group>
   })}
   {i===0?<><Wall x={-3.45} z={13.2} w={4.1} h={h} c={c}/><Wall x={4.95} z={13.2} w={7.1} h={h} c={c}/><Arch x={0} z={13.2} turn={0} w={2.86}/><B p={[0,5.46,13.2]} s={[3,2.1,.18]} c={c}/></>:
    i===1?<><Wall x={15.8} z={13.2} w={7.6} h={h} c={c}/><Wall x={23.63} z={13.2} w={.74} h={h} c={c}/><Arch x={21.4} z={13.2} turn={0} w={3.7}/><B p={[21.42,4.95,13.2]} s={[3.8,1,.18]} c={c}/></>:<Wall x={x} z={13.2} w={w} h={h} c={c}/>}
   {seq(4,j=><B key={j} p={[x+(j-1.5)*w/4,h-.17,19.2]} s={[.16,.21,12]} c={i===0?gold:ivory}/>)}
   {seq(3,j=><group key={j} position={[x+(j-1)*w*.3,h-.24,19.2]}>
    {i===0?<Chandelier p={[0,0,0]} lit={lit}/>:<><Rod p={[0,-.6,0]} h={1.2}/><Orb p={[0,-1.21,0]} s={[.36,.25,.36]} lit={lit}/></>}
   </group>)}
  </group>)}
  {[10.25,25.5].map(x=><group key={x}><B p={[x,4.5,19]} s={[x<12?3.5:3,.15,4]} c={ivory}/>
   {[-1,1].map(a=><Window key={a} x={x} z={19+a*2} turn={a===1?Math.PI:0} w={x<12?3.5:3} h={4.5} weather={weather}/>)}</group>)}
  <Bouquet p={[13.1,0,22.8]} season={season}/><Bouquet p={[7.58,0,22.66]} season={season}/>
 </group></StaticBatch>
}
function Salon({state,season,active}){
 const [tx,tz]=TABLE_POSITIONS[state.table]
 return <group position={[0,LOFT,0]}>
  <Mirror p={[-5.26,2.9,19]} w={5.8} h={3.45} turn={half} active={active}/>
  <group position={[tx,0,tz]} onClick={click('table')}>
   <Rod p={[0,.43,0]} w={.105} h={.86}/><Rod p={[0,.076,0]} w={.44} top={.19} h={.15}/>
   <Rod p={[0,.85,0]} w={.66} h={.1} c={ivory}/><Bouquet p={[state.vase===0?0:state.vase===1?.31:-.31,.9,0]} season={season}/>
   <Rod p={[0,.99,.38]} w={.12} h={.18} c={ivory}/><Hoop p={[.12,1,.38]} w={.069} t={.015}/>
  </group>
  <group position={[-4.72,0,14.35]} onClick={click('wardrobe')}>
   <B p={[0,1.43,0]} s={[1,2.86,1.64]}/><B p={[0,2.88,0]} s={[1.17,.15,1.83]} c={gold}/>
   {[-1,1].map(a=><group key={a}><B p={[.52,1.46,.4*a]} s={[.065,2.57,.74]} c={rose}/><Orb p={[.61,1.27,.17*a]} s={[.075,.075,.075]} c={gold}/></group>)}
  </group>
  <group position={[5.85,0,13.85]} onClick={click('music')}>
   <B p={[0,.73,0]} s={[1.23,1.46,.83]}/><Rod p={[0,1.49,0]} w={.36} h={.04} c="#332626"/>
   <Hoop p={[0,1.5,0]} w={.16} r={[half,0,0]}/><Rod p={[.42,1.86,-.17]} h={.79} w={.045}/>
   <Rod p={[.16,2.41,.1]} r={[.9,0,.75]} h={.86} w={.084} top={.51}/><Rod p={[-.14,2.61,.34]} r={[.9,0,.75]} h={.05} w={.43} c="#88512a"/>
  </group>
  <group position={[1.5,.024,19]} onClick={click('dance')}>
   {[2.25,2.35,.45].map(w=><Hoop key={w} w={w} t={.018} p={[0,0,0]} r={[half,0,0]}/>)}
   {seq(8,i=><Orb key={i} p={[Math.cos(i*Math.PI/4)*.86,0,Math.sin(i*Math.PI/4)*.86]} s={[.22,.015,.07]} r={[0,-i*Math.PI/4,0]} c={gold}/>)}
  </group>
 </group>
}
function Studio({active}){
 return <group position={[0,LOFT,0]}>
  <group onClick={click('barre')}>
   <Mirror p={[16.85,2.33,13.46]} w={5.16} h={4.04} active={active}/>
   {[.86,1.24].map(y=><Rod key={y} p={[16.82,y,14.03]} w={.046} h={5.52} r={[0,0,half]} c="#956036"/>)}
   {[14.17,16.82,19.44].map(x=><Rod key={x} p={[x,.63,14.03]} h={1.3}/>)}
  </group>
  <group onClick={click('scores')} position={[12.55,0,15.28]} rotation={[0,half,0]}><StaticBatch>
   <B p={[0,1.3,0]} s={[2.35,2.6,.55]}/>
   {seq(4,j=><group key={j} position={[0,.2+.59*j,.28]}><B p={[0,0,0]} s={[2.35,.07,.23]} c={gold}/>
   {seq(12,i=><B key={i} p={[(i-5.5)*.177,.265,0]} s={[.15,.45,.125]} c={[ivory,sage,rose,wood][(j+i)%4]}/>)}</group>)}</StaticBatch></group>
  {[-1,1].map(a=><group key={a} position={[15.4+.14*a,.1,24]} rotation={[0,.3*a,0]}>
   <Orb p={[0,0,0]} s={[.115,.087,.29]} c={rose}/><Hoop w={.115} t={.018} p={[0,.11,-.13]} r={[.67,.4,0]} c="#f2c5bf"/>
  </group>)}
 </group>
}
function Gym({active,session}){
 const course=COURSES[session?.course||0]
 return <group position={[0,LOFT,0]}>
  <Mirror p={[41.84,2.12,22.6]} w={4.3} h={3.8} turn={-half} active={active}/>
  <StaticBatch>{[['yoga',29.5,22.35,sage],['stretch',34.7,15.75,'#d5b997'],['weights',29.8,15.75,'#4b4544'],['pilates',34.7,22.35,ivory]].map(([id,x,z,c])=><group key={id}>
    <B p={[x,.035,z]} s={[2.72,.068,1.51]} c={c}/><B p={[x-1.2,.074,z]} s={[.035,.01,1.5]} c={gold}/>
  </group>)}</StaticBatch>
  {['yoga','stretch','weights','pilates'].map((id,i)=><mesh key={id} onClick={click(id)} position={[[29.5,34.7,29.8,34.7][i],.078,i===0||i===3?22.35:15.75]} rotation={[-half,0,0]}><planeGeometry args={[2.72,1.51]}/><meshBasicMaterial transparent opacity={0} depthWrite={false}/></mesh>)}
  <group position={[34.7,0,23.72]} onClick={click('pilates')}>
   <B p={[0,.23,0]} s={[2.8,.38,.92]} c="#ae7951"/><B p={[0,.49,0]} s={[1.6,.2,.84]} c={ivory}/>
   {[-1,1].map(a=><group key={a}><Rod p={[-1.18,1,.35*a]} h={1.5}/><Link a={[-1.18,1.73,.35*a]} b={[.54,.5,.35*a]} w={.016} c={iron}/></group>)}
  </group>
  <group position={[29.8,0,13.95]} onClick={click('weights')}>
   <B p={[0,.45,0]} s={[3,.88,.9]}/>
   {seq(5,i=><group key={i} position={[(i-2)*.6,1.075,0]}><Rod h={.68} p={[0,0,0]} r={[half,0,0]}/>{[-1,1].map(a=><Rod key={a} w={.185} h={.18} p={[0,0,.235*a]} r={[half,0,0]} c="#353734"/>)}</group>)}
  </group>
  <group position={[39.45,0,13.68]} onClick={click('climb')}>
   <B p={[0,2.65,0]} s={[4.9,5.3,.72]} c="#657360"/>
   {seq(8,i=>seq(3,j=><mesh key={i+'-'+j} position={[(j-1)*1.4,.57+i*.56,.4]} rotation={[i/4,j,.6*i]} scale={[.37,.206,.26]}><dodecahedronGeometry args={[1,0]}/><meshStandardMaterial color={course.route[i]===j?course.color:'#998d7a'} emissive={session?.kind==='climb'&&session.step===i&&course.route[i]===j?'#b98931':'black'}/></mesh>))}
  </group>
 </group>
}
export default function ArtsWing({zone,time,weather,season,player,books}){
 const state=useSyncExternalStore(subscribeArts,artsSnapshot,artsSnapshot)
 const session=useSyncExternalStore(subscribePerformance,performanceSnapshot,performanceSnapshot)
 const lit=time==='night'||time==='evening',secret=zone==='초현실주의 아틀리에'||zone==='그림 속 정원'
 const row=zone==='데뷔탕트 살롱'?0:zone==='발레 연습실'?1:zone==='멀티 스포츠 스튜디오'?2:-1
 if(secret)return zone==='그림 속 정원'?<CanvasGarden/>:<Atelier state={state} night={time==='night'} player={player}/>
 const upstairs=LOFT_ZONES.includes(zone)||zone==='온실 회랑'||zone==='중앙 홀 상부'
 return <>
  {upstairs&&<group scale={[1,2.42,1]}><ForestTrees positions={grove} weather={weather}/></group>}
  <Passages season={season} time={time} weather={weather}/>
  <Frames state={state} time={time}/>
  <BarTable state={state} books={books} active={zone==='북바'} lit={lit}/>
  <StaticBatch revision={time+season}>
   <Chandelier p={[0,15.72,-1.3]} lit={lit}/>
   {[-1,1].map(a=><group key={a} position={[a*5.65,UPPER,6.29]}>
    <Rod p={[0,.48,0]} h={.96} w={.31} c={ivory}/><Rod p={[0,1,0]} h={.09} w={.36}/>
    {a<0?<Bouquet p={[0,1.05,0]} season={season}/>:<><Orb p={[0,1.32,0]} s={[.34,.36,.22]}/><Orb p={[0,1.83,0]} s={[.24,.29,.23]}/></>}
   </group>)}
  </StaticBatch>
  {[[-5.2,5.2,-6.69,-4.46],[-5.2,5.2,4.62,6.7]].map(rect=><Floor key={rect[2]} rect={rect} level={UPPER+.018} kind="marble"/>)}
  <Floor rect={[5.38,7.66,-4.91,4.91]} level={UPPER+.018} kind="boards"/>
  <B p={[7.56,UPPER+.026,0]} s={[.14,.012,9.82]} c={gold}/>
  {Object.entries(ROOMS).filter(([id])=>!['atelier','canvas'].includes(id)).map(([id,[,rect]])=><Floor key={id} rect={rect} level={LOFT} kind={id==='salon'?'parquet':id==='ballet'||id==='movement'?'boards':'marble'}/>)}
  {upstairs&&<BallroomShell season={season} weather={weather} lit={lit}/>}
  {ART_SEATS.slice(0,-1).map(s=><Settle key={s[0]} seat={s}/>)}
  {upstairs&&<>
   <Salon active={row===0} state={state} season={season}/>
   <Studio active={row===1}/><Gym active={row===2} session={session}/>
  </>}
  {row>=0&&<pointLight position={session?[session.x,LOFT+3.7,session.z]:[[1,15.4,19],[17,15,18],[34,15,19]][row]} distance={15} intensity={lit?28:12} color={({yoga:'#cbe5c4',weights:'#b7cde2',stretch:'#ffdbb0',pilates:'#fff6e2',climb:'#d2f7b4'})[session?.kind]||(lit?'#ffcc8a':seasonProfile(season).light)}/>}
  {zone==='중앙 홀 상부'&&lit&&<pointLight position={[0,12,0]} intensity={26} color="#ffc68c" distance={14}/>}
 </>
}
