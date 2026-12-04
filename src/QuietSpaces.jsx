import React,{useMemo,useRef} from 'react'
import {RainViewGarden} from './OutdoorTransitions.jsx'
import {useFrame} from '@react-three/fiber'
import {Object3D,MathUtils} from 'three'
import BlenderPropGeometry from './BlenderPropGeometry.jsx'
import MiniatureSurface from './MiniatureSurface.jsx'
import CeramicCup from './CeramicCup.jsx'
import {SoftPad} from './CafeSoftSeat.jsx'
import {quietMotion,PENS} from './quietActivities.js'
import {COPY_DESK,HERB_STATION,CORRIDOR_POSTS,corridorRoofAt,RAIN_BENCH,RAIN_TABLE,RAIN_UMBRELLA,RAIN_SHELTER_END,RAIN_PAVING} from './quietLayout.js'
import {canReachEvent} from './interactionReach.js'
const open=(event,kind)=>{event.stopPropagation();if(canReachEvent(event))window.dispatchEvent(new CustomEvent('quiet-open',{detail:kind}))}
function Part({p,s,c,rot}){return <mesh position={p} rotation={rot} castShadow receiveShadow><BlenderPropGeometry kind="box" args={s}/><meshStandardMaterial color={c} roughness={.8}/></mesh>}
function Cylinder({p,args,c,rot}){return <mesh position={p} rotation={rot}><BlenderPropGeometry kind="cylinder" args={args}/><meshStandardMaterial color={c}/></mesh>}
function WritingPaper(){const paper=useRef(),ink=useRef(),seal=useRef();useFrame(()=>{const active=quietMotion.kind==='quiet-copy',writing=active&&quietMotion.stage==='writing',t=(Date.now()-quietMotion.started)/1000;paper.current.scale.z=active&&quietMotion.fold?.55:1;paper.current.position.y=.875-(writing?.0015*(1+Math.sin(t*11)):0);ink.current.scale.x=writing?Math.min(1,t/2.4):1;seal.current.visible=active&&quietMotion.stage==='sealed'});return <group ref={paper} position={[0,.875,0]}><Part p={[0,0,0]} s={[.48,.008,.35]} c="#eee2ca"/><group ref={ink} position={[-.17,.005,0]}>{[0,1,2].map(i=><Part key={i} p={[.15,0,-.07+i*.06]} s={[.3-i*.035,.002,.004]} c="#5c5547"/>)}</group><group ref={seal} visible={false}><Cylinder p={[0,.014,0]} args={[.045,.045,.012,16]} c="#804c3a"/></group></group>}
export function WritingAlcove({Sign}){return <group onClick={e=>open(e,'quiet-copy')} position={[COPY_DESK.x,0,COPY_DESK.z]}>
 <Part p={[0,.65,-.49]} s={[2.3,1.3,.06]} c="#e1d4ba"/>{[-1,1].map(a=><Part key={a} p={[a*1.12,.6,0]} s={[.06,1.2,1]} c="#35493f"/>)}
 <MiniatureSurface p={[0,.8,0]} s={[2.3,.12,1]} c="#907354"/>{[-.95,.95].map(x=><Part key={x} p={[x,.38,0]} s={[.08,.76,.78]} c="#30382f"/>)}
 <WritingPaper/>{PENS.map((p,i)=><Cylinder key={p.id} p={[.52+i*.09,.88,.08]} args={[.012,.012,.25,8]} c={p.color} rot={[Math.PI/2,0,.18]}/>)}
 <MiniatureSurface p={[.62,.87,.08]} s={[.36,.018,.36]} c="#6b533e"/>
 <Part p={[-.75,1.1,-.3]} s={[.03,.48,.03]} c="#887046"/><Cylinder p={[-.75,1.35,-.3]} args={[.13,.18,.22,16]} c="#e5d9bd"/>
 {Sign&&<Sign text={'필사 알코브\n한 문장 · 접기 · 봉인'} position={[.1,1.09,-.445]} size={[1.25,.28]} compact action="quiet-copy"/>}
 </group>}
