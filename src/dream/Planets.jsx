import React from 'react'
import {Planet} from './Sky.jsx'
import StaticBatch from '../StaticBatch.jsx'
import {Land,Rock} from './Islands.jsx'
import {Ball,Ring,Sparkles} from './Workshop.jsx'

export default function Planets({realm}){
 const ice=realm==='rings',moon=realm==='luna'
 return <>
 {moon?<group position={[-5,8,-20]} rotation={[.2,0,.31]}>
 <Ball r={4.4} c="#5299d3"/>
 {Array.from({length:11},(_,i)=><Ball key={i} p={[Math.sin(i)*2,(i-5)*.58,Math.sqrt(18-(Math.sin(i)*2)**2-((i-5)*.58)**2)]} r={1.06} c={i%3?'#7eb796':'#e5fbfe'} s={[1.33,.49,.6]}/>)}
 </group>:<Planet p={[2,6,-21]} r={ice?7.1:9.5} id={realm}/>}
 <StaticBatch>
 <Land r={8} c={ice?'#81a8c0':moon?'#a39fae':'#754237'}/>
 {Array.from({length:24},(_,i)=><group key={i} rotation={[0,.21+i*.252,0]}>
 <Rock p={[0,-.16,7.39]} s={[.82,.62+i%5*(ice?.48:.23),.71]} c={ice?'#a9c9e4':moon?'#77788e':'#b47856'}/>
 {i%4===0&&<Ring p={[0,.01,4.5]} r={.68} w={.086} c={ice?'#f7ffff':moon?'#8b8996':'#d6a177'}/>}
 </group>)}
 </StaticBatch>
 <Sparkles p={[0,1.3,0]} span={[13,3,13]} color={ice?'#e3ffff':'#ffd69d'}/>
 </>
}
