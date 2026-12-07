import React from 'react'
import {Box as B} from './GroundFloor.jsx'
import {SoftPad} from './CafeSoftSeat.jsx'
import CeramicCup from './CeramicCup.jsx'
import {BASEMENT_HEIGHT as H,SPRING_COURT,COURT_WALLS,COURT_BENCH as bench} from './basementLayout.js'
export default function SpringCourtyard({time}){const [l,r,b,f]=SPRING_COURT;return <group name="spring-dry-courtyard">
 <B p={[(l+r)/2,H-.12,(b+f)/2]} s={[r-l,.24,f-b]} c="#78694f"/>
 {Array.from({length:33},(_,i)=><B key={i} p={[(l+r)/2,H+.004,b+.2+i*.4]} s={[r-l,.008,.012]} c="#504d3b"/>)}
 {COURT_WALLS.map(({id,rect:[a,c,d,e]})=><group key={id}><B p={[(a+c)/2,H+2.9,(d+e)/2]} s={[c-a,5.8,e-d]} c="#69705b"/><B p={[(a+c)/2,.65,(d+e)/2]} s={[c-a+.08,.14,e-d+.08]} c="#879073"/></group>)}
 <group name={bench.id} position={[bench.x,H,bench.z]} rotation={[0,bench.turn,0]}>
 <B p={[0,.39,0]} s={[2.5,.14,.82]} c="#866b4d"/>{[-1,1].map(x=><B key={x} p={[x,.18,0]} s={[.12,.36,.68]} c="#4d4936"/>)}
 <B p={[0,.88,-.35]} s={[2.5,.8,.12]} c="#866b4d"/><SoftPad p={[0,.515,.03]} s={[2.35,.11,.72]} c="#d3c9ad" seam fabric="linen"/>
 {[-.63,.63].map(x=><SoftPad key={x} p={[x,.91,-.2]} s={[1.05,.58,.17]} c="#a6b197" seam fabric="linen"/>)}
 </group>
 <B p={[8.15,H+.72,11.575]} s={[.9,.10,.65]} c="#887257"/><B p={[8.15,H+.34,11.575]} s={[.12,.68,.45]} c="#5b513d"/>
 <group position={[8.15,H+.77,11.575]} scale={.65}><CeramicCup/></group>
 {[0,1].map(i=><SoftPad key={i} p={[8.16,H+.79+i*.075,11.35]} s={[.38,.07,.25]} c="#ddd4b9" fabric="linen" seam/>)}
 <B p={[12.15,H+.23,17]} s={[3.1,.46,3.8]} c="#5c654e"/>
 {Array.from({length:20},(_,i)=><mesh key={i} position={[10.9+(i%4)*.78,H+.65,15.5+Math.floor(i/4)*.66]} scale={[.25,.4,.25]}><sphereGeometry args={[1,8,6]}/><meshStandardMaterial color={i%2?'#7c8b61':'#4e694e'} roughness={1}/></mesh>)}
 {[8.1,12.6].map((x,i)=><group key={x} position={[x,H+.4,i?18.9:9]}><B s={[.22,.8,.22]} c="#4c5546"/><B p={[0,.24,0]} s={[.24,.16,.24]} c="#eed6a4" glow="#d5b77a"/></group>)}
 <pointLight position={[9.6,H+2.3,11]} intensity={time==='evening'?11:8} distance={12} color="#ffe0ac"/>
 </group>}
