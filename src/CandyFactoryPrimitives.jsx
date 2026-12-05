import React,{useMemo,useEffect} from 'react'
import * as THREE from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {Tube,Ring} from './AlleyPrimitives.jsx'
import {Sign} from './AlleySigns.jsx'
import {FACTORY_PALETTE as P} from './candyFactoryLayout.js'

export function SoftBlock({p=[0,0,0],s,c=P.cream,rot=[0,0,0],metal=0,name}){
 const geometry=useMemo(()=>new RoundedBoxGeometry(...s,2,Math.min(.10,...s.map(n=>n*.18))),[...s])
 useEffect(()=>()=>geometry.dispose(),[geometry])
 return <mesh name={name} position={p} rotation={rot} geometry={geometry} castShadow receiveShadow><meshStandardMaterial color={c} metalness={metal} roughness={metal?.32:.72}/></mesh>
}
export function FactoryLabel({text,sub,p,turn=0,w=3.2,h=.7,color=P.brass,ink=P.ink}){return <group position={p} rotation={[0,turn,0]}><SoftBlock p={[0,0,-.035]} s={[w+.08,h+.07,.07]} c={color} metal={.5}/><Sign text={text} sub={sub} position={[0,0,.012]} width={w} height={h} color={color} ink={ink}/></group>}
export function Sweet({color=P.pink,kind='bonbon',scale=1}){return <group scale={scale} name={'factory-sweet-'+kind}>
 {kind==='caramel'||kind==='toffee'?<SoftBlock p={[0,.14,0]} s={[.48,.28,.4]} c={color}/>:<mesh position={[0,.23,0]} scale={kind==='jelly'?[.25,.35,.19]:kind==='marshmallow'?[.32,.23,.28]:[.28,.23,.28]} castShadow><sphereGeometry args={[1,12,8]}/><meshPhysicalMaterial color={color} roughness={.18} clearcoat={1} metalness={kind==='star'?.3:0}/></mesh>}
 {kind==='lollipop'&&<><Tube p={[0,-.3,0]} r={.035} h={.7} c={P.cream}/><Ring p={[0,.23,.22]} r={.13} t={.026} c={P.cream}/></>}
 </group>}
export function CandyJar({color=P.pink,kind='bonbon',scale=1,label}){return <group scale={scale} name="factory-candy-jar">
 <mesh position={[0,.5,0]}><cylinderGeometry args={[.36,.38,.92,14,1,true]}/><meshPhysicalMaterial color="#d5f1ea" transparent opacity={.13} roughness={.08} depthWrite={false} side={THREE.DoubleSide}/></mesh>
 {[.05,.94].map(y=><Ring key={y} p={[0,y,0]} r={.36} t={.024} rot={[Math.PI/2,0,0]} c={P.brass}/>)}<Tube p={[0,1,0]} r={.38} h={.10} c={P.brass} metal={.6}/><Tube p={[0,1.12,0]} r={.07} h={.14} c={P.brass} metal={.6}/>
 {[0,1,2,3,4,5].map(i=><group key={i} position={[Math.sin(i*2.4)*.19,.09+Math.floor(i/2)*.24,Math.cos(i*2.4)*.18]} rotation={[0,i,.15]}><Sweet color={color} kind={kind} scale={.48}/></group>)}
 {label&&<FactoryLabel text={label} p={[0,.43,.38]} w={.48} h={.18}/>}
 </group>}
export function Parcel({p=[0,0,0],color=P.pink,scale=1,sticker=false}){return <group name="bonbon-gift-box" position={p} scale={scale}>
 <SoftBlock p={[0,.24,0]} s={[1.2,.48,.9]} c={color}/><SoftBlock p={[0,.50,0]} s={[1.24,.10,.94]} c={color}/>
 <SoftBlock p={[0,.56,0]} s={[.12,.024,.95]} c={P.brass}/><SoftBlock p={[0,.56,0]} s={[1.24,.024,.12]} c={P.brass}/>
 {[-1,1].map(a=><mesh key={a} position={[a*.14,.62,0]} rotation={[Math.PI/2,0,a*.5]} scale={[1,.6,1]}><torusGeometry args={[.16,.023,6,16]}/><meshStandardMaterial color={P.brass} metalness={.5} roughness={.3}/></mesh>)}
 {sticker&&<FactoryLabel text="Bonbon & Co." p={[0,.23,.46]} w={.67} h={.2}/>}
 </group>}
export function CurvedPipe({points,r=.15,color=P.copper,glass=false}){
 const curve=useMemo(()=>new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p))),[points])
 return <mesh><tubeGeometry args={[curve,64,r,10,false]}/>{glass?<meshPhysicalMaterial color="#d6f1ec" transparent opacity={.16} depthWrite={false} roughness={.10} side={THREE.DoubleSide}/>:<meshStandardMaterial color={color} metalness={.65} roughness={.34}/>}</mesh>
}
export function Valve({p,turn=0}){return <group name="brass-valve" position={p} rotation={[0,turn,0]}><Tube p={[0,0,-.16]} r={.08} h={.3} rot={[Math.PI/2,0,0]} c={P.brass} metal={.7}/><Ring r={.43} t={.055} c={P.brass}/>{[0,Math.PI/3,Math.PI*2/3].map(a=><SoftBlock key={a} s={[.78,.045,.055]} rot={[0,0,a]} c={P.brass} metal={.6}/>)}</group>}
