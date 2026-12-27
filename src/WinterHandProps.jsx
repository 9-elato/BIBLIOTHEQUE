import React,{useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import {winterHands} from './winterPlay.js'

// The paw positions are supplied in the parent rig's coordinates in both views.
export default function WinterHandProps({pose,paws,first=false}){
 const root=useRef(),ball=useRef(),fruit=useRef(),rind=useRef(),flesh=useRef(),slice=useRef()
 useFrame(()=>{
  const a=pose.current?.winter,r=root.current
  r.visible=!!a&&['orange','pack','ready','throw'].includes(a.kind)
  if(!r.visible||!r.parent.visible||!paws.current.left||!paws.current.right)return
  const h=winterHands(a),{left,right}=paws.current
  ball.current.visible=!!h.held
  fruit.current.visible=a.kind==='orange'
  slice.current.visible=fruit.current.visible&&h.eaten>0&&!h.bite
  if(h.held){
   ball.current.position.copy(left).lerp(right,.5)
   // Shorter limbs stop short of the requested grip. Fit the snow to the
   // actual span of the paws and keep it cupped at their tips.
   const radius=first?.12:Math.min(.157,Math.max(.12,left.distanceTo(right)*.5-.052))
   ball.current.position.y+=first?.057:.018
   ball.current.scale.setScalar(radius*(.5+.5*h.pack))
  }else if(fruit.current.visible){
   fruit.current.position.copy(left)
   fruit.current.position.y+=.095
   fruit.current.position.x+=first?.06:-.06
   const peel=h.peel
   rind.current.children.forEach((strip,i)=>{
    const t=Math.min(1,Math.max(0,peel*2-i*.2))
    strip.children[0].rotation.z=-1.95*t
    strip.position.y=-.062*t
   })
   flesh.current.children.forEach((wedge,i)=>wedge.visible=i>=h.eaten)
   slice.current.position.copy(right)
   slice.current.position.y+=.069*(1-h.lift)
  }
 },-.8)
 return <group ref={root} visible={false} name="Winter handful">
  <mesh ref={ball}><sphereGeometry args={[1,16,12]}/><meshStandardMaterial color="#f0f7ff"/></mesh>
  <group ref={fruit} name="Mandarin" scale={[1,.86,1]}>
   <group ref={flesh}>{Array.from({length:8},(_,i)=><group key={i} rotation={[0,i*Math.PI/4,0]}>
    <mesh position={[.052,0,0]} scale={[.061,.108,.038]}><sphereGeometry args={[1,10,8]}/><meshStandardMaterial color={i%2?'#ffbb42':'#ffcf65'}/></mesh>
   </group>)}</group>
   <group ref={rind}>{Array.from({length:6},(_,i)=><group key={i} rotation={[0,i*Math.PI/3,0]}>
    <mesh><sphereGeometry args={[.123,6,10,Math.PI*5/6,Math.PI/3,0,Math.PI]}/><meshStandardMaterial color="#f68b12" side={2}/></mesh>
   </group>)}</group>
   <mesh position={[0,-.12,0]} scale={[.038,.013,.027]}><sphereGeometry args={[1,8,6]}/><meshStandardMaterial color="#688137"/></mesh>
  </group>
  <mesh ref={slice} scale={[.057,.043,.032]}><sphereGeometry args={[1,10,8]}/><meshStandardMaterial color="#ffbe43"/></mesh>
 </group>
}
