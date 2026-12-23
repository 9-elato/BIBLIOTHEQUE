import React,{useMemo,useRef,useEffect} from 'react'
import {useFrame} from '@react-three/fiber'
import * as THREE from 'three'
import {Box,Tube,Ball,Lantern,Lit,Strut,Glass,Ring,Mist,StaticBatch,sides,pi,repeat,brass,hotspot} from './Kit.jsx'
import {watchTrees,stones,sand,beacons,crags,sandFloor} from './terrain.js'
import {byFilm,entranceDepth,forkSpan,trailWidth} from './places.js'
import {WormMouth} from './WormMouth.jsx'
import {useFilm} from './useFilm.js'

// A ribbon follows the same centre line as the walkable fork. Use the
// local coordinates of the trail on both maps so the kerbs line up.
function Approach({sandy,snow}){
 const sign=sandy?1:-1
 const geometry=useMemo(()=>{
  const geo=new THREE.BufferGeometry(),vertices=[],indices=[]
  for(let i=0;i<=40;i++){
   const z=136+i*.28,mid=sign*(9-forkSpan(z))
   const half=trailWidth+.19+.07*Math.sin(i*.64)
   const inner=Math.min(9,mid*sign+half),outer=mid*sign-half
   vertices.push(outer*sign,.031,150-z,inner*sign,.031,150-z)
   if(i){
    const n=i*2
    if(sandy)indices.push(n-2,n-1,n,n,n-1,n+1)
    else indices.push(n,n-1,n-2,n+1,n-1,n)
   }
  }
  geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3))
  geo.setIndex(indices);geo.computeVertexNormals()
  return geo
 },[sign])
 useEffect(()=>()=>geometry.dispose(),[geometry])
 return <mesh geometry={geometry} receiveShadow>
  <meshStandardMaterial color={snow?'#d0d9df':sandy?'#dbb487':'#78778a'}/>
 </mesh>
}
// Reuse the same stretch of terrain on both sides of the scene boundary.
// Positive Z looks back down the fork, negative Z leads into the landscape.
export function Trail({sandy,preview=false,snow=false}){
 const path=sandy?'#e1b378':'#535570'
 return <group name={sandy?'ochre-trail':'violet-trail'}>
  <Approach sandy={sandy} snow={snow}/>
  <StaticBatch>
   {preview?<group>
    <Box p={[0,-.23,-10]} s={[17.9,.46,24]} c={sandy?'#d19c65':'#34364c'}/>
    {!sandy&&repeat(6,i=><Ball key={i} p={[(i-2.5)*4,-1,-15+Math.cos(i)]} s={[6,4+1.4*Math.sin(i*3),5]} c={i%2?'#43425c':'#3a405a'}/>)}
   </group>:<group>
    <Box p={[0,-.19,10.5]} s={[31,.38,21]} c={sandy?'#d19c65':'#30364b'}/>
    <Box p={[sandy?9:-9,.008,17]} s={[9.7,.021,6]} c="#ae9d8c"/>
    {repeat(5,i=><group key={i} position={[(sandy?1:-1)*(i*4.2-6.1),0,15+i%2*3.6]}>
     <Ball p={[0,-.62,0]} s={[4.48,2.2+i*.45,3]} c={sandy?'#cc9868':'#393957'}/>
     <Oak p={[0,0,0]} i={i}/>
    </group>)}
   </group>}
   {repeat(4,i=>{
    const z=139+i*2.8,side=sandy?1:-1
    return <group key={i} position={[side*(9-forkSpan(z)-2.46),0,150-z]}>
     <Tube p={[0,.63,0]} h={1.26} r={.083} c="#44282a"/><Lit p={[0,1.37,0]} s={[.179,.24,.179]} c={sandy?'#ffbc59':'#8dc9ff'}/>
    </group>
   })}
   {repeat(12,i=><group key={i} position={[0,0,3-i*.74]}>
    <Box p={[0,.021,0]} s={[4.69+.26*Math.sin(i),.026,.82]} c={sandy?i%3?path:'#dab180':i%2?path:'#4b506c'} rot={[0,.014*Math.cos(i),0]} finish="plaster"/>
    {sides.map(a=><Ball key={a} p={[a*(2.28+.28*Math.sin(i*3.43+a)),.045,0]} s={[.54,.06+.14*(i%3),.56]} c={sandy?path:'#414762'}/>)}
   </group>)}
   {sides.map(a=><group key={a}>
    {repeat(5,i=><group key={i} position={[a*(4.12+.56*Math.sin(i*2)+Math.max(0,i-2)),0,2-i*2.56+a*.51]}>
     {sandy?<mesh position={[a*.91,-.4,0]} rotation={[.12,i*.16,a*.16]} scale={[2.66,.99+i*.44,3.61]}>
      <sphereGeometry args={[1,18,12]}/><meshStandardMaterial color={i%2?'#dfa66d':'#cb864d'}/>
     </mesh>:i%2?<Oak p={[a*.66,0,0]} i={i}/>:<Marker i={i}/>}
     {!sandy&&<Lit p={[-a,1+Math.sin(i)*.5,0]} s={[.07,.12,.07]} c="#88caff" power={2}/>}
    </group>)}
    {preview&&repeat(4,i=><group key={i} position={[a*(2.5+i*1.65),-.32,-11+Math.sin(i*4)*3]}>
     {sandy?<Ball s={[5,1.9+i,5]} c="#dc9d5f"/>:<Oak p={[0,0,0]} i={i}/>}
    </group>)}
   </group>)}
  </StaticBatch>
  <Mist p={[0,.03,-1]} width={9} count={23} depth={9} rise={2.9} wind={sandy?4:1} color={sandy?'#ffdc99':'#abafff'} size={4.6} speed={.12} opacity={.22}/>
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
function Spirits({open,lit}){
 const keeper=useRef(),bride=useRef()
 useFrame(({clock})=>{
  const t=clock.elapsedTime*.74
  keeper.current.position.x=-1.89+Math.sin(t)*.75
  keeper.current.position.z=14.4+.42*Math.cos(t)
  keeper.current.rotation.y=.42+Math.cos(t)*.56
  bride.current.position.y=.23+.125*Math.sin(t*2)
  bride.current.position.x=2.25+.68*Math.cos(t)
  bride.current.rotation.y=-.42+.37*Math.sin(t)
 })
 const color=lit?'#ffcd73':'#83deff',bone='#ffe2bc',coat='#196061'
 return <>
  <group name="vesper-lantern-cartographer" ref={keeper} position={[-1.89,0,14.4]} onClick={hotspot(open,'vesper:keeper')}>
   <StaticBatch>
    <Tube p={[0,.71,0]} r={.48} top={.31} h={.92} c={coat}/>
    <Ring p={[0,.52,0]} r={.438} t={.043} rot={[pi/2,0,0]} c="#984836"/>
    <Ball p={[0,1.47,0]} s={[.42,.414,.36]} c={bone}/>
    <Box p={[0,1.236,.136]} s={[.42,.23,.38]} c={bone}/>
    {repeat(4,i=><Box key={i} p={[(i-1.5)*.079,1.179,.329]} s={[.017,.107,.015]} c="#6b4d47"/>)}
    {sides.map(a=><group key={a}>
     <Ball p={[a*.155,1.493,.303]} s={[.116,.135,.061]} c="#2b1e2e"/>
     <Lit p={[a*.155,1.493,.358]} s={[.039,.04,.016]} c={color}/>
     <Ring p={[a*.155,1.493,.357]} r={.136} t={.014} c={brass}/>
     <Ball p={[a*.2,.148,.07]} s={[.166,.127,.26]} c="#32263b"/>
     <Strut a={[a*.31,1.02,0]} b={[a*.53,.84,.36]} r={.137} tip={.089} c={coat}/>
     <Ball p={[a*.53,.84,.36]} s={[.116,.12,.11]} c={bone}/>
    </group>)}
    <Tube p={[0,1.8,0]} r={.48} h={.066} c="#945337"/>
    <Tube p={[0,1.914,0]} r={.333} top={.275} h={.24} c={coat}/>
    <Tube p={[0,1.86,0]} r={.345} h={.069} c={brass}/>
    <Ring p={[.54,.728,.39]} r={.092} t={.016} c={brass}/>
    <Lantern p={[.54,.454,.39]} scale={.39} c={color}/>
    <Box p={[-.54,.9,.44]} rot={[0,.54,.2]} s={[.38,.44,.105]} c="#996338"/>
   </StaticBatch>
   <pointLight position={[.52,.78,.67]} intensity={6} distance={5} color={color}/>
  </group>
  <group name="vesper-moonflower-bride" ref={bride} position={[2.25,.2,2.5]} onClick={hotspot(open,'vesper:bride')}>
   <StaticBatch>
    <Tube p={[0,.5,0]} r={.66} top={.215} h={.99} c="#e4b4bf"/>
    <Tube p={[0,1.11,0]} r={.228} top={.35} h={.4} c="#ffd9cc"/>
    <Ball p={[0,1.617,-.11]} s={[.44,.484,.42]} c="#6b394f"/>
    <Ball p={[0,1.984,-.27]} s={[.276,.28,.3]} c="#6b394f"/>
    <Ball p={[0,1.599,.102]} s={[.332,.359,.306]} c="#ffdbc2"/>
    {sides.map(a=><group key={a}>
     <Ball p={[a*.127,1.582,.387]} s={[.04,.049,.03]} c="#372238"/>
     <Strut a={[a*.269,1.22,0]} b={[a*.08,.986,.445]} r={.123} tip={.069} c="#fff2dd"/>
     <Ring p={[a*.35,1.524,.17]} r={.062} t={.015} c={brass}/>
    </group>)}
    {repeat(13,i=><group key={i} rotation={[0,2*pi*i/13,0]}>
     <Ball p={[0,1.89,.32]} s={[.092,.069,.083]} c={i%2?'#fa956a':'#ffefd8'}/>
     <Ball p={[0,.045,.57]} s={[.17,.094,.132]} c="#fff2db"/>
     <Lit p={[0,.983+.149*Math.sin(4*i),.473+.102*Math.cos(i)]} s={[.074,.077,.078]} c={i%3?color:'#ff936c'}/>
    </group>)}
   </StaticBatch>
   <mesh position={[0,1.24,-.38]} rotation={[.22,0,0]}>
    <cylinderGeometry args={[.38,.69,1.48,22,1,true,pi*.59,pi*.82]}/>
    <meshStandardMaterial color="#ffe5f0" side={THREE.DoubleSide} transparent opacity={.43} depthWrite={false}/>
   </mesh>
   <Mist p={[0,.02,0]} width={1.15} depth={1.1} size={.78} rise={1.4} count={9} color="#ffe4ff" opacity={.34}/>
   <pointLight position={[0,1.61,1.24]} intensity={5} distance={4} color="#ffe2e8"/>
  </group>
 </>
}
export function Cemetery({open}){
 const m=useFilm().memories
 const bell=useRef()
 useFrame(({clock})=>{if(bell.current)bell.current.rotation.z=Math.sin(clock.elapsedTime*(m.chime?2.6:.89))*(m.chime?.32:.03)})
 return <group name="moon-cemetery">
  <Sky night/><Spirits open={open} lit={m.chime}/>
  <group position={[0,0,entranceDepth(byFilm.vesper)]}><Trail/></group>
  <StaticBatch>
   <Box p={[0,-.19,0]} s={[65,.36,76]} c="#30364b" finish="plaster"/>
   {repeat(31,i=><Box key={i} p={[Math.sin(i*.46)*1.43,0,23-i*1.34]} s={[2.77,.037,1.23]} c={i%3?'#444860':'#4f5170'} rot={[0,.18*Math.cos(i*.51),0]} finish="plaster"/>)}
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
   const fade=z>63?THREE.MathUtils.smoothstep(Math.max(z-63,Math.abs(x)),14,24):1
   const h=sand(x,z)+edge*fade*(.19+.11*Math.sin(x*.11+z*.062))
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
function Thumper({x,z,i,open,lit,signal}){
 const piston=useRef(),wave=useRef()
 useFrame(()=>{
  const active=signal.current.index===i,beat=active?(signal.current.age%1.12)/1.12:0
  piston.current.position.y=active?.74*Math.min(1,beat*1.5,(1-beat)*6):0
  wave.current.visible=active
  wave.current.scale.setScalar(.58+beat*4.8)
  wave.current.material.opacity=.88*(1-beat)
 })
 const dx=(sandFloor(x+.5,z)-sandFloor(x-.5,z)),dz=sandFloor(x,z+.5)-sandFloor(x,z-.5)
 return <group name={'thumper-'+i} position={[x,sandFloor(x,z),z]} onClick={hotspot(open,'sirocco:vane'+i)}>
  <StaticBatch>
   <Tube p={[0,.18,0]} h={1.49} r={.055} top={.32} c="#312832" metal={.56}/>
   <Tube p={[0,1.37,0]} h={2.13} r={.105} c="#a7967d" metal={.69}/>
   {repeat(6,j=><group key={j} rotation={[0,j*pi/3,0]}>
    <Strut a={[0,.73,.16]} b={[0,-.36,.72]} r={.066} c="#342924"/>
    <Box p={[0,2.21,.167]} s={[.135,.59,.14]} c="#362821"/>
   </group>)}
   {[.38,.47,1.87,2.51].map(h=><Tube key={h} p={[0,h,0]} r={.32} h={.091} c="#211c19" metal={.51}/>)}
   <Lit p={[0,2.59,0]} s={[.14,.126,.14]} c={lit?'#66ffdc':'#ffd48d'} power={2.5}/>
  </StaticBatch>
  <group ref={piston}>
   <Tube p={[0,.76,0]} h={.49} r={.37} top={.255} c="#413330" metal={.58}/>
   {repeat(4,j=><Tube key={j} p={[0,.61+j*.092,0]} r={.38-j*.021} h={.035} c={brass}/>)}
  </group>
  <group position={[0,.079,0]} rotation={[-Math.atan(dz),0,Math.atan(dx)]}>
   <mesh ref={wave} rotation={[-pi/2,0,0]} userData={{noCameraCollision:true}}>
    <ringGeometry args={[.952,1,72]}/><meshBasicMaterial color="#ffda95" transparent depthWrite={false} side={THREE.DoubleSide}/>
   </mesh>
  </group>
 </group>
}

function Sandworm({signal,all}){
 const root=useRef(),neck=useRef(),jaws=useRef(),dust=useRef()
 useEffect(()=>{
  const summon=e=>{
   if(e.detail==='mount'){signal.current.index=-1;root.current.visible=false;return}
   const index=beacons.findIndex((_,i)=>e.detail==='vane'+i)
   if(index>=0)signal.current={index,age:0}
  }
  window.addEventListener('film-cue',summon)
  return()=>window.removeEventListener('film-cue',summon)
 },[signal])
 useFrame(({camera},dt)=>{
  const run=signal.current
  if(run.index<0)return
  if(run.age===0){
   // Surface in the player's line of sight even when approaching from the far side of a dune.
   const [x,z]=beacons[run.index],dir=camera.getWorldDirection(new THREE.Vector3())
   const yaw=Math.atan2(dir.x,dir.z),xx=x+Math.sin(yaw)*15,zz=z+Math.cos(yaw)*15
   root.current.position.set(xx,sandFloor(xx,zz),zz)
   root.current.rotation.y=yaw+pi
   root.current.visible=true
  }
  const t=run.age+=Math.min(.14,dt),rise=THREE.MathUtils.smoothstep(t,1.64,4.38)*(1-THREE.MathUtils.smoothstep(t,7.4,10.5))
  const size=all?1.23:1
  neck.current.scale.setScalar(size)
  neck.current.position.y=(-5.7+rise*(12.1+.48*Math.sin(3*t)))*size
  neck.current.rotation.z=.18*Math.sin(t*1.66)
  neck.current.rotation.x=-.23*Math.sin(t*.66+.44)
  jaws.current.rotation.x=.31-.23*rise+.15*Math.sin(t*2)
  dust.current.scale.setScalar(.1+Math.sin(t*pi/11)*1.4)
  if(t>10.98){run.index=-1;root.current.visible=false}
 },-1)
 return <group ref={root} visible={false} name="dune-burrower" userData={{noCameraCollision:true}}>
  <group ref={neck}>
   <StaticBatch>
    {repeat(15,i=><group key={i} position={[0,-i*1.21-.84,-2.3*Math.sin(i*.21)]} rotation={[.33*Math.cos(i*.21),0,0]}>
     <Tube h={1.72} r={3.36-.047*i} top={3.11-.046*i} c={i%2?'#91563a':'#804629'}/>
     <Ring r={3.23-.046*i} t={.207} rot={[pi/2,0,0]} c="#be8050"/>
    </group>)}
   </StaticBatch>
   <group ref={jaws} position={[0,.59,.87]}>
    <WormMouth/>
   </group>
  </group>
  <group ref={dust}><Mist p={[0,-1,0]} width={11} depth={8} count={34} rise={5} speed={.61} size={6.33} color="#ffd398" opacity={.56}/></group>
 </group>
}
export function Dunes({open}){
 const m=useFilm().memories,signal=useRef({index:-1,age:0})
 return <group name="sirocco-dunes">
  <Sky/><Sand/>
  <group position={[0,0,entranceDepth(byFilm.sirocco)]}><Trail sandy/></group>
  <StaticBatch>
   {crags.map(([x,z,r],i)=><group key={i} position={[x,sandFloor(x,z)-r*.8,z]} scale={r} rotation={[0,i,0]}>
    {repeat(7,k=><mesh key={k} position={[.07*k,.39*k,0]} rotation={[.06,-.09*k,.09]} scale={[1,1,.79]} castShadow receiveShadow>
     <cylinderGeometry args={[1.22-.1*k,1.3-.09*k,.43,7]}/><meshStandardMaterial color={k%3?'#9c5633':'#773b28'}/>
    </mesh>)}
   </group>)}
  </StaticBatch>
  <Sandworm signal={signal} all={m.vane0&&m.vane1&&m.vane2}/>
  {beacons.map(([x,z],i)=><Thumper signal={signal} key={i} x={x} z={z} i={i} open={open} lit={m['vane'+i]}/>)}
  <Mist p={[0,1,0]} width={92} depth={113} count={34} size={10} wind={24} opacity={.18} color="#ffdb9e" speed={.13} rise={2.5}/>
 </group>
}
