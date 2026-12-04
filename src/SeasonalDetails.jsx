import React,{useContext,useMemo,useRef,useLayoutEffect} from 'react'
import {useFrame} from '@react-three/fiber'
import * as THREE from 'three'
import {SeasonContext} from './SeasonContext.js'
import {seasonProfile,hasSnowCover} from './seasonPalette.js'
import {seasonalParticle,seasonalGroundScatter,PUDDLES} from './seasonalDetailsLayout.js'
import {ambientUpdateDue} from './ambientUpdates.js'
import {cafeX,cafeZ,CAFE_SCALE} from './cafeExpansion.js'
import {BOOK_TABLE} from './readingLoungeLayout.js'
import {SoftPad} from './CafeSoftSeat.jsx'
import StaticBatch from './StaticBatch.jsx'

const noHit={noBatch:true,noCameraCollision:true}
const Box=({p,s,c})=><mesh position={p} castShadow receiveShadow><boxGeometry args={s}/><meshStandardMaterial color={c} roughness={.9}/></mesh>
const Ball=({p,s,c})=><mesh position={p} scale={s} castShadow><sphereGeometry args={[1,8,6]}/><meshStandardMaterial color={c} roughness={.8}/></mesh>

function SeasonalFall({season,weather}){
 const falling=useRef(),ground=useRef(),last=useRef(null),dummy=useMemo(()=>new THREE.Object3D(),[])
 useLayoutEffect(()=>{for(let i=0;i<140;i++){dummy.position.set(...seasonalGroundScatter(i));dummy.rotation.set(-Math.PI/2,0,i*2.4);dummy.scale.set(.065+(i%3)*.018,.11,1);dummy.updateMatrix();ground.current.setMatrixAt(i,dummy.matrix)}ground.current.instanceMatrix.needsUpdate=true;ground.current.computeBoundingSphere()},[season,dummy])
 useFrame(({clock})=>{if(!ambientUpdateDue(falling.current,clock.elapsedTime,last.current))return;last.current=clock.elapsedTime;for(let i=0;i<72;i++){const p=seasonalParticle(i,clock.elapsedTime,season,weather);dummy.position.set(p.x,p.y,p.z);dummy.rotation.set(...p.rotation);dummy.scale.set(season==='spring'?.07:.09,.12,1);dummy.updateMatrix();falling.current.setMatrixAt(i,dummy.matrix)}falling.current.instanceMatrix.needsUpdate=true})
 const color=season==='spring'?'#f4c8d7':'#c9893f'
 return <group name="seasonal-petals-and-leaves" userData={noHit}><instancedMesh ref={falling} args={[null,null,72]} frustumCulled={false}><circleGeometry args={[1,season==='spring'?7:5]}/><meshStandardMaterial color={color} side={THREE.DoubleSide} roughness={1}/></instancedMesh><instancedMesh ref={ground} args={[null,null,140]}><circleGeometry args={[1,7]}/><meshStandardMaterial color={color} side={THREE.DoubleSide} transparent opacity={.7} depthWrite={false}/></instancedMesh></group>
}
function RainEaves(){
 const ref=useRef(),last=useRef(null),dummy=useMemo(()=>new THREE.Object3D(),[])
 useFrame(({clock})=>{if(!ambientUpdateDue(ref.current,clock.elapsedTime,last.current))return;last.current=clock.elapsedTime;for(let i=0;i<34;i++){const phase=(clock.elapsedTime*.6+i*.618)%1;dummy.position.set(-9+i*.55,5.2-phase*4.9,12.5);dummy.scale.set(.012,.085,.012);dummy.updateMatrix();ref.current.setMatrixAt(i,dummy.matrix)}ref.current.instanceMatrix.needsUpdate=true})
 return <instancedMesh name="porch-rain-drops" ref={ref} args={[null,null,34]} frustumCulled={false} userData={noHit}><sphereGeometry args={[1,5,4]}/><meshBasicMaterial color="#bacfdb" transparent opacity={.55} depthWrite={false}/></instancedMesh>
}
export function SeasonalOutdoors({weather,time}){
 const season=useContext(SeasonContext),snow=hasSnowCover(season,weather)
 return <group name={'season-outdoors-'+season} userData={noHit}>
  {['spring','autumn'].includes(season)&&weather!=='snow'&&<SeasonalFall key={season} season={season} weather={weather}/>}
  {weather==='rain'&&<><RainEaves/>{PUDDLES.map(([x,y,z,w,d],i)=><mesh name="garden-puddle" key={i} position={[x,y,z]} rotation={[-Math.PI/2,0,i*.7]} scale={[w,d,1]}><circleGeometry args={[1,28]}/><meshPhysicalMaterial color={time==='evening'?'#667b85':'#9fb9bb'} metalness={.3} roughness={.1} clearcoat={1} transparent opacity={.52} depthWrite={false}/></mesh>)}</>}
  {snow&&<StaticBatch revision={season+weather}><group name="garden-rail-snow"><Box p={[6.8,1.055,13]} s={[.16,.055,8.15]} c="#edf2ef"/><Box p={[10.15,1.055,17.1]} s={[6.6,.055,.17]} c="#edf2ef"/></group></StaticBatch>}
 </group>
}
function Bouquet({season,kind='flowers'}){
 const profile=seasonProfile(season),winter=season==='winter'
 return <group name={'seasonal-'+kind}><mesh position={[0,.13,0]}><cylinderGeometry args={[.12,.08,.26,12]}/><meshStandardMaterial color={winter?'#ac534b':'#d3be9d'} roughness={.75}/></mesh>
 {Array.from({length:kind==='sprout'?2:5},(_,i)=><group key={i} rotation={[0,i*2.4,(i-2)*.12]}><Box p={[0,.38,0]} s={[.014,.4,.014]} c="#738d53"/>{winter?<Ball p={[.07,.47,0]} s={[.12,.045,.055]} c="#477755"/>:<><Ball p={[.05,.35,0]} s={[.11,.04,.055]} c={profile.leaf}/><Ball p={[0,.6+(i%2)*.06,0]} s={kind==='sprout'?[.1,.045,.065]:[.085,.07,.07]} c={kind==='sprout'?profile.leaf:profile.flower}/></>}</group>)}
 {winter&&[-1,1].map(a=><Ball key={a} p={[a*.1,.42,.04]} s={[.045,.045,.045]} c="#d36254"/>)}
 </group>
}
function Steam({position}){
 const ref=useRef(),last=useRef(null)
 useFrame(({clock})=>{if(!ambientUpdateDue(ref.current,clock.elapsedTime,last.current))return;last.current=clock.elapsedTime;ref.current.children.forEach((p,i)=>{const t=(clock.elapsedTime*.25+i*.19)%1;p.position.set(Math.sin(t*7+i)*.035,.15+t*.43,0);p.scale.set(.03+t*.04,.06+t*.07,.03);p.material.opacity=(1-t)*.22})})
 return <group name="warm-cup-steam" position={position} ref={ref} userData={noHit}>{[0,1,2,3].map(i=><mesh key={i}><sphereGeometry args={[1,6,4]}/><meshBasicMaterial color="#f2eee3" transparent opacity={.2} depthWrite={false}/></mesh>)}</group>
}
function Tea({season}){const cold=season==='summer';return <group name={cold?'summer-lemon-water':'seasonal-warm-tea'}><mesh position={[0,.09,0]}><cylinderGeometry args={[.09,.075,.18,14]}/><meshPhysicalMaterial color={cold?'#b4dbdf':'#e2c8a1'} transparent={cold} opacity={cold?.55:1} roughness={cold?.14:.5}/></mesh><mesh position={[0,.182,0]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[.075,16]}/><meshStandardMaterial color={cold?'#c4d7aa':'#a37b42'}/></mesh>{cold&&<mesh position={[.025,.19,0]} rotation={[-Math.PI/2,0,.3]}><circleGeometry args={[.044,12]}/><meshStandardMaterial color="#edcf6b"/></mesh>}{['autumn','winter'].includes(season)&&<Steam position={[0,0,0]}/>}</group>}
function TableAccent({position,season,kind='flowers',cup=true,scale=1}){return <group position={position} scale={scale} userData={noHit}><Bouquet season={season} kind={kind}/>{cup&&<group position={[.32,0,.06]}><Tea season={season}/></group>}{season==='autumn'&&<><Ball p={[-.23,.11,0]} s={[.13,.1,.12]} c="#cc8242"/><Box p={[-.23,.23,0]} s={[.025,.065,.025]} c="#67724b"/>{[-1,1].map(a=><Ball key={a} p={[a*.18,.025,.18]} s={[.09,.013,.045]} c={a<0?'#b05c3f':'#c6a04c'}/>)}</>}{season==='winter'&&<mesh position={[-.25,.27,0]}><coneGeometry args={[.15,.5,9]}/><meshStandardMaterial color="#47745c"/></mesh>}</group>}
function DappledLight({position,season,time,weather,size}){
 const ref=useRef(),last=useRef(null),uniforms=useMemo(()=>({clock:{value:0},color:{value:new THREE.Color(season==='autumn'?'#efb965':season==='winter'?'#c7def0':'#fff1c6')},opacity:{value:season==='summer'?.22:.14}}),[season])
 useFrame(({clock})=>{if(!ambientUpdateDue(ref.current,clock.elapsedTime,last.current))return;last.current=clock.elapsedTime;ref.current.material.uniforms.clock.value=clock.elapsedTime})
 if(weather!=='sunny'||['night','evening'].includes(time))return null
 return <mesh name="seasonal-window-light" ref={ref} position={position} rotation={[-Math.PI/2,0,0]} userData={noHit}><planeGeometry args={size}/><shaderMaterial transparent depthWrite={false} uniforms={uniforms} vertexShader="varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}" fragmentShader="varying vec2 v;uniform float clock,opacity;uniform vec3 color;void main(){vec2 p=v*vec2(9.,7.)+vec2(sin(clock*.18)*.14,cos(clock*.21)*.1);float leaf=smoothstep(.15,.45,length(fract(p)-.5));float edge=smoothstep(0.,.12,v.x)*smoothstep(0.,.12,1.-v.x)*smoothstep(0.,.14,v.y)*smoothstep(0.,.14,1.-v.y);gl_FragColor=vec4(color,opacity*leaf*edge);}"/></mesh>
}
export function SeasonalInteriors({weather,time,zone,studyOpen}){
 const season=useContext(SeasonContext),cozy=['autumn','winter'].includes(season)
 return <group name={'season-interiors-'+season} userData={noHit}>
  <TableAccent position={[-17,1.325,6.45]} season={season}/>
  <TableAccent position={[cafeX(-17.48)-.04,.704,cafeZ(28.7)-.12]} scale={.5} season={season} kind={season==='spring'?'sprout':'flowers'}/>
  <TableAccent position={[BOOK_TABLE.x+BOOK_TABLE.width/2-.27,7.76,BOOK_TABLE.depth/2-.2]} scale={.55} season={season} cup={false}/>
  <group visible={zone==='실내 온실'}><TableAccent position={[6.05,7.955,-15.4]} scale={.48} season={season} cup={false}/></group>
  <group visible={['숲 온천','지하 숲 라운지'].includes(zone)}><TableAccent position={[16.35,-4.085,2.04]} scale={.35} season={season} kind="sprout" cup={false}/></group>
  {cozy&&<group name="seasonal-thick-throws" position={[cafeX(-18.5),0,cafeZ(28.7)]} rotation={[0,Math.PI/2,0]} scale={[CAFE_SCALE,1,CAFE_SCALE]}><SoftPad p={[-.49,season==='winter'?.935:.915,.02]} s={[.20,season==='winter'?.12:.08,.62]} c={season==='winter'?'#9b534d':'#a48659'} fabric="knit"/></group>}
  {season==='summer'&&<group name="summer-vacation-reading" position={[cafeX(-17.48)-.08,.724,cafeZ(26.2)-.18]}><Box p={[0,0,0]} s={[.18,.04,.14]} c="#83a5b2"/>{[-1,0,1].map(i=><Box key={i} p={[i*.05,.022,0]} s={[.016,.004,.14]} c="#f6deaa"/>)}</group>}
  <DappledLight position={[-16,.041,4.4]} size={[4.5,3.8]} season={season} time={time} weather={weather}/>
  {studyOpen&&<DappledLight position={[-4.7,.075,-23.4]} size={[3,5]} season={season} time={time} weather={weather}/>}
 </group>
}
