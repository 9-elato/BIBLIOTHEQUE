import React,{useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import {Vector3} from 'three'
import {Ball,Box,Tube,Ring,Mist,Strut,StaticBatch,sides,pi,brass,repeat} from './Kit.jsx'
import {byFilm,roomZ} from './places.js'
import {wormStops,wormPoint,wormLength} from './wormPath.js'

export function WormMouth(){
 return <StaticBatch>
     <Ball s={[3.47,3.39,2.06]} c="#582b1e"/>
     <Ball p={[0,0,1.34]} s={[3.13,3.14,.91]} c="#231213"/>
     {repeat(4,i=><Ring key={i} p={[0,0,1.59+.18*i]} r={3.21-.53*i} t={.26-i*.041} c={['#a56c47','#683224','#502115','#421c18'][i]}/>)}
     {repeat(72,i=><group key={i} rotation={[0,0,2*pi*i/72]}>
      <Strut a={[0,3.06,1.89]} b={[.16,1.78+.51*Math.sin(i*7.12),2.86]} c="#e1b177" r={.157} tip={.014}/>
      <Strut a={[0,1.99,2.1]} b={[-.07,1.03+.18*Math.sin(i*3),2.37]} c="#bc8458" r={.084} tip={.012}/>
     </group>)}
    </StaticBatch>
}

const stride=1.23,seat=5
const up=new Vector3(0,1,0)
export default function WormRide({action,avatar,pose,moving,playerPosition}){
 const body=useRef(),dust=useRef(),view=useRef({yaw:0,pitch:0})
 const distance=useRef(wormStops[Number(action.kind.slice(-1))])
 const local=useRef({p:new Vector3(),next:new Vector3(),prev:new Vector3(),eye:new Vector3(),aim:new Vector3()})
 const cx=byFilm.sirocco.cx
 useFrame(({camera},dt)=>{
  if(!avatar.current||!body.current)return
  const {p,next,prev,eye,aim}=local.current
  if(action.rowing)distance.current=(distance.current+Math.min(dt,.1)*6.5)%wormLength
  const d=distance.current
  body.current.children.forEach((segment,i)=>{
   const u=d+(seat-i)*stride
   wormPoint(u,p);wormPoint(u+1.5,next);wormPoint(u-1.5,prev)
   const y=.49+.28*Math.sin(u*.51)+(p.y*2+prev.y+next.y)/4-Math.max(0,i-8)*.39
   const yaw=Math.atan2(prev.x-next.x,prev.z-next.z)
   segment.position.set(p.x,y,p.z)
   segment.rotation.set(Math.atan2(next.y-prev.y,3)*.59,yaw,0,'YXZ')
   if(i!==seat)return
   moving.current=false
   pose.current={amount:.87}
   avatar.current.rotation.set(0,yaw,0)
   avatar.current.position.set(cx+p.x,y+2.54,roomZ+p.z)
   Object.assign(playerPosition.current,{x:cx+p.x,level:y+2.54,z:roomZ+p.z})
   dust.current.position.copy(segment.position)
   dust.current.visible=action.rowing
   wormPoint(d+(action.view?5.75:-8),eye)
   wormPoint(d+(action.view?15:3),aim)
   const altitude=action.view?Math.max(eye.y+5.26,y+3.48):Math.max(y+6.89,eye.y+5.42)
   camera.position.set(cx+eye.x,altitude,roomZ+eye.z)
   camera.lookAt(cx+aim.x,action.view?Math.max(aim.y+2.65,altitude-2.8):y+2.25,roomZ+aim.z)
   const ease=1-Math.exp(-9*dt)
   view.current.yaw+=((action.keys.pan||0)-view.current.yaw)*ease
   view.current.pitch+=((action.keys.tilt||0)-view.current.pitch)*ease
   camera.rotateOnWorldAxis(up,view.current.yaw)
   camera.rotateX(view.current.pitch)
  })
 },-2.8)
 return <group name="sandworm-expedition" position={[cx,0,roomZ]} userData={{noCameraCollision:true}}>
  <group ref={body}>
   {repeat(18,i=>{
    const r=2.62-.047*i
    return <group key={i}>
     <Tube h={1.82} r={r} top={r+.07} rot={[pi/2,0,0]} c={i%2?'#91563a':'#804629'}/>
     <Ring r={r+.06} t={.138} c="#bd7b49"/>
     {i===0&&<group rotation={[0,pi,0]} scale={.81}><WormMouth/></group>}
     {i===seat&&<StaticBatch>
      <Box p={[0,2.48,0]} s={[1.78,.19,1.56]} c="#632c25"/>
      <Box p={[0,2.592,0]} s={[1.33,.066,1.44]} c="#b75638"/>
      {sides.map(a=><group key={a}>
       <Strut a={[a*.62,2.54,-.63]} b={[a*.55,3.11,-.48]} r={.049} c={brass}/>
       <Strut a={[a*.55,3.11,-.48]} b={[a*1.94,1.65,-.44]} r={.027} c="#f3ce85"/>
      </group>)}
      <Box p={[0,3.11,-.48]} s={[1.28,.069,.079]} c={brass}/>
     </StaticBatch>}
    </group>
   })}
  </group>
  <group ref={dust}>{sides.map(a=><Mist key={a} p={[a*2,-.62,0]} width={2.4} depth={5} count={18} rise={2.8} size={3.7} speed={.57} color="#ffcf89" opacity={.42}/>)}</group>
 </group>
}
