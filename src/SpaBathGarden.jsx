import React,{useContext,useMemo,useRef,useSyncExternalStore} from 'react'
import {Shape,Path,Vector2} from 'three'
import {useFrame} from '@react-three/fiber'
import StaticBatch from './StaticBatch.jsx'
import {BASEMENT_HEIGHT as H} from './basementLayout.js'
import {BATH_GARDEN,GARDEN_BATHS} from './forestSpaLayout.js'
import {SeasonContext} from './SeasonContext.js'
import {seasonProfile,hasSnowCover} from './seasonPalette.js'
import {spaLight,spaSnapshot,subscribeSpa} from './forestSpaState.js'
import BathPlantings from './BathPlantings.jsx'
import ForestSpaWater,{SpaSteam} from './ForestSpaWater.jsx'
import {SpaPlaque} from './SpaPlaque.jsx'

const rim='#e1d7c4'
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
 useFrame(({clock:time})=>{clock.t.value=time.elapsedTime})
 return <group position={[0,0,1.85]}>
  <mesh position={[0,.799,-.271]} rotation={[.599,0,0]}><planeGeometry args={[.82,1.643]}/>
   <shaderMaterial transparent depthWrite={false} side={2} uniforms={clock}
    vertexShader="varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}"
    fragmentShader="varying vec2 v;uniform float t;void main(){float a=sin(v.x*63.+2.*sin(v.y*4.+t*3.));float f=sin(v.y*35.+14.*t+v.x*9.);gl_FragColor=vec4(.82,.95,.92,.55+.15*a+.08*f);}"/>
  </mesh>
  <mesh position={[0,.16,-.73]} scale={[.38,.068,.22]}><sphereGeometry args={[1,12,6]}/><meshBasicMaterial color="#eafaf4" transparent opacity={.63}/></mesh>
 </group>
}
function Petals({pool,color}){
 const petals=useRef()
 useFrame(({clock})=>{if(petals.current)petals.current.rotation.y=.08*clock.elapsedTime})
 return <group ref={petals} position={[0,.15,0]}>
  {Array.from({length:17},(_,i)=>{const a=i*2.4,r=.21+i%6*.085
   return <mesh key={i} position={[Math.sin(a)*pool.rx*r,.004*Math.cos(a),Math.cos(a)*pool.rz*r]} rotation={[-Math.PI/2,0,a]} scale={[.056,.034,1]}>
    <circleGeometry args={[1,7]}/><meshBasicMaterial color={color} side={2}/>
   </mesh>})}
 </group>
}
export function StoneBath({pool,time}){
 const {rx,rz,x,z,stone=rim,barrier:[l,r,n,s]}=pool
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
  <StaticBatch revision="indoor">
   {[-1,1].map(side=><group key={side} position={[side*(rx-.14),.05,rz-.21]}>
    <mesh scale={[.42,.26,.32]}><dodecahedronGeometry args={[1,1]}/><meshStandardMaterial color={'#827f71'}/></mesh>
    <Fern position={[0,.13,0]} color="#496c58"/>
   </group>)}
   {[-1,1].map(side=><Fern key={side} position={[side*1.9,.06,-2.02]} color="#93aa69"/>)}
  </StaticBatch>
  <group position={[-x,-H,-z]}><ForestSpaWater pool={pool} time={time}/></group>
 </group>
}