export function HerbTeaCorner(){const cup=useRef(),water=useRef(),leaf=useRef();useFrame(()=>{const a=quietMotion.kind==='quiet-herb',stage=quietMotion.stage;cup.current.visible=!(a&&['ready','sipping'].includes(stage));cup.current.rotation.z=a&&stage==='warm'?.04*Math.sin(Date.now()*.002):0;water.current.visible=a&&['ready','sipping'].includes(stage);leaf.current.visible=a&&['leaves','ready','sipping'].includes(stage)});return <group position={[HERB_STATION.x,7.2,HERB_STATION.z]} onClick={e=>open(e,'quiet-herb')}>
 <MiniatureSurface p={[0,.7,0]} s={[1.1,.1,1.1]} c="#9b8463"/><Cylinder p={[0,.325,0]} args={[.1,.16,.65,16]} c="#6c5943"/>
 <group name="Herb preparation cup" ref={cup} position={[-.25,.76,.23]}><CeramicCup height={.15} radius={.085}/><group ref={water} visible={false}><Cylinder p={[0,.11,0]} args={[.074,.074,.01,20]} c="#b4ac72"/></group><group ref={leaf} visible={false}><Part p={[.015,.121,0]} s={[.05,.002,.024]} c="#6b8054"/></group></group>
 <mesh position={[.21,.9,-.16]}><BlenderPropGeometry kind="sphere" args={[.14,16,10]}/><meshStandardMaterial color="#ece1c9" roughness={.3}/></mesh><Cylinder p={[.21,1.04,-.16]} args={[.06,.06,.02,16]} c="#9c865a"/>
 <mesh position={[.34,.94,-.16]} rotation={[0,0,-.65]}><BlenderPropGeometry kind="cylinder" args={[.025,.04,.19,12]}/><meshStandardMaterial color="#ece1c9"/></mesh>
 {[-.3,-.05,.2].map((x,i)=><group key={x}><Cylinder p={[x,.82,-.38]} args={[.055,.055,.14,12]} c={['#9ba184','#8b987b','#a8a06e'][i]}/><Part p={[x,.91,-.38]} s={[.1,.008,.09]} c="#d5c4a3"/></group>)}
 <Part p={[-.35,.77,-.08]} s={[.24,.008,.2]} c="#f1e6cd"/>
 </group>}
