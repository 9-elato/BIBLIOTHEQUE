import React,{useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import {Ball,Box,Ring,Post,Rod,Sparkles,wood,gold,cream} from './Workshop.jsx'
import {seasonProfile,hasSnowCover} from '../seasonPalette.js'

export function FlowerPot({p,scale=1,i=0,season='spring',weather}){
 const color=['#e0a1a6','#ac94c2','#a5bfe0','#d17c60','#efe1b6'][i%5],snow=hasSnowCover(season,weather)
 return <group position={p} scale={scale}>
 <Post p={[0,.22,0]} r={.28} b={.2} h={.44} c={['#ac6c4c','#87724f','#c6ad8c'][i%3]}/><Ring p={[0,.408,0]} r={.27} w={.034} c="#cf956e"/>
 <Post p={[0,.45,0]} r={.24} h={.024} c={snow?'#f5f3e7':'#524136'}/>
 {[0,1,2,3,4].map(k=>{const t=k*2.4,h=.36+Math.sin(i+3*k)*.136
 return <group key={k} position={[0,.44,0]} rotation={[0,t,0]}>
 <Rod a={[0,0,0]} b={[.22,h,0]} r={.014} c="#53704b"/>
 <Ball p={[.17,h*.4,.05]} r={.1} s={[.63,1.6,.42]} rot={[.2,0,-.94]} c={seasonProfile(season).leaf}/>
 <Ball p={[.23,h,0]} r={i%5===2?.116:.082} s={[1,i%5===1?2.6:1,1]} c={snow?'#edf1ed':color}/>
 </group>})}</group>
}
export function Tree({p,scale=1,season='summer',weather,green=false}){
 const snow=hasSnowCover(season,weather),leaf=green?'#4c7566':seasonProfile(season).leaf
 return <group position={p} scale={scale}>
 <Post p={[0,1.24,0]} r={.093} b={.22} h={2.48} c="#61452f"/>
 {[0,1,2,3,4,5].map(i=><group key={i} rotation={[0,i*2.4,0]}>
 <Rod a={[0,1.12,0]} b={[.72,1.87+i*.19,0]} r={.063} c={wood}/>
 <Ball p={[.57,2+i*.19,0]} r={.81} s={[1,1.13,1.08]} c={i%3===0?'#4f785b':leaf}/>
 {snow?<Ball p={[.58,2.58+i*.19,0]} s={[1,.55,1]} r={.695} c="#fffaf1"/>:
 <Ball p={[1.27,1.84+i*.19,0]} r={.113} c={season==='spring'?'#f3bdca':'#e9a344'}/>}
 </group>)}</group>
}
export function Fountain({run=true,pond=false}){
 const rise=useRef()
 useFrame(({clock})=>{if(rise.current)rise.current.scale.y=.87+.13*Math.sin(clock.elapsedTime*2.6)})
 return <group>
 <Post p={[0,.118,0]} r={1.56} b={1.65} h={.24} c="#b1a695" m="stone" n={40}/>
 <Post p={[0,.25,0]} r={1.51} h={.045} c="#55999d" n={40}/><Ring p={[0,.275,0]} r={1.55} w={.106} c="#e4d6b9"/>
 <Post p={[0,.55,0]} r={.18} b={.36} h={.68} c="#dcc9a7"/><Post p={[0,.95,0]} r={.76} b={.3} h={.25} c="#b7aa94"/>
 <Ring p={[0,1.09,0]} r={.7} w={.047}/><Ball p={[0,1.19,0]} r={.18} c={gold}/>
 {run&&<><group ref={rise} position={[0,1.27,0]}><Post p={[0,.34,0]} r={.016} b={.062} h={.72} c="#bce8e5" m="lit"/><Sparkles p={[0,.62,0]} span={[.78,.69,.78]} size={.055} rate={3}/></group>
 {[0,1,2,3,4,5].map(i=><group key={i} rotation={[0,i*Math.PI/3,0]}><Rod a={[.73,1.07,0]} b={[.89,.28,0]} r={.027} c="#c0e1e4" m="glass"/><Ring p={[.89,.28,0]} r={.17} w={.012} c="#afdfde"/></group>)}</>}
 {pond&&[0,1,2,3,4].map(i=><group key={i} rotation={[0,i*2.4,0]}><Post p={[1.18,.305,0]} r={.19} h={.026} c="#718c62"/><Ball p={[1.18,.38,0]} r={.1} c={i%2?'#ffd8e0':'#fff1d5'}/></group>)}
 </group>
}
export function GardenBench({seat}){
 const chair=seat.id!=='cloud-bench',w=chair?.7:2.36
 return <group position={[seat.anchor.x,0,seat.anchor.z]} rotation={[0,seat.turn,0]}>
 <Box p={[0,seat.height-.115,0]} s={[w,.135,.68]} c={wood} m="wood"/>
 <Ball p={[0,seat.height-.045,0]} r={1} s={[w*.53,.1,.42]} c="#959d79" m="linen"/>
 <Box p={[0,seat.height+.26,-.31]} s={[w,.6,.112]} c={wood} m="wood"/>
 <Box p={[0,seat.height+.46,-.24]} s={[w,.044,.026]} c={gold}/>
 {[-1,1].map(i=><Box key={i} p={[i*w*.38,seat.height*.38,0]} s={[.075,seat.height*.8,.53]} c={wood}/>)}
 </group>
}
export function Waterfall({p,h=7}){
 const water=useRef()
 useFrame(({clock})=>{const t=clock.elapsedTime;water.current.children.forEach((o,i)=>o.position.y=-h*((t*.55+i*.293)%1))})
 return <group position={p}>
 {[0,1,2,3,4].map(i=><Post key={i} p={[(i-2)*.34,-h*.5,0]} h={h} r={.21} b={.32} c={i%2?'#68a4bc':'#aacbd5'} m="glass"/>)}
 <group ref={water}>{Array.from({length:18},(_,i)=><Ball key={i} p={[Math.sin(i*5)*.81,0,.24]} r={.06} s={[1,4,1]} c="#b5e2e9" m="lit"/>)}</group>
 <Sparkles p={[0,-h+.21,0]} span={[3,1,2]} count={44} color={cream}/>
 </group>
}
