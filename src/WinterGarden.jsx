import React,{useMemo,useRef,useSyncExternalStore} from 'react'
import {useFrame} from '@react-three/fiber'
import {MathUtils,Shape} from 'three'
import {DECORATIONS,WINTER_TREE,snowFlight} from './winterPlay.js'
import StaticBatch from './StaticBatch.jsx'

const snow='#f3f8fc',coal='#262128',cherry='#ab2b35'
function Ball({p,r,c=snow,glow=false}){
 return <mesh position={p} scale={r} castShadow={!glow} receiveShadow>
  <sphereGeometry args={[1,14,10]}/>
  <meshStandardMaterial color={c} roughness={c===snow?.95:.52} emissive={c} emissiveIntensity={glow?1.6:0}/>
 </mesh>
}
function Star(){
 const shape=useMemo(()=>{
  const s=new Shape()
  for(let i=0;i<10;i++){
   const a=Math.PI*i/5,r=i%2?.145:.31
   s[i?'lineTo':'moveTo'](Math.sin(a)*r,Math.cos(a)*r)
  }
  s.closePath()
  return s
 },[])
 return <mesh position={[0,5.08,0]} rotation={[0,.68,0]}>
  <extrudeGeometry args={[shape,{depth:.055,bevelThickness:.02,bevelSize:.014,bevelSegments:2}]}/>
  <meshStandardMaterial color="#ffe697" emissive="#ffba47" emissiveIntensity={1.3}/>
 </mesh>
}

function Decorations({decor}){
 if(!decor)return null
 return <group name="Winter ornaments" position={[WINTER_TREE.x,0,WINTER_TREE.z]}>
  <StaticBatch revision={decor}>
   {!!(decor&DECORATIONS.baubles)&&[0,1,2].flatMap(level=>{
    const n=10-level*2,r=1.425-.295*level
    return Array.from({length:n},(_,i)=>{
     const a=i*Math.PI*2/n+level*.4
     return <Ball key={level+'-'+i} p={[Math.sin(a)*r,1.84+.7*level,Math.cos(a)*r]} r={.124} c={[cherry,'#e3a343','#85bbce'][i%3]}/>
    })
   })}
   {!!(decor&DECORATIONS.lights)&&Array.from({length:54},(_,i)=>{
    const a=i*.42,y=1.98+i*.042
    const radius=Math.max(...[0,1,2].map(k=>y<1.7+k*.7?0:(1.5-k*.3)*(3.5+.7*k-y)/1.8))+.04
    return <Ball key={i} p={[Math.sin(a)*radius,y,Math.cos(a)*radius]} r={.056} c={i%2?'#ffe0a2':'#ffb255'} glow/>
   })}
   {!!(decor&DECORATIONS.star)&&<Star/>}
  </StaticBatch>
 </group>
}

function Snowman({play}){
 const root=useRef(),top=useRef()
 useFrame(()=>{
  const m=play.man
  if(!root.current||!m)return
  root.current.position.set(m.x,0,m.z);root.current.rotation.y=m.yaw
  const s=MathUtils.smoothstep(m.age,0,.86)
  top.current.position.y=.56+.682*s+.38*Math.sin(Math.PI*s)
  top.current.scale.setScalar(.08+.92*s)
 })
 return <group ref={root} name="Garden snowman">
  <Ball p={[0,.50,0]} r={[.54,.52,.54]}/>
  <group ref={top}>
   <Ball p={[0,0,0]} r={.377}/>
   <StaticBatch>
    {[-1,1].map(d=><group key={d}>
     <Ball p={[d*.128,.062,.349]} r={.041} c={coal}/>
     <Ball p={[d*.197,-.034,.315]} r={[.056,.028,.025]} c="#efac94"/>
     <mesh position={[d*.53,-.51,0]} rotation={[0,0,-d*1.07]}>
      <cylinderGeometry args={[.021,.034,.68,7]}/><meshStandardMaterial color="#684631"/>
     </mesh>
     <Ball p={[d*.842,-.34,0]} r={[.095,.119,.09]} c={cherry}/>
    </group>)}
    {[-2,-1,0,1,2].map(i=><Ball key={i} p={[i*.049,-.124+.009*i*i,.352-.002*i*i]} r={.014} c={coal}/>)}
    <mesh position={[0,-.01,.45]} rotation={[1.61,0,0]}><coneGeometry args={[.065,.21,10]}/><meshStandardMaterial color="#ef762e"/></mesh>
    <mesh position={[0,-.266,0]} rotation={[Math.PI/2,0,0]}><torusGeometry args={[.341,.073,9,32]}/><meshStandardMaterial color={cherry}/></mesh>
    <Ball p={[-.196,-.442,.408]} r={[.084,.216,.075]} c={cherry}/>
    {[0,1,2].map(i=><Ball key={i} p={[0,-.488-.145*i,.486+.043*Math.sin(1.4*i)]} r={.043} c={coal}/>)}
    <group rotation={[0,0,-.14]}><Ball p={[0,.292,0]} r={[.327,.233,.327]} c="#214e43"/>
     <mesh position={[0,.238,0]} rotation={[Math.PI/2,0,0]}><torusGeometry args={[.309,.053,8,32]}/><meshStandardMaterial color="#407263"/></mesh>
     <Ball p={[0,.533,0]} r={.088}/>
    </group>
   </StaticBatch>
  </group>
 </group>
}

function SnowMotion({play}){
 const base=useRef(),ball=useRef(),projectile=useRef(),powder=useRef()
 useFrame(()=>{
  const b=play.ball,f=play.flight
  base.current.visible=!!b?.clear
  if(b?.clear){
   base.current.position.set(b.x,b.radius,b.z)
   base.current.rotation.y=b.yaw
   ball.current.scale.setScalar(b.radius)
   ball.current.rotation.x=-b.angle
  }
  projectile.current.visible=!!f;powder.current.visible=false
  if(!f)return
  const {x,y,z,burst}=snowFlight(f)
  projectile.current.visible=!burst
  projectile.current.position.set(x,y,z)
  if(!burst)return
  powder.current.visible=true
  powder.current.position.set(x,.07,z)
  powder.current.children.forEach((flake,i)=>{
   const a=i*2.4,r=burst*(.32+i*.031)
   flake.position.set(r*Math.cos(a),(.20+i*.027)*Math.sin(Math.PI*burst),r*Math.sin(a))
   flake.scale.setScalar(.062*(1-burst))
  })
 })
 return <>
  <group ref={base} visible={false} name="Rolling snow">
   <group ref={ball}><Ball r={1}/><Ball p={[-.36,.55,.63]} r={.14} c="#d5e3ef"/><Ball p={[.17,.24,-.89]} r={.104} c="#e2eaf3"/></group>
  </group>
  <group ref={projectile} visible={false} name="Snowball in flight"><Ball r={.113}/></group>
  <group ref={powder} visible={false}>{Array.from({length:10},(_,i)=><Ball key={i} r={.03}/>)}</group>
 </>
}

export default function WinterGarden({play,winter}){
 const s=useSyncExternalStore(play.subscribe,play.snapshot,play.snapshot)
 return <group userData={{noCameraCollision:true,noBatch:true}} name="Winter garden">
  {winter&&<Decorations decor={s.decor}/>}
  {s.man&&play.man&&<Snowman play={play}/>}
  {s.open&&<SnowMotion play={play}/>}
 </group>
}
