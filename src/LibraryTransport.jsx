import React,{Suspense,useMemo,useRef,useSyncExternalStore} from 'react'
import {useFrame} from '@react-three/fiber'
import {Text} from '@react-three/drei'
import {useLibraryModel} from './useLibraryModel.js'
import {STATION,PARKED,VEHICLES} from './transportLayout.js'
import {transportSnapshot,subscribeTransport,parkedTransports} from './transportState.js'
import {rideHeight} from './transportMotion.js'
import {WORLD_HEIGHT_SCALE} from './worldScale.js'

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
 const bicycle=s.kind==='bicycle',hover=s.kind==='hover',busy=['approaching','boarding','dismounting','rising','descending'].includes(s.phase),hold=(key,value)=>({onPointerDown:e=>{e.currentTarget.setPointerCapture(e.pointerId);window.dispatchEvent(new CustomEvent('library-transport-input',{detail:{[key]:value}}))},onPointerUp:()=>window.dispatchEvent(new CustomEvent('library-transport-input',{detail:{[key]:0}})),onPointerCancel:()=>window.dispatchEvent(new CustomEvent('library-transport-input',{detail:{[key]:0}})),onLostPointerCapture:()=>window.dispatchEvent(new CustomEvent('library-transport-input',{detail:{[key]:0}}))})
 return <aside className="transport-controls" data-kind={s.kind} aria-label="이동수단 조작">
 {!s.riding&&s.station&&<details className="transport-options"><summary>{VEHICLES[s.kind].label} · 승하차 안내</summary>
  <svg viewBox="0 0 216 44" width="216" role="img" aria-label="정거장에서 출발해 빈 평지에 정차"><g fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round">
   <path d="M6 38V16L25 5L44 16V38M3 38H49M14 38V19H36V38M58 25H85L77 18M85 25L77 32M138 25H165L157 18M165 25L157 32M176 38H211M195 38V5L211 11L195 17"/>
   {hover?<path d="M98 32V18a13 13 0 0 1 26 0V32L117 28L111 33L105 28ZM95 39H127"/>:<><circle cx="99" cy="32" r="6"/><circle cx="124" cy="32" r="6"/><path d={s.kind==='skateboard'?'M90 21Q93 26 100 26H123Q130 26 133 21':'M99 32L105 17L115 32H99M104 17H121L124 32M121 17L118 11H113M101 16H108'}/></>}
  </g></svg><p>{hover?'장애물이 없는 평평한 바닥 위에서 내려오세요.':'정원이나 길의 넓은 평지에 멈춘 뒤 옆에 내릴 자리를 비워 두세요.'}</p>
 </details>}
 <button className="transport-toggle" disabled={busy&&s.phase!=='approaching'} onClick={()=>window.dispatchEvent(new Event('library-transport-toggle'))} aria-label={s.riding?'이동수단 멈추고 하차':VEHICLES[s.kind].label+' 탑승'}>{!hover&&<kbd>E</kbd>}{s.riding?(s.phase==='approaching'?'접근 취소':hover?'지상으로 내려오기':busy?'탑승·하차 중':'멈추고 하차'):hover?'공중 부유 시작':'이동수단 탑승'}</button>
 {bicycle&&s.riding&&!busy&&<div className="pedal-speed">
  <label>목표 {s.targetSpeed||0} m/s<input type="range" min="0" max={VEHICLES.bicycle.speed} step=".1" value={s.targetSpeed||0} aria-label="자전거 목표 속도" onPointerUp={e=>e.currentTarget.blur()} onKeyDown={e=>{if(e.code==='Space'){e.preventDefault();send('brake')}}} onChange={e=>send({type:'speed',value:e.target.valueAsNumber})}/></label>
  <button onClick={()=>send('brake')}>정지</button>
 </div>}
 {s.riding&&<details className="transport-options"><summary>주행 조작 · {bicycle?(s.speedMps||0)+' m/s':s.speed+' km/h'}</summary>
 <small>{hover?'방향 버튼 이동 · 상승·하강 선택':bicycle?'↑↓ 또는 W/S로 속도 설정 · 손을 떼면 유지 · ←→ 또는 A/D로 조향 · Space로 정지':'방향 버튼 이동 · PC W/S 전진·제동, A/D 조향'}</small>
 {s.blocked&&<span role="status">여유 있는 쪽으로 방향을 바꿔주세요.</span>}{s.message&&<span role="status">{s.message}</span>}
 <div className="transport-actions">{s.riding&&!busy&&<>{!bicycle&&<button onClick={()=>send('brake')}>제동</button>}<button {...hold('boost',1)}>가속 · Shift</button>{hover?<><button {...hold('vertical',1)}>상승 ↑</button><button {...hold('vertical',-1)}>하강 ↓</button><small>고도 {s.altitude||0} m</small></>:s.kind==='skateboard'?<button onClick={()=>send('jump')}>점프 · Space</button>:null}<button onClick={()=>send('special')}>{s.kind==='bicycle'?'벨':s.kind==='motorcycle'?'경적':hover?'둥실 포즈':'균형 포즈'} · F</button>{s.kind==='motorcycle'&&<><button disabled={s.speed>0} onClick={()=>send('engine')}>시동 {s.engine?'끄기':'켜기'}</button><button aria-pressed={s.light} onClick={()=>send('light')}>라이트 {s.light?'끄기':'켜기'}</button><button aria-pressed={s.autoLight} onClick={()=>send('autoLight')}>야간 자동등 {s.autoLight?'켜짐':'꺼짐'}</button></>}</>}
 </div></details>}</aside>
}
