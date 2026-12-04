import React,{Suspense,useMemo,useRef,useSyncExternalStore} from 'react'
import {useFrame} from '@react-three/fiber'
import {Text} from '@react-three/drei'
import {useLibraryModel} from './useLibraryModel.js'
import {STATION,PARKED,VEHICLES} from './transportLayout.js'
import {transportSnapshot,subscribeTransport} from './transportState.js'
import {rideHeight} from './transportMotion.js'
import {WORLD_HEIGHT_SCALE} from './worldScale.js'
import PanelMover from './PanelMover.jsx'

function Model({kind,player,...props}){
 const {scene}=useLibraryModel(import.meta.env.BASE_URL+'models/library_transport.glb')
 const model=useMemo(()=>{const copy=scene.getObjectByName(kind).clone(true);copy.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});return copy},[scene,kind])
 const wheels=useMemo(()=>{const result=[];model.traverse(o=>{if(o.userData.wheelRadius)result.push({node:o,base:o.quaternion.clone()})});return result},[model])
 useFrame(()=>{const r=player?.current?.ride;if(!r||r.kind!==kind)return;for(const w of wheels){w.node.quaternion.copy(w.base);w.node.rotateX(-r.distance/w.node.userData.wheelRadius)}},-2)
 return <primitive object={model} {...props}/>
}
export function TransportStation({time='noon'}){
 const ride=useSyncExternalStore(subscribeTransport,transportSnapshot,transportSnapshot)
 return <Suspense fallback={null}><group name="Library transport stop" position={[STATION.x,0,STATION.z]}>
  <Model kind="station"/>
  <pointLight position={[0,2.45,STATION.parkingZ+.3]} color="#ffe0ac" intensity={time==='evening'?3:.4} distance={8} decay={2}/>
  <Text position={[0,2.65,STATION.parkingZ-1.50]} rotation={[0,Math.PI,0]} fontSize={.15} color="#344a40" anchorX="center">PETITE ESCALE · BIKE / BOARD / BOO</Text>
  <Text position={[0,.026,STATION.boardingZ]} rotation={[-Math.PI/2,0,Math.PI]} fontSize={.18} color="#344a40" anchorX="center" userData={{noCameraCollision:true}}>BOARD HERE · E</Text>
  {PARKED.map(p=><group key={p.kind} position={[p.x-STATION.x,0,p.z-STATION.z]} visible={!ride.riding||ride.kind!==p.kind}><Model kind={p.kind}/></group>)}
 </group></Suspense>
}
export function RidingTransport({player,world}){
 const root=useRef(),models=useRef({})
 useFrame(()=>{
  const s=player.current,r=s.ride;if(!root.current)return
  root.current.visible=!!r;if(!r)return
  root.current.position.set(s.x,s.level*WORLD_HEIGHT_SCALE,s.z);root.current.rotation.set(0,r.yaw,0)
  // Both wheels follow the same terrain surface; the character shares this pitch.
  const a=rideHeight(s.x-Math.sin(r.yaw)*.55,s.z-Math.cos(r.yaw)*.55,world.current.world,s.level),b=rideHeight(s.x+Math.sin(r.yaw)*.55,s.z+Math.cos(r.yaw)*.55,world.current.world,s.level)
  root.current.rotation.x=a!==null&&b!==null?Math.atan2(b-a,1.1):0
  for(const [kind,node] of Object.entries(models.current))if(node)node.visible=kind===r.kind
 },-2.5)
 return <Suspense fallback={null}><group ref={root} visible={false} userData={{player:true,noCameraCollision:true}} name="Ridden transport">
  {['bicycle','motorcycle','skateboard'].map(kind=><group key={kind} ref={n=>models.current[kind]=n}><Model kind={kind} player={player}/></group>)}
 </group></Suspense>
}
export function TransportControls({hidden=false}){
 const s=useSyncExternalStore(subscribeTransport,transportSnapshot,transportSnapshot)
 if(hidden||!s.available&&!s.riding)return null
 return <aside className="transport-controls" data-movable-panel aria-label="야외 교통수단">
  <PanelMover name="교통수단 창" compact label={s.riding?VEHICLES[s.kind].label+' · '+s.speed+' km/h':'작은 정거장'}/>
  {s.riding&&<span>WASD · 방향패드로 이동 / 놓으면 감속<br/>바닥을 누르면 내려서 자동 이동</span>}
  {!s.riding&&<span>정거장 안 탑승 구역입니다. E 또는 아래 버튼으로 타세요.</span>}
  {s.blocked&&<span role="status">앞쪽 공간이 좁습니다. 방향을 바꾸거나 내려 걸어주세요.</span>}
  {s.message&&<span role="status">{s.message}</span>}
  <div className="transport-actions">{s.riding&&<button onClick={()=>window.dispatchEvent(new Event('library-transport-brake'))}>멈추기</button>}
  <button onClick={()=>window.dispatchEvent(new Event('library-transport-toggle'))}>{s.riding?'내리기 · 정거장에 돌려보내기':VEHICLES[s.kind].label+' 타기'}</button></div>
 </aside>
}
