import React,{useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import VoyageNature from '../VoyageNature.jsx'
import {Ball,Book,Box,Post,Ring,Rod,Table,wood,gold,ink,cream} from './Workshop.jsx'

const row=(n,draw)=>Array.from({length:n},(_,i)=>draw(i))
const vertical=[0,0,0],mint='#98f4de'
function Resonance({player,item}){
 const root=useRef(),rays=useRef()
 useFrame(({clock})=>{
  const t=clock.elapsedTime,near=player?.current&&Math.hypot(player.current.x-item.x,player.current.z-item.z)<3.5
  root.current.position.y=1.49+.16*Math.sin(t*1.2)
  root.current.rotation.y=t*.41
  rays.current.scale.setScalar(1+(near?.23:.078)*Math.sin(t*(near?6:2)))
  rays.current.rotation.x=.36*Math.sin(t*.84)
 })
 return <group ref={root}>
  <Ball r={.46} s={[1,1.46,1]} c="#d29fff" m="glass"/>
  <Ball r={.23} c="#fff0b7" m="lit"/>
  <group ref={rays}>{row(8,i=><group key={i} rotation={[0,i*.7854,0]}>
   <Ring r={.37} w={.028} p={[.46,.14,0]} rot={[0,0,0]} c={i%2?mint:'#ffaaed'} m="lit"/>
   <Rod a={[.59,-.23,0]} b={[.38,-.8,0]} r={.022} c="#8585fc" m="lit"/>
   <Ball p={[.38,-.84,0]} r={.062} c="#fff3a6" m="lit"/>
  </group>)}</group>
 </group>
}
function Speakers(){
 const pair=useRef()
 useFrame(({clock})=>pair.current.children.forEach((p,i)=>{
  p.rotation.y=(i?-1:1)*(1.35+.27*Math.sin(clock.elapsedTime+i))
  p.children[3].rotation.x=-.48+.42*Math.sin(clock.elapsedTime*3.5+i*2.7)
 }))
 return <>
 <Table r={.78}/><Book p={[0,.95,.28]} c="#7b3430" open/>
 <Post p={[0,1.12,-.38]} r={.048} h={.42} c={cream}/><Ball p={[0,1.4,-.38]} r={.065} s={[1,1.9,1]} m="lit" c="#ffcf71"/>
 <group ref={pair}>{[-1,1].map(k=><group key={k} position={[k*1.19,0,0]}>
  <Post p={[0,.95,0]} h={.86} r={.2} b={.33} c={k===1?'#475548':'#6a3130'}/>
  <Ball p={[0,1.52,0]} r={.216} c="#c89470"/>
  <Ball p={[0,1.63,-.027]} r={.228} s={[1,.79,1]} c="#332628"/>
  <group position={[-.23,1.21,0]}><Rod a={[0,0,0]} b={[0,-.11,.44]} r={.074} c="#553b2c"/><Ball p={[0,-.11,.48]} r={.086} c="#cf9362"/></group>
  <Box p={[0,.48,0]} s={[.66,.96,.67]} c={wood}/>
  <Box p={[0,.78,-.36]} s={[.61,.99,.085]} c={wood}/>
  {[-1,1].map(j=><Ball key={j} r={.023} p={[j*.077,1.52,.199]} c={ink}/>)}
 </group>)}</group>
 </>
}
function Placard({paper=false}){
 return <>
 <Post p={[0,.64,0]} r={.061} h={1.28} c={wood}/>
 <Box p={[0,1.59,0]} s={[1.08,1.37,.105]} c={paper?wood:ink}/>
 <Box p={[0,1.59,.061]} s={[.94,1.25,.021]} c={paper?cream:'#395162'}/>
 {row(9,i=><Box key={i} p={[0,2.05-.117*i,.081]} s={[i%3?.76:.56,i%3?.022:.054,.015]} c={paper?'#74463a':mint} m={paper?undefined:'lit'}/>)}
 </>
}
export default function StoryItem({kind,player,item}){
 switch(kind){
 case 'listener':return <Resonance player={player} item={item}/>
 case 'hatch':return <group position={[0,1.34,.09]}>
  <Post h={.18} r={1.27} n={12} c="#c6b493" rot={[1.57,0,0]}/>
  <Post h={.25} r={1.09} c="#334854" rot={[1.57,0,0]}/>
  <Ring p={[0,0,.14]} r={.92} w={.049} c={mint} m="lit" rot={vertical}/>
  <Ring p={[0,0,.18]} r={.34} w={.06} c="#bd5c34" rot={vertical}/>
  {row(8,i=><group key={i} rotation={[0,0,i*Math.PI/4]}>
   <Ball p={[0,1.15,.11]} r={.05} c="#625958"/>
   <Box p={[0,0,.16]} s={[.63,.021,.03]} c={gold}/>
  </group>)}
 </group>
 case 'sprout':return <>
  <Post p={[0,.45,0]} r={1.1} h={.9} b={.95} c={cream}/>
  <Post p={[0,1.44,0]} r={.66} h={2.74} c="#529093"/>
  {row(4,i=><group key={i} position={[0,.99+i*.53,0]}>
   <Ring r={.91} w={.071} c={mint} m="lit"/>
   <VoyageNature model="LeafLettuce" plants={row(10,j=>{
    const a=.628*j+i*.4
    return [.79*Math.sin(a),.063,.79*Math.cos(a),a,.94]
   })}/>
  </group>)}
 </>
 case 'radio':return <>
  <Box p={[0,.92,0]} s={[1.61,1.84,.58]} c={ink}/>
  {row(10,i=><Box key={i} p={[.113*i-.51,1.32,.31]} s={[.064,.3+Math.sin(i*4)*.24,.042]} c={mint} m="lit"/>)}
  <Box p={[0,.85,.44]} s={[1.6,.1,.6]} c="#b69b7e"/>
  {[-.44,0,.44].map(x=><Ball key={x} p={[x,.96,.54]} r={.08} c="#ffc884" m="lit"/>)}
 </>
 case 'wardrobe':return <>
  <Box p={[0,1.42,-.36]} s={[2,2.84,.61]} c="#392831"/>
  {[-1,1].map(k=><group key={k}>
   <Box p={[k*.94,1.42,0]} s={[.14,2.84,.98]} c={wood}/>
   <group position={[k*.94,1.4,.41]} rotation={[0,-k*1.08,0]}>
    <Box p={[k*.45,0,0]} s={[.93,2.69,.15]} c="#845236"/>
    <Box p={[k*.45,0,.08]} s={[.66,2.36,.08]} c={wood}/>
    <Ball p={[k*.77,0,.16]} r={.082} c={gold}/>
   </group>
   <Box p={[k*.81,1.3,.22]} s={[.07,2.5,.06]} c="#ffe6aa" m="lit"/>
  </group>)}
  <Box p={[0,2.84,0]} s={[2.24,.21,1.04]} c={wood}/>
  <Ball p={[0,2.96,0]} r={1} s={[1.13,.17,.59]} c="#f6fbff"/>
  <Box p={[0,1.25,.04]} s={[1.55,2.47,.032]} c="#f5c082" m="lit"/>
 </>
 case 'lantern':return <>
  <Post p={[0,.12,0]} r={.14} b={.27} h={.24} c="#4c3b3b"/>
  <Ring p={[0,1.22,0]} r={.29} w={.036} c={gold}/>
  <Ring p={[0,2.02,0]} r={.37} w={.03} c={gold}/>
  {row(6,i=><group key={i} rotation={[0,i*1.047,0]}>
   <Rod a={[0,1.23,.24]} b={[0,2.03,.37]} r={.023} c="#453431"/>
  </group>)}
  <Post p={[0,2.23,0]} r={0} b={.41} h={.33} n={6} c="#eef8ff"/>
  <Post p={[0,.63,0]}  r={.055} h={1.26} c={wood}/>
  <Post p={[0,1.64,0]} r={.36} b={.24} h={.76} n={6} c="#ffca6f" m="lit"/>
  <Post p={[0,2.17,0]} r={.04} b={.46} h={.34} n={6} c={wood}/>
  <pointLight position={[0,1.29,0]} intensity={5} color="#ffad59" distance={5}/>
 </>
 case 'net':return <>
  {[-2.7,2.7].map(x=><Post key={x} p={[x,1.23,0]} r={.075} h={2.46} c={wood}/>)}
  {row(26,i=>{
   const x=i*.21-2.63,y=1.91+.055*x*x
   return <group key={i}>
    <Rod a={[x,y,0]} b={[x,.41,.18]} r={.014} c="#484e41"/>
    {i%3===0&&<Ball p={[x,y,0]} r={.102} c={i%2?'#a94629':cream}/>}
    {i<25&&row(7,j=><Rod key={j} a={[x,y-j*.22,0]} b={[x+.21,y-j*.22+.023*x,0]} r={.012} c="#665746"/>)}
   </group>
  })}
 </>
 case 'debate':return <Speakers/>
 case 'poster':return <Placard paper/>
 case 'directory':return <Placard/>
 case 'bell':return <>
  <Rod a={[0,4.02,0]} b={[1.05,4.53,-1.407]} r={.082} c="#4d3936"/>
  <Post p={[0,2.02,0]} h={4.04} r={.026} c={cream}/>
  <Post p={[0,3.57,0]} h={.55} r={.21} b={.43} c={gold}/>
  <Ring p={[0,1.22,0]} r={.19} w={.051} c={gold} rot={vertical}/>
 </>
 case 'press':return <>
  <Box p={[0,.47,0]} s={[1.88,.94,1.36]} c={wood}/>
  {[-1,1].map(k=><Box key={k} p={[.83*k,1.64,0]} s={[.19,1.77,.25]} c={wood}/>)}
  <Box p={[0,2.39,0]} s={[1.93,.28,.42]} c={wood}/>
  <Post p={[0,2.05,0]} h={1.28} r={.14} c="#383336"/>
  <Box p={[0,1.44,0]} s={[1.37,.15,.89]} c="#453d38"/>
  <Box p={[0,.97,0]} s={[1.29,.051,.94]} c={cream}/>
  <Rod a={[0,1.98,0]} b={[1.15,1.98,.53]} r={.062} c={gold}/>
  {row(9,i=><Ring key={i} p={[0,1.51+.072*i,0]} r={.144} w={.018} c={gold}/>)}
 </>
 default:return <><Table r={kind==='volume'?.72:.5}/><group scale={1.65}><Book open p={[0,.58,0]} c="#7a4736"/></group></>
 }
}
