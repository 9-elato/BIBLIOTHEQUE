import React from 'react'
import {Text} from '@react-three/drei'
import {Box as B} from './GroundFloor.jsx'
import BlenderPropGeometry from './BlenderPropGeometry.jsx'
import {SCENT_ROOM} from './scentRoomLayout.js'
import {canReachEvent} from './interactionReach.js'
import {perfumes,teas} from './scentCollection.js'
const wood='#533e30',cream='#e5d6bb',brass='#af915c'
function Cylinder({p,r=.1,h=.2,c=cream,glass=false}){return <mesh position={p}><BlenderPropGeometry kind="cylinder" args={[r,r,h,16]}/><meshStandardMaterial color={c} roughness={glass?.24:.75} metalness={glass?.08:0}/></mesh>}
function Strip({p,s}){return <mesh position={p}><BlenderPropGeometry kind="box" args={s}/><meshStandardMaterial color="#ffe5b5" emissive="#ffd392" emissiveIntensity={.6}/></mesh>}
export default function ScentRoom({onOpen,time}){
 const h=SCENT_ROOM.height
 const inspect=kind=>e=>{e.stopPropagation();if(canReachEvent(e))onOpen?.('scent-'+kind)}
 return <group>
 {/* Shell and a single level floor are separate from the study's existing floor. */}
 <B p={[-7.25,h/2,-17.0875]} s={[.18,h,3.775]} c={cream}/>
 <B p={[-1.6,h/2,-17.0875]} s={[.18,h,3.775]} c={cream}/>
 <B p={[-4.425,h/2,-15.2]} s={[5.83,h,.18]} c={cream}/>
 <B p={[-4.425,h+.08,-17.0875]} s={[5.83,.16,3.95]} c={wood}/>
 {[-7.13,-1.72].map(x=><B key={x} p={[x,.12,-17.1]} s={[.06,.24,3.6]} c={wood}/>)}
 <B p={[-4.425,.12,-15.31]} s={[5.45,.24,.06]} c={wood}/>
 {SCENT_ROOM.door.map(x=><B key={x} p={[x,2.1,-19]} s={[.10,4.2,.30]} c={wood}/>)}
 <B p={[-3.1,4.23,-19]} s={[2,.12,.30]} c={wood}/>
 <Text position={[-3.1,4.52,-19.14]} rotation={[0,Math.PI,0]} fontSize={.16} color={brass}>향과 차의 방</Text>
 {/* Deep amber bottles, stoppers and paper scent strips in a walnut display. */}
 <group position={[-6.45,0,-17.025]} rotation={[0,Math.PI/2,0]} onClick={inspect('perfume')}>
 <B p={[0,.52,0]} s={[2.65,1.04,1]} c={wood}/><B p={[0,2.3,-.45]} s={[2.65,2.6,.10]} c="#776149"/>
 {[-1.28,1.28].map(x=><B key={x} p={[x,2.3,0]} s={[.1,2.6,1]} c={wood}/>)}
 {[1.08,1.92,2.76,3.58].map(y=><group key={y}><B p={[0,y,0]} s={[2.65,.08,1]} c={wood}/><Strip p={[0,y-.055,.32]} s={[2.35,.02,.035]}/></group>)}
 {perfumes.map((item,i)=><group key={item.id} position={[-.86+(i%4)*.58,1.12+Math.floor(i/4)*.84,0]} onClick={inspect('perfume:'+item.id)}>
 <Cylinder p={[0,.19,0]} r={i%2?.13:.16} h={.36} c={item.color} glass/>
 <Cylinder p={[0,.40,0]} r={.07} h={.06} c={brass}/><B p={[0,.48,0]} s={[.15,.13,.15]} c="#292b28"/>
 <B p={[0,.19,.16]} s={[.17,.17,.012]} c={cream}/>
 <Text position={[0,.19,.168]} fontSize={.031} maxWidth={.155} textAlign="center" color={wood}>{item.label||item.name}</Text>
 </group>)}
 <B p={[0,.64,.51]} s={[2.3,.025,.025]} c={brass}/>
 <Text position={[0,3.85,.35]} fontSize={.17} color={wood}>PARFUM · 향의 기록</Text>
 </group>
 {/* Closed leaf tins stay apart from the scent cabinet; cups and teapot have their own tray. */}
 <group position={[-3.45,0,-15.85]} rotation={[0,Math.PI,0]} onClick={inspect('tea')}>
 <B p={[0,.55,0]} s={[2.9,1.1,.7]} c={wood}/><B p={[0,1.16,0]} s={[2.96,.12,.74]} c={cream}/>
 {[1.9,2.72].map((y,row)=><group key={y}><B p={[0,y,-.04]} s={[2.9,.08,.58]} c={wood}/><Strip p={[0,y-.05,.20]} s={[2.65,.018,.025]}/>{teas.slice(row*5,row*5+5).map((item,i)=><group key={item.id} position={[-1.04+i*.52,y,0]} onClick={inspect('tea:'+item.id)}><Cylinder p={[0,.24,-.04]} r={.18} h={.40} c={item.color}/><Cylinder p={[0,.46,-.04]} r={.19} h={.04} c={brass}/><B p={[0,.25,.15]} s={[.22,.20,.014]} c={cream}/><Text position={[0,.25,.16]} fontSize={.036} maxWidth={.20} textAlign="center" color={wood}>{item.label||item.name}</Text></group>)}</group>)}
 <B p={[0,1.24,.04]} s={[1.75,.04,.56]} c={wood}/>
 <Cylinder p={[-.43,1.41,.04]} r={.19} h={.28}/><Cylinder p={[-.43,1.57,.04]} r={.20} h={.04}/><Cylinder p={[-.43,1.62,.04]} r={.05} h={.05} c={brass}/>
 <B p={[-.69,1.44,.04]} s={[.22,.09,.10]} c={cream} rot={[0,0,.25]}/>
 <mesh position={[-.18,1.43,.04]}><BlenderPropGeometry kind="torus" args={[.12,.025,8,20]}/><meshStandardMaterial color={cream}/></mesh>
 {[.25,.65].map(x=><group key={x}><Cylinder p={[x,1.28,.08]} r={.16} h={.025}/><Cylinder p={[x,1.36,.08]} r={.10} h={.13}/><Cylinder p={[x,1.43,.08]} r={.08} h={.008} c="#987045"/></group>)}
 <Text position={[0,3.53,.22]} fontSize={.16} color={wood}>TEA · 찻잎과 다구</Text>
 </group>
 <B p={[-4.6,1.18,-18.1]} s={[.65,.06,.44]} c={wood}/>{[-.15,0,.15].map(x=><B key={x} p={[-4.6+x,1.22,-18.1]} s={[.055,.014,.27]} c={cream}/>)}
 <B p={[-4.6,.58,-18.1]} s={[.08,1.16,.08]} c={brass}/><B p={[-4.6,.04,-18.1]} s={[.42,.08,.34]} c={wood}/>
 <Strip p={[-4.4,5.48,-17]} s={[1.1,.08,.55]}/>
 <pointLight position={[-4.4,4.5,-17]} intensity={time==='evening'?6:4} distance={8} color="#ffe2b6"/>
 </group>
}
