import React,{useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import {Box,Ball,Tube,Glass,Lit,Lantern,Sign,Strut,Mist,repeat,sides,StaticBatch,pi,brass,wood} from './Kit.jsx'
import {alleyZ} from '../alleyPlacement.js'
import {hasSnowCover,seasonProfile} from '../seasonPalette.js'
import {canReachEvent} from '../interactionReach.js'
import Weather from '../Weather.jsx'
import {filmRooms,openAt,isDark,forkSpan} from './places.js'
import {Screen} from './Bath.jsx'
import {Arch} from './Outposts.jsx'
import {Cake,Parcel} from './Sweets.jsx'

function Eaves({w,y,z,snow}){
 return <group position={[0,y,z]}>
  <Box p={[0,-.16,-.32]} s={[w,.43,1.31]} c="#592121"/>
  {repeat(15,i=><Box key={i} p={[(i-7)*w/15,-.35,-.16]} s={[.21,.36,1.65]} c={i%2?brass:wood}/>)}
  {repeat(10,i=><group key={i} position={[0,1.4-i*.225+.017*i*i,-2.4+i*.425]} rotation={[.48-.046*i,0,0]}>
   <Box s={[w+.2*i,.14,.57]} c={snow?'#e6eced':i%2?'#30424a':'#2a3646'}/>
   {i===9&&<Box p={[0,-.095,.23]} s={[w+1.8,.12,.14]} c={brass}/>}
  </group>)}
  {sides.map(a=><Strut key={a} a={[a*w/2,.76,1.56]} b={[a*(w/2+1.32),1.56,1.66]} r={.21} tip={.055} c={brass}/>)}
 </group>
}
function OnsenFront({on,snow}){
 return <>
  <Box p={[0,5.45,-5.4]} s={[15.5,10.85,10]} c="#7d221d" finish="plaster"/>
  {sides.map(a=><group key={a}>
   <Box p={[a*4.65,1.85,-.06]} s={[6,3.7,.62]} c="#873021"/>
   {[2.06,5.35,8.68].map((y,i)=><group key={y}>
    {[2.96,5.96].map((x,k)=><Screen key={x} p={[a*x,y,i?-.2:.31]} w={2.52} h={i?2.21:1.94} on={on||k===0&&i===0}/>)}
    <Box p={[a*4.75,y-1.31,.31]} s={[6,.18,.63]} c={wood}/>
   </group>)}
   {[1.67,4.57,7.43].map(x=><group key={x}>
    <Tube p={[a*x,5.33,.48]} h={10.56} r={.19} c="#bb3821"/>
    <Tube p={[a*x,.38,.48]} h={.72} r={.28} c="#43353b"/>
    {[1,3.25,6.73,9.95].map(y=><Tube key={y} p={[a*x,y,.48]} h={.13} r={.22} c={brass}/>)}
   </group>)}
   {[2.08,4.64,7.16].map((x,i)=><Lantern key={x} p={[a*x,2.91,1.17]} on={on||i===0} scale={i===0?1.05:.79}/>)}
   <Box p={[a*.72,2.82,.51]} s={[1.38,1.41,.034]} c="#21263f" finish="fabric"/>
  </group>)}
  {[3.45,6.85,10.53].map((y,i)=><Eaves key={y} y={y} z={0} w={15.6-i*.2} snow={snow}/>)}
  <Sign text="湯" ink="#f6e2a8" plain width={3.7} height={1.73} position={[0,2.77,.59]}/>
  <Sign text="아카리 온천" sub="灯　·　湯 屋" color="#542124" ink="#ffdc88" width={4.21} height={1.22} position={[0,4.12,1.74]}/>
 </>
}
const stucco='#ee9da9',limestone='#ffe2cc',slate='#394058'
function HotelWindow({p,on}){
 return <group position={p}>
  <Box p={[0,0,0]} s={[.625,.96,.094]} c={limestone}/>
  <Box p={[0,-.036,.064]} s={[.454,.812,.08]} c="#633e47" glow={on?'#ffbc7a':undefined}/>
  <Box p={[0,-.039,.118]} s={[.041,.82,.044]} c={limestone}/>
  <Box p={[0,.162,.118]} s={[.474,.046,.04]} c={limestone}/>
  <Box p={[0,-.518,.047]} s={[.732,.104,.21]} c={limestone}/>
  <Ball p={[0,.46,0]} s={[.328,.155,.072]} c={limestone}/>
  <Box p={[0,.54,.07]} s={[.117,.147,.095]} c="#ddaf94"/>
 </group>
}
function PatisserieFront({on,snow}){
 const rose=on?'#a85858':'#472838',cap=snow?'#fff7f3':slate
 return <group name="grand-budapest-hotel">
  {/* The confectioner's arcade opens on the existing street portal.
      The upper wings stand back from the cornice for a view from the lane. */}
  <Box p={[0,1.96,-4.9]} s={[18.4,3.92,8.98]} c="#e78a99" glow={rose} finish="plaster"/>
  <Box p={[0,3.95,-2.8]} s={[18.73,.27,6.23]} c={limestone}/>
  <Box p={[0,4.14,-3.15]} s={[18.42,.135,6.39]} c={cap}/>
  <group position={[0,0,-5.18]}>
   {[-1,0,1].map(wing=>{
    const n=wing?5:7,w=n*1.09,x=wing*6.54,z=wing?0:.42,h=wing?10.41:11.96
    return <group key={wing} position={[x,0,z]}>
     <Box p={[0,(h+4)/2,-2.31]} s={[w,h-4,4.62]} c={wing?'#eb98ad':'#f4b2ba'} glow={rose} finish="plaster"/>
     {repeat(wing?4:5,row=><group key={row} position={[0,5.03+row*1.53,.031]}>
      {repeat(n,k=><HotelWindow key={k} p={[(k-(n-1)/2)*1.071,0,0]} on={on&&(k+row*3)%4===0}/>)}
      <Box p={[0,-.73,0]} s={[w+.075,.12,.236]} c={limestone}/>
     </group>)}
     <Box p={[0,h-.12,.01]} s={[w+.21,.32,.42]} c={limestone}/>
     <Box p={[0,h+.41,-.29]} s={[w+.19,.139,1.44]} rot={[.99,0,0]} c={cap}/>
     <Box p={[0,h+.44,-2.41]} s={[w,.93,3.8]} c={cap}/>
     {repeat(wing?3:4,i=><group key={i} position={[(i-(wing?1:1.5))*1.65,h+.37,-.039]}>
      <Box s={[.47,.65,.45]} c={limestone}/><Box p={[0,.01,.254]} s={[.283,.446,.085]} c={slate}/>
      <Ball p={[0,.32,0]} s={[.33,.228,.32]} c={cap}/>
     </group>)}
    </group>
   })}
   {sides.map(a=><group key={a}>
    {[3.71,8.96].map(x=><group key={x} position={[a*x,4,.51]}>
     {repeat(x<4?19:15,i=><Box key={i} s={[i%2?.38:.53,.37,.25]} p={[0,.22+.402*i,0]} c={limestone}/>)}
    </group>)}
    <group position={[a*8.09,0,.38]}>
     <Tube p={[0,7.91,0]} r={.878} h={7.86} c={stucco}/>
     {repeat(5,i=><group key={i} position={[0,4.36+i*1.57,0]}>
      <Tube r={.941} h={.157} c={limestone}/>
      {[-.9,0,.9].map(angle=><group key={angle} rotation={[0,angle,0]}>
       <HotelWindow p={[0,.74,.863]} on={on&&i%2===1}/>
      </group>)}
     </group>)}
     <Tube p={[0,12.098,0]} r={1.023} top={.687} h={.712} c={cap}/>
     <Ball p={[0,12.43,0]} s={[.697,.91,.697]} c={cap}/>
     <Tube p={[0,13.4,0]} r={.134} top={.027} h={.97} c={brass}/>
     <Ball p={[0,13.87,0]} s={[.095,.104,.095]} c={brass}/>
    </group>
   </group>)}
   <Box p={[0,12.39,.33]} s={[2.33,1.31,.64]} c={stucco}/>
   {sides.map(a=><Box key={a} p={[a*.63,13,.61]} s={[1.62,.156,.49]} rot={[0,0,-a*.47]} c={limestone}/>)}
   <Sign text="GRAND BUDAPEST" sub="H Ô T E L" width={5.12} height={1.08} color="#a55565" ink="#ffe8b2" position={[0,12.46,.89]}/>
  </group>
  {sides.map(a=><group key={a}>
   <Box p={[a*5.37,2,-.25]} s={[7.56,4,.42]} c={stucco} glow={rose}/>
   {repeat(3,i=><group key={i} position={[a*(2.91+i*2.42),0,0]}>
    <Box p={[0,1.87,.012]} s={[2.04,2.34,.19]} c="#713740" glow={on?'#e9a961':undefined}/>
    <Ball p={[0,3.01,.056]} s={[1.025,.58,.073]} c={limestone}/>
    <Ball p={[0,3,.085]} s={[.88,.43,.073]} c="#94505b"/>
    {repeat(5,k=><Strut key={k} a={[0,2.99,.172]} b={[.867*Math.cos(k*pi/4),3+.43*Math.sin(k*pi/4),.172]} r={.026} c={brass}/>)}
    <Box p={[0,2.964,.432]} s={[2.08,.116,.835]} c={limestone}/>
    <Box p={[0,.743,.357]} s={[2.16,.078,.846]} c={brass}/>
    <Box p={[0,.84,.345]} s={[2.09,.182,.776]} c={limestone}/>
    {sides.map(b=>a===1?<Cake key={b} p={[b*.467,.96,.461]} scale={.838} flavour={i}/>:<Parcel key={b} p={[b*.467,.96,.452]} scale={.77}/>)}
    <Glass p={[0,1.93,.764]} s={[2.05,2.04,.035]}/>
    <Box p={[0,2.07,.77]} s={[.055,1.96,.062]} c={brass}/>
    <Tube p={[a*1.21,1.9,.17]} r={.138} h={3.8} c={limestone}/>
    {[.32,3.51].map(h=><Tube key={h} p={[a*1.21,h,.17]} r={.21} h={.19} c={brass}/>)}
   </group>)}
   <Box p={[5.47*a,3.82,.33]} s={[7.47,.094,.39]} c={brass}/>
   {repeat(23,i=><Box key={i} p={[a*(1.93+i*.321),3.675,.233]} s={[.148,.188,.32]} c={limestone}/>)}
   <Box p={[1.66*a,1.96,.195]} s={[.32,3.93,.53]} c={limestone}/>
   <Lantern p={[1.63*a,2.53,.55]} scale={.53} c="#ffc57d" on={on}/>
  </group>)}
  <Box p={[0,3.22,.52]} s={[3.83,.165,1.66]} c={slate}/>
  <Box p={[0,3.16,1.37]} s={[3.96,.134,.115]} c={brass}/>
  <Sign text="Mendl’s" sub="P Â T I S S E R I E" color="#81354b" width={3.58} height={1.055} handwritten position={[0,3.815,1.09]}/>
 </group>
}
function Gate({f,time,snow}){
 const on=openAt(f.id,time),sandy=f.id==='sirocco'
 return <group name={'film-portal-'+f.id} position={[f.gate[0],0,f.gate[1]]} rotation={[0,f.turn,0]}>
  <StaticBatch revision={time+snow}>
   {f.secret?<Arch sandy={sandy}/>:f.id==='akari'?<OnsenFront on={on} snow={snow}/>:<PatisserieFront on={on} snow={snow}/>}
   {!f.secret&&<group position={[0,0,-.19]}>
    <Box p={[0,1.57,0]} s={[3.17,3.14,.16]} c="#30202b"/>
    {sides.map(a=><group key={a} position={[a*.77,0,.11]}>
     <Box p={[0,1.46,0]} s={[1.46,2.9,.09]} c={f.ink}/>
     <Box p={[0,1.99,.055]} s={[1.13,1.45,.035]} c={on?'#fbd494':'#896064'}/>
     {[-.36,0,.36].map(x=><Box key={x} p={[x,1.99,.089]} s={[.042,1.46,.05]} c={f.ink}/>)}
     <Box p={[0,1.84,.09]} s={[1.2,.06,.04]} c={f.ink}/>
     <Tube p={[-a*.53,1.06,.17]} r={.045} h={.52} c={brass}/>
    </group>)}
    <Box p={[0,.046,.2]} s={[3.24,.09,.7]} c={brass}/>
   </group>}
   {!f.secret&&<Sign text={on?'영업 중':'마감 · 자유 관람'} color={f.ink} position={[1.81,1.43,.9]} width={1.24} height={.34}/>}
  </StaticBatch>
  {f.id==='akari'&&<Mist p={[0,.04,1.06]} width={3} depth={1.5} size={1.78} rise={2.24} opacity={.14}/>}
  {f.secret&&<Mist p={[0,.05,.5]} width={2} depth={1} size={1.67} rise={3} wind={sandy?2:0} color={sandy?'#ffdc88':'#999cf3'} opacity={.48}/>}
  {isDark(time)&&<pointLight position={[0,3,1.47]} distance={9} color={f.id==='vesper'?'#6f93ff':'#ffc180'} intensity={on?17:3}/>}
  <mesh position={[0,1.39,.09]} onClick={e=>{e.stopPropagation();if(canReachEvent(e,2.76))window.dispatchEvent(new Event('library-interact'))}} userData={{noCameraCollision:true}}>
   <planeGeometry args={[3.05,2.74]}/><meshBasicMaterial transparent opacity={0} depthWrite={false}/>
  </mesh>
 </group>
}
function AvenueTree({p,season,snow}){
 const tint=seasonProfile(season),winter=season==='winter'
 return <group position={p}>
  <Tube p={[0,1.55,0]} r={.19} top={.127} h={3.3} c="#654333"/>
  {repeat(5,i=><group key={i} rotation={[0,i*2.44,0]}>
   <Strut a={[0,1.8,0]} b={[1.25,3.61+.29*(i%3),0]} r={.1} tip={.035} c={wood}/>
   <Ball p={[.91,3.96+i*.23,0]} s={[1.44,1.06,1.52]} c={i%2&&season==='spring'?tint.flower:season==='autumn'&&i%3?tint.accent:tint.leaf}/>
   {snow&&<Ball p={[.91,4.58+i*.23,0]} s={[1.35,.54,1.31]} c="#f1f6fa"/>}
   {winter&&<Lit p={[1.71,3.25+i*.2,.6]} s={[.096,.096,.096]} c="#ffbd53"/>}
  </group>)}
  {repeat(9,i=><Ball key={i} p={[Math.cos(i*4)*.66,.24,Math.sin(i*4)*.61]} s={[.39,.42,.4]} c={snow?'#e6edf0':i%3?tint.leaf:tint.flower}/>)}
  {season==='autumn'&&<group position={[.85,.34,.27]}>
   {repeat(8,i=><Ball key={i} p={[.24*Math.sin(i*pi/4),0,.24*Math.cos(i*pi/4)]} s={[.23,.38,.23]} c="#d77724"/>)}
   <Tube p={[0,.38,0]} r={.06} h={.22} c="#696227"/>
  </group>}
 </group>
}
function PendantRow({season,time}){
 const ref=useRef(),summer=season==='summer',dark=isDark(time)
 useFrame(({clock})=>{ref.current.rotation.x=Math.sin(clock.elapsedTime*1.6)*(summer?.13:.042)})
 return <group ref={ref} position={[-8,5.97,136]}>
  <StaticBatch revision={season+time}>
   {repeat(16,i=><Strut key={i} a={[i-8,(i-8)**2*.02-1.7,0]} b={[i-7,(i-7)**2*.02-1.7,0]} r={.024} c={wood}/>)}
   {repeat(13,i=><group key={i} position={[i-6,(i-6)**2*.02-1.89,0]}>
    <Lit p={[0,0,0]} s={[.105,.15,.105]} c={dark?'#ffe095':seasonProfile(season).flower} power={dark?1.5:.14}/>
    {summer&&i%2===0&&<><Tube p={[0,-.06,0]} r={.18} top={.055} h={.19} c="#6faeb8"/><Box p={[0,-.39,0]} s={[.15,.47,.012]} c="#f2dbb3" rot={[-.36,0,0]}/></>}
   </group>)}
  </StaticBatch>
 </group>
}
export default function Street({season,weather,time}){
 const snow=hasSnowCover(season,weather),dark=isDark(time)
 return <group name="promenade-du-cinema" position={[0,0,alleyZ(0)]}>
  <StaticBatch revision={season+time+weather}>
   <Box p={[-8,-.15,136]} s={[43,.27,38]} c={snow?'#e1eaf0':seasonProfile(season).grass}/>
   <Box p={[-8,-.036,125.8]} s={[10,.046,21.6]} c={snow?'#c9d4da':weather==='rain'?'#776e64':'#b5ab9b'}/>

   {sides.map(a=><group key={a}>
    {repeat(28,i=><Box key={i} p={[-8+a*forkSpan(136+i*.5),.012,136+i*.5]} s={[4.85,.024,.67]} rot={[0,i<22?a*.31:0,0]} c={snow?'#d0d9df':a<0?'#78778a':'#dbb487'} finish="plaster"/>)}
    {[116.56,136,145,151].map(z=><AvenueTree key={z} p={[-8+a*(z<140?6.56:14.6),0,z]} season={season} snow={snow}/>)}
    {[140,145,150].map(z=><AvenueTree key={z} p={[-8+a*(z===140?.61:2.3),0,z]} season={season} snow={snow}/>)}
    {[81.9,93.4,104.5].map(z=><group key={z} position={[-8+a*4.17,0,z]}>
     <Tube p={[0,2.45,0]} r={.068} h={4.9} c={wood}/>
     <Box p={[0,4.91,0]} s={[1.91,.09,.085]} c={wood}/>
     <Lantern p={[-a*.53,4.49,0]} scale={.62} on={dark} c={season==='winter'?'#ef6453':'#ffbf68'}/>
    </group>)}
    {repeat(4,i=><group key={i} position={[-8+a*(forkSpan(139+i*2.8)+2.46),0,139+i*2.8]}>
     <Tube p={[0,.63,0]} h={1.26} r={.083} c={wood}/><Lit p={[0,1.37,0]} s={[.179,.24,.179]} c={a===-1?'#8dc9ff':'#ffbc59'}/>
    </group>)}
   </group>)}
  </StaticBatch>
  <PendantRow season={season} time={time}/>
  {filmRooms.map(f=><Gate key={f.id} f={f} time={time} snow={snow}/>)}
  {['rain','snow'].includes(weather)&&[77,97,117,137].map(z=><group key={z} position={[-8,0,z-22]}><Weather weather={weather}/></group>)}
 </group>
}
