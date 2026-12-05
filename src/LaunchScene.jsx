import React,{Suspense,useEffect,useRef} from 'react'
import {Canvas,useFrame,useThree} from '@react-three/fiber'
import {OrbitControls} from '@react-three/drei'
import {characterProfile} from './avatarCharacters.js'
import {useLibraryModel} from './useLibraryModel.js'
import FoxAvatar from './FoxAvatar.jsx'
import LabradorAvatar from './LabradorAvatar.jsx'
import GhostGLB from './GhostGLB.jsx'

function ManorAsset({onReady}){
 useLibraryModel(import.meta.env.BASE_URL+'models/manor_estate.glb')
 useEffect(()=>{onReady('manor')},[onReady])
 return null
}
function Rendered({id,onReady}){
 const frames=useRef(0),invalidate=useThree(s=>s.invalidate)
 useFrame(()=>{if(++frames.current===2)onReady(id);if(frames.current<2)invalidate()})
 return null
}
function Exhibit({character,onReady}){
 const moving=useRef(false),pose=useRef({amount:0}),player=useRef({x:0,z:0,level:0,character})
 const profile=characterProfile(character),Avatar=profile.family==='ghost'?GhostGLB:profile.family==='dog'?LabradorAvatar:FoxAvatar
 return <group rotation={[0,Math.PI,0]}><Avatar character={character} moving={moving} pose={pose} player={player}/><Rendered key={character} id={character} onReady={onReady}/></group>
}
function ContextLossObserver(){
 const canvas=useThree(s=>s.gl.domElement)
 useEffect(()=>{
  const lost=event=>{
   // R3F deliberately releases this context when the preview is unmounted.
   if(!canvas.isConnected)return
   event.preventDefault();window.dispatchEvent(new CustomEvent('library-launch-error',{detail:'3D 화면 연결이 중단되었습니다. 다시 시도해 주세요.'}))
  }
  canvas.addEventListener('webglcontextlost',lost)
  return()=>canvas.removeEventListener('webglcontextlost',lost)
 },[canvas])
 return null
}
export default function LaunchScene({character,onTask,onCharacterReady,rotation=0,active=false,reduceMotion=false}){
 const controls=useRef()
 return <Canvas camera={{position:[0,1.4,4.5],fov:38}} dpr={[1,1.5]} frameloop={!active||reduceMotion?'demand':'always'} gl={{alpha:true,powerPreference:'low-power'}}>
  <ContextLossObserver/>
  <ambientLight intensity={1.7}/><hemisphereLight args={['#fff3d5','#665343',1.2]}/><directionalLight position={[3,5,4]} intensity={3} color="#fff1da"/><directionalLight position={[-3,2,-3]} intensity={2} color="#b7cbd0"/>
  <Suspense fallback={null}><ManorAsset onReady={onTask}/></Suspense>
  <mesh position={[0,-.13,0]}><cylinderGeometry args={[1.15,1.2,.22,64]}/><meshStandardMaterial color="#31231b" roughness={.65}/></mesh>
  <mesh position={[0,-.012,0]}><cylinderGeometry args={[1.12,1.12,.025,64]}/><meshStandardMaterial color="#ae8b50" metalness={.65} roughness={.42}/></mesh>
  <Suspense fallback={null}><group rotation={[0,rotation,0]}><Exhibit key={character} character={character} onReady={onCharacterReady}/></group></Suspense>
  <OrbitControls ref={controls} enabled={active} target={[0,1,0]} enablePan={false} minDistance={3} maxDistance={5.8} minPolarAngle={Math.PI*.25} maxPolarAngle={Math.PI*.57} enableDamping={!reduceMotion}/>
 </Canvas>
}
