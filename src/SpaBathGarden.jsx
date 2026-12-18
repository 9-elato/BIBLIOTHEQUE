import React,{useContext,useMemo,useRef,useSyncExternalStore} from 'react'
import {Shape,Path} from 'three'
import {useFrame} from '@react-three/fiber'
import {Box as B} from './GroundFloor.jsx'
import StaticBatch from './StaticBatch.jsx'
import {BASEMENT_HEIGHT as H,cutFloor} from './basementLayout.js'
import {BATH_GARDEN,GARDEN_BATHS,SPA_FIXTURES} from './forestSpaLayout.js'
import {SeasonContext} from './SeasonContext.js'
import {seasonProfile,hasSnowCover} from './seasonPalette.js'
import {spaLight,spaSnapshot,subscribeSpa} from './forestSpaState.js'
import ForestSpaWater from './ForestSpaWater.jsx'
import ForestTrees from './ForestTrees.jsx'
import {SpaPlaque} from './SpaPlaque.jsx'

const rim='#e1d7c4'
const trees=Array.from({length:17},(_,i)=>[8+(i%9)*2.72,H,36+Math.sin(i*6.7)+Math.floor(i/9)*3,.7+i%4*.15])
const paving=GARDEN_BATHS.reduce((pieces,b)=>pieces.flatMap(rect=>cutFloor(rect,b.barrier)),[BATH_GARDEN])

