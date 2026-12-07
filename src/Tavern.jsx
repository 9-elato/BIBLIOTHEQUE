import React,{useMemo,useRef} from 'react'
import * as THREE from 'three'
import {useFrame} from '@react-three/fiber'
import {Box,Ball,Tube} from './AlleyPrimitives.jsx'
import {Sign} from './AlleySigns.jsx'
import {SeasonalShopDisplay} from './AlleyShopDetails.jsx'
import {interiorShell,SHOP_FLOOR_TOP} from './alleyInteriorLayout.js'
import {TavernGate,TavernDoor} from './TavernGate.jsx'
import TavernFixtures,{Candle,TavernFire} from './TavernFixtures.jsx'
import {canReachEvent} from './interactionReach.js'
import {hasSnowCover} from './seasonPalette.js'
import StaticBatch from './StaticBatch.jsx'
import useTavernAudio from './useTavernAudio.js'

function arch(path,x,width,bottom,spring){const r=width/2;path.moveTo(x-r,bottom);path.lineTo(x+r,bottom);path.lineTo(x+r,spring);path.absarc(x,spring,r,0,Math.PI,false);path.closePath();return path}
function Facade({height}){const shape=useMemo(()=>{const s=new THREE.Shape();s.moveTo(-6,0);s.lineTo(6,0);s.lineTo(6,height);s.lineTo(0,height+.85);s.lineTo(-6,height);s.closePath();const door=new THREE.Path();door.moveTo(-1.5,0);door.lineTo(-1.5,3.05);door.lineTo(1.5,3.05);door.lineTo(1.5,0);door.closePath();s.holes.push(door);for(const x of [-3.7,3.7])s.holes.push(arch(new THREE.Path(),x,1.25,.7,2.32));return s},[height])
 return <group name="tavern-red-brick-facade"><mesh position={[0,0,4.89]}><extrudeGeometry args={[shape,{depth:.22,bevelEnabled:false,curveSegments:18}]}/><meshStandardMaterial color="#4e362c" roughness={.98}/></mesh>
 {Array.from({length:Math.floor(height/.265)*20},(_,i)=>{const row=Math.floor(i/20),x=(i%20-9.5)*.59+(row%2?.14:0),y=(row+.5)*.265;if(Math.abs(x)>5.85||y<3.15&&Math.abs(x)<1.82||[-3.7,3.7].some(a=>Math.abs(x-a)<.98&&y>.43&&y<3.12))return null;return <Box key={i} p={[x,y,5.12]} s={[.55,.235,.06]} c={['#684032','#754737','#643c30','#80503a'][i%4]} finish="plaster"/>})}
 {[-3.7,3.7].map(x=><group key={x} name="tavern-narrow-arched-window">
  <mesh position={[0,0,5]}><shapeGeometry args={[arch(new THREE.Shape(),x,1.25,.7,2.32),18]}/><meshPhysicalMaterial color="#a48658" transparent opacity={.13} roughness={.28} depthWrite={false} side={THREE.DoubleSide}/></mesh>
  {[-1,1].map(a=><Box key={a} p={[x+a*.67,1.51,5.17]} s={[.1,1.68,.22]} c="#30251f"/>)}<Box p={[x,.66,5.18]} s={[1.55,.12,.32]} c="#8c765b"/>
  {Array.from({length:11},(_,i)=>{const a=i*Math.PI/10;return <Box key={i} p={[x+Math.cos(a)*.68,2.32+Math.sin(a)*.68,5.17]} rot={[0,0,a-Math.PI/2]} s={[.22,.12,.25]} c="#91684b" finish="plaster"/>})}
  <Box p={[x,1.82,5.14]} s={[.045,2.2,.06]} c="#2e2922"/><Box p={[x,1.75,5.14]} s={[1.2,.045,.06]} c="#2e2922"/>
 </group>)}
 </group>}
