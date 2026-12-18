import {Reflector} from 'three/examples/jsm/objects/Reflector.js'
import {PlaneGeometry} from 'three'
import React,{useEffect,useMemo,useRef,useSyncExternalStore} from 'react'
import {useFrame} from '@react-three/fiber'
import {Box as B} from './GroundFloor.jsx'
import {CarvedBox as Soft,Folios} from './StorybookDecor.jsx'
import CafeDrinkModel from './CafeDrinkModel.jsx'
import {BASEMENT_HEIGHT as H} from './basementLayout.js'
import {LINENS,SPA_MENU} from './spaRest.js'
import {spaVisitSnapshot,subscribeSpaVisit} from './forestSpaState.js'
import {drinkSnapshot,subscribeDrink} from './cafeDrink.js'
import {open,SpaPlaque} from './SpaPlaque.jsx'
import StaticBatch from './StaticBatch.jsx'

const wood='#88664a',brass='#b0925f',cream='#eee6cf'
function Disc({p,r,h,c,turn=0}){
 return <mesh position={p} rotation={[turn,0,0]}><cylinderGeometry args={[r,r,h,24]}/><meshStandardMaterial color={c} roughness={.73}/></mesh>
}
export function LinenShelf({position,turn=0,station='linen'}){
 const tall=station==='linen'
 return <group position={position} rotation={[0,turn,0]} onClick={e=>open(e,station)} name="Cypress linen cupboard">
  <StaticBatch>
   <B p={[0,1.1,-.27]} s={[.98,2.2,.08]} c="#694e39"/>
   {[-.47,.47].map(x=><B key={x} p={[x,1.1,0]} s={[.075,2.24,.62]} c={wood}/>)}
   {[0,.52,1.04,1.56,2.08].map((y,i)=><group key={y} position={[0,y+.07,0]}>
    <B s={[.96,.065,.6]} c={wood}/>
    {i<4&&[0,1,2].map(j=><Soft key={j} p={[0,.103+j*.128,.04]} s={[.72,.128,.46]} c={Object.values(LINENS)[i][1]} r={.048}/>)}
   </group>)}
  </StaticBatch>
  <SpaPlaque text={tall?'수건과 가운':'수건'} position={[0,2.28,.31]} width={.88} station={station}/>
 </group>
}
function Fridge(){
 const visit=useSyncExternalStore(subscribeSpaVisit,spaVisitSnapshot),door=useRef()
 useFrame(({invalidate},dt)=>{if(Math.abs(door.current.rotation.y-(visit.fridge?-1.86:0))>.01)invalidate();door.current.rotation.y+=((visit.fridge?-1.86:0)-door.current.rotation.y)*(1-Math.exp(-6*dt))})
 return <group position={[17.32,0,3.6]} rotation={[0,-Math.PI/2,0]} onClick={e=>open(e,'fridge')} name="Mint icebox">
  <Soft p={[0,.77,-.3]} s={[1.06,1.51,.24]} c="#a5bdaa" r={.09}/>
  {[-.48,.48].map(x=><Soft key={x} p={[x,.77,0]} s={[.12,1.5,.64]} c="#b7c9b6" r={.056}/>)}
  {[.08,1.47].map(y=><Soft key={y} p={[0,y,0]} s={[1.05,.14,.66]} c="#b7c9b6" r={.063}/>)}
  {[.22,.75,1.25].map(y=><B key={y} p={[0,y,0]} s={[.94,.03,.54]} c="#ebeade"/>)}
  {SPA_MENU.fridge.map((drink,i)=><group key={drink.name} position={[-.26+i%3*.26,.246+Math.floor(i/3)*.53,.07]}><CafeDrinkModel drink={drink}/></group>)}
  <mesh position={[0,1.33,.04]}><boxGeometry args={[.78,.048,.3]}/><meshStandardMaterial color="#fffcec" emissive="#fff2cc" emissiveIntensity={visit.fridge?2:0}/></mesh>
  {visit.fridge&&<pointLight position={[0,1.15,.23]} intensity={1.2} distance={2.4} color="#fff6d9"/>}
  <group ref={door} position={[-.51,.78,.36]}>
   <Soft p={[.51,0,0]} s={[1.04,1.5,.14]} c="#b6cbb8" r={.068}/>
   <B p={[.86,.04,.13]} s={[.065,.56,.1]} c={brass}/>
   <SpaPlaque text="냉장고" position={[.5,.45,.08]} width={.59} station="fridge"/>
  </group>
 </group>
}
function DressingMirror(){
 const mirror=useMemo(()=>new Reflector(new PlaneGeometry(1.18,2.37),{
  textureWidth:384,textureHeight:512,multisample:0,clipBias:.003,color:0xe8e6dc
 }),[])
 useEffect(()=>()=>{mirror.geometry.dispose();mirror.dispose()},[mirror])
 return <primitive object={mirror}/>
}
export function LoungeDetails(){
 const {mirror}=useSyncExternalStore(subscribeSpaVisit,spaVisitSnapshot)
 const minute=useRef()
 useFrame(()=>{minute.current.rotation.z=-Date.now()*Math.PI/1800000})
 return <group position={[0,H,0]}>
  <Fridge/><LinenShelf position={[7.79,0,5.27]} turn={Math.PI/2}/>
  <group position={[8.16,0,2.1]} rotation={[0,Math.PI/2,0]} name="Walnut mantel">
   <B p={[0,2.53,0]} s={[4.25,.12,.59]} c={wood}/>
   <Disc p={[0,3.23,0]} r={.43} h={.16} c={brass} turn={Math.PI/2}/>
   <Disc p={[0,3.23,.09]} r={.37} h={.02} c={cream} turn={Math.PI/2}/>
   <group ref={minute} position={[0,3.23,.11]}><B p={[0,.16,0]} s={[.023,.31,.02]} c="#51402d"/></group>
   <B p={[-.10,3.23,.12]} s={[.22,.035,.024]} c="#51402d"/>
   <Folios p={[-1.32,2.64,.02]}/>
   {[1,1.42].map(x=><group key={x} position={[x,2.58,0]}>
    <Disc p={[0,.04,0]} r={.13} h={.08} c={brass}/><Disc p={[0,.25,0]} r={.062} h={.41} c={cream}/>
    <mesh position={[0,.51,0]}><coneGeometry args={[.043,.13,8]}/><meshBasicMaterial color="#ffe0a1"/></mesh>
   </group>)}
   <Disc p={[-1.73,.22,.39]} r={.32} h={.44} c="#986e43"/>
   {[-1,0,1].map(i=><group key={i} position={[-1.73+i*.14,.38,.43]} rotation={[.23,i,.23*i]}><Disc p={[0,0,0]} r={.082} h={.72} c="#73513c"/></group>)}
   {[-.56,0,.56].map(i=><mesh key={i} position={[i,.38,.07]} rotation={[0,.13,Math.PI/2]}><cylinderGeometry args={[.098,.105,.74,10]}/><meshStandardMaterial color="#70442b"/></mesh>)}
  </group>
  <B p={[16.1,.021,-3.5]} s={[3.1,.029,5.8]} c="#ddd2b8"/>
  <group position={[17.62,1.25,-1.65]} rotation={[0,-Math.PI/2,0]}>
   <B s={[1.28,2.45,.06]} c={brass}/>
   <group position={[0,0,.04]}>{mirror?<DressingMirror/>:
    <mesh><planeGeometry args={[1.18,2.37]}/><meshStandardMaterial color="#c9d6d2" metalness={.46} roughness={.19}/></mesh>}
   </group>
  </group>
  <group position={[16.15,0,-2.82]}>
   <Disc p={[0,.48,0]} r={.325} h={.14} c="#b3b99b"/>
   <Disc p={[0,.23,0]} r={.157} h={.46} c={wood}/>
  </group>
  <group position={[16.74,1.05,-2.94]}><B p={[0,0,0]} s={[.18,.28,.14]} c="#ded2b3"/><B p={[0,.16,0]} s={[.1,.06,.09]} c={brass}/></group>
  <group position={[12.15,.64,2.32]}><Disc p={[0,.018,0]} r={.27} h={.036} c={cream}/>
   {[-.1,.1].map(x=><group key={x} position={[x,.05,0]} scale={.73}><CafeDrinkModel drink={SPA_MENU.refreshment[1]}/></group>)}
  </group>
  <group position={[16.36,1.12,2.1]} scale={.74}><CafeDrinkModel drink={SPA_MENU.tea[0]}/></group>
 </group>
}
export function SaunaDetails(){
 const visit=useSyncExternalStore(subscribeSpaVisit,spaVisitSnapshot)
 const top=useRef(),bottom=useRef(),glass=useRef()
 useFrame(()=>{
  const visit=spaVisitSnapshot(),t=Math.max(0,Math.min(1,(visit.hourglass-Date.now())/180000))
  top.current.scale.y=.01+t;bottom.current.scale.y=1.01-t
  glass.current.material.opacity=.08+.54*Math.min(1,(Date.now()-visit.glassWiped)/12500)
 })
 return <>
  <group position={[9.25,1.39,8.74]} onClick={e=>open(e,'hourglass')}>
   <B s={[1.13,.11,.34]} c={wood}/>
   <Disc p={[-.27,.49,0]} r={.22} h={.08} c={cream} turn={Math.PI/2}/>
   {Array.from({length:11},(_,i)=><group key={i} position={[-.27,.49,.051]} rotation={[0,0,(i-5)*.36]}>
    <B p={[0,.184,0]} s={[.012,.036,.006]} c="#62503e"/>
   </group>)}
   <group position={[-.27,.49,.05]} rotation={[0,0,-.69]}><B p={[0,.076,0]} s={[.022,.16,.01]} c="#a4452c"/></group>
   <group position={[.23,.44,.01]}>
    {[-1,1].map(d=><group key={d}>
     <Disc p={[0,d*.35,0]} r={.17} h={.045} c={wood}/>
     <mesh position={[0,d*.16,0]} rotation={[0,0,d<0?Math.PI:0]}><cylinderGeometry args={[.14,.015,.32,16]}/><meshStandardMaterial color="#d4eaea" transparent opacity={.32} depthWrite={false}/></mesh>
    </group>)}
    <group ref={top}><Disc p={[0,.13,0]} r={.063} h={.23} c="#c79a5e"/></group>
    <group ref={bottom} position={[0,-.31,0]}><Disc p={[0,.105,0]} r={.08} h={.21} c="#c79a5e"/></group>
   </group>
   <SpaPlaque text="모래시계" position={[0,-.18,.1]} width={.96} station="hourglass"/>
  </group>
  <Disc p={[9.83,.24,9.18]} r={.21} h={.42} c="#97673f"/>
  <group position={[9.83,.54,9.18]} rotation={[0,0,-.94]}><Disc p={[0,0,0]} r={.032} h={.68} c="#c49c6d"/></group>
  <mesh ref={glass} position={[9.23,1.76,12.52]} onClick={e=>open(e,'glass')}>
   <planeGeometry args={[2.78,2.38]}/><meshStandardMaterial color="#c8e1e0" transparent roughness={.19} depthWrite={false}/>
  </mesh>
  <SpaPlaque text="김 서린 창" position={[9.52,1.44,12.55]} station="glass"/>
  <group position={[12.03,0,7.12]} onClick={e=>open(e,'snacks')}>
   <Soft p={[0,.54,0]} s={[.91,.12,.75]} r={.052} c={wood}/><B p={[0,.25,0]} s={[.61,.5,.52]} c="#725032"/>
   <Disc p={[-.19,.617,0]} r={.21} h={.03} c={cream}/>
   {[-.078,.078].map(x=><group key={x} position={[x-.19,.64,.04]} scale={.68}><CafeDrinkModel drink={SPA_MENU.refreshment[1]}/></group>)}
   <group position={[.17,.608,-.14]} scale={.74}><CafeDrinkModel drink={SPA_MENU.refreshment[0]}/></group>
   {visit.cups.snacks&&<group position={[.21,.611,.15]}><CafeDrinkModel drink={visit.cups.snacks}/></group>}
   <SpaPlaque text="식혜와 구운 계란" position={[0,.39,.395]} width={.81} station="snacks"/>
  </group>
  <group position={[8.14,0,16.47]}><Soft p={[0,.145,0]} s={[.78,.29,.39]} c={wood} r={.07}/>
   {SPA_MENU.refreshment.slice(0,2).map((drink,i)=><group key={i} position={[i*.3-.15,.3,0]} scale={.82}><CafeDrinkModel drink={drink}/></group>)}
  </group>
  <StaticBatch>
   {Array.from({length:14},(_,i)=><B key={i} p={[7.6+i*.232,1.845,8.656]} s={[.014,3.6,.009]} c="#976f47"/>)}
   {[.26,.83,1.43,2.03,2.63,3.23].map(y=><B key={y} p={[7.53,y,10.42]} s={[.07,.018,3.51]} c="#956f4b"/>)}
   {Array.from({length:6},(_,i)=><B key={i} p={[7.65+i*.174,.572,10.4]} s={[.157,.034,2.77]} c={i%2?'#ab8054':'#ba8f61'}/>)}
   {Array.from({length:6},(_,i)=><B key={i} p={[7.605,.83+i*.14,10.4]} s={[.052,.115,2.77]} c="#b48a5b"/>)}
   {Array.from({length:48},(_,i)=><mesh key={i} position={[7.92+(i*.67)%2.49,.84+(i*13.69)%1.97,12.536]} scale={[.022,.041,.014]}><sphereGeometry args={[1,5,4]}/><meshStandardMaterial color="#d1e3e7" roughness={.1}/></mesh>)}
  </StaticBatch>
  {[16.28,19.58].map(z=><group key={z} position={[8.95,2,z]}>
   <mesh><torusGeometry args={[1.36,.11,8,34,Math.PI]}/><meshStandardMaterial color={wood}/></mesh>
   {[-1,1].map(d=><B key={d} p={[d*1.36,-1,0]} s={[.22,2,.18]} c={wood}/>)}
  </group>)}
 </>
}
export function SpaTray(){
 const visit=useSyncExternalStore(subscribeSpaVisit,spaVisitSnapshot)
 const drink=useSyncExternalStore(subscribeDrink,drinkSnapshot)
 const {rest}=visit,kit=visit.wardrobes[visit.character]
 const towel=kit?.towel==='shelf'
 if(!rest||(!drink&&!towel))return null
 const {x,y,z,fixed}=rest.coaster
 return <group position={[x,y,z]} name="Rest tray" userData={{noCameraCollision:true}}>
  {!fixed&&<><Disc p={[0,-.036,0]} r={.29} h={.07} c={wood}/><Disc p={[0,-(y-H)/2,0]} r={.054} h={y-H} c={brass}/></>}
  <Disc p={[0,.004,0]} r={.145} h={.008} c="#cab899"/>
  {drink&&rest.parked&&<group position={[0,.01,0]}><CafeDrinkModel drink={drink}/></group>}
  {towel&&<Soft p={[0,.058,-.209]} s={[.32,.11,.12]} r={.044} c={LINENS[kit.linen][1]}/>}
 </group>
}