function Fern({position,color}){
 return <group position={position}>
  {Array.from({length:7},(_,i)=><group key={i} rotation={[0,i*2.4,0]}>
   <mesh position={[.13,.2+i%3*.05,0]} rotation={[0,0,-.48-i%3*.2]} scale={[.075,.29,.054]}>
    <sphereGeometry args={[1,7,5]}/><meshStandardMaterial color={i%3?color:'#688262'} roughness={.85}/>
   </mesh>
  </group>)}
 </group>
}
function Waterfall(){
 const clock=useMemo(()=>({t:{value:0}}),[])
 useFrame((state)=>{clock.t.value=state.clock.elapsedTime})
 return <group position={[0,0,1.05]}>
  {[-1,0,1].map(i=><mesh key={i} position={[i*.41,.46,.18]} rotation={[.1,i*.25,.15]} scale={[.43,i?.61:.85,.48]}>
   <dodecahedronGeometry args={[1,1]}/><meshStandardMaterial color={i?'#7c846f':'#767668'}/>
  </mesh>)}
  <mesh position={[0,.71,-.39]} rotation={[.29,0,0]}><planeGeometry args={[.54,1.18]}/>
   <shaderMaterial transparent depthWrite={false} side={2} uniforms={clock}
    vertexShader="varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}"
    fragmentShader="varying vec2 v;uniform float t;void main(){float a=sin(v.x*63.+2.*sin(v.y*4.+t*3.));float f=sin(v.y*35.+14.*t+v.x*9.);gl_FragColor=vec4(.82,.95,.92,.55+.15*a+.08*f);}"/>
  </mesh>
  <mesh position={[0,.16,-.55]} scale={[.38,.068,.22]}><sphereGeometry args={[1,12,6]}/><meshBasicMaterial color="#eafaf4" transparent opacity={.63}/></mesh>
 </group>
}
function Petals({pool,color}){
 const petals=useRef()
 useFrame(({clock})=>{if(petals.current)petals.current.rotation.y=.08*clock.elapsedTime})
 return <group ref={petals} position={[0,.15,0]}>
  {Array.from({length:17},(_,i)=>{const a=i*2.4,r=.38+i%6*.1
   return <mesh key={i} position={[Math.sin(a)*pool.rx*r,.004*Math.cos(a),Math.cos(a)*pool.rz*r]} rotation={[-Math.PI/2,0,a]} scale={[.056,.034,1]}>
    <circleGeometry args={[1,7]}/><meshBasicMaterial color={color} side={2}/>
   </mesh>})}
 </group>
}
export function StoneBath({pool,time}){
 const {rx,rz,id,x,z,stone=rim,barrier:[l,r,n,s]}=pool,season=useContext(SeasonContext)
 const ledge=useMemo(()=>{
  const shape=new Shape()
  shape.moveTo(l-x,n-z);shape.lineTo(r-x,n-z);shape.lineTo(r-x,s-z);shape.lineTo(l-x,s-z);shape.closePath()
  const hole=new Path();hole.absellipse(0,0,rx,rz,0,Math.PI*2,true);shape.holes.push(hole)
  return shape
 },[pool])
 return <group position={[x,H,z]} name={pool.name||'Forest-view soaking bath'}>
  <mesh position={[0,.015,0]} rotation={[-Math.PI/2,0,0]}><shapeGeometry args={[ledge,32]}/><meshStandardMaterial color={stone}/></mesh>
  <mesh scale={[rx,1,rz]} position={[0,-.41,0]}><cylinderGeometry args={[1,1,1.1,48,1,true]}/><meshStandardMaterial side={2} color={stone}/></mesh>
  <mesh rotation={[-Math.PI/2,0,0]} scale={[rx,rz,1]} position={[0,-.95,0]}><circleGeometry args={[1,48]}/><meshStandardMaterial color={stone}/></mesh>
  <mesh rotation={[-Math.PI/2,0,0]} scale={[rx+.096,rz+.096,1.38]} position={[0,.08,0]}>
   <torusGeometry args={[1,.098/rx,10,64]}/><meshStandardMaterial color={stone} roughness={.82}/>
  </mesh>
  <StaticBatch revision={id||'indoor'}>
   {[-1,1].map(side=><group key={side} position={[side*(rx-.14),.05,rz-.21]}>
    <mesh scale={[.42,.26,.32]}><dodecahedronGeometry args={[1,1]}/><meshStandardMaterial color={id==='milk'?'#f7eee0':id==='bloom'?'#dfbaad':'#827f71'}/></mesh>
    <Fern position={[0,.13,0]} color={id==='herb'?'#a6bf79':'#496c58'}/>
   </group>)}
   {!id&&[-1,1].map(side=><Fern key={side} position={[side*1.9,.06,-2.02]} color="#93aa69"/>)}
   {id==='herb'&&[-1,1].map(a=><group key={a} position={[a*1.19,.07,-1.19]}>
    <mesh position={[0,.16,0]}><cylinderGeometry args={[.18,.13,.32,14]}/><meshStandardMaterial color="#a47852"/></mesh>
    <Fern position={[0,.28,0]} color="#7e995a"/>
   </group>)}
  </StaticBatch>
  {id==='brook'&&<Waterfall/>}
  {(id==='bloom'||(id==='brook'&&['spring','autumn'].includes(season)))&&<Petals pool={pool} color={season==='autumn'&&id!=='bloom'?'#ce783b':'#fff0f1'}/>}
  <group position={[-x,-H,-z]}><ForestSpaWater pool={pool} time={time}/></group>
 </group>
}
export default function SpaBathGarden({time,weather}){
 const season=useContext(SeasonContext),snow=hasSnowCover(season,weather),profile=seasonProfile(season)
 const settings=useSyncExternalStore(subscribeSpa,spaSnapshot),night=['night','evening'].includes(time)
 const glow=spaLight(time,'deck',settings)*(night?1.3:.6)
 return <group name="Hidden forest pools">
  <StaticBatch revision={season+weather+glow}>
   {paving.map(([l,r,n,s],i)=><B key={i} p={[(l+r)/2,H-.10,(n+s)/2]} s={[r-l,.2,s-n]} c="#baa98b"/>)}
   {SPA_FIXTURES.filter(f=>f.id.startsWith('spa-planter')).map(({id,rect:[l,r]})=><group key={id}>
    <B p={[(l+r)/2,H+.21,27.37]} s={[r-l,.42,.74]} c="#877557"/>
    {Array.from({length:12},(_,i)=><mesh key={i} position={[l+.38+i*.61,H+.48,27.4]} scale={[.47,.33,.38]}>
     <dodecahedronGeometry args={[1,1]}/><meshStandardMaterial color={snow?'#f7f3e9':i%2?profile.leaf:'#617b59'}/>
    </mesh>)}
   </group>)}
   {SPA_FIXTURES.filter(f=>f.id.startsWith('spa-screen')).map(({id,rect:[l]})=><group key={id} position={[l+.07,H,32]}>
    {[0,.6,1.16].map(y=><B key={y} p={[0,y,0]} s={[.11,.08,3.8]} c="#765b40"/>)}
    {Array.from({length:14},(_,i)=><B key={i} p={[0,.65,-1.82+i*.28]} s={[.065,1.3,.22]} c="#b1936b"/>)}
   </group>)}
   <B p={[19,H+.12,33.6]} s={[18,.4,.84]} c="#777361"/>
   {GARDEN_BATHS.map(b=><group key={b.id} position={[b.x,H,32.97]}>
    <B p={[0,1.7,.36]} s={[.12,3.4,.12]} c="#77583c"/>
    <B p={[0,2.46,.28]} s={[1.96,.55,.11]} c="#5c503c"/>
    {[-1,1].map(side=><mesh key={side} position={[side*.88,1.14,0]}><cylinderGeometry args={[.13,.13,.4,12]}/><meshStandardMaterial color={b.light} emissive={b.light} emissiveIntensity={glow}/></mesh>)}
   </group>)}
  </StaticBatch>
  <StaticBatch revision={season+weather}>
   <B p={[19,H-.18,43]} s={[44,.32,19]} c={snow?'#e5e7e1':profile.grass}/>
   {Array.from({length:21},(_,i)=><mesh key={i} position={[4+i*1.6,H+.71,36.5+Math.sin(i)*1.31]} scale={[2.1,1.3+Math.cos(i*.69)*.53,1.43]}>
    <icosahedronGeometry args={[1,1]}/><meshStandardMaterial color={snow?'#e6ece7':i%3?'#647f5d':profile.leaf}/>
   </mesh>)}
   {Array.from({length:27},(_,i)=><mesh key={i} position={[10.21+i*.67,H+.52,33.88]} scale={[.62,.53+.18*Math.sin(i),.57]}>
    <dodecahedronGeometry args={[1,1]}/><meshStandardMaterial color={snow?'#e2edf1':i%2?'#617455':'#7e9063'}/>
   </mesh>)}
   {Array.from({length:23},(_,i)=><B key={i} p={[10.4+i*.78,H+.006,28.93]} s={[.013,.009,2.18]} c="#947c60"/>)}
   {[28,29,30].map(z=><B key={z} p={[19,H+.006,z]} s={[17.97,.008,.014]} c="#947c60"/>)}
   {GARDEN_BATHS.flatMap(b=>[-1,1].map(d=><group key={b.id+d} position={[b.x+d*.88,H,32.97]}>
    <B p={[0,.51,0]} s={[.088,1,.088]} c="#68513c"/>
    {[.94,1.34].map(y=><B key={y} p={[0,y,0]} s={[.32,.05,.32]} c="#604c38"/>)}
    <mesh position={[0,1.427,0]} rotation={[0,.78,0]}><coneGeometry args={[.295,.164,4]}/><meshStandardMaterial color="#544735"/></mesh>
   </group>))}
  </StaticBatch>
  <ForestTrees positions={trees} weather={weather}/>
  {GARDEN_BATHS.map(b=><group key={b.id}>
   <StoneBath pool={b} time={time}/>
   <SpaPlaque text={b.name} position={[b.x,H+2.46,33.18]} rotation={[0,Math.PI,0]} width={1.82} station={b.id}/>
  </group>)}
  {night&&<pointLight position={[19,H+3.7,29]} distance={14} color="#ffdbab" intensity={glow*18}/>}
 </group>
}
