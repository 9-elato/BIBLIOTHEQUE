import React from 'react'
import {Box,Tube,Ball,Ring,StaticBatch,Lit,Sign,repeat,sides,pi} from './filmAlley/Kit.jsx'
import {gold,cream,mint,ink,drops,Jar,Cabinet,BoxedSweet,flat,useMotion} from './CandyFactoryPrimitives.jsx'
import {MAGIC_CANDIES,magicCandyAvailable,canVisitStore} from './candyFactoryState.js'
import {FACTORY_SOLIDS,GALLERY_SHELVES} from './candyFactoryLayout.js'

function JewelGallery({action}){
 const crown=useMotion((g,t)=>{g.rotation.y=t*.13})
 return <group name="circular-candy-gallery">
  <StaticBatch>
   {GALLERY_SHELVES.map(({id,x,z,turn},i)=><group key={id} position={[x,0,z]} rotation={[0,turn,0]}>
    <Cabinet cols={3} rows={3} start={i}/>
    <Tube p={[0,5.96,0]} h={.53} r={.58} c={gold}/>
    <Lit p={[0,6.63,0]} s={[.54,.86,.54]} c={drops[i%6]}/>
   </group>)}
   <Tube p={[0,.86,-23]} h={1.7} r={2.23} top={1.85} c={mint}/>
   <Ring p={[0,1.72,-23]} r={1.88} rot={flat} t={.124} c={gold}/>
   <Ring p={[0,7.84,-23]} r={8.25} rot={flat} t={.22} c={gold}/>
  </StaticBatch>
  <group ref={crown} position={[0,1.79,-23]}>
   <StaticBatch>{repeat(12,i=><group key={i} rotation={[0,i*pi/6,0]}><Jar i={i} scale={.75} p={[0,0,1.52]}/></group>)}
    <Jar i={4} scale={2.62}/>
   </StaticBatch>
  </group>
  <group position={[2.55,0,-15.22]} onClick={action('gallery')}>
   <Tube p={[0,.47,0]} h={.94} r={.56} c={ink}/>
   <Jar i={5} p={[0,.96,0]} scale={1.14}/>
   <Ring p={[0,1.46,0]} r={.48} c={gold} rot={flat}/>
   <Sign text="물결 무늬 병" position={[0,.71,.59]} width={1.47} height={.37} color={ink}/>
  </group>
 </group>
}
function Ledger({p,turn=0}){
 return <group position={p} rotation={[0,turn,0]}>
  {sides.map(a=><group key={a} position={[.309*a,0,0]} rotation={[0,0,a*.16]}>
   <Box s={[.63,.16,.87]} c={cream}/>
   <Box p={[0,-.103,0]} s={[.65,.06,.93]} c="#85533c"/>
   {repeat(6,i=><Box key={i} p={[0,.083,i*.094-.25]} s={[i===5?.26:.45,.01,.017]} c={ink}/>)}
  </group>)}
 </group>
}
export default function FactoryVault({action,time,progress}){
 const unlocked=canVisitStore(progress)
 return <>
  <JewelGallery action={action}/>
  <group name="magic-sweets-room">
   <StaticBatch>
    {FACTORY_SOLIDS.filter(s=>s.id.startsWith('secret-')).map(({id,x,z,w,d})=><Box key={id} p={[x,4,z]} s={[w,8,d]} c="#443345"/>)}
    {repeat(4,i=><group key={i} position={[-24.05+i*3.54,0,-15.86]}>
     <Box p={[0,3.76,0]} s={[3.26,6.98,.12]} c="#632f3d"/>
     <Tube r={1.32} rot={flat} h={.22} p={[0,4.16,.055]} c="#321e31"/>
     <Ring r={1.29} t={.063} c={gold} p={[0,4.16,.16]}/>
     <Box p={[0,4.16,.17]} s={[1.24,1.24,.08]} c={i%2?gold:mint} rot={[0,0,pi/4]}/>
     {[.85,6.79].map(y=><Box key={y} p={[0,y,.13]} s={[3.23,.08,.09]} c={gold}/>)}
    </group>)}
    <Box p={[-18.71,8,-24]} s={[14.46,.39,16.12]} c={ink}/>
    <Box p={[-11.5,6.23,-24]} s={[.29,3.68,5]} c="#443345"/>
    <Box p={[-18.69,.028,-24]} s={[14.24,.026,15.7]} c="#3e334d"/>
    {sides.map(a=><group key={a}>
     <Box p={[-11.46,2.28,-24+a*2.49]} s={[.36,4.56,.11]} c={gold}/>
     <Cabinet p={[-24.93,0,-24+a*3.72]} turn={pi/2} cols={5} start={a===1?2:0} rows={3}/>
    </group>)}
    <Ring r={3.46} t={.052} rot={flat} p={[-18.5,.06,-24]} c={gold}/>
    <Tube p={[-18.57,6.6,-24]} h={2.68} r={.046} c={gold}/>
    <Lit p={[-18.57,5.36,-24]} s={[.52,.46,.52]} c="#f6c487"/>
   </StaticBatch>
   <group onClick={action('gate')} name="swinging-index-doors">
    {sides.map(a=><group key={a} position={[-11.5,0,-24+2.5*a]} rotation={[0,unlocked?a*pi/2:0,0]}>
     <group position={[0,2.17,-1.25*a]}>
      <Box s={[.21,4.34,2.5]} c={ink}/>
      {repeat(5,j=><group key={j} position={[.14,-1.71+j*.852,0]}>
       {repeat(10,i=><Box key={i} p={[0,0,(i-4.5)*.228]} s={[.134,.65+.044*(i%3),.196]} c={['#673139','#36464b','#946139','#513346'][i%4]}/>)}
       <Box p={[.084,-.194,0]} s={[.034,.025,2.37]} c={gold}/>
      </group>)}
      <Ring p={[.35,-.68,-.89*a]} r={.18} rot={[0,pi/2,0]} c={gold}/>
     </group>
    </group>)}
   </group>
   <group visible={unlocked} name="archivist-collection">
    <pointLight position={[-18.57,5.13,-24]} distance={10.4} color="#e3a6ff" intensity={64}/>
    <group onClick={action('secret')}>
     <Box p={[-19.87,.51,-24.7]} s={[1.96,1,1.14]} c={ink}/>
     <Ledger p={[-19.83,1.17,-24.63]} turn={.18}/>
     <BoxedSweet p={[-20.21,1.07,-25.14]} scale={.67} box={gold} ribbon={ink}/>
    </group>
    {MAGIC_CANDIES.map((sweet,i)=><group key={sweet.id} position={[i<2?-21.5:-15.5,0,i%2?-19:-29]} rotation={[0,i%2?pi:0,0]} onClick={action('secret')}>
     <Tube r={.87} top={.68} h={1.12} p={[0,.56,0]} c={ink}/>
     <Ring p={[0,1.14,0]} r={.69} t={.067} c={gold} rot={flat}/>
     <mesh position={[0,1.14,0]} scale={[.69,1.11,.69]}><sphereGeometry args={[1,20,12,0,2*pi,0,pi/2]}/><meshStandardMaterial transparent opacity={.19} color="#baf9ff" depthWrite={false} roughness={.08}/></mesh>
     {magicCandyAvailable(sweet.id,time)&&<group name={'magic-candy-'+sweet.id}>
      <Lit p={[0,1.56,0]} s={[.36,.36,.36]} c={sweet.color}/>
      <Ring p={[0,1.56,0]} r={.497} t={.022} rot={[.8,.2,.5]} c={gold}/>
     </group>}
     <Sign text={sweet.name} sub={sweet.when} position={[0,.82,.85]} width={1.79} height={.52} color={ink}/>
    </group>)}
   </group>
  </group>
 </>
}