function Lantern({position}){return <group position={position}><Box p={[0,.32,-.13]} s={[.055,.28,.4]} c="#352e25"/><Box s={[.23,.36,.23]} c="#caa366" glow="#efb75d"/>{[-1,1].map(a=><Box key={a} p={[a*.14,0,0]} s={[.035,.43,.28]} c="#39332a"/>)}{[-1,1].map(a=><Box key={a} p={[0,a*.22,0]} s={[.34,.06,.34]} c="#3d352b"/>)}</group>}
export function TavernExterior({shop:s,time,season,weather,onOpen}){
 const snow=hasSnowCover(season,weather),open=e=>{e.stopPropagation();if(canReachEvent(e))onOpen?.('alley-'+s.id)}
 return <group name={'alley-shop-'+s.id} position={[s.x,0,s.z]} rotation={[0,s.turn,0]}>
 <StaticBatch revision={season+weather}>
  <Box p={[0,-.09,0]} s={[12,.18,10]} c="#63452e"/><Facade height={s.height}/>
  {[-1,1].map(a=><Box key={a} p={[a*6,s.height/2,0]} s={[.22,s.height,10]} c="#634031" finish="plaster"/>)}
  {[-1,1].map(a=><Box key={'rear'+a} p={[a*3.75,s.height/2,-5]} s={[4.5,s.height,.22]} c="#634031" finish="plaster"/>)}<Box p={[0,(s.height+3.2)/2,-5]} s={[3,s.height-3.2,.22]} c="#634031"/>
  {[-1,1].map(a=><Box key={'roof'+a} p={[a*3,s.height+.425,0]} s={[6.35,.17,10.6]} rot={[0,0,-a*Math.atan2(.85,6)]} c={snow?'#e0e5dc':'#38322e'}/>)}<Box p={[0,s.height+.92,0]} s={[.24,.15,10.65]} c="#332e2a"/>
  <Box p={[4.3,s.height+.92,-2.2]} s={[.72,1.35,.72]} c="#724532" finish="plaster"/><Box p={[4.3,s.height+1.64,-2.2]} s={[.86,.13,.86]} c="#6b6050"/>
  {[-1,1].map(a=><group key={'ivy'+a}>{Array.from({length:19},(_,i)=><group key={i} position={[a*(5.43+Math.sin(i*.9)*.23),.23+i*.19,5.23]}><Tube r={.018} h={.23} rot={[0,0,Math.sin(i)*.2]} c="#554731"/><Ball p={[.10*Math.sin(i),.06,.01]} s={[.14,.1,.035]} c={season==='autumn'?'#71603d':'#465441'}/></group>)}</group>)}
  <Lantern position={[-1.95,2.42,5.37]}/><Lantern position={[1.95,2.42,5.37]}/>
  <Box p={[0,3.45,5.17]} s={[3.7,.55,.10]} c="#927140" metal={.65}/>
  {/* Receding beams and shaded patrons hint at a deeper room through the glazing. */}
  {[3,1,-1,-3].map((z,i)=><group key={z}><Box p={[0,s.height-.6-i*.14,z]} s={[10-i,.17,.2]} c="#30251d"/>{[-1,1].map(a=><Box key={a} p={[a*(5-i*.35),(s.height-.6-i*.14)/2,z]} s={[.13,s.height-.6-i*.14,.14]} c="#3b2a21"/>)}</group>)}
  <group position={[3.7,.4,2.2]}><TavernFire/></group>
  {[-3.7,3.7].map((x,i)=><group name="tavern-window-patron-silhouette" key={x} position={[x,.5,3.35]}><Ball p={[0,.8,0]} s={[.22,.26,.21]} c="#39302a"/><Ball p={[0,.32,0]} s={[.3,.4,.24]} c="#3c322b"/><Box p={[.35,.55,.2]} s={[.55,.09,.55]} c="#5c4430"/></group>)}
  <Box p={[-3,.43,4.3]} s={[1.2,.86,.7]} c={s.trim}/><group position={[-3,.86,4.3]}><SeasonalShopDisplay kind="pub"/></group>
 </StaticBatch>
 <Sign text={s.name} sub="PUBLIC HOUSE" position={[0,3.45,5.23]} width={3.5} height={.45} color="#927140" ink="#241d16" onClick={open}/>
 <pointLight position={[3.7,1.3,3.3]} intensity={time==='evening'?18:12} color="#eeaa55" distance={9} decay={2}/>
 <TavernDoor/><TavernGate depth={10}/>
 </group>
}
function Passage({depth,height}){return <group name="tavern-revealed-stone-passage" position={[0,0,-depth/2]}>
 <Box p={[0,-.1,-1.7]} s={[3,.2,3.4]} c="#8d7b60" finish="plaster"/>{[-1,1].map(a=><Box key={a} p={[a*1.6,height/2,-1.7]} s={[.2,height,3.4]} c="#706554" finish="plaster"/>)}<Box p={[0,height+.075,-1.7]} s={[3.4,.15,3.4]} c="#6a5b48" finish="plaster"/>
 <group position={[0,0,-4.2]}><Box p={[0,-.1,0]} s={[9,.2,3]} c="#afa088"/>{[-1,1].map(a=><group key={a} position={[a*3,0,0]}><Box p={[0,1.7,0]} s={[2.3,3.4,.2]} c={a===1?'#c1a68a':'#8c7460'}/><Box p={[0,1.5,.14]} s={[1.4,1.6,.08]} c="#b9a273" glow="#ddb36c"/><Sign text={a===1?'La Jolie Boutique':'BOOk'} position={[0,2.7,.15]} width={2} height={.35} color="#344037"/></group>)}</group>
 <Lantern position={[-1.36,2.2,-2]}/><Lantern position={[1.36,2.2,-2]}/>
 </group>}
