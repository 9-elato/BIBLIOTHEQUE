import React,{useEffect,useRef,useState} from 'react'
import {useFrame} from '@react-three/fiber'
import * as T from 'three'
import StaticBatch from '../StaticBatch.jsx'
import CafeDrinkModel from '../CafeDrinkModel.jsx'
import {B,Orb,Rod,Hoop,Wall,Arch,Settle,Mirror,seq,click,gold,ivory,wood,iron} from './Decor.jsx'
import {UPPER,LOFT,ART_SEATS,SLOTS,markerVisible} from './plan.js'
import {DRINKS,hanging} from './collection.js'
import {printSource} from './artwork.js'
const half=Math.PI/2
export function Print({work,w,h}){
 const [texture,setTexture]=useState(null),src=printSource(work)
 useEffect(()=>{
  let live=true
  const map=new T.TextureLoader().load(src,t=>{if(live){t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;setTexture(t)}})
  return()=>{live=false;map.dispose()}
 },[src])
 const aspect=texture?.image?.width/texture?.image?.height||4/3
 return <mesh position={[0,0,.092]}><planeGeometry args={[Math.min(w,h*aspect),Math.min(h,w/aspect)]}/><meshBasicMaterial key={texture?.uuid||'paper'} map={texture} color={texture?'white':ivory} toneMapped={false}/></mesh>
}
export function Frames({state,time}){
 return SLOTS.map(([,label,x,z,turn,y=UPPER],i)=>{
  const f=state.frames[i],work=hanging(i,state),w=i<2?1.53:1.87,h=w*.75,lit=time==='night'||time==='evening'&&i%2===0
  return <group key={i} position={[x,y+1.77+(f.height-1)*.29,z]} rotation={[0,turn,0]}>
   <group position={[(f.offset-1)*(i<2?.13:.39),0,0]} rotation={[0,0,work.kind==='dream'?-.084:0]} name={label} onClick={click('art-'+i)}>
    <B p={[0,0,0]} s={[w+.16,h+.16,.1]} c={[gold,wood,'#627675'][f.style]}/>
    <B p={[0,0,.063]} s={[w+.063,h+.063,.042]} c={ivory}/><Print w={w} h={h} work={work}/>
    <B p={[0,-h/2-.2,.04]} s={[.49,.127,.064]} c={gold}/>
    <Rod p={[0,h/2+.24,.16]} h={.78} w={.056} r={[0,0,half]}/>
    <B p={[0,h/2+.202,.18]} s={[.63,.04,.086]} c="#ffdf9d" lit={lit}/>
   </group>
  </group>
 })
}
function OpenVolume({color=wood}){
 const leaf=useRef()
 useFrame(({clock})=>{leaf.current.rotation.z=.09+(Math.max(0,clock.elapsedTime%8-6)/2)*2.96})
 return <group>
  {[-1,1].map(a=><group key={a} position={[a*.16,.036,0]} rotation={[0,0,a*.074]}>
   <B p={[0,0,0]} s={[.33,.032,.456]} c={color}/><B p={[0,.042,0]} s={[.304,.06,.425]} c={ivory}/>
   {seq(7,i=><B key={i} p={[0,.074,.041*i-.14]} s={[i===6?.12:.215,.004,.009]} c="#a4937f"/>)}
  </group>)}
  <group ref={leaf} position={[0,.113,0]}><B p={[.15,0,0]} s={[.298,.005,.411]} c="#f9f0d7"/></group>
 </group>
}
export function BarTable({state,active,lit,books}){
 const pairing=state.choice,drink=DRINKS[pairing?.drink],book=books.find(b=>String(b.id)===pairing?.book)
 return <group position={[0,UPPER,0]}>
  <StaticBatch revision={String(lit)}>
   <B p={[12.73,1.228,-5.74]} s={[8.93,.072,.99]} c={ivory}/>
   <B p={[12.73,1.232,-5.23]} s={[8.9,.049,.048]} c={gold}/>
   {seq(11,i=><group key={i} position={[9.1+i*.77,0,5.85]}>
    <B p={[0,4.26,0]} s={[.738,2.73,.39]} c="#25483e"/>
    {seq(4,j=><group key={j} position={[0,3.08+j*.63,-.2]}>
     <B p={[0,0,0]} s={[.77,.064,.24]} c="#3e5945"/>
     {seq(5,k=><B key={k} p={[(k-2)*.126,.251,0]} s={[.114,.39+((i+j+k)%3)*.067,.125]} c={['#98704d','#6b6442','#694533','#34483a'][(i+j+k)%4]}/>)}
    </group>)}
   </group>)}
   {[9.4,13.7,16.3].map(x=><group key={x} position={[x,1.33,-5.86]}>
    <Rod p={[0,.24,0]} h={.47} w={.116} c={iron}/><Rod p={[0,.53,0]} h={.21} w={.047} c={iron}/>
    <Rod p={[.32,.094,0]} h={.19} w={.014}/><Orb p={[.32,.242,0]} s={[.12,.14,.12]} c="#dfd8b9"/>
    <Rod p={[0,3.2,0]} h={2.45} w={.018}/><Orb p={[0,1.97,0]} s={[.24,.28,.24]} lit={lit}/>
   </group>)}
  </StaticBatch>
  <group onClick={click('pair')} position={[14.05,1.55,-5.53]} rotation={[-.27,0,0]}>
   <B p={[0,0,0]} s={[.65,.48,.06]} c={gold}/><B p={[0,0,.039]} s={[.6,.43,.025]} c={iron}/>
   {seq(4,i=><B key={i} p={[0,.117-i*.078,.056]} s={[.38-i*.036,.006,.008]} c={ivory}/>)}
  </group>
  {drink&&<group position={[12.13,.565,.31]} onClick={click('pair')}>
   <group scale={.81}><OpenVolume color={book?.color}/></group>
   <group position={[.58,0,-.14]}><CafeDrinkModel drink={drink}/></group>
   {active&&<pointLight position={[0,2,0]} color={drink.color} intensity={10} distance={6}/>}
  </group>}
 </group>
}
export function Portal({id,p,turn=0}){
 return <group position={p} rotation={[0,turn,0]} onClick={click(id)}>
  <Arch x={0} z={0} w={2.25} turn={0} h={3.5}/>
  <B p={[0,1.36,0]} s={[1.98,2.72,.08]} c="#9cb3d1" alpha={.61}/>
  <Hoop p={[0,1.61,.09]} w={.42}/>{[0,1,2,3].map(i=><B key={i} p={[0,1.61,.099]} s={[.04,i%2?.54:.92,.03]} r={[0,0,i*Math.PI/4]} c="#fff7c3" lit/>)}
 </group>
}
function Floating({index,value}){
 const ref=useRef()
 useFrame(({clock})=>{
  const t=clock.elapsedTime+index
  ref.current.position.y=1.4+index%2*1.33+Math.sin(t)*.16
  ref.current.rotation.set(.12,Math.sin(t*.42)*.53,.2*Math.cos(t))
 })
 return <group ref={ref} position={[-11.75+index%2*1.55,1,-22.36+Math.floor(index/2)*1.16]} onClick={click('folio')}>
  {value===1?<OpenVolume color="#764b76"/>:value===2?<Hoop p={[0,0,0]} w={.4} t={.094}/>:value===3?<Orb p={[0,0,0]} s={[.28,.28,.28]} c="#e9d2ff" lit/>:<B p={[0,0,0]} s={[.46,.46,.46]} c="#3f3c5b" r={[.54,.7,.3]}/>}
 </group>
}
function TimeFlower({form}){
 const ref=useRef()
 useFrame(({clock})=>{ref.current.rotation.z=-clock.elapsedTime*(form===1?-1.05:.13);ref.current.scale.y=1+.19*Math.sin(clock.elapsedTime*1.22)})
 return <group onClick={click('clock')} position={[-14,2.45,-25]}>
  <group ref={ref}><Hoop p={[0,0,0]} w={1.05} t={.108}/>
   <Rod p={[0,.45,.08]} h={.9} w={.035} c="#282035"/><Rod p={[.21,0,.1]} h={.49} w={.043} r={[0,0,half]}/>
   {seq(12,i=><group key={i} rotation={[0,0,i*Math.PI/6]}><Orb p={[0,1,0]} s={[.12,form===2?.51:.14,.13]} c={form===1?'#6d6d9c':ivory}/></group>)}
  </group>
 </group>
}
export function Atelier({state,night,player}){
 const door=useRef()
 useFrame(()=>{const p=player.current;door.current.visible=markerVisible(p.x,p.z)})
 return <group position={[0,LOFT,0]}>
  <StaticBatch>
   <B p={[-14,-.131,-19.5]} s={[12,.26,13]} c="#716f86"/>
   <B p={[-14,6.57,-19.5]} s={[12,.18,13]} c="#c7bcd9"/>
   {[[-14,-26,0,12],[-14,-13,Math.PI,12],[-20,-19.5,half,13],[-8,-19.5,-half,13]].map(([x,z,turn,w],i)=><Wall key={i} {...{x,z,turn,w}} h={6.54} c={i%2?'#a5a4bc':'#d4c8dc'}/>)}
   <B p={[-10.3,1,-18.6]} r={[0,.11,-.23]} s={[2.35,.16,1.16]} c="#353143"/>
   {[-1,1].map(a=><Rod key={a} p={[-10.3+a*.94,.49,-18.6]} h={.98-.41*a} w={.125}/>)}
   {seq(6,i=><B key={i} p={[-8.54,.59+i*.71,-21]} s={[.96,.112,4.72]} r={[i%2?.13:-.11,0,0]} c="#42374f"/>)}
   {seq(4,i=><B key={i} p={[-12-.93*i,.014,-21.1]} s={[.18,.016,5.7]} r={[0,-.58,0]} c="#544869"/>)}
   <Hoop p={[-17.9,.045,-15.1]} w={.73} t={.032} r={[half,0,0]}/>
  </StaticBatch>
  <Settle seat={ART_SEATS.at(-1).map((v,i)=>i===5?0:v)}/>
  <Mirror p={[-14,.045,-18]} w={4} h={3.55} active horizontal/>
  <Portal id="leave" p={[-14,0,-13.24]} turn={Math.PI}/>
  <group ref={door} visible={false}><Portal id="door" p={[-17.92,0,-13.28]} turn={Math.PI}/></group>
  <group position={[-19.76,2.24,-21.5]} rotation={[0,half,0]} onClick={click('frame')}><B p={[0,0,0]} s={[4,3,.14]} c={gold}/><Print w={3.76} h={2.82} work={{kind:'dream',id:'dusk'}}/></group>
  <TimeFlower form={state.clock}/>
  {state.objects.map((v,i)=>v?<Floating key={i} index={i} value={v}/>:null)}
  <group onClick={click('folio')} position={[-10.3,1.12,-18.6]} rotation={[0,0,-.23]}><OpenVolume/></group>
  {night&&<group position={[-10.2,1.64,-25.11]} onClick={click('moon')}><Orb p={[0,0,0]} s={[.57,.57,.57]} lit c="#e6ccff"/><pointLight intensity={17} color="#ad82ff" distance={7}/></group>}
  <pointLight position={[-14,4,-20]} intensity={22} color="#f0deff" distance={12}/>
 </group>
}
export function CanvasGarden(){
 return <group position={[-29,LOFT,-20.5]}>
 <StaticBatch>
  <B p={[0,-.13,0]} s={[10,.26,11]} c="#deb97f"/>
  {[-1,1].map(a=><group key={a}>
   <B p={[0,3.65,a*5.46]} s={[10,7.3,.09]} c="#857395"/>
   <B p={[a*4.96,3.65,0]} s={[.09,7.3,11]} c="#817393"/>
   {seq(4,i=><Orb key={i} p={[a*4.96,.15,-4+i*2.7]} s={[.55,.78+i*.28,1.85]} c={i%2?'#70526c':'#624f68'}/>)}
  </group>)}
  <B p={[0,7.31,0]} s={[10,.08,11]} c="#57486d"/>
  <Orb p={[-1.8,4.1,-4.36]} s={[1.15,1.15,.6]} c="#f9dfad" lit/>
  <Hoop p={[-1.8,4.1,-4.36]} w={1.19} t={.03} r={[1.33,0,.25]} c="#624563"/>
  <Rod p={[-1.8,1.55,-4.36]} h={3.1} w={.024} c="#67415a"/>
  {seq(46,i=><Orb key={i} p={[Math.sin(i*1.96)*4.05,6.92+.25*Math.sin(i),Math.cos(i*.73)*4.68]} s={[.039,.038,.039]} c={ivory} lit/>)}
  <Orb p={[0,.19,-1.5]} s={[1.89,.41,1.23]} c="#745464"/>
  {seq(4,i=><group key={i} position={[i*.83-1.26,.3,-.71-i*.64]} scale={.33+i*.19}><Arch x={0} z={0} w={1.62} turn={0}/></group>)}
  {seq(12,i=><Orb key={i} p={[Math.sin(i*1.4)*4,.7+i*.27,Math.cos(i*1.4)*4]} s={[.123,.124,.123]} c={ivory} lit/>)}
 </StaticBatch>
 <Portal id="back" p={[0,0,5.16]} turn={Math.PI}/>
 <pointLight position={[0,3,0]} intensity={25} color="#fecc96" distance={10}/>
 </group>
}
