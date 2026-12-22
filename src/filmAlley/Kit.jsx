import React,{useMemo,useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import * as THREE from 'three'
import {Box,Tube,Ball,Ring} from '../AlleyPrimitives.jsx'
import StaticBatch from '../StaticBatch.jsx'
import {Sign} from '../AlleySigns.jsx'
import {canReachEvent} from '../interactionReach.js'
export {Box,Tube,Ball,Ring,StaticBatch,Sign}
export const sides=[-1,1],pi=Math.PI,brass='#bd8a44',wood='#44282a'
export const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i))
export function hotspot(open,id){
 return e=>{e.stopPropagation();if(canReachEvent(e,3.65))open('film:'+id)}
}
export function Lit({p,c,s,power=.75}){
 return <mesh position={p} scale={s}><sphereGeometry args={[1,16,10]}/><meshStandardMaterial color={c} emissive={c} emissiveIntensity={power}/></mesh>
}
export function Strut({a,b,r,c,tip=r}){
 const v=new THREE.Vector3(...b).sub(new THREE.Vector3(...a))
 const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),v.clone().normalize())
 return <mesh position={a.map((x,i)=>(x+b[i])/2)} quaternion={q.toArray()} castShadow><cylinderGeometry args={[tip,r,v.length(),8]}/><meshStandardMaterial color={c}/></mesh>
}
export function Lantern({p,scale=1,on=true,c='#ff9a50'}){
 return <group position={p} scale={scale}>
  <Lit p={[0,0,0]} c={on?c:'#804331'} s={[.4,.53,.4]} power={on?1.25:.05}/>
  {sides.map(a=><group key={a}><Tube p={[0,.47*a,0]} h={.12} r={.25} c={wood}/><Tube p={[0,.415*a,0]} h={.036} r={.275} c={brass} metal={.6}/></group>)}
  {repeat(5,i=><Ring key={i} p={[0,(i-2)*.14,0]} r={.4*Math.sqrt(1-((i-2)*.14/.53)**2)} rot={[pi/2,0,0]} t={.014} c="#87361f"/>)}
  <Tube p={[0,-.64,0]} r={.055} h={.23} c="#b42e16"/>
 </group>
}
export function Mist({p=[0,0,0],width=4,rise=2,depth=4,color='#fff8ec',count=14,size=1.8,opacity=.17,speed=.23,wind=0}){
 const group=useRef()
 const texture=useMemo(()=>{
  const n=48,bytes=new Uint8Array(n*n*4)
  for(let i=0;i<n*n;i++){
   const d=Math.hypot(i%n-n/2,Math.floor(i/n)-n/2)*2/n
   bytes.set([255,255,255,Math.floor(255*Math.max(0,1-d*d)**3)],i*4)
  }
  const t=new THREE.DataTexture(bytes,n,n);t.magFilter=THREE.LinearFilter;t.needsUpdate=true;return t
 },[])
 React.useEffect(()=>()=>texture.dispose(),[texture])
 useFrame(({clock})=>{
  group.current?.children.forEach((o,i)=>{
   const t=(clock.elapsedTime*speed*(.74+i%4*.13)+i*.613)%1
   o.position.set(Math.sin(i*75)*width*.5+wind*(t-.5)+Math.cos(4*t+i)*.3,t*rise,Math.cos(i*21)*depth*.5)
   const sx=size*(.67+t*.8)
   o.scale.set(sx*(wind?1.75:1),sx,1)
   o.material.opacity=opacity*Math.sin(pi*t)
  })
 })
 return <group ref={group} position={p} userData={{noBatch:true,noCameraCollision:true}}>
  {repeat(count,i=><sprite key={i}><spriteMaterial map={texture} color={color} transparent depthWrite={false}/></sprite>)}
 </group>
}
export function Entry({z,width,ink,frame=brass}){
 return <group position={[0,0,z]} rotation={[0,pi,0]}>
  {sides.map(a=><Box key={a} p={[a*(width+3.36)/4,4,0]} s={[(width-3.36)/2,8,.24]} c={ink} finish="plaster"/>)}
  {sides.map(a=><Box key={a} p={[a*1.67,1.9,0]} s={[.16,3.8,.38]} c={frame}/>)}
  <Box p={[0,5.75,0]} s={[3.4,4.1,.25]} c={ink}/>
  <Box p={[0,3.68,0]} s={[3.75,.18,.45]} c={frame}/>
  <Sign text="작은 골목으로" sub="RETOUR" position={[0,3.03,.21]} color={ink} width={2.55} height={.59}/>
  <Box p={[0,1.84,-.6]} s={[3.8,3.7,.1]} c="#382b42" glow="#59425a"/>
 </group>
}
export function Glass({p,s,c='#e6faff',opacity=.16}){
 return <mesh position={p} userData={{noCameraCollision:true}}><boxGeometry args={s}/><meshStandardMaterial color={c} transparent opacity={opacity} depthWrite={false} roughness={.18}/></mesh>
}
export function Staff({role,p,open,onClick,turn=0,uniform,tool,focus,confectioner=false}){
 const root=useRef(),head=useRef(),arm=useRef(),left=useRef()
 const chef=role==='chef',stir=role==='stir',guest=role==='guest',wonka=role==='wonka',host=role==='host'||wonka
 const coat=uniform||(chef?'#ffefd9':stir?'#7a4060':guest?'#a7774c':'#253851'),hat=chef||stir
 useFrame(({clock})=>{
  const t=clock.elapsedTime*(open?1:.34)
  root.current.position.y=p[1]+(guest?.055:.018)*Math.sin(t*2.4)
  root.current.rotation.y=turn+Math.sin(t*.82)*(host?.46:.16)
  head.current.rotation.x=.1+Math.cos(t*(chef?3:1.6))*.13
  head.current.rotation.y=Math.sin(t*1.3)*.24
  arm.current.rotation.x=open?-1.25+Math.sin(t*(chef?4:2))*.22:-.46
  arm.current.rotation.z=stir&&open?Math.sin(3*t)*.48:chef&&open?.29*Math.sin(1.5*t):-.24
  left.current.rotation.x=host&&open?-1.44+.33*Math.sin(t*2):-.82+.18*Math.cos(t)
  if(stir&&open)arm.current.rotation.x=-1.18+.3*Math.cos(3*t)
  if(wonka){arm.current.rotation.x=-.46;arm.current.rotation.z=.34}
  if(role==='gardener')arm.current.rotation.x=-1.67+.44*Math.cos(t*1.3)
  if(role==='wrapper'){
   arm.current.rotation.x=left.current.rotation.x=-1.34+.18*Math.cos(t*3.6)
   arm.current.rotation.z=-.22+.39*Math.cos(t*2.3)
   left.current.rotation.z=-arm.current.rotation.z
  }
  if(role==='keeper'){
   arm.current.rotation.x=-1.38+.18*Math.sin(t*2.3)
   head.current.rotation.x=.37+.08*Math.cos(t)
  }
  if(focus){
   const {x,z}=focus.current,near=Math.hypot(x-p[0],z-p[2])<3.65
   const pace=near?0:Math.sin(t*.76)*.53
   root.current.position.x=p[0]+Math.cos(turn)*pace
   root.current.position.z=p[2]-Math.sin(turn)*pace
   if(near){
    root.current.rotation.y=Math.atan2(x-p[0],z-p[2])
    head.current.rotation.x=.02+Math.sin(t*3)*.06
    left.current.rotation.x=-2.1+.25*Math.cos(t*4)
   }
  }
 })
 return <group name={'alley-actor-'+role} ref={root} position={p} scale={confectioner?.709:1} onClick={onClick} userData={{noBatch:true}}>
  <StaticBatch>
   <Tube p={[0,.77,0]} r={.45} top={.3} h={1.05} c={coat}/>
   <Tube p={[0,.78,0]} r={.405} h={.17} c={hat?'#a8454d':'#b98b5d'}/>
   {sides.map(a=><group key={a}><Ball p={[a*.18,.16,.035]} s={[.15,.16,.24]} c="#342329"/><Box p={[a*.088,1.18,.31]} s={[.12,.38,.04]} c={host?'#e9c7a2':'#fff4e3'} rot={[0,0,-a*.54]}/></group>)}
   {wonka&&<>
    <Tube p={[0,1.25,0]} r={.38} h={.24} c="#241523"/>
    <Box p={[0,.87,.392]} s={[.25,.89,.062]} c="#261923"/>
    <Ring p={[0,1.17,.43]} r={.072} t={.022} c={brass}/>
    {repeat(4,i=><Ball key={i} p={[0,.61+.115*i,.43]} s={[.028,.028,.028]} c={brass}/>)}
   </>}
   {confectioner&&<><Tube p={[0,.77,0]} r={.413} h={.16} c="#ffc660"/><Ball p={[0,.77,.402]} s={[.11,.112,.06]} c={coat}/></>}
   {stir&&<Box p={[0,.71,.395]} s={[.5,.76,.045]} c="#ecc68a"/>}
  </StaticBatch>
  <group ref={head} position={[0,1.63,0]}>
   <Ball s={[.47,.46,.44]} c={guest?'#b7804d':stir?'#b67553':'#efba97'}/>
   {guest?<Ball p={[0,-.09,.35]} s={[.29,.2,.21]} c="#ebbe80"/>:<><Ball p={[0,.14,-.075]} s={[.49,.41,.46]} c={chef?'#9a4f35':'#332028'}/><Ball p={[.18,.28,.33]} s={[.29,.14,.12]} c={chef?'#9a4f35':'#332028'}/></>}
   {sides.map(a=><group key={a}><Ball p={[a*.45,guest?.23:0,0]} s={[.1,.13,.11]} c={guest?'#815135':'#d79373'}/><Ball p={[a*.178,.01,.419]} s={[.038,.055,.029]} c="#241821"/></group>)}
   <Ball p={[0,-.098,guest?.545:.429]} s={[.064,.044,.042]} c={guest?'#342429':'#cc825c'}/>
   {wonka?<group>
    {sides.map(a=><Ball key={a} p={[a*.41,-.072,-.02]} s={[.146,.438,.366]} c="#24191c"/>)}
    <Tube p={[0,.35,0]} h={.057} r={.672} c="#171316"/>
    <Tube p={[0,.75,0]} r={.437} top={.492} h={.78} c="#19141a"/>
    <Tube p={[0,.48,0]} r={.457} top={.464} h={.156} c="#7d2639"/>
   </group>:confectioner?<group>
    <Tube p={[0,.39,0]} r={.52} top={.39} h={.21} c={coat}/>
    <Ball p={[0,.49,0]} s={[.41,.17,.41]} c={coat}/>
    <Tube p={[0,.32,0]} r={.53} h={.058} c="#ffe4ae"/>
    <Ball p={[0,.692,0]} s={[.115,.115,.115]} c="#f5af38"/>
    {sides.map(a=><Ball key={a} p={[a*.148,.746,0]} s={[.116,.125,.1]} c="#b0d232"/>)}
   </group>:hat?<><Tube p={[0,.42,0]} r={.42} h={.28} c="#fff3e5"/>{repeat(6,i=><Ball key={i} p={[Math.sin(i*pi/3)*.28,.61,Math.cos(i*pi/3)*.28]} s={[.24,chef?.31:.16,.24]} c="#fff4dd"/>)}</>:guest?<Box p={[0,.45,0]} s={[.53,.12,.35]} c="#ebe6da"/>:<><Ball p={[0,.5,-.19]} s={[.22,.22,.22]} c="#392832"/><Strut a={[-.42,.35,-.21]} b={[.36,.57,-.21]} r={.03} c={brass}/></>}
  </group>
  {sides.map(a=><group ref={a===1?arm:left} key={a} position={[a*.34,1.24,0]}>
   <Tube p={[0,-.25,0]} r={.155} h={.54} c={coat}/><Ball p={[0,-.59,0]} s={[.135,.15,.14]} c={wonka?'#381b3f':guest?'#b7804d':'#d69a70'}/>
   {a===1&&wonka&&<><Strut a={[0,-.59,0]} b={[-.23,-1.29,.29]} r={.032} c="#31202b"/><Ball p={[0,-.51,0]} s={[.09,.1,.09]} c={brass}/></>}
   {a===1&&tool&&<group position={[0,-.64,0]}>{tool}</group>}
   {a===1&&stir&&<Strut a={[0,-.66,-.24]} b={[0,-.57,.48]} r={.034} c="#976037"/>}
   {a===1&&chef&&<Tube p={[0,-.66,0]} r={.13} top={.03} h={.48} rot={[1.35,0,0]} c="#f6d7b4"/>}
   {a===-1&&host&&<Ball p={[0,-.67,0]} s={[.14,.14,.14]} c="#e4a642"/>}
  </group>)}
 </group>
}