function GardenPorch({depth,height}){return <group name="tavern-library-garden-view" position={[0,0,depth/2]}>
 <Box p={[0,-.1,1.8]} s={[5.5,.2,3.6]} c="#a99a7f" finish="plaster"/>
 {[-1,1].map(a=><Box key={a} p={[a*2.8,height/2,1.8]} s={[.12,height,3.6]} c="#5d4938"/>)}
 <Box p={[0,height+.075,1.8]} s={[5.7,.15,3.6]} c="#423124"/>
 <Box p={[0,height/2,3.6]} s={[5.7,height,.12]} c="#b9c4ad" finish="none"/>
 {[-1,1].map(a=><group key={a} position={[a*1.95,0,3]}><Tube p={[0,.3,0]} r={.42} h={.6} c="#8c795b"/><Ball p={[0,1.1,0]} s={[.53,.7,.49]} c="#6d7c54"/></group>)}
 <Box p={[0,.08,2.8]} s={[2.1,.16,1.5]} c="#b8ad93"/>
 </group>}
export function TavernInterior({shop:s,time,season}){
 useTavernAudio();const fire=useRef();useFrame(({clock})=>{if(fire.current)fire.current.intensity=19+Math.sin(clock.elapsedTime*3.3)*1.4+Math.sin(clock.elapsedTime*7.7)*.65})
 return <group name={'alley-interior-'+s.id} position={[s.x,0,s.z]} rotation={[0,s.turn,0]}>
 <StaticBatch revision={season}>
  {interiorShell(s).map(p=><Box key={p.id} name={'interior-shell-'+p.id} p={p.p} s={p.s} c={p.role==='floor'?s.floor:p.role==='ceiling'?'#352a21':'#796b57'} finish={p.role==='wall'?'plaster':'wood'}/>)}
  {Array.from({length:37},(_,i)=><Box key={i} p={[0,.004,-10.8+i*.6]} s={[17.76,.008,.012]} c="#362a20" finish="none"/>)}
  {[-1,1].map(a=><group key={a}><Box p={[a*8.83,.55,0]} s={[.10,1.1,21.76]} c="#3e2c21"/>{Array.from({length:17},(_,i)=><Box key={i} p={[a*8.76,.56,-10.4+i*1.3]} s={[.04,.92,.065]} c="#715038"/>)}<Box p={[a*8.75,1.13,0]} s={[.07,.08,21.76]} c="#846342"/></group>)}
  {Array.from({length:Math.floor(s.height/.28)*29},(_,i)=>{const row=Math.floor(i/29),col=i%29-14;if(row<12&&Math.abs(col)<=6)return null;return <Box key={'rear-brick-'+i} p={[col*.58,(row+.5)*.28,-s.d/2+.25]} s={[.554,.256,.24]} c={['#694534','#714936','#63412f','#78513b'][(row+col+16)%4]} finish="plaster"/>})}
  {[-8,-4,0,4,8].map(z=><Box key={z} p={[0,s.height-.19,z]} s={[17.76,.36,.28]} c="#38271c"/>)}
  <group position={[0,SHOP_FLOOR_TOP,0]}><TavernFixtures/></group>
  {[-7,-3,3,7].map((z,i)=><group key={z} position={[8.78,2.4,z]} rotation={[0,-Math.PI/2,0]}><Box s={[1.05,.85,.09]} c="#96764a"/><Box p={[0,0,.05]} s={[.89,.69,.025]} c={['#47473a','#66523d','#51564a','#504236'][i]}/><Ball p={[0,-.07,.075]} s={[.22,.23,.008]} c="#a18b61"/></group>)}
  {[-7,6].flatMap(z=>[-1,1].map(a=><group key={z+':'+a} position={[a*8.65,2,z]} rotation={[0,-a*Math.PI/2,0]}><Box p={[0,0,0]} s={[.22,.45,.07]} c="#79603d" metal={.6}/><Box p={[0,-.1,.15]} s={[.04,.04,.3]} c="#97794a" metal={.6}/><Candle position={[0,-.08,.28]}/></group>))}
  <Passage depth={s.d} height={s.height}/>
  <GardenPorch depth={s.d} height={s.height}/>
 </StaticBatch>
 <TavernGate depth={s.d}/>
 <Sign text="THE LEAKY CAULDRON" sub="난롯가와 구석 독서석에서 쉬어 가세요" position={[0,3.2,s.d/2-.16]} rotation={[0,Math.PI,0]} width={4} height={.42} color="#35281e"/>
 <pointLight ref={fire} position={[6.5,1.25,0]} color="#ffb45f" intensity={19} distance={11} decay={2}/>
 {[-6,6].map(z=><pointLight key={z} position={[0,2.9,z]} color="#f4cf91" intensity={time==='evening'?32:38} distance={16} decay={2}/>)}
 <pointLight position={[-5.5,2.8,-1]} color="#f6dba7" intensity={24} distance={11} decay={2}/>
 </group>
}
