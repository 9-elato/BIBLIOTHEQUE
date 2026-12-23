import React,{useMemo,useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import {BackSide,Color} from 'three'
import {Ball,Post,Ring} from './Workshop.jsx'
import {SKY_LEVEL} from './atlas.js'
import {natureMood} from '../natureMood.js'
import VoyageNature from '../VoyageNature.jsx'
import StaticBatch from '../StaticBatch.jsx'

const palettes={
 morning:['#567bad','#f1cfaf'],noon:['#477eb0','#e6ecf4'],
 evening:['#343466','#f4a886'],night:['#0b1034','#495778']
}
export function Stars({radius=45,count=680,galaxy=false}){
 const root=useRef()
 const vertices=useMemo(()=>Float32Array.from(Array.from({length:count},(_,i)=>{
  const a=i*2.3999,h=Math.sin(i*35.163),r=radius*Math.sqrt(1-h*h)
  if(galaxy){
   const d=radius*(i/count),t=d*.37+i%3*2.094+.35*Math.sin(i*21)
   return [d*Math.cos(t),h*(.58+d*.038),d*Math.sin(t)]
  }
  return [r*Math.cos(a),radius*h,r*Math.sin(a)]
 }).flat()),[radius,count,galaxy])
 useFrame((_,dt)=>{root.current.rotation.y+=dt*(galaxy?.026:.004)})
 return <points ref={root} userData={{noCameraCollision:true}}><bufferGeometry><bufferAttribute attach="attributes-position" args={[vertices,3]}/></bufferGeometry><pointsMaterial size={galaxy?.095:.132} color={galaxy?'#c2b6ff':'#ffedc7'} fog={false} transparent opacity={.87} depthWrite={false}/></points>
}
export function Falling({weather,p=[0,0,0],span=[18,12,18]}){
 const points=useRef(),rain=weather==='rain'
 const data=useMemo(()=>Float32Array.from({length:660},(_,i)=>.495*Math.sin(i*4721.543+Math.cos(88*i)*24)),[])
 useFrame(({clock})=>{
  if(!points.current)return
  const a=points.current.geometry.attributes.position
  for(let i=0;i<a.count;i++)a.setY(i,1-((clock.elapsedTime*(rain?.86:.08)*(1+i%6*.07)+i*.778)%1))
  a.needsUpdate=true
 })
 if(!rain&&weather!=='snow')return null
 return <points position={p} scale={span} ref={points} frustumCulled={false}><bufferGeometry><bufferAttribute attach="attributes-position" args={[data,3]}/></bufferGeometry><pointsMaterial color={rain?'#a9cdea':'#fffdfa'} size={rain?.053:.105} transparent opacity={.85} depthWrite={false}/></points>
}
export function Planet({id,p,r=2}){
 const moon=id==='rings',mars=id==='luna',root=useRef()
 useFrame((_,dt)=>root.current.rotation.y+=dt*.072)
 return <group position={p} scale={r} rotation={[.1,0,-.26]}><group ref={root}>
 <Ball r={1} c={moon?'#d7d3ca':mars?'#d4784e':'#57424a'}/>
 {id==='storm'?[.98,1.04,1.1].map(a=><Ring key={a} rot={[.24,0,0]} r={a} w={.013} c="#f8ba6f" m="lit"/>):
 Array.from({length:22},(_,i)=><group key={i} rotation={[i*1.86,i*2.41,0]}><Ball p={[0,0,.974]} r={.046+(i%4)*.037} s={[moon?1:1.5,1,.2]} c={moon?'#9496a5':'#a44f39'}/></group>)}
 {mars&&<Ball p={[0,.955,0]} r={.31} s={[1,.21,1]} c="#f8dfca"/>}
 </group></group>
}
function CloudBanks({sea,time,weather}){
 const tint=time==='night'?'#37405d':time==='evening'?'#efae8d':weather==='rain'?'#8b9caf':time==='morning'?'#fce3d0':'#fffbf6'
 const banks=useMemo(()=>[0,1].map(layer=>{
  const bottom=layer===1&&!sea
  return Array.from({length:bottom?24:sea?6:11},(_,i)=>{
   const a=i*2.4+layer*1.21,d=bottom?10+i%5*4:sea?46+i%3*7:32+i%4*3
   const size=1.14+(i%3)*.49
   return [d*Math.sin(a),bottom?-6.73+1.48*Math.sin(i):sea?7.7+i%4*2.7:6.8+i%5*1.81,d*Math.cos(a),a+.34,[size,bottom?.92:sea?.83:1.4,size]]
  })
 }),[sea])
 return <>{banks.map((plants,i)=><VoyageNature key={i} model={i?'TradeWind':'Cumulus'} plants={plants} tint={tint} sky/>)}</>
}
export default function Sky({realm,time,weather,season,space,storm,inside}){
 const sky=useRef(),sea=realm==='cuba'
 useFrame(({camera})=>{
  if(sea&&camera&&sky.current)sky.current.position.set(camera.position.x,SKY_LEVEL,camera.position.z)
 })
 const m=natureMood(time,weather,season),clouds=useRef(),night=time==='night',mist=weather==='fog'
 const [zenith,horizon]=palettes[time]||palettes.noon
 const cosmicHorizon=({morning:'#403468',noon:'#20406b',evening:'#4e2c53',night:'#080e28'})[time]||'#080e28'
 const mars=realm==='luna',erid=realm==='storm'
 const base=sea&&night?'#141f38':sea&&time==='evening'?'#ffb17b':erid?'#483844':mars?(night?'#553343':'#e5a374'):space?(mist?'#494969':weather==='cloudy'?'#262b46':cosmicHorizon):storm?'#304359':weather==='sunny'?horizon:m.horizon
 const uniforms=useMemo(()=>({top:{value:new Color(erid?'#201822':mars&&!night?'#9e5f51':space?'#060620':weather==='sunny'?zenith:m.sky)},bottom:{value:new Color(base)}}),[base,zenith,space,weather,m.sky,mars,erid,night])
 useFrame((_,dt)=>{if(clouds.current)clouds.current.rotation.y+=dt*(storm?.05:.009)})
 return <>
 <color attach="background" args={[base]}/>
 <fog attach="fog" args={[base,erid?6:mist?4:space?14:11,erid?33:mist?31:sea?102:space?78:55]}/>
 <hemisphereLight args={[night?'#d2d4ff':'#fff0e0','#78697b',night?1.03:1.7]}/>
 <directionalLight position={[7,44,6]} color={m.sun} intensity={night?.81:1.7}/>
 <group ref={sky} position={[0,SKY_LEVEL,0]} userData={{noCameraCollision:true}}>
 <mesh><sphereGeometry args={[sea?132:74,40,28]}/><shaderMaterial side={BackSide} depthWrite={false} uniforms={uniforms}
 vertexShader="varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}"
 fragmentShader={`uniform vec3 top,bottom;varying vec3 v;void main(){
 float band=exp(-3.*abs(v.y-.32*v.x-.13));
 gl_FragColor=vec4(mix(bottom,top,smoothstep(-.12,.76,v.y))+vec3(.035,.019,.055)*band,1.);
 #include <colorspace_fragment>
 }`}/></mesh>
 {!erid&&(!mars||night)&&(space||night&&sea||m.evening&&weather==='sunny')&&<><Stars/><group position={[0,-6,0]} rotation={[.45,0,.21]}><Stars galaxy count={1400}/></group></>}
 {!space&&<>
 <Ball p={[-17,sea&&time==='evening'?4:17,-34]} r={night?2.58:3.2} c={night?'#fff2d0':'#ffdfad'} m="lit"/>
 <group ref={clouds}>
  <CloudBanks sea={sea} time={time} weather={weather}/>
  {!sea&&<StaticBatch revision={realm}>
   {Array.from({length:42},(_,i)=><group key={i} rotation={[0,i*2.4,0]}>
    <Post p={[0,-19,18+i%5*5]} h={24+i%6*2.54} b={10} r={.8} c={storm?'#294855':'#436258'} n={7}/>
   </group>)}
  </StaticBatch>}
 </group></>}
 {realm==='hab'||realm==='city'?null:inside?[-1,1].map(k=><Falling key={k} p={[0,0,k*(space?11:8)]} span={[17,11,2]} weather={weather}/>) :realm==='paris'?<Falling p={[0,0,0]} span={[8,16,42]} weather={weather}/>:<Falling weather={weather}/>}
 </group></>
}
