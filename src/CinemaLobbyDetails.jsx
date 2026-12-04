import React from 'react'
import {Text} from '@react-three/drei'
import {Box as B} from './GroundFloor.jsx'
import BlenderPropGeometry from './BlenderPropGeometry.jsx'
import {SoftPad} from './CafeSoftSeat.jsx'
import {canReachEvent} from './interactionReach.js'
import {LOBBY_FIXTURES} from './cinemaLobbyLayout.js'
const brass='#b49a61',wood='#302c2b',cream='#ecdfc5'
function Label({text,p,size=.15,turn=0}){return <Text position={p} rotation={[0,turn,0]} fontSize={size} color={cream} anchorX="center" maxWidth={3}>{text}</Text>}
function Sphere({p,s,c}){return <mesh position={p} scale={s}><BlenderPropGeometry kind="sphere" args={[1,10,8]}/><meshStandardMaterial color={c} roughness={.8}/></mesh>}
function Glow({p,s}){return <mesh position={p}><BlenderPropGeometry kind="box" args={s}/><meshStandardMaterial color="#ffe7b5" emissive="#ffd097" emissiveIntensity={.65}/></mesh>}
function Glass({p,s}){return <mesh position={p}><BlenderPropGeometry kind="box" args={s}/><meshStandardMaterial color="#c5dfdc" transparent opacity={.14} roughness={.2} depthWrite={false}/></mesh>}
function Slipper({x,y,z}){return <group position={[x,y,z]}><SoftPad p={[0,.035,0]} s={[.18,.07,.40]} c="#a58d6c"/><SoftPad p={[0,.10,.07]} s={[.19,.15,.25]} c="#eee4ce" fabric="linen"/>{[-.04,.04].map(a=><Sphere key={a} p={[a,.18,.12]} s={[.014,.018,.014]} c="#302c28"/>)}</group>}
export default function CinemaLobbyDetails({onPrepare}){
 const inspect=e=>{e.stopPropagation();if(canReachEvent(e))onPrepare?.({type:'cafe-sign',cinemaLobby:true})}
 return <group>
 {/* An always-open cinema portal: decorative leaves stay against the side walls. */}
 {[-31,-29].map(x=><group key={x}><B p={[x,2.25,14.4]} s={[.12,4.5,1.2]} c={wood}/><B p={[x,2.2,13.76]} s={[.13,4.3,.06]} c={brass}/><B p={[x,1.1,14.4]} s={[.13,1.8,.9]} c="#55353b"/></group>)}
 <B p={[-30,4.48,13.76]} s={[2.1,.5,.18]} c={wood}/><B p={[-30,4.77,13.76]} s={[2.25,.08,.25]} c={brass}/>
 <Label text="PETIT CINÉMA" p={[-30,4.48,13.65]} size={.20} turn={Math.PI}/>
 <Label text="5 SEATS · 조용한 영화 한 편" p={[-30,3.95,13.67]} size={.10} turn={Math.PI}/>
 {[-31.3,-28.7].map(x=><group key={x}><B p={[x,2.7,15.17]} s={[.24,.6,.12]} c={wood}/><Glow p={[x,2.7,15.25]} s={[.12,.42,.05]}/></group>)}
 <Label text="작은 극장 · 관람 준비" p={[-25,3.35,15.20]} size={.24}/>
 {LOBBY_FIXTURES.map(f=><group key={f.id} position={[f.x,0,f.z]} onClick={inspect}>
  <B p={[0,.53,0]} s={[f.width,1.06,f.depth]} c={wood}/><B p={[0,1.10,0]} s={[f.width+.04,.08,f.depth+.04]} c={brass}/>
  {f.id==='popcorn'&&<>
   <B p={[0,1.23,0]} s={[1.35,.18,1.05]} c="#763f3c"/><B p={[0,2.65,0]} s={[1.48,.24,1.15]} c="#763f3c"/>
   {[-.65,.65].flatMap(x=>[-.48,.48].map(z=><B key={x+','+z} p={[x,1.94,z]} s={[.055,1.25,.055]} c={brass}/>))}
   <Glass p={[0,1.94,.48]} s={[1.25,1.18,.025]}/><Glass p={[-.65,1.94,0]} s={[.025,1.18,.95]}/><Glass p={[.65,1.94,0]} s={[.025,1.18,.95]}/>
   <mesh position={[0,2.25,0]}><BlenderPropGeometry kind="cylinder" args={[.3,.25,.24,18]}/><meshStandardMaterial color="#77716a" metalness={.6} roughness={.35}/></mesh>
   <B p={[0,2.46,0]} s={[.04,.22,.04]} c={brass}/>
   {Array.from({length:36},(_,i)=><Sphere key={i} p={[-.51+(i%6)*.20,1.40+(i%3)*.045,-.35+Math.floor(i/6)*.14]} s={[.085,.08,.08]} c={i%3?cream:'#d5bc7d'}/>)}
   <Glow p={[0,2.50,.1]} s={[.8,.035,.4]}/><Label text="POPCORN" p={[0,2.65,.59]}/>
  </>}
  {f.id==='grill'&&<>
   <B p={[0,1.26,0]} s={[1.6,.24,1.05]} c="#aaa399"/><B p={[0,1.40,0]} s={[1.48,.05,.88]} c="#272a29"/>
   {Array.from({length:12},(_,i)=><B key={i} p={[-.66+i*.12,1.44,0]} s={[.018,.025,.8]} c="#766e61"/>)}
   {[-.39,.39].map(x=><group key={x}><Sphere p={[x,1.49,-.06]} s={[.21,.035,.29]} c="#c79659"/>{[-2,-1,0,1,2].map(i=><B key={i} p={[x+i*.066,1.49,.30]} s={[.035,.035,.25]} c="#c79659"/>)}</group>)}
   <B p={[0,2.28,-.50]} s={[1.85,.30,.32]} c="#464641"/><B p={[-.84,1.81,-.5]} s={[.055,.8,.055]} c={brass}/><B p={[.84,1.81,-.5]} s={[.055,.8,.055]} c={brass}/>
   <Glow p={[0,2.10,-.4]} s={[1.3,.025,.16]}/><Label text="버터구이 오징어" p={[0,1.22,.54]} size={.13}/>
   {[-.5,.5].map(x=><Sphere key={x} p={[x,1.25,.56]} s={[.05,.05,.025]} c="#343330"/>)}
  </>}
  {f.id==='supplies'&&<>
   <B p={[1.05,2.04,-.45]} s={[1.28,1.8,.06]} c="#2a3431"/>
   {[.44,1.66].map(x=><B key={x} p={[x,2.04,0]} s={[.06,1.8,.9]} c="#2a3431"/>)}
   {[1.17,2.91].map(y=><B key={y} p={[1.05,y,0]} s={[1.28,.06,.9]} c="#2a3431"/>)}
   {Array.from({length:3},(_,row)=><group key={row}><B p={[1.05,1.34+row*.45,0]} s={[1.12,.035,.70]} c={brass}/>{[-.34,0,.34].map(x=><group key={x}><mesh position={[1.05+x,1.53+row*.45,0]}><BlenderPropGeometry kind="cylinder" args={[.10,.10,.32,14]}/><meshStandardMaterial color="#713c35" metalness={.35} roughness={.35}/></mesh><B p={[1.05+x,1.53+row*.45,.102]} s={[.14,.10,.014]} c={cream}/></group>)}</group>)}
   <Glass p={[1.05,2.04,.45]} s={[1.15,1.65,.025]}/><B p={[1.55,2.0,.49]} s={[.035,.44,.05]} c={brass}/><Label text="COLD COLA" p={[1.05,2.99,.45]} size={.13}/>
   {Array.from({length:6},(_,i)=><SoftPad key={i} p={[-1.1,1.23+i*.16,0]} s={[1.0,.14,.72]} c={i%2?'#9c9f86':'#b79c89'} fabric="linen" seam/>)}
   <Label text="담요 · 한 장씩 가져가세요" p={[-1.1,.65,.52]} size={.13}/>
  </>}
  {f.id==='slippers'&&<>
   <B p={[0,1.9,-.59]} s={[1.7,1.6,.08]} c={wood}/>
   {[1.2,1.8,2.4].map(y=><group key={y}><B p={[0,y,0]} s={[1.7,.055,1.3]} c="#9b8363"/>{[-.55,0,.55].flatMap(x=>[-.12,.12].map(d=><Slipper key={x+','+d} x={x+d} y={y+.04} z={.18}/>))}</group>)}
   <Label text="실내화 · 9켤레" p={[0,2.85,.1]} size={.15}/>
  </>}
 </group>)}
 </group>
}
