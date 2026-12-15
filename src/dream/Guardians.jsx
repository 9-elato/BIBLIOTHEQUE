import React,{useMemo,useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import {Shape,MathUtils} from 'three'
import {Ball,Post,Ring,Rod,Star,Sparkles,ink,gold,cream,wood} from './Workshop.jsx'

export function Wizard(){
 const head=useRef(),wand=useRef()
 useFrame(({clock})=>{
  const t=clock.elapsedTime;head.current.rotation.y=.32*Math.sin(t*.75);head.current.rotation.x=.1*Math.sin(t*1.25)
  wand.current.rotation.z=-.12+.18*Math.sin(t*.93)
 })
 return <group>
 <Post p={[0,.74,0]} r={.315} b={.58} h={1.4} c="#494061" m="velvet"/>
 {[.13,.21,1.05].map((y,i)=><Ring key={y} p={[0,y,0]} r={[.565,.548,.411][i]} w={.024}/>)}
 <group ref={head} position={[0,1.66,0]}>
 <Ball r={.355} c="#cd986b"/><Post p={[0,-.341,.215]} r={.32} b={.042} h={.66} c="#d9ccaf" rot={[-.3,0,0]}/>
 {[-1,1].map(k=><group key={k} position={[k*.128,.02,.322]}><Ball r={.033} c={ink}/><Ring p={[0,0,.034]} r={.104} w={.014} rot={[0,0,0]}/></group>)}
 <Ball p={[0,-.05,.364]} r={.083} c="#cd8759"/><Post p={[0,.249,0]} r={.601} h={.077} c={ink}/>
 <Post p={[-.092,.633,0]} r={.056} b={.423} h={.883} rot={[0,0,.23]} c={ink} m="velvet"/>
 <Ring p={[-.027,.339,0]} r={.373} w={.039}/><Star p={[-.206,1.055,0]} r={.081}/>
 </group>
 <group ref={wand} position={[.4,1.17,.04]}><Rod a={[0,0,0]} b={[.32,-.04,.27]} r={.145} c="#67557b"/>
 <Post p={[.34,-.09,.28]} r={.034} h={1.84} c={wood}/><Ball p={[.34,.87,.28]} r={.115} c="#cce7ff" m="lit"/>
 <Sparkles p={[.34,.89,.28]} span={[.54,.7,.52]} count={15} size={.025}/></group>
 </group>
}
function Wing({side}){
 const shape=useMemo(()=>{
  const s=new Shape();s.moveTo(0,0);s.quadraticCurveTo(.49,1.28,1.52,1.06)
  s.lineTo(2.15,.32);s.quadraticCurveTo(1.54,.52,1.53,-.1)
  s.quadraticCurveTo(.97,.27,.92,-.35);s.quadraticCurveTo(.54,.08,0,0);return s
 },[])
 return <group scale={[side,1,1]} rotation={[0,side*.43,0]}>
 <mesh><extrudeGeometry args={[shape,{depth:.024,bevelEnabled:false}]}/><meshStandardMaterial color="#388884" side={2} roughness={.57}/></mesh>
 <Rod a={[0,0,0]} b={[.85,1.01,0]} r={.063} c="#245962"/>
 {[[2.15,.32],[1.53,-.1],[.92,-.35],[1.52,1.06]].map(([x,y])=><Rod key={x} a={[.85,1.01,.027]} b={[x,y,.027]} r={.017}/>)}
 </group>
}
export function Dragon({small=false,flying=false,player,item}){
 const wings=useRef(),body=useRef(),head=useRef(),tail=useRef()
 useFrame(({clock},dt)=>{
  const t=clock.elapsedTime,f=small?2.5:1.06,dx=(player?.current.x||0)-(item?.x||0),dz=(player?.current.z||0)-(item?.z||0)
  const awake=flying||Math.hypot(dx,dz)<(small?3:6)
  body.current.position.y=.038*Math.sin(t*f)+(flying?.28*Math.sin(t*.89):0)
  head.current.rotation.y=MathUtils.damp(head.current.rotation.y,awake&&!flying?MathUtils.clamp(Math.atan2(dx,dz),-.78,.78):.28*Math.sin(t*.43),3,dt)
  head.current.position.y=MathUtils.damp(head.current.position.y,(awake?1.65:1.13)+Math.sin(t*f)*.063,2.4,dt)
  head.current.rotation.x=awake?.13:-.05+Math.sin(t*.65)*.1
  wings.current.children.forEach((o,i)=>o.rotation.z=(i?1:-1)*((flying?.22:-.2)+Math.sin(t*(flying?3:f))*(flying?.5:awake?.24:.07)))
  tail.current.rotation.y=.27*Math.sin(t*f*.61)
 })
 return <group scale={small?.51:flying?2.75:1.82}><group ref={body}>
 <Ball p={[0,.75,0]} r={1} s={[.66,.7,1.02]} c="#184954"/>
 <Ball p={[0,.72,.54]} s={[.5,.55,.6]} r={1} c="#b09360"/>
 <group ref={tail} position={[0,.69,-.69]}>
 {Array.from({length:10},(_,i)=><Ball key={i} p={[Math.sin(i*.32)*.41,-i*.033,-i*.21]} r={.368-i*.029} c={i%3?'#275c5c':gold}/>)}</group>
 <group ref={wings} position={[0,1.02,-.2]}>{[-1,1].map(k=><group key={k} position={[k*.36,0,0]}><Wing side={k}/></group>)}</group>
 <Ball p={[0,1.17,.59]} r={.43} s={[.84,1.46,.84]} rot={[.45,0,0]} c="#296866"/>
 <group ref={head} position={[0,1.64,.8]}>
 <Ball r={.499} c="#256569"/><Ball p={[0,-.115,.407]} r={.35} s={[1.14,.68,1.13]} c="#377c76"/>
 <Star p={[0,.31,.373]} r={.08}/>
 {[-1,1].map(k=><group key={k}>
 <Post p={[k*.29,.453,-.19]} r={.008} b={.124} h={.54} rot={[-.63,0,-k*.42]} c={gold}/>
 <Ball p={[k*.28,.061,.391]} r={.103} s={[1,1.23,.67]} c="#ffe18a" m="lit"/><Ball p={[k*.28,.061,.448]} r={.05} s={[.55,1.65,.43]} c={ink}/>
 <Ball p={[k*.153,-.066,.743]} r={.031} c={ink}/></group>)}</group>
 {[-1,1].map(k=><group key={k}>{[-.48,.56].map(z=><group key={z} position={[k*.48,.23,z]}><Ball r={.27} s={[.83,1.27,1.51]} c="#215455"/>{[-.1,.03,.146].map(x=><Ball key={x} p={[x,-.105,.366]} r={.067} c={cream}/>)}</group>)}</group>)}
 {Array.from({length:6},(_,i)=><Post key={i} p={[0,1.465-i*.064,.31-i*.234]} r={.004} b={.112} h={.25} rot={[-.31,0,0]} c={gold}/>)}
 </group></group>
}