export function RainCorridor({weather}){const drops=useRef(),umbrella=useRef(),folded=useRef(false),last=useRef(0),dummy=useMemo(()=>new Object3D(),[]);useFrame(({clock},dt)=>{if(quietMotion.kind==='quiet-rain'&&quietMotion.stage==='umbrella')folded.current=true;const width=MathUtils.damp(umbrella.current.scale.x,folded.current?.17:1,7,dt);umbrella.current.scale.set(width,1,width);if(weather!=='rain'||!drops.current||clock.elapsedTime-last.current<1/15)return;last.current=clock.elapsedTime;for(let i=0;i<24;i++){const x=9+i*.62,z=x>=20.45&&i%2===0?-18.32:-15.9+(i%2?1.47:-1.47),roof=corridorRoofAt(x),fall=((clock.elapsedTime*.75+i*.137)%1)*1.9;dummy.position.set(x,roof-.12-fall,z);dummy.scale.set(.016,.07,.016);dummy.updateMatrix();drops.current.setMatrixAt(i,dummy.matrix)}drops.current.instanceMatrix.needsUpdate=true});return <group>
 {[8.2,11.15,14.1,17.05,20].map((x,i)=>{const end=i===4?RAIN_SHELTER_END:x+2.95,y1=corridorRoofAt(x),y2=corridorRoofAt(end),len=Math.hypot(end-x,y2-y1);return <Part key={x} p={[(x+end)/2,(y1+y2)/2,-15.9]} s={[len,.12,3]} rot={[0,0,Math.atan2(y2-y1,end-x)]} c="#4c5545"/>})}
 {CORRIDOR_POSTS.map(p=><group key={p.x+':'+p.z}><Part p={[p.x,p.y+1.55,p.z]} s={[.14,3.1,.14]} c="#6e6248"/>{p.z<-15.9&&<Part p={[p.x,p.y+3.03,-15.9]} s={[.18,.12,2.85]} c="#6e6248"/>}</group>)}
 <Part p={[(RAIN_PAVING[0]+RAIN_PAVING[1])/2,-.05,(RAIN_PAVING[2]+RAIN_PAVING[3])/2]} s={[RAIN_PAVING[1]-RAIN_PAVING[0],.1,RAIN_PAVING[3]-RAIN_PAVING[2]]} c="#b9ac92"/>
 <RainRestFurniture/>
 <RainViewGarden weather={weather}/>

 <group position={[RAIN_UMBRELLA.x,0,RAIN_UMBRELLA.z]} onClick={e=>open(e,'quiet-rain')}><Cylinder p={[0,.1,0]} args={[.18,.18,.2,16]} c="#686958"/><Cylinder p={[0,.62,0]} args={[.018,.018,1.1,8]} c="#75644b"/><group ref={umbrella} position={[0,1.1,0]}><mesh><BlenderPropGeometry kind="cone" args={[.35,.22,8,1,true]}/><meshStandardMaterial color="#6d7d67" side={2} roughness={.45}/></mesh></group></group>
 {weather==='rain'&&<instancedMesh ref={drops} args={[null,null,24]} frustumCulled={false} userData={{noCameraCollision:true}}><BlenderPropGeometry kind="sphere" args={[1,8,6]}/><meshStandardMaterial color="#c9dedc" transparent opacity={.45} depthWrite={false}/></instancedMesh>}
 </group>}

function RainRestFurniture(){return <group>
 <Part p={[(20.45+RAIN_SHELTER_END)/2,3.15,-17.825]} s={[RAIN_SHELTER_END-20.45,.12,.85]} c="#4c5545"/>
 <Part p={[21.65,1.55,-18.16]} s={[2.4,3.1,.12]} c="#d4c8af"/>
 <Part p={[20.51,1.55,-17.65]} s={[.12,3.1,.9]} c="#d4c8af"/>
 <group position={[RAIN_BENCH.x,0,RAIN_BENCH.z]}>
  <MiniatureSurface p={[0,.22,0]} s={[2.2,.44,.9]} c="#73634d"/>
  <SoftPad p={[0,.52,0]} s={[2.1,.18,.82]} c="#a8ac91" fabric="linen" seam dimple={.01}/>
  <SoftPad p={[0,.86,-.33]} s={[2.1,.57,.16]} c="#a8ac91" fabric="linen"/>
  <group onClick={e=>open(e,'quiet-rain')}>
   <MiniatureSurface p={[.82,.88,.03]} s={[.36,.055,.42]} c="#816b50"/>
   <Part p={[.82,.65,-.12]} s={[.05,.43,.05]} c="#816b50"/>
   <group position={[.82,.912,.03]}><CeramicCup height={.14} radius={.075}/></group>
  </group>
 </group>
 <group position={[RAIN_TABLE.x,0,RAIN_TABLE.z]} onClick={e=>open(e,'quiet-rain')}>
  <MiniatureSurface p={[0,1.12,0]} s={[.8,.09,.7]} c="#867356"/>
  {[-.3,.3].map(x=><Part key={x} p={[x,.537,0]} s={[.07,1.075,.56]} c="#403f33"/>)}
  <Part p={[0,.25,.16]} s={[.65,.04,.04]} c="#403f33"/>
  <group position={[-.18,1.17,0]}><CeramicCup height={.15} radius={.09}/></group>
 </group>
 </group>}
