import React,{useMemo,useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import * as THREE from 'three'
import {Box,Tube,Ball,Lit,Sign,Strut,Glass,Ring,Mist,StaticBatch,sides,pi,repeat,brass,hotspot} from './Kit.jsx'
import {watchTrees,stones,sand,beacons,crags,sandFloor} from './terrain.js'
import {useFilm} from './useFilm.js'

export function Arch({sandy=false,exit=false}){
 const c=sandy?'#9a5430':'#555371',metal=sandy?'#8c4e34':'#24233d'
 return <group rotation={[0,exit?pi:0,0]}>
  {sides.map(a=><group key={a}>
   <Box p={[a*1.96,2.1,0]} s={[.72,4.2,.87]} c={c} finish="plaster"/>
   {[.28,3.76,4.24].map(y=><Box key={y} p={[a*1.96,y,0]} s={[.92,.22,1.04]} c={metal}/>)}
   {sandy?<><Box p={[a*1.96,2,.457]} s={[.115,3.2,.048]} c="#edbe78"/><Box p={[a*1.96,3,.493]} s={[.42,.42,.08]} rot={[0,0,pi/4]} c={brass}/></>:
    <><Lit p={[a*1.96,4.62,0]} s={[.22,.36,.22]} c="#73ddff"/>
     <group position={[a*1.65,0,.2]} rotation={[0,-a*1.04,0]}>
      {repeat(6,i=><Tube key={i} p={[a*i*.22,1.49,0]} r={.034} h={3.08-.11*i} c={metal}/>)}
      {[.34,2.45].map(y=><Box key={y} p={[a*.55,y,0]} s={[1.17,.08,.08]} c={metal}/>)}
     </group></>}
  </group>)}
  {sandy?<Box p={[0,4.53,0]} s={[5.3,.65,1.12]} c={c}/>:<><Box p={[0,4,.01]} s={[4,.19,.24]} c={metal}/>
   {repeat(8,i=><Ring key={i} p={[(i-3.5)*.43,4.23,.02]} r={.21} t={.036} c={metal}/>)}</>}
  <Box p={[0,2,-.93]} s={[3.49,4.1,.12]} c={exit?'#372c34':sandy?'#ce8241':'#222147'} glow={exit?'#59425a':sandy?'#ffa660':'#3c447a'}/>
  <Sign text={exit?'작은 골목으로':sandy?'바람의 분지':'달그늘 묘원'} position={[0,3.66,.35]} color={metal} width={2.9} height={.57} sub={exit?'RETOUR':sandy?'SIROCCO':'VESPER'}/>
 </group>
}
function Sky({night=false}){
 const root=useRef()
 useFrame(({camera})=>{if(root.current)root.current.position.copy(root.current.parent.worldToLocal(camera.position.clone()))})
 const uniforms=useMemo(()=>({
  zenith:{value:new THREE.Color(night?'#0c102c':'#638598')},rim:{value:new THREE.Color(night?'#524981':'#ffcb87')},
  sun:{value:new THREE.Vector3(night?.33:-.6,.32,-1).normalize()},disk:{value:new THREE.Color(night?'#bcdfff':'#fff6c5')}
 }),[night])
 return <mesh ref={root} renderOrder={-4} userData={{noCameraCollision:true}}>
  <sphereGeometry args={[154,48,24]}/><shaderMaterial side={THREE.BackSide} depthWrite={false} uniforms={uniforms}
   vertexShader="varying vec3 ray; void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}"
   fragmentShader={`varying vec3 ray;uniform vec3 zenith,rim,sun,disk;
    void main(){
     vec3 d=normalize(ray);
     float r=length(d-sun);
     vec3 rgb=mix(rim,zenith,smoothstep(-.1,.72,d.y));
     gl_FragColor=vec4(rgb+disk*(.36*exp(-7.*r)+1.-smoothstep(.074,.076,r)),1.);
     #include <colorspace_fragment>
    }`}/>
 </mesh>
}
function Oak({p,i}){
 const bark='#272237'
 return <group position={p} rotation={[0,i*1.78,0]} scale={1+(i%4)*.14}>
  <Strut a={[0,-.7,0]} b={[-.44,2.5,.55]} r={.68} tip={.46} c={bark}/>
  <Strut a={[-.44,2.5,.55]} b={[.28,4.36,0]} r={.47} tip={.31} c={bark}/>
  {repeat(7,j=><group key={j} position={j%2?[-.44,2.42,.52]:[.27,4.27,0]} rotation={[0,j*2.73+i,0]} scale={.75+.47*Math.sin(j*44)**2}>
   {[[0,0,0],[1.23,.93,0],[1.59,2.24,-.63],[3.1,2.51,.12]].map((a,k)=><Strut key={k} a={a} b={[[1.23,.93,0],[1.59,2.24,-.63],[3.1,2.51,.12],[3.34,3.6,.43]][k]} r={.27-k*.061} tip={.21-k*.064} c={bark}/>)}
   <Strut a={[1.59,2.24,-.63]} b={[1.1,3.25,-.44]} r={.135} tip={.02} c={bark}/>
  </group>)}
 </group>
}
function Marker({i}){
 const c=['#5a6075','#656079','#787387'][i%3]
 return <group rotation={[0,i*.13%1-.36,.17*Math.cos(83*i)]}>
  <Box p={[0,.13,0]} s={[1.53,.26,.81]} c="#484559" finish="plaster"/>
  <Box p={[0,.97,0]} s={[1.18,1.54,.4]} c={c} finish="plaster"/>
  <Tube p={[0,1.74,0]} h={.386} r={.59} rot={[pi/2,0,0]} c={c}/>
  <Ring p={[0,1.68,.22]} r={.246} t={.029} c="#a1a4b6"/>
  {repeat(3,k=><Box key={k} p={[0,.91-k*.13,.212]} s={[.7-k*.1,.04,.05]} c="#433e54"/>)}
 </group>
}
export function Cemetery({open}){
 const m=useFilm().memories
 const bell=useRef()
 useFrame(({clock})=>{if(bell.current)bell.current.rotation.z=Math.sin(clock.elapsedTime*(m.chime?2.6:.89))*(m.chime?.32:.03)})
 return <group name="moon-cemetery">
  <Sky night/>
  <StaticBatch>
   <Box p={[0,-.19,0]} s={[65,.36,76]} c="#30364b" finish="plaster"/>
   {repeat(31,i=><Box key={i} p={[Math.sin(i*.46)*1.43,0,23-i*1.34]} s={[2.77,.037,1.23]} c={i%3?'#444860':'#4f5170'} rot={[0,.18*Math.cos(i*.51),0]} finish="plaster"/>)}
   <group position={[0,0,26.35]}><Arch exit/></group>
   {watchTrees.map(([x,z],i)=><Oak key={i} p={[x,0,z]} i={i}/>)}
   {stones.map(([x,z],i)=><group key={i} position={[x,0,z]}><Marker i={i}/></group>)}
   {sides.map(a=><group key={a}>
    {repeat(18,i=><group key={i} position={[a*20.6,0,25.45-i*3]}>
     <Box p={[0,1,0]} s={[.42,2,.53]} c="#37314b"/>
     <Box p={[0,.5,0]} s={[.29,1,3.06]} c="#434359"/>
     <Tube p={[0,2,0]} r={.26} top={0} h={1.53} c="#2a223a"/>
     <Ball p={[a*3,1.4,0]} s={[1.61,2.7+Math.cos(i*6.7),2.5]} c="#212441"/>
    </group>)}
    <Box p={[a*4,2.34,-20]} s={[.63,4.68,7]} c="#50516f" finish="plaster"/>
    <Box p={[a*2.26,5.58,-20]} s={[5.3,.33,8]} c="#262842" rot={[0,0,-a*.47]}/>
    <Tube p={[a*3.79,2.38,-16.83]} r={.44} h={4.76} c="#777896"/>
   </group>)}
   <Box p={[0,2.35,-22.52]} s={[8,4.7,.58]} c="#484567"/>
   <Box p={[0,4.7,-20]} s={[9.3,.37,8.18]} c="#514965"/>
   <Glass p={[0,2.26,-22.13]} s={[2.3,3.64,.08]} c="#8985fe" opacity={.75}/>
  </StaticBatch>
  {[2,5,6].map((j,k)=>{
   const [x,z]=stones[j],lit=m['wick'+k],c=lit?'#ffd384':'#7dcaff'
   return <group key={j} position={[x,0,z]} onClick={hotspot(open,'vesper:wick'+k)}>
    <Lit p={[0,1.75,.28]} s={[.17,.26,.17]} c={c} power={1.8}/>
    <Mist p={[0,1.48,.415]} width={.3} depth={.25} rise={1.44} color={c} size={.61} count={7} opacity={.39}/>
    <pointLight position={[0,1.8,.77]} distance={6} color={c} intensity={lit?11:5}/>
   </group>
  })}
  <group ref={bell} position={[0,4.62,-20]} onClick={hotspot(open,'vesper:chime')}>
   <Tube p={[0,-.89,0]} r={.04} h={2} c={brass}/>
   <Tube p={[0,-2.08,0]} r={.88} top={.34} h={1.1} c={brass} metal={.52}/>
   <Ring p={[0,-2.64,0]} r={.87} t={.1} rot={[pi/2,0,0]} c="#efc376"/>
   <Ball p={[0,-2.78,0]} s={[.2,.2,.2]} c={brass}/>
   <pointLight position={[0,-2.2,1]} intensity={m.chime?49:16} color="#b6a1ff" distance={14}/>
  </group>
  <Mist p={[0,.03,0]} count={49} width={29} rise={2.37} size={8.8} depth={48} wind={8} color="#b3bcfa" speed={.066} opacity={m.chime?.046:.19}/>
 </group>
}
function Sand(){
 const geometry=useMemo(()=>{
  const geo=new THREE.PlaneGeometry(220,240,220,240).rotateX(-pi/2)
  const pos=geo.attributes.position,colors=[]
  for(let i=0;i<pos.count;i++){
   const x=Math.round(pos.getX(i)),z=Math.round(pos.getZ(i))
   const edge=Math.max(0,Math.abs(x)-53,Math.abs(z)-63)
   const h=sand(x,z)+edge*(.19+.11*Math.sin(x*.11+z*.062))
   pos.setXYZ(i,x,h,z)
   const k=.91+.05*Math.sin(x*1.16+z*1.66+h*.3)+Math.min(.17,h*.03)
   colors.push(k,.47*k,.181*k)
  }
  geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geo.computeVertexNormals()
  return geo
 },[])
 React.useEffect(()=>()=>geometry.dispose(),[geometry])
 return <mesh name="wind-shaped-dunes" geometry={geometry} receiveShadow castShadow><meshStandardMaterial vertexColors roughness={.99}/></mesh>
}
function Beacon({x,z,i,open,lit,all}){
 const flag=useRef(),wave=useRef()
 useFrame(({clock})=>{
  const t=clock.elapsedTime
  flag.current.rotation.y=.23*Math.sin(t*3+i)
  const v=t*.42%1
  wave.current.scale.setScalar(1+v*(all?10:3))
  wave.current.material.opacity=lit?.85*(1-v):0
 })
 return <group position={[x,sandFloor(x,z),z]} onClick={hotspot(open,'sirocco:vane'+i)}>
  <Tube p={[0,2.95,0]} h={9} r={.128} top={.058} c="#413026" metal={.51}/>
  <Tube p={[0,.36,0]} h={1.84} r={.67} top={.39} c="#655042" metal={.55}/>
  <Lit p={[0,1.34,0]} s={[.34,.21,.34]} c={lit?'#89e1de':'#ffd48d'} power={1.6}/>
  <group ref={flag} position={[0,6.91,0]}>
   {repeat(9,j=><Box key={j} s={[.44,1.34-j*.088,.04]} p={[.18+j*.39,-.52+.096*Math.sin(j),.16*Math.cos(j)]} c={j===2?'#e7bc70':lit?'#21746f':'#ac361b'} finish="fabric"/>)}
  </group>
  <mesh ref={wave} position={[0,.89,0]} rotation={[-pi/2,0,0]} userData={{noCameraCollision:true}}>
   <ringGeometry args={[.981,1,80]}/><meshBasicMaterial color="#fff0c2" transparent depthWrite={false} side={THREE.DoubleSide}/>
  </mesh>
 </group>
}
export function Dunes({open}){
 const m=useFilm().memories
 return <group name="sirocco-dunes">
  <Sky/><Sand/>
  <StaticBatch>
   <group position={[0,0,62.35]}><Arch exit sandy/></group>
   {crags.map(([x,z,r],i)=><group key={i} position={[x,sandFloor(x,z)-r*.8,z]} scale={r} rotation={[0,i,0]}>
    {repeat(7,k=><mesh key={k} position={[.07*k,.39*k,0]} rotation={[.06,-.09*k,.09]} scale={[1,1,.79]} castShadow receiveShadow>
     <cylinderGeometry args={[1.22-.1*k,1.3-.09*k,.43,7]}/><meshStandardMaterial color={k%3?'#9c5633':'#773b28'}/>
    </mesh>)}
   </group>)}
  </StaticBatch>
  {beacons.map(([x,z],i)=><Beacon key={i} x={x} z={z} i={i} open={open} lit={m['vane'+i]} all={m.vane0&&m.vane1&&m.vane2}/>)}
  <Mist p={[0,1,0]} width={92} depth={113} count={34} size={10} wind={24} opacity={.18} color="#ffdb9e" speed={.13} rise={2.5}/>
 </group>
}
