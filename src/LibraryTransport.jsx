import React,{Suspense,useMemo,useRef,useSyncExternalStore} from 'react'
import {useFrame} from '@react-three/fiber'
import {Text} from '@react-three/drei'
import {useLibraryModel} from './useLibraryModel.js'
import {STATION,PARKED,VEHICLES} from './transportLayout.js'
import {transportSnapshot,subscribeTransport,parkedTransports} from './transportState.js'
import {rideHeight} from './transportMotion.js'
import {WORLD_HEIGHT_SCALE} from './worldScale.js'
import PanelMover from './PanelMover.jsx'

function Model({kind,player,parked=false,...props}){
 const {scene}=useLibraryModel(import.meta.env.BASE_URL+'models/library_transport.glb')
 const model=useMemo(()=>{const copy=scene.getObjectByName(kind).clone(true);copy.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});return copy},[scene,kind])
 const wheels=useMemo(()=>{const result=[];model.traverse(o=>{if(o.userData.wheelRadius)result.push({node:o,base:o.quaternion.clone()})});return result},[model])
 const parts=useMemo(()=>{const list=[];model.traverse(node=>{if(node.userData.transportPart)list.push({node,base:node.quaternion.clone(),part:node.userData.transportPart})});return list},[model])
 useFrame(()=>{const r=player?.current?.ride;for(const w of wheels){w.node.quaternion.copy(w.base);if(r)w.node.rotateX(-r.distance/w.node.userData.wheelRadius)}for(const {node,base,part} of parts){if(part==='wheel')continue;node.quaternion.copy(base);if(part==='steering')node.rotateY((r?.steer||0)*.25);if(part==='crank')node.rotateX(-(r?.distance||0)*3);if(part==='pedal')node.rotateX((r?.distance||0)*3);if(part==='chain'){const v=VEHICLES.bicycle,cy=v.crank[1],cz=v.crank[2],dy=v.wheel-cy,dz=v.rear-cz,length=Math.hypot(dy,dz),phase=node.userData.chainPhase+(r?.distance||0)*3;node.position.set(.16,(v.wheel+cy)/2+dy/2*Math.cos(phase)+dz/length*.065*Math.sin(phase),(v.rear+cz)/2+dz/2*Math.cos(phase)-dy/length*.065*Math.sin(phase))}if(part==='stand')node.rotateZ(!parked?1.3*(r?.mount||0):0)}},-2)
 return <primitive object={model} {...props}/>
}
export function TransportStation({time='noon'}){
 const ride=useSyncExternalStore(subscribeTransport,transportSnapshot,transportSnapshot)
 return <Suspense fallback={null}><group name="Library transport stop" position={[STATION.x,0,STATION.z]}>
  <Model kind="station"/>
  <pointLight position={[0,2.45,STATION.parkingZ+.3]} color="#ffe0ac" intensity={time==='evening'?3:.4} distance={8} decay={2}/>
  <Text position={[0,2.65,STATION.parkingZ-1.50]} rotation={[0,Math.PI,0]} fontSize={.15} color="#344a40" anchorX="center">PETITE ESCALE · BIKE / BOARD / BOO</Text>
  <Text position={[0,.026,STATION.boardingZ]} rotation={[-Math.PI/2,0,Math.PI]} fontSize={.18} color="#344a40" anchorX="center" userData={{noCameraCollision:true}}>BOARD HERE · E</Text>
  
 </group>{parkedTransports().map(p=><group key={p.kind} name={"Parked "+p.kind} position={[p.x,p.level,p.z]} rotation={[0,p.yaw,0]} visible={!ride.riding||ride.kind!==p.kind||ride.phase==='approaching'}><Model kind={p.kind} parked/></group>)}</Suspense>
}
export function RidingTransport({player,world}){
 const root=useRef(),headlight=useRef(),models=useRef({})
 useFrame(()=>{
  const s=player.current,r=s.ride;if(!root.current)return
  root.current.visible=!!r&&r.kind!=='hover'&&r.phase!=='approaching';if(!r)return
  root.current.position.set(r.x??s.x,(r.ground??s.level)*WORLD_HEIGHT_SCALE+(r.jump?.height||0)+(r.vibration||0),r.z??s.z);root.current.rotation.order='YXZ';root.current.rotation.set(0,r.yaw,r.lean||0);if(headlight.current)headlight.current.visible=r.kind==='motorcycle'&&r.light
  // Both wheels follow the same terrain surface; the character shares this pitch.
  const a=rideHeight(s.x-Math.sin(r.yaw)*.55,s.z-Math.cos(r.yaw)*.55,world.current.world,s.level),b=rideHeight(s.x+Math.sin(r.yaw)*.55,s.z+Math.cos(r.yaw)*.55,world.current.world,s.level)
  root.current.rotation.x=a!==null&&b!==null?Math.atan2(b-a,1.1):0;r.pitch=root.current.rotation.x
  for(const [kind,node] of Object.entries(models.current))if(node)node.visible=kind===r.kind
 },-2.5)
 return <Suspense fallback={null}><group ref={root} visible={false} userData={{player:true,noCameraCollision:true}} name="Ridden transport">
  <group ref={headlight} visible={false} position={[0,1,-1.02]}><pointLight color="#fff0c5" intensity={8} distance={8} decay={2}/><mesh><sphereGeometry args={[.13,12,8]}/><meshBasicMaterial color="#fff3cc"/></mesh></group>
  {['bicycle','motorcycle','skateboard'].map(kind=><group key={kind} ref={n=>models.current[kind]=n}><Model kind={kind} player={player}/></group>)}
 </group></Suspense>
}
export function TransportControls({hidden=false}){
 const s=useSyncExternalStore(subscribeTransport,transportSnapshot,transportSnapshot),send=action=>window.dispatchEvent(new CustomEvent('library-transport-action',{detail:action}))
 if(hidden||!s.available&&!s.riding)return null
 const hover=s.kind==='hover',busy=['approaching','boarding','dismounting','rising','descending'].includes(s.phase),hold=(key,value)=>({onPointerDown:e=>{e.currentTarget.setPointerCapture(e.pointerId);window.dispatchEvent(new CustomEvent('library-transport-input',{detail:{[key]:value}}))},onPointerUp:()=>window.dispatchEvent(new CustomEvent('library-transport-input',{detail:{[key]:0}})),onPointerCancel:()=>window.dispatchEvent(new CustomEvent('library-transport-input',{detail:{[key]:0}})),onLostPointerCapture:()=>window.dispatchEvent(new CustomEvent('library-transport-input',{detail:{[key]:0}}))})
 return <aside className="transport-controls" data-movable-panel aria-label="이동수단 조작"><PanelMover name="교통수단 창" compact label={VEHICLES[s.kind].label+(s.riding?' · '+s.speed+' km/h':'')}/>
 <small>{s.riding?({approaching:'이동수단으로 다가가는 중',boarding:'탑승 중',dismounting:'안전하게 내리는 중',rising:'천천히 떠오르는 중',descending:'착지하는 중'})[s.phase]|| (hover?'Space 상승 · Ctrl 하강 · E 주변 사용':'W 전진 · S 제동 · A/D 조향 · E 하차'):'이동수단 가까이에서 탑승하세요.'}</small>
 {s.blocked&&<span role="status">주변이 좁습니다. 멈춘 뒤 방향을 바꿔주세요.</span>}{s.message&&<span role="status">{s.message}</span>}
 <div className="transport-actions">{s.riding&&!busy&&<><button onClick={()=>send('brake')}>제동</button><button {...hold('boost',1)}>가속 · Shift</button>{hover?<><button {...hold('vertical',1)}>상승 ↑</button><button {...hold('vertical',-1)}>하강 ↓</button><small>고도 {s.altitude||0} m</small></>:s.kind==='skateboard'?<button onClick={()=>send('jump')}>점프 · Space</button>:null}<button onClick={()=>send('special')}>{s.kind==='bicycle'?'벨':s.kind==='motorcycle'?'경적':hover?'둥실 포즈':'균형 포즈'} · F</button>{s.kind==='motorcycle'&&<><button disabled={s.speed>0} onClick={()=>send('engine')}>시동 {s.engine?'끄기':'켜기'}</button><button aria-pressed={s.light} onClick={()=>send('light')}>라이트 {s.light?'끄기':'켜기'}</button><button aria-pressed={s.autoLight} onClick={()=>send('autoLight')}>야간 자동등 {s.autoLight?'켜짐':'꺼짐'}</button></>}</>}
 <button disabled={busy&&s.phase!=='approaching'} onClick={()=>window.dispatchEvent(new Event('library-transport-toggle'))}>{s.riding?(s.phase==='approaching'?'접근 취소':hover?'지상으로 내려오기':'멈추고 여기에 주차'):hover?'공중 부유 시작':VEHICLES[s.kind].label+' 타기'}</button></div></aside>
}
