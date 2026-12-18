import React,{useMemo,useRef,useContext,useEffect,useSyncExternalStore} from 'react'
import {useFrame} from '@react-three/fiber'
import * as THREE from 'three'
import ForestTrees from './ForestTrees.jsx'
import NaturalRocks from './NaturalRocks.jsx'
import {SeasonContext} from './SeasonContext.js'
import {groundColor,hasSnowCover,seasonProfile} from './seasonPalette.js'
import {natureMood} from './natureMood.js'
import {BASEMENT_HEIGHT as H} from './basementLayout.js'
import {spaSnapshot,subscribeSpa} from './forestSpaState.js'
import {ambientUpdateDue} from './ambientUpdates.js'
const trees=Array.from({length:38},(_,i)=>{const row=Math.floor(i/10),x=29+row*7+(i%3)*1.2,z=-10+(i%10)*5.2+Math.sin(i*9)*1.4;return [x,H,z,.8+(i%5)*.14]})
const rocks=Array.from({length:17},(_,i)=>({position:[29+(i%3)*1.4,H+.12,-5+i*2.3],scale:[.45+(i%3)*.23,.3,.6],seed:i+70,moss:true}))
function SpaWeather({weather,season,effects,light}){
 const ref=useRef(),last=useRef(null),data=useMemo(()=>new Float32Array((light?26:100)*3),[light]),falling=['rain','snow'].includes(weather),petal=['spring','autumn'].includes(season)
 useFrame(({clock})=>{if(!ref.current||(light&&last.current!==null&&clock.elapsedTime-last.current<.084)||!ambientUpdateDue(ref.current,clock.elapsedTime,last.current))return;last.current=clock.elapsedTime;const a=ref.current.geometry.attributes.position;for(let i=0;i<a.count;i++){const garden=i%2===0,x=garden?6+(i*2.37)%21:28+(i*3.17)%18,z=garden?21+(i*1.63)%24:-6+(i*1.73)%39,t=(clock.elapsedTime*(weather==='rain'?1.8:.23)+i*.19)%1;a.setXYZ(i,x+Math.sin(t*4+i)*.2,H+.1+(1-t)*5,z)}a.needsUpdate=true})
 if(!falling&&!petal)return null
 return <points ref={ref} frustumCulled={false} userData={{noCameraCollision:true}}><bufferGeometry><bufferAttribute attach="attributes-position" args={[data,3]}/></bufferGeometry><pointsMaterial color={weather==='rain'?'#b7d1d8':weather==='snow'?'#f4f5ee':season==='spring'?'#ecc6d3':'#c9994e'} size={weather==='rain'?.055:weather==='snow'?.09:.07} transparent opacity={effects*.75} depthWrite={false}/></points>
}
export default function ForestSpaLandscape({time,weather}){
 const season=useContext(SeasonContext),settings=useSyncExternalStore(subscribeSpa,spaSnapshot),m=natureMood(time,weather,season),snow=hasSnowCover(season,weather),palette=seasonProfile(season)
 const sky=useMemo(()=>{const c=document.createElement('canvas');c.width=16;c.height=512;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,512);g.addColorStop(0,m.sky);g.addColorStop(1,m.horizon);x.fillStyle=g;x.fillRect(0,0,16,512);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t},[m.sky,m.horizon]);useEffect(()=>()=>sky.dispose(),[sky])
 return <group name="Layered woodland spa panorama" userData={{noCameraCollision:true}}>
 <mesh position={[68,H+18,13]} rotation={[0,-Math.PI/2,0]}><planeGeometry args={[105,58]}/><meshBasicMaterial map={sky} fog={false} side={2}/></mesh>
 {[0,1,2].map(row=><group key={row}>{Array.from({length:7},(_,i)=><mesh key={i} position={[61-row*7,H+3+row*.5,-22+i*13]} scale={[7,7+Math.sin(i*4)*3,12]}><sphereGeometry args={[1,14,10]}/><meshStandardMaterial color={row===0?m.far:row===1?m.mid:m.near} roughness={1}/></mesh>)}</group>)}
 <mesh position={[43,H-.04,14]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[34,65]}/><meshStandardMaterial color={groundColor(season,weather)} roughness={1}/></mesh>
 <ForestTrees positions={trees} weather={weather}/><NaturalRocks rocks={rocks}/>
 {Array.from({length:28},(_,i)=><mesh key={i} position={[28.9+i%4*1.3,H+.35,-4+Math.floor(i/4)*5.7]} scale={[.65,.45,.7]}><icosahedronGeometry args={[1,1]}/><meshStandardMaterial color={snow?'#e7ece6':i%3===0&&season==='spring'?palette.flower:palette.grass}/></mesh>)}
 {/* Small curved gravel walk stays inside the original terrace footprint. */}
 {Array.from({length:25},(_,i)=>{const t=i/24;return <mesh key={i} position={[11+15*t,H+.045,21.2+Math.sin(t*Math.PI)*4.4]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[.55,12]}/><meshStandardMaterial color={snow?'#e1e7dd':'#b7aa91'} roughness={1}/></mesh>})}
 {Array.from({length:22},(_,i)=>{const x=11+i*.7,z=26.2;if(x>17.3&&x<20.7)return null;return <group key={i} position={[x,H+.08,z]}><mesh scale={[.17,.11,.12]}><dodecahedronGeometry args={[1,0]}/><meshStandardMaterial color={snow?'#ebeee6':'#8a8c70'}/></mesh>{season==='spring'&&<mesh position={[0,.12,0]}><sphereGeometry args={[.06,7,5]}/><meshStandardMaterial color="#e9c4d2"/></mesh>}{season==='autumn'&&<mesh position={[.18,-.02,0]} rotation={[-Math.PI/2,0,.5]}><circleGeometry args={[.11,5]}/><meshStandardMaterial color="#be8f45"/></mesh>}</group>})}
 {weather==='fog'&&!settings.lightEffects&&[34,42,52].map((x,i)=><mesh key={x} position={[x,H+5,14]} rotation={[0,-Math.PI/2,0]}><planeGeometry args={[65,19]}/><meshBasicMaterial color={m.fog} transparent opacity={.16+i*.06} depthWrite={false} side={2}/></mesh>)}
 {weather==='rain'&&[12,16,21,26].map((x,i)=><mesh key={x} position={[x,H+.05,21.4+i%2*3]} rotation={[-Math.PI/2,0,0]} scale={[.8,.32,1]}><circleGeometry args={[1,24]}/><meshStandardMaterial color="#a1b4ad" transparent opacity={.38} roughness={.08} metalness={.3} depthWrite={false}/></mesh>)}
 {settings.effects>0&&<SpaWeather weather={weather} season={season} effects={settings.effects} light={settings.lightEffects}/>}
 </group>
}
