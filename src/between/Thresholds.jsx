import React,{useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import StaticBatch from '../StaticBatch.jsx'
import SeaWater from '../SeaWater.jsx'
import {B,Orb,Rod,Hoop,Link,Wall,Window,Floor,Arch,Chandelier,Settle,seq,ivory,gold,wood,sage,iron,rose} from '../arts/Decor.jsx'
import {Blossom,Clock,Folio,Picture,Plaque,Portal,Touch,Tree,Lantern} from './Details.jsx'
import {BETWEEN_SEATS,WORLDS} from './plan.js'
import {shelfEcho,tokens} from './journal.js'

function Corridor({time}){
 return <>
  <StaticBatch revision={time}>
   <B p={[0,.022,0]} s={[2.31,.02,34.8]} c="#87574c"/>
   {[-1,1].map(a=><B key={a} p={[a*1.05,.037,0]} s={[.047,.014,34.78]} c={gold}/>)}
   {seq(7,i=><group key={i} position={[0,0,14-i*4.6]}>
    <Arch x={0} z={0} turn={0} w={4.4-i*.079} h={5.6-i*.18}/>
    <B p={[0,5.77-i*.18,0]} s={[4.99,.126,.27]} c={ivory}/>
    <B p={[0,5.87-i*.18,0]} s={[4.99,.042,.206]} c={gold}/>
    {[-1,1].map(a=><group key={a}>
     <Rod p={[a*2.24,2.33,-2.12]} h={.55} w={.046}/>
     <Orb p={[a*2.24,2.63,-2.12]} s={[.162,.24,.162]} c="#ffdea5" lit/>
    </group>)}
    <Orb p={[0,.043,0]} s={[.58,.018,.58]} c="#c6945f"/>
    <Orb p={[0,.056,0]} s={[.47,.018,.47]} c="#674940"/>
   </group>)}
   <B p={[0,.019,0]} s={[3.68,.021,13.23]} c="#8b5344"/>
   {[-1,1].map(a=><group key={a}>
    <B p={[a*1.7,.033,0]} s={[.047,.011,13]} c="#e2bf79"/>
    <B p={[0,.033,a*6.49]} s={[3.42,.011,.047]} c="#e2bf79"/>
    {seq(27,i=><B key={i} p={[a*1.52,.036,i*.46-5.98]} s={[.164,.013,.164]} r={[0,.785,0]} c="#ddb980"/>)}
   </group>)}
  </StaticBatch>
  {seq(6,i=><Picture key={i} p={[i%2?2.29:-2.29,1.93,12.8-i*4.6]} turn={i%2?-Math.PI/2:Math.PI/2} w={1.67+i*.137}
   id={['willow','rehearsal','dusk','basin','portrait','nocturne'][i]} kind={['land','ballet','dream','land','portrait','dream'][i]}/>)}
  <Portal id="see-passage" p={[0,0,-17.73]} w={1.46} h={2.98} light c={time==='night'?'#68485c':iron}/>
 </>
}
function Library({books}){
 return <>
  <StaticBatch>
   {[-1,1].map(a=><group key={a}>
    {seq(5,k=><group key={k} position={[a*6.23,0,(k-2)*3.37]} rotation={[0,-a*Math.PI/2,0]}>
     <B p={[0,3.57,0]} s={[3.21,7.13,.35]} c={wood}/>
     {seq(7,i=><group key={i} position={[0,.37+i*.92,.223]}>
      <B p={[0,0,0]} s={[3.22,.09,.401]} c="#8f6643"/>
      {seq(10,j=><B key={j} p={[(j-4.5)*.3,.412,0]} s={[.247,.681+.12*Math.sin(i*j+k),.28]} c={[rose,sage,iron,gold,'#89432c','#7c6d8a',ivory][(k+2*i+j)%7]}/>)}
     </group>)}
    </group>)}
   </group>)}
   {seq(4,i=><Arch key={i} turn={0} w={10.9} h={8.46} x={0} z={6-i*4.1}/>)}
   <Chandelier p={[0,7.31,.23]} lit/>
  </StaticBatch>
  <Picture p={[0,4.71,-8.71]} kind="portrait" id="portrait" w={3.76}/>
  <Plaque p={[0,.667,-6.082]} text={shelfEcho(books)?.title||'여백'} w={2.41} h={.47}/>
 </>
}
function Forgotten(){
 return <>
  <StaticBatch>
   {[-1,1].map(a=><group key={a} position={[a*7.61,0,-5.3]}>
    {seq(5,i=><group key={i} position={[0,.314+i*.66,0]} rotation={[0,.11*i,0]}>
     <B p={[0,0,0]} s={[2.75,.622,3.1]} c={i%2?iron:'#915242'}/>
     <B p={[0,0,1.513]} s={[2.56,.464,.126]} c={ivory}/>
    </group>)}
    <Rod p={[0,5.45,0]} h={4.3} w={.171}/>
    <Rod p={[0,7.3,0]} h={2} w={1.74} top={.65} c="#eccb8e"/>
    <Orb p={[0,6.37,0]} s={[.47,.47,.47]} c="#ffe3a4" lit/>
   </group>)}
   <Chandelier p={[0,9.22,0]} lit/>
   <B p={[0,.036,0]} s={[9.8,.037,9.1]} c="#7b555a"/>
   {seq(3,i=><Hoop key={i} p={[0,.076,0]} w={3.76+i*.19} t={.044} c={gold} r={[Math.PI/2,0,0]}/>)}
  </StaticBatch>
  <Clock p={[0,5.61,-7.27]} size={2.81} reverse/>
  <Picture p={[-8.65,4.55,1.23]} turn={Math.PI/2} w={4.41} id="dusk" kind="dream"/>
 </>
}
function Post(){
 return <>
  <StaticBatch>
   {[-1,1].map(a=><group key={a}>
    <B p={[a*4.31,2.16,-7.12]} s={[4.7,4.32,.34]}/>
    {seq(7,i=>seq(5,j=><group key={i+','+j} position={[a*(2.5+j*.916),.364+i*.59,-6.91]}>
     <B p={[0,0,0]} s={[.83,.51,.14]} c={(j+i)%3?iron:'#754a36'}/>
     <B p={[0,.091,.074]} s={[.479,.051,.01]} c="#261f1a"/>
     <B p={[0,-.081,.077]} s={[.307,.125,.01]} c={gold}/>
    </group>))}
    <Window x={a*6.81} z={-2.41} w={3.42} h={5.17} turn={-a*Math.PI/2}/>
   </group>)}
   <Chandelier p={[0,6.15,0]} lit/>
  </StaticBatch>
  <Plaque p={[0,3.36,-7.109]} w={3.22} h={.69} text="LETTERS  &  PARCELS"/>
  <Clock p={[0,4.73,-7.086]} size={.72} offset={-43}/>
 </>
}
function Yesterday(){
 const petals=useRef()
 useFrame(({clock})=>petals.current.children.forEach((m,i)=>{
  const t=(clock.elapsedTime*.056+i*.317)%1
  m.position.y=t*7;m.rotation.z=t*8;m.position.x=Math.sin(i*9)*7+Math.sin(t*6)
 }))
 return <>
  <StaticBatch>
   <Rod p={[0,-.65,0]} h={1.29} w={21} top={19} c="#9eae74"/>
   {seq(16,i=><group key={i} rotation={[0,i*Math.PI/8,0]}>
    <Tree p={[0,0,14.22]} leaf={i%2?'#e99fa8':'#e7b1b4'} size={1.16+.34*Math.sin(i*6)}/>
    <B p={[0,.047,7.76]} s={[.44,.069,1.23]} c={ivory}/>
   </group>)}
   {[-1,1].map(a=><group key={a}>
    <Lantern p={[a*3.56,0,-7.78]}/>
    {seq(7,i=><B key={i} p={[a*11.86,.38,(i-3)*3.46]} s={[.25,.8,3.38]} c="#99a080"/>)}
   </group>)}
   {seq(16,i=><Rod key={i} p={[.61*Math.sin(i*.44),.02,8-i*1.076]} w={.843} h={.058} c="#dfcfae"/>)}
  </StaticBatch>
  <group ref={petals}>{seq(38,i=><group key={i} position={[0,0,9*Math.cos(i*5)]}><Orb p={[0,0,0]} s={[.101,.039,.072]} c="#ffcddd"/></group>)}</group>
 </>
}
function Pier(){
 return <>
  <SeaWater position={[0,-.64,0]} size={[153,153]} time="evening" weather="sunny"/>
  <Orb p={[0,5.75,-37]} s={[3.71,3.71,3.71]} c="#ffcf7d" lit/>
  <StaticBatch>
   {[-1,1].map(a=><group key={a}>
    <B p={[a*3.96,.88,0]} s={[.14,.14,22]} c={ivory}/>
    {seq(9,i=><group key={i} position={[a*3.96,0,10.4-2.6*i]}>
     <Rod p={[0,.2,0]} h={1.94} w={.125} c={ivory}/><Orb p={[0,1.21,0]} s={[.159,.195,.159]} c={gold}/>
    </group>)}
    <Lantern p={[a*3.43,0,-9.83]}/>
    {seq(6,i=><Orb key={i} p={[a*(13+i*4),-.84,-28-i*1.85]} s={[7,1.62+i*.62,6]} c="#737674"/>)}
   </group>)}
  </StaticBatch>
 </>
}
function Cabinet({id,z}){
 const letter=id==='letters'
 if(id==='yesterday')return <Touch id="see-yesterday" position={[0,0,z]}>
  <Rod p={[0,.61,0]} w={.46} top={.34} h={1.22} c="#b0a984"/>
  <Rod p={[0,1.19,0]} w={.49} top={1.413} h={.33} c={ivory}/>
  <Rod p={[0,1.36,0]} w={1.346} h={.045} c="#72978e"/>
  <Hoop p={[0,1.39,0]} w={1.377} t={.071} r={[Math.PI/2,0,0]}/>
  {seq(8,i=><Blossom p={[Math.cos(i*2.4)*.74,1.36,Math.sin(i*2.4)*.76]} key={i} size={.8+.28*Math.sin(i)} c={i%2?'#ebb2bb':ivory}/>)}
 </Touch>
 if(id==='forgotten')return <Touch id="see-forgotten" position={[0,0,z]}>
  <Rod p={[0,.09,0]} w={1.65} h={.17} c={ivory}/>
  <Rod p={[0,.89,0]} w={.69} top={1.27} h={1.52} c="#db9695"/>
  <Hoop p={[0,1.65,0]} w={1.27} t={.057} r={[Math.PI/2,0,0]}/>
  <Rod p={[0,1.67,0]} w={1.193} h={.019} c="#874331"/>
  <Hoop p={[1.04,1.03,0]} w={.525} t={.101} c={ivory}/>
  {seq(13,i=><group key={i} rotation={[0,i*.483,0]}><Orb p={[0,.997,1.069]} s={[.084,.095,.042]} c={ivory}/></group>)}
  <group position={[-.27,1.72,.21]} rotation={[.06,.27,.09]}><Folio p={[0,0,0]}/></group>
 </Touch>
 if(id==='afternoon')return <Touch id="see-afternoon" position={[0,0,z]}>
  {[-1,1].flatMap(a=>[-1,1].map(b=><B key={a+' '+b} p={[a*1.379,.608,b*.673]} s={[.15,1.221,.148]} c={wood}/>))}
  <B p={[0,1.24,0]} s={[3.12,.171,1.74]} c="#996540"/>
  <Folio p={[.36,1.335,.169]}/>
  <group position={[-.686,1.353,-.14]}>
   <Rod p={[0,.027,0]} w={.57} h={.054} c={ivory}/><Hoop p={[0,.081,0]} w={.562} t={.032} r={[Math.PI/2,0,0]}/>
   {seq(16,i=><group key={i} rotation={[0,i*.3927,0]}><B p={[0,.069,.426]} s={[.031,.021,i%4?.069:.163]} c={iron}/></group>)}
   <B p={[0,.091,0]} s={[.046,.044,.926]} r={[0,-.45,0]} c="#9d382b"/>
  </group>
 </Touch>
 return <Touch id={'see-'+id} position={[0,0,z]}>
  <B p={[0,.622,0]} s={[3.02,1.265,1.65]} c={letter?wood:iron}/>
  <B p={[0,1.29,0]} s={[3.23,.148,1.89]} c={gold}/>
  {[.14,1.11].map(y=><B key={y} p={[0,y,.829]} s={[2.89,.038,.057]} c={gold}/>)}
  {[-1,1].map(a=><B key={a} p={[a*1.418,.63,.829]} s={[.04,.99,.057]} c={gold}/>)}
  <Folio p={[0,1.375,.14]} scale={1.42}/>
  <Rod p={[-1.12,1.587,-.14]} h={.428} w={.048}/><Orb p={[-1.12,1.821,-.14]} s={[.193,.276,.193]} c="#ffdf95" lit/>
  {letter&&seq(6,i=><group key={i} rotation={[0,.22*Math.sin(i),0]} position={[1.05,1.393+i*.044,0]}>
   <B p={[0,0,0]} s={[.659,.042,.374]} c={i%3?ivory:'#c4a577'}/><Rod p={[0,.023,0]} w={.062} h={.019} c="#933b31"/>
  </group>)}
 </Touch>
}
export default function Thresholds({pocket:id,time,books,souvenir}){
 const {x,z,w,d}=WORLDS[id],outside=id==='yesterday'||id==='afternoon'
 const seat=BETWEEN_SEATS.find(s=>s[0]==='reading-'+id)
 const h=id==='forgotten'?10:id==='unread'?8.79:6.57
 return <>
  {seat&&<Settle seat={seat}/>}
  <group position={[x,0,z]}>
   {id!=='yesterday'&&<Floor rect={[-w/2,w/2,-d/2,d/2]} level={0} kind={id==='passage'?'check':id==='afternoon'?'boards':'parquet'}/>}
   {!outside&&<StaticBatch>
    <B p={[0,h,0]} s={[w,.17,d]} c={ivory}/>
    {[-1,1].map(a=><group key={a}>
     <Wall x={a*w/2} z={0} w={d} turn={-a*Math.PI/2} h={h} c={id==='forgotten'?'#ba9c95':'#b7bba1'}/>
     <Wall x={0} z={a*d/2} w={w} turn={a>0?Math.PI:0} h={h} c="#dfcfae"/>
    </group>)}
   </StaticBatch>}
   {souvenir&&<group position={[1.55,0,d/2-.84]} rotation={[0,Math.PI,0]}>
    <B p={[0,.48,0]} s={[.55,.96,.48]} c={wood}/>
    <B p={[0,.98,0]} s={[.73,.08,.62]} c={gold}/>
    {['forgotten','afternoon','letters'].includes(id)?<Folio p={[0,1.06,0]} scale={.66}/>:<Blossom p={[0,1.19,0]} c={id==='yesterday'?rose:ivory} size={1.3}/>}
    <Plaque p={[0,.79,.25]} w={.54} h={.15} text={tokens[id]}/>
   </group>}
   <Portal id={'leave-'+id} p={[0,0,d/2-.31]} w={1.74} h={3.09} light turn={Math.PI}/>
   <Plaque p={[0,2.02,d/2-.464]} turn={Math.PI} w={1.14} h={.24} text="돌아가는 길"/>
   <pointLight position={[0,4.64,-d*.29]} intensity={outside?11:24} distance={16} color={id==='afternoon'?'#ffac6d':'#ffe1b0'}/>
   <pointLight position={[0,4.05,d*.31]} intensity={12} distance={16} color="#ffd999"/>
   {id==='passage'?<Corridor time={time}/>:<>
    <Cabinet id={id} z={-d/2+2.5}/>
    {id==='unread'?<Library books={books}/>:id==='forgotten'?<Forgotten/>:id==='letters'?<Post/>:id==='yesterday'?<Yesterday/>:<Pier/>}
   </>}
  </group>
 </>
}
