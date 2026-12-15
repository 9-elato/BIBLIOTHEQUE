import {miniatureModel} from './miniatureModel.js'
import BlenderPropGeometry from './BlenderPropGeometry.jsx'
import {atticRoofY} from './atticLayout'
import React,{Suspense,useMemo} from 'react'
import {useLibraryModel} from './useLibraryModel'
import {Box as B} from './GroundFloor'
import StaticBatch from './StaticBatch'
function Cushion({p,s,color='#cec0a4',rotation=[0,0,0]}){return <mesh position={p} rotation={rotation} scale={s}><BlenderPropGeometry kind="sphere" args={[1,20,12]}/><meshStandardMaterial color={color} roughness={.97}/></mesh>}
function Plant({x,z,y=0}){return <group position={[x,y,z]}><mesh position={[0,.25,0]}><BlenderPropGeometry kind="cylinder" args={[.23,.17,.5,12]}/><meshStandardMaterial color="#82704b" roughness={.83}/></mesh>{[0,1,2,3,4].map(i=><mesh key={i} position={[Math.sin(i*2.4)*.16,.6+i*.06,Math.cos(i*2.4)*.16]} rotation={[.3,i,.3]} scale={[.14,.38,.09]}><BlenderPropGeometry kind="sphere" args={[1,8,6]}/><meshStandardMaterial color={i%2?'#5e7150':'#394e37'} roughness={1}/></mesh>)}</group>}
export default function CozyTerrace({time}){
 const evening=['evening','night'].includes(time)
 return <group><Suspense fallback={null}><TerraceFurnitureModel/></Suspense><StaticBatch revision={time}>
  <B p={[-5.5,.055,12.25]} s={[2.65,.06,3.7]} c="#a79777"/>
  <Plant x={7.05} y={1} z={10.75}/><Plant x={-7.1} z={13.5}/>
  {/* Sparse strings follow the rear gable; the sky above the deck stays open. */}
  {[-1,1].map(side=><group key={side}>{Array.from({length:9},(_,i)=>{const x=side*(.15+i*.42),y=atticRoofY(x)-.15;return <group key={i}><B p={[x,y,6.83]} s={[.025,.30,.025]} c="#514b39"/><mesh position={[x,y-.13,6.83]}><BlenderPropGeometry kind="sphere" args={[.055,8,6]}/><meshStandardMaterial color="#ffe6b0" emissive="#ffbd62" emissiveIntensity={evening?2:.3}/></mesh></group>})}</group>)}
  {[[ -5.4,.87,13.25],[7.05,1.14,12.1]].map((p,i)=><group key={i} position={p}><B p={[0,0,0]} s={[.16,.26,.16]} c="#f2d7a0" glow={evening?'#efb763':undefined}/><B p={[0,.16,0]} s={[.22,.05,.22]} c="#574632"/></group>)}
 </StaticBatch><pointLight position={[-5.5,1.7,11.8]} color="#ffd293" intensity={evening?2.1:.45} distance={4.8} decay={2}/></group>
}

function TerraceFurnitureModel(){
 const {scene}=useLibraryModel(`${import.meta.env.BASE_URL}models/terrace_furniture.glb`)
 const model=useMemo(()=>miniatureModel(scene),[scene])
 return <primitive object={model} dispose={null}/>
}
