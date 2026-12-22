import React from 'react'
import {Staff,Box,Ball,Tube,Sign,Strut,StaticBatch,pi,repeat,hotspot} from './filmAlley/Kit.jsx'
import {ink,gold,mint,cream,drops,BoxedSweet,Jar} from './CandyFactoryPrimitives.jsx'
import {canVisitStore} from './candyFactoryState.js'
import {openAt} from './filmAlley/places.js'
import {balcony} from './candyFactoryLayout.js'

export default function FactoryStaff({time,progress,focus,action,onOpen}){
 const work={focus,confectioner:true,open:openAt('bonbon',time)}
 const host=hotspot(onOpen,'bonbon:temper')
 return <>
  <group onClick={host}>
   <StaticBatch>
    <Box p={[-2.7,.51,26.53]} s={[1.91,1.02,.73]} c={ink}/>
    <Box p={[-2.7,1.04,26.53]} s={[1.95,.09,.79]} c={gold}/>
    {repeat(5,i=><Ball key={i} p={[-3.26+i*.28,1.18,26.6]} s={[.13,.115,.128]} c={i%2?drops[i]:ink}/>)}
    <Sign text="윌리 웡카 · 공장 안내" position={[-2.7,.71,26.91]} width={1.73} height={.41} color={ink}/>
   </StaticBatch>
   <Staff {...work} confectioner={false} role="wonka" p={[-4.51,0,26.75]} turn={.37} uniform="#651631"/>
  </group>
  <group onClick={action('workshop')}>
   <Staff {...work} role="stir" p={[16.19,0,8.61]} turn={-.69} uniform="#24656b"/>
   <Tube p={[16.05,.5,9.47]} r={.34} top={.49} h={1} c={gold}/>
   <Tube p={[16.05,1.01,9.47]} r={.47} h={.036} c="#ed557e"/>
   <Sign text="사탕 만들기" position={[16.05,.67,9.98]} width={1.52} height={.44} color={ink}/>
  </group>
  <group onClick={action('packing')}>
   <Staff {...work} role="wrapper" p={[18.62,0,-23.36]} uniform="#9e4756" tool={<BoxedSweet scale={.42} box={mint}/>}/>
   <Box p={[18.62,.4,-22.67]} s={[1.86,.8,.73]} c={ink}/>
   <BoxedSweet p={[18.14,.8,-22.62]} box={mint} scale={.46}/>
   <Sign text="리본 고르기" position={[18.62,.51,-22.29]} width={1.47} height={.44} color={ink}/>
  </group>
  <group onClick={action('gardener')}>
   <Staff {...work} role="gardener" p={[5.64,0,8.51]} turn={-.96} uniform="#578656" tool={<>
    <Tube r={.17} h={.35} c={mint} rot={[pi/2,0,0]}/>
    <Strut a={[-.05,0,0]} b={[-.31,-.29,-.06]} r={.05} c={gold}/>
   </>}/>
   <StaticBatch>
    {repeat(7,i=><group key={i} position={[10.6+.78*Math.sin(i*2),0,7.3+i*.64]}>
     <Tube h={1.34} r={.045} p={[0,.67,0]} c="#529960"/>
     {repeat(5,j=><Ball key={j} p={[.19*Math.cos(j*1.26),1.49+.19*Math.sin(j*1.26),0]} s={[.16,.16,.15]} c={drops[i%6]}/>)}
     <Ball p={[0,1.49,.11]} s={[.14,.14,.14]} c={cream}/>
    </group>)}
   </StaticBatch>
  </group>
  {canVisitStore(progress)&&<Staff {...work} role="keeper" p={[-18.96,0,-25.53]} turn={.36} uniform="#44334f" onClick={action('secret')} tool={<Box s={[.32,.44,.09]} c={gold}/>}/>}
  <group onClick={action('production')} position={[-15.45,0,10.43]}>
   <Jar p={[0,1.01,0]} scale={.77} i={2}/><Tube p={[0,.5,0]} r={.51} h={1.06} c={gold}/>
   <Sign text="초콜릿 금박" position={[0,.76,.56]} width={1.38} height={.37} color={ink}/>
  </group>
  <group onClick={action('lookout')} position={[balcony.x,balcony.y,26.61]} rotation={[0,pi,0]}>
   <Sign text="Bonbon & Co." sub="기념 엽서" position={[0,1.2,.12]} width={1.48} height={.83} color="#fff1ce" ink={ink}/>
  </group>
 </>
}
