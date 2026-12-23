import {thermalSnapshot,subscribeTemperatures} from './thermalDoors.js'
import React,{useRef,useSyncExternalStore,useContext} from 'react'
import {useFrame} from '@react-three/fiber'
import * as THREE from 'three'
import {Box as B} from './GroundFloor.jsx'
import {CarvedBox as Soft,Folios} from './StorybookDecor.jsx'
import MiniatureSurface from './MiniatureSurface.jsx'
import CeramicCup from './CeramicCup.jsx'
import CafeDrinkModel from './CafeDrinkModel.jsx'
import {SoftPad} from './CafeSoftSeat.jsx'
import {BASEMENT_HEIGHT as H,COURT_WALLS} from './basementLayout.js'
import {panelOffset} from './thermalDoors.js'
import {SPA_ONSEN,SPA_ROOMS,SPA_PARTITIONS} from './forestSpaLayout.js'
import {spaSnapshot,subscribeSpa,spaVisitSnapshot,subscribeSpaVisit,spaLight,spaFire} from './forestSpaState.js'
import {SeasonContext} from './SeasonContext.js'
import {seasonProfile} from './seasonPalette.js'
import {Condensation,SpaSteam,SpaWindowWeather} from './ForestSpaWater.jsx'
import {SpaPlaque,open} from './SpaPlaque.jsx'
import {StoneBath} from './SpaBathGarden.jsx'
import {LinenShelf,LoungeDetails,SaunaDetails,SpaTray} from './SpaFurnishings.jsx'
export {SpaPlaque}
function Sconce({position,turn=0,gain=.7}){return <group position={position} rotation={[0,turn,0]}><B p={[0,0,0]} s={[.18,.55,.07]} c="#806744"/><B p={[0,.02,.12]} s={[.24,.34,.19]} c="#e9c994"/><mesh position={[0,.02,.225]}><planeGeometry args={[.19,.29]}/><meshStandardMaterial color="#f3e4c4" emissive="#ffc97d" emissiveIntensity={gain}/></mesh></group>}
function LoungeFlame(){
 const season=useContext(SeasonContext),state=useSyncExternalStore(subscribeSpa,spaSnapshot)
 const fire=useRef(),light=useRef()
 useFrame(({clock})=>{
  if(!fire.current?.visible)return
  const t=clock.elapsedTime
  fire.current.children.forEach((flame,i)=>{
   flame.scale.y=1+.16*Math.sin(i*3+t*6)+.08*Math.sin(i+t*11)
   flame.rotation.x=.11*Math.sin(i*2+t*5)
  })
  light.current.intensity=(3.3+.22*Math.cos(6*t))*state.lights.lounge
 })
 return <>
  <group visible={spaFire(season,state)} ref={fire} position={[8.3,H+.42,2.08]}>
   {[-.78,-.51,-.24,.06,.35,.61,.81].map((z,i)=><group key={z} position={[0,0,z]}>
    <mesh position={[0,.175,0]} scale={[.125,.21+i%3*.045,.17]}>
     <sphereGeometry args={[1,10,8]}/><meshBasicMaterial color="#dc702c" transparent opacity={.8} depthWrite={false}/>
    </mesh>
    <mesh position={[.068,.135,0]} scale={[.083,.155+i%2*.053,.093]}>
     <sphereGeometry args={[1,9,8]}/><meshBasicMaterial color="#ffd37a"/>
    </mesh>
   </group>)}
  </group>
  <pointLight ref={light} visible={spaFire(season,state)} position={[8.7,H+1.1,2]} color="#ffba70" intensity={3.3*state.lights.lounge} distance={7}/>
 </>
}
function ForestPainting(){const season=useContext(SeasonContext),p=seasonProfile(season);return <group position={[7.43,H+2.6,-1.8]} rotation={[0,Math.PI/2,0]} onClick={e=>open(e,'art')}><B s={[2.1,1.35,.10]} c="#91764b"/><B p={[0,0,.06]} s={[1.93,1.18,.02]} c="#bdc8b7"/>{[-.65,-.25,.3,.7].map((x,i)=><group key={x}><B p={[x,-.1,.08]} s={[.035,.8,.015]} c="#61513a"/><mesh position={[x,.14+i%2*.12,.095]}><circleGeometry args={[.24,14]}/><meshBasicMaterial color={p.leaf}/></mesh></group>)}<SpaPlaque text="사계절 숲 풍경" position={[0,-.87,.07]} width={1.2} station="art"/></group>}
export default function ForestSpaInterior({time,weather}){
 const state=useSyncExternalStore(subscribeSpa,spaSnapshot),visit=useSyncExternalStore(subscribeSpaVisit,spaVisitSnapshot)
 const season=useContext(SeasonContext)
 return <group name="Forest Spa Library interior">
 <LoungeFlame/><ForestPainting/><LoungeDetails/><SpaTray/>
 <group position={[10.1,H,.1]}><Soft p={[0,.43,0]} s={[1.25,.36,1.15]} c="#a29b78" r={.14}/><Soft p={[0,.9,-.5]} s={[1.25,1,.2]} c="#a29b78" r={.1}/>{[-.57,.57].map(x=><Soft key={x} p={[x,.7,0]} s={[.16,.55,1.15]} c="#b1a789" r={.07}/>)}</group>
 {/* Dark walnut panelling and a low library leave the stair landing clear. */}
 {[-2.3,4.8].map(z=><group key={z}><MiniatureSurface p={[7.43,H+.65,z]} s={[.08,1.3,2.6]} c="#574332"/><Sconce position={[7.55,H+2.5,z]} turn={Math.PI/2} gain={state.lights.lounge}/></group>)}
 {[9.4,12.7,16.4].map(x=><MiniatureSurface key={x} p={[x,-.43,-.1]} s={[.17,.18,12.8]} c="#574332"/>)}
 <group onClick={e=>open(e,'books')} position={[14.9,H,-6.25]}><MiniatureSurface p={[0,.66,0]} s={[3.2,1.32,.6]} c="#503b2c"/>{[.15,.68,1.22].map(y=><MiniatureSurface key={y} p={[0,y,.34]} s={[3.1,.045,.06]} c="#a18761"/>)}{Array.from({length:20},(_,i)=><B key={i} p={[-1.35+i%10*.30,.4+Math.floor(i/10)*.54,.34]} s={[.11,.34+(i%3)*.025,.25]} c={['#67634b','#a48d69','#5c705e','#8e6451'][i%4]}/>)}<SpaPlaque text="LITERATURE · TRAVEL" position={[0,1.52,.34]} width={2.7} station="books"/></group>
 <MiniatureSurface p={[13,H+.56,2.5]} s={[3.3,.14,1.2]} c="#856046" kind="wood"/>{[-1,1].flatMap(a=>[-1,1].map(b=><B key={a+':'+b} p={[13+a*1.4,H+.27,2.5+b*.42]} s={[.055,.54,.055]} c="#91764e"/>))}
 {visit.cups.table&&<group position={[13.5,H+.635,2.5]}><CafeDrinkModel drink={visit.cups.table}/></group>}
 <SpaPlaque text="벽난로 · 음악" position={[8.36,H+2.296,2.1]} rotation={[0,Math.PI/2,0]} station="fire"/>
 <SpaPlaque text="FOREST SPA · 시설 설정" position={[18.08,H+1.45,.63]} rotation={[0,Math.PI/2,0]} width={1.6} station="settings"/>
 <SpaPlaque text="핫초코 · 홍차 · 허브티" position={[16.15,H+1.5,2.05]} rotation={[0,Math.PI,0]} width={1.4} station="tea"/>
 <group position={[15.9,H+.94,2.38]} onClick={e=>open(e,'tea')}><Soft s={[.34,.42,.28]} c="#363b36" r={.04}/><B p={[0,.04,-.15]} s={[.23,.20,.025]} c="#9b8963"/><B p={[0,-.17,-.20]} s={[.3,.025,.16]} c="#8b7958"/></group>
 <SpaPlaque text="커피 테이블" position={[13,H+.43,1.81]} rotation={[0,Math.PI,0]} width={1.2} station="table"/>
 {/* Dressing furniture occupies the existing connection beside the passage. */}
 <group onClick={e=>open(e,'locker')}>
 {[0,1,2].map(i=><group key={i} position={[17.3,H,-5.45+i*.78]}><MiniatureSurface p={[.32,1.05,0]} s={[.06,2.1,.72]} c="#57402c"/>
 {[-.34,.34].map(z=><B key={z} p={[0,1.05,z]} s={[.7,2.1,.05]} c="#765637"/>)}
 {(i===1&&visit.locker?[.04,2.08]:[.04,.65,1.62,2.08]).map(y=><B key={y} p={[0,y,0]} s={[.7,.05,.69]} c="#826343"/>)}
 {i===1&&visit.locker&&<group>
  <mesh position={[.25,1.05,0]}><boxGeometry args={[.07,1.99,.64]}/><meshBasicMaterial color="#acd8f0"/></mesh>
  <B p={[-.06,.13,0]} s={[.55,.12,.64]} c="#eafaff"/>
  {[-.16,.14].map((z,j)=><group key={z} position={[.08,.16,z]}>
   {[0,1,2].map(k=><group key={k} position={[0,.39+k*.29+j*.22,0]}>
    <mesh><coneGeometry args={[.152-k*.02,.58,8]}/><meshStandardMaterial color="#38575d"/></mesh>
    <mesh position={[0,.08,0]}><coneGeometry args={[.15-k*.02,.54,8]}/><meshBasicMaterial color="#eefaff"/></mesh>
   </group>)}
  </group>)}
 </group>}
 {i===1&&!visit.locker&&<><B p={[0,1.52,0]}  s={[.04,.04,.65]} c="#c3a773"/><Soft p={[0,1.13,0]} s={[.31,.65,.45]} c={Object.values(visit.wardrobes).some(w=>w.robe)?'#7c8475':'#eadfca'} r={.12}/></>}<group position={[-.37,0,-.35]} rotation={[0,i===1&&visit.locker?-1.28:0,0]}><MiniatureSurface p={[0,1.05,.35]} s={[.06,2.02,.69]} c="#765637"/>{i===1&&<>{[-.255,.255].map(d=><B key={d} p={[-.04,1.0,.35+d]} s={[.045,1.69,.034]} c="#9c7445"/>)}{[.16,1.86].map(y=><B key={y} p={[-.04,y,.35]} s={[.045,.033,.54]} c="#977046"/>)}</>}<B p={[-.045,1.05,.58]} s={[.035,.23,.035]} c="#b79b60"/><SpaPlaque text={'0'+(i+1)} position={[-.041,1.7,.35]} rotation={[0,-Math.PI/2,0]} width={.3} station="locker"/></group></group>)}
 </group><group position={[17.1,H,-2.8]} onClick={e=>open(e,'dressing')}><MiniatureSurface p={[0,.85,0]} s={[.95,.14,.98]} c="#d7c9ad" kind="stone"/><B p={[0,.4,0]} s={[.7,.8,.91]} c="#69503b"/><Soft p={[-.1,.97,0]} s={[.55,.16,.62]} c="#eee7d8" r={.1}/><B p={[.24,1.17,0]} s={[.035,.43,.035]} c="#a28c5f"/><B p={[.12,1.36,0]} s={[.28,.035,.035]} c="#a28c5f"/><group position={[.49,2.0,0]} rotation={[0,-Math.PI/2,0]}><B s={[.94,1.55,.05]} c="#9a8055"/><mesh position={[0,0,.035]}><planeGeometry args={[.87,1.43]}/><meshStandardMaterial color="#b7c1b6" metalness={.95} roughness={.2}/></mesh></group></group>
 <SpaPlaque text="탈의 · 파우더룸" position={[17.7,H+2.9,-2.4]} rotation={[0,-Math.PI/2,0]} width={1.4} station="dressing"/>
 {/* Separate rounded soaking bath faces the uninterrupted eastern glazing. */}
 <StoneBath pool={SPA_ONSEN} time={time}/>
 <SpaPlaque text="숲 전망 온천" position={[18.1,H+2.4,-4.8]} rotation={[0,Math.PI/2,0]} width={1.5}/>
 <Condensation position={[26.017,H+2.45,-.05]} rotation={[0,Math.PI/2,0]} width={13} height={4.7}/>
 <SpaWindowWeather weather={weather} winter={season==='winter'}/>
 <group name="Eastern forest glazing">{[-6.55,-2.3,2,6.5].map(z=><B key={z} p={[26.07,H+2.43,z]} s={[.12,4.86,.09]} c="#534b3b"/>)}{[.06,4.85].map(y=><B key={y} p={[26.07,H+y,-.05]} s={[.13,.12,13.1]} c="#534b3b"/>)}<mesh position={[26.075,H+2.45,-.05]} rotation={[0,Math.PI/2,0]}><planeGeometry args={[13,4.7]}/><meshPhysicalMaterial color="#ccded5" transparent opacity={.055} roughness={.12} depthWrite={false} side={THREE.DoubleSide}/></mesh></group>
 <pointLight position={[22,H+3.5,-3]} intensity={8*spaLight(time,'onsen',state)} color="#ffe5bc" distance={10}/>
 </group>
}
function ThermalDoor({room,doors}){
 const left=useRef(),right=useRef(),plume=useRef(),previous=useRef(0),pulse=useRef(0)
 useFrame((_,dt)=>{
  if(plume.current){
   const amount=doors?.steam||0
   if(amount>.18&&previous.current<=.18)pulse.current=1
   previous.current=amount
   pulse.current=Math.max(0,pulse.current-dt/2.4)
   plume.current.visible=pulse.current>0
   plume.current.position.set(.14+(1-pulse.current)*1.8,.18+(1-pulse.current)*.69,0)
   plume.current.scale.setScalar(.4+.7*(1-pulse.current))
  }
  const dz=panelOffset(doors?.[room.id]||0)
  left.current.position.z=-dz;right.current.position.z=dz
 })
 return <group name={room.name+' 미닫이문'} position={[room.bounds[1]-.12,0,room.door]}>
  {room.id==='steam'&&<group ref={plume} visible={false}><SpaSteam width={1.45} depth={1.78} pulse={pulse}/></group>}
  {[-1,1].map(side=><group key={side} ref={side<0?left:right} position={[0,0,side*.53]}>
   <B p={[0,1.4,0]} s={[.105,2.8,1.055]} c="#78523b"/>
   <B p={[0,1.76,0]} s={[.122,1.8,.89]} c={room.id==='steam'?'#9caeab':'#d6b98e'}/>
   {room.id==='steam'&&<Condensation position={[.064,1.76,0]} rotation={[0,Math.PI/2,0]} width={.89} height={1.8} intensity={1.45}/>}
   {[-.26,0,.26].map(z=><B key={z} p={[0,1.76,z]} s={[.14,1.8,.027]} c="#78523b"/>)}
   {[1.44,2.07].map(y=><B key={y} p={[0,y,0]} s={[.14,.032,.89]} c="#78523b"/>)}
   <B p={[0,1.22,-side*.42]} s={[.2,.36,.055]} c="#c39553"/>
  </group>)}
 </group>
}
export function ThermalRetreat({time,thermalDoors}){
 const degrees=useSyncExternalStore(subscribeTemperatures,thermalSnapshot)
 const state=useSyncExternalStore(subscribeSpa,spaSnapshot),visit=useSyncExternalStore(subscribeSpaVisit,spaVisitSnapshot)
 return <group name="Thermal Retreat" position={[0,H,0]}>
 <SaunaDetails/>
 <MiniatureSurface p={[5.35,-.12,13.175]} s={[17.3,.24,13.35]} c="#c7b99e" kind="stone"/>
 {[...COURT_WALLS,...SPA_PARTITIONS].map(({id,rect:[l,r,n,s]})=><B key={id} p={[(l+r)/2,2,(n+s)/2]} s={[r-l,4,s-n]} c="#c9b89a"/>)}
 <B p={[4.73,4.06,13.175]} s={[16.06,.14,13.35]} c="#8f7556"/>
 {SPA_ROOMS.map(room=>{const [l,r,n,s]=room.bounds;return <group key={room.id} name={room.name}>
 <ThermalDoor room={room} doors={thermalDoors}/>
 <MiniatureSurface p={[(l+r)/2,.015,(n+s)/2]} s={[r-l-.12,.03,s-n-.12]} c={room.color} kind={room.material}/>
 <MiniatureSurface p={[l+.08,2,(n+s)/2]} s={[.06,3.96,s-n-.16]} c={room.color} kind={room.material}/>
 {[n+.08,s-.08].map(z=><MiniatureSurface key={z} p={[(l+r)/2,2,z]} s={[r-l-.16,3.96,.06]} c={room.color} kind={room.material}/>)}
 <MiniatureSurface p={[(l+r)/2,3.97,(n+s)/2]} s={[r-l-.14,.06,s-n-.14]} c={room.id==='dry'?'#735139':room.color} kind={room.material}/>
 <B p={[r,3.4,room.door]} s={[.18,1.2,2.1]} c={room.color}/><SpaPlaque text={room.name+'  ·  '+(degrees[room.id]??room.temperature)+'°C'} position={[r+.15,3.09,room.door]} rotation={[0,Math.PI/2,0]} width={2.06}/>
 <B p={[r+.08,1.61,room.door-1.46]} s={[.09,.36,.72]} c="#60442d"/>
 <SpaPlaque text={(degrees[room.id]??room.temperature)+'°C'} position={[r+.134,1.61,room.door-1.46]} rotation={[0,Math.PI/2,0]} width={.69}/>
 <B p={[l+.15,3.78,(n+s)/2]} s={[.04,.035,s-n-.2]} c="#edd29b" glow="#cfa96b"/>
 <pointLight position={[(l+r)/2,3.2,(n+s)/2]} intensity={room.id==='clay'?4*state.lights.thermal:7*state.lights.thermal} color={room.id==='dry'?'#efc28a':'#ffe4bf'} distance={5}/>
 </group>})}
 <SpaSteam position={[7.6,1,9.23]} width={.7} depth={.7} amount={.2}/>
 <SpaSteam position={[2.4,.15,14.15]} width={10.1} depth={2.8} amount={1.1}/>
 <SpaSteam position={[6.48,.53,14.15]} width={3.8} depth={2.67} amount={.76}/>
 <pointLight position={[10.83,2.7,13.68]} intensity={6.8*state.lights.thermal} distance={8} color="#ffe4b4"/>
 <SoftPad p={[1.78,.102,17.9]} s={[1.7,.12,2.7]} c="#bca481" fabric="linen" seam/><SoftPad p={[1.78,.2,18.9]} s={[.8,.18,.4]} c="#d5b791" fabric="linen"/>
 <MiniatureSurface p={[10.7,.45,7.1]} s={[1.4,.12,.8]} c="#8b6e4c"/>{[-.5,.5].map(x=><B key={x} p={[10.7+x,.2,7.1]} s={[.08,.4,.65]} c="#665039"/>)}
 <group onClick={e=>open(e,'refreshment')} position={[12.05,0,19.2]}><MiniatureSurface p={[0,.8,0]} s={[1,.1,.8]} c="#8c7454"/><B p={[0,.38,0]} s={[.9,.76,.65]} c="#79634b"/>{[-.22,.22].map(x=><group key={x} position={[x,.86,0]} scale={.65}><CeramicCup/></group>)}<SpaPlaque text="물 · 차 · 수건" position={[0,1.3,-.43]} rotation={[0,Math.PI,0]} width={.9} station="refreshment"/>{visit.cups.refreshment&&<group position={[0,.86,-.2]}><CafeDrinkModel drink={visit.cups.refreshment}/></group>}</group>
 <SpaPlaque text="사우나 · 찜질방" position={[11.9,2.6,6.65]} width={1.7}/>
 </group>
}
export function SpaDeckFurniture(){const visit=useSyncExternalStore(subscribeSpaVisit,spaVisitSnapshot);return <group position={[0,H,0]} name="Woodland Terrace furniture">
 {[[16.7,14,Math.PI/2],[24.5,24,Math.PI/2]].map(([x,z,r])=><group key={x} position={[x,0,z]} rotation={[0,r,0]}><MiniatureSurface p={[0,.35,0]} s={[2.5,.12,1.2]} c="#8f7552"/><SoftPad p={[0,.46,0]} s={[2.4,.12,1.1]} c="#dcd5be" fabric="linen" seam/><SoftPad p={[-.85,.60,0]} s={[.7,.23,1.1]} c="#c3c7ad" fabric="linen"/>{[-1,1].map(a=><B key={a} p={[a,.16,0]} s={[.1,.32,1]} c="#68533e"/>)}</group>)}
 {[[18.3,24,Math.PI],[11.2,25.7,Math.PI/2],[13.45,23.3,Math.PI]].map(([x,z,r])=><group key={x} position={[x,0,z]} rotation={[0,r,0]}><MiniatureSurface p={[0,.47,0]} s={[.95,.13,.9]} c="#907557"/><MiniatureSurface p={[0,.9,-.4]} s={[.95,.85,.10]} c="#907557"/>{[-.35,.35].map(x=><B key={x} p={[x,.23,0]} s={[.08,.46,.75]} c="#67513a"/>)}</group>)}
 <group position={[20.2,0,23.8]} onClick={e=>open(e,'deck')}><mesh position={[0,.65,0]}><cylinderGeometry args={[.65,.65,.08,32]}/><meshStandardMaterial color="#a2875f"/></mesh><B p={[0,.32,0]} s={[.1,.64,.1]} c="#70583f"/><Folios p={[-.2,.72,0]}/><group position={[.25,.70,0]} scale={.7}><CeramicCup/></group>{visit.cups.deck&&<group position={[0,.70,-.32]}><CafeDrinkModel drink={visit.cups.deck}/></group>}<SpaPlaque text="차와 책 · 숲 데크" position={[0,.4,-.66]} rotation={[0,Math.PI,0]} width={1.1} station="deck"/></group>
 <LinenShelf position={[27.48,0,21.49]} turn={-Math.PI/2} station="deckLinen"/>
 <group position={[13.45,0,23.3]} name="Cedar rain pavilion">
 {[-1,1].map(x=><B key={x} p={[x,1.42,.6]} s={[.13,2.84,.13]} c="#846245"/>)}
 <B p={[0,2.72,0]} s={[3.08,.17,2.46]} c="#6f573d"/>
 <mesh position={[0,3.06,0]} rotation={[0,Math.PI/4,0]} scale={[1,.32,.83]}><coneGeometry args={[2.29,2,4]}/><meshStandardMaterial color="#47584b"/></mesh>
 </group>
 <group position={[26,0,24]}><B p={[0,1.55,0]} s={[.06,3.1,.06]} c="#796649"/><mesh position={[0,3.1,0]}><coneGeometry args={[1.8,.5,12,1,true]}/><meshStandardMaterial color="#ddd0b3" side={2}/></mesh></group>
 {[10.2,13,16,17.5,20.5,22,25,27.8].map(x=><B key={x} p={[x,.48,26.95]} s={[.05,.95,.05]} c="#565041"/>)}{[13.8,24.2].map(x=><B key={x} p={[x,.96,26.95]} s={[7.4,.08,.11]} c="#897253"/>)}
 <SpaPlaque text="숲 노천탕" position={[17.08,1.17,26.88]} rotation={[0,Math.PI,0]} width={1.25}/>
 <LinenShelf position={[14.55,0,12.75]} turn={Math.PI/2} station="towels"/>
 {visit.cups.poolside&&<group position={[16.86,.65,16.38]}><CafeDrinkModel drink={visit.cups.poolside}/></group>}
 <SpaPlaque text="휴식 테이블" position={[17.14,.58,16.35]} rotation={[0,Math.PI/2,0]} width={.68} station="poolside"/>
 <MiniatureSurface p={[16.6,.60,16.35]} s={[1,.08,.7]} c="#9d8864"/>
 <SpaPlaque text="수영 · 물속 걷기 · 휴식" position={[25.86,1.8,8.6]} rotation={[0,-Math.PI/2,0]} width={1.8} station="pool"/>
 </group>}