function gardenFloor(){
 const [left,right,top,bottom]=BATH_GARDEN
 const floor=new Shape([new Vector2(left,-top),new Vector2(right,-top),new Vector2(right,-bottom),new Vector2(left,-bottom)])
 for(const {x,z,outline} of GARDEN_BATHS){
  floor.holes.push(new Path(outline.map(([u,v])=>new Vector2(x+u,-z-v))))
 }
 return floor
}
export default function SpaBathGarden({time,weather}){
 const season=useContext(SeasonContext),snow=hasSnowCover(season,weather),profile=seasonProfile(season)
 const settings=useSyncExternalStore(subscribeSpa,spaSnapshot),night=['night','evening'].includes(time)
 const floor=useMemo(gardenFloor,[])
 return <group name="Hidden forest pools">
  <mesh position={[0,H,0]} rotation={[-Math.PI/2,0,0]}>
   <shapeGeometry args={[floor]}/><meshStandardMaterial color={snow?'#e4e9e7':weather==='rain'?'#7c805f':'#959769'}/>
  </mesh>
  <StaticBatch revision={season+weather}>
   {[[1,53,38,16],[41,53,20,16],[-5,36,20,18]].map(([x,z,w,d])=><mesh key={x} position={[x,H-.04,z]} rotation={[-Math.PI/2,0,0]}>
    <planeGeometry args={[w,d]}/><meshStandardMaterial color={snow?'#e4e9e7':profile.grass}/>
   </mesh>)}
   {[-1,1].map(side=><group key={side}>
    {Array.from({length:11},(_,i)=><mesh key={i} position={[side<0?-1.4:34,H+1.2,25+i*2.53]} scale={[3.9,2.6+Math.sin(i*.82)*1.46,3.71]}>
     <icosahedronGeometry args={[1,1]}/><meshStandardMaterial color={snow?'#bbcecf':i%2?'#698269':'#456858'}/>
    </mesh>)}
   </group>)}
   {Array.from({length:19},(_,i)=>i>=12&&i<=14?null:<mesh key={i} position={[-3+i*2.14,H+.82,48.8+Math.sin(i)*.9]} scale={[3.4,2.9+Math.sin(i*.69)*1.15,2.5]}>
    <icosahedronGeometry args={[1,1]}/><meshStandardMaterial color={snow?'#cadcd8':i%3?'#4f6f56':profile.leaf}/>
   </mesh>)}
  </StaticBatch>
  {GARDEN_BATHS.map((b,i)=><group key={b.id} name={b.name}>
   <group name={b.name+' 출구 수건장'} position={[b.x-1.34,H,b.z-b.rz-.69]} rotation={[0,(i-2)*.17,0]}>
    {[.14,.78,1.32].map(y=><mesh key={y} position={[0,y,0]}><boxGeometry args={[.86,.055,.38]}/><meshStandardMaterial color="#644838"/></mesh>)}
    {[-.38,.38].map(x=><mesh key={x} position={[x,.69,0]}><boxGeometry args={[.06,1.23,.35]}/><meshStandardMaterial color="#856244"/></mesh>)}
    {[-.2,0,.2].map(x=><mesh key={x} position={[x,.93,0]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[.095,.095,.33,12]}/><meshStandardMaterial color={x?b.light:'#fff5df'}/></mesh>)}
    <mesh position={[0,1.49,0]}><octahedronGeometry args={[.16]}/><meshStandardMaterial color={b.light} emissive={b.light} emissiveIntensity={night?.52:.15}/></mesh>
   </group>
   <ForestSpaWater pool={b} time={time}/>
   <group position={[b.x,H,b.z]}>
    <BathPlantings id={b.id}/>
    {b.id==='brook'&&<><Waterfall/><SpaSteam position={[0,.16,1.13]} width={.94} depth={.48} amount={.4}/></>}
    {!settings.lightEffects&&settings.effects>0&&b.id==='herb'&&<Petals pool={b} color="#53904c"/>}
    {!settings.lightEffects&&settings.effects>0&&(b.id==='bloom'||b.id==='brook'&&['spring','autumn'].includes(season))&&
     <Petals pool={b} color={season==='autumn'?'#ce783b':'#fff0f1'}/>}
    <SpaPlaque text={b.name} position={[-1.37,.539,-b.rz-.71]} rotation={[0,Math.PI,0]} width={1.04} station={b.id}/>
    {night&&!settings.lightEffects&&<pointLight position={[1.32,.83,-b.rz-.65]} color={b.light} intensity={spaLight(time,'deck',settings)*2.1} distance={5.7}/>}
   </group>
  </group>)}
 </group>
}
