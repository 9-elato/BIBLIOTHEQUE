import React from 'react'
import {Box,Ball,Tube,Ring,Mug} from './AlleyPrimitives.jsx'
import {TAVERN_FIXTURES} from './tavernLayout.js'

export function Candle({position=[0,0,0]}){return <group position={position} name="tavern-candle"><Tube p={[0,.025,0]} r={.13} h={.05} c="#9c7944" metal={.7}/><Tube p={[0,.17,0]} r={.045} h={.27} c="#ded0aa"/><mesh position={[0,.335,0]} scale={[.027,.065,.027]}><sphereGeometry args={[1,8,6]}/><meshStandardMaterial color="#ffdf94" emissive="#ffac42" emissiveIntensity={1.5}/></mesh></group>}
function Bottle({i=0}){return <group><Tube p={[0,.2,0]} r={.095} h={.4} c={['#385044','#694333','#807247'][i%3]}/><Tube p={[0,.46,0]} r={.04} h={.16} c="#4a4c35"/><Tube p={[0,.55,0]} r={.045} h={.025} c="#b69a60"/><Box p={[0,.22,.095]} s={[.12,.13,.008]} c="#cbbd96" finish="none"/></group>}
export function TavernFire(){return <group name="tavern-hearth-fire">{[-1,0,1].map(i=><group key={i} position={[i*.35,0,0]}><Tube p={[0,.12,0]} r={.085} h={.7} c="#38271e" rot={[Math.PI/2,0,.2*i]}/><mesh position={[0,.35,0]} scale={[.13,.32+Math.abs(i)*.08,.1]}><sphereGeometry args={[1,10,8]}/><meshStandardMaterial color="#e6a14e" emissive="#ef7e23" emissiveIntensity={1.1}/></mesh></group>)}</group>}
function Armchair(){return <group name="walnut-leather-armchair">
 {[-1,1].flatMap(x=>[-1,1].map(z=><Box key={x+':'+z} p={[x*.45,.15,z*.45]} s={[.11,.3,.11]} c="#30251e"/>))}
 <Box p={[0,.39,0]} s={[1.16,.2,1.16]} c="#3c2b23"/>
 <Ball p={[0,.53,.06]} s={[.47,.09,.48]} c="#68503c"/>
 <Ball p={[0,1.01,-.48]} s={[.52,.53,.13]} c="#574332"/>
 {[-1,1].map(a=><group key={a}><Ball p={[a*.51,.72,0]} s={[.11,.15,.55]} c="#58432f"/>{[-.3,0,.3].map(z=><Ball key={z} p={[a*.61,.72,z]} s={[.015,.015,.015]} c="#aa8a50" metal={.5}/>)}</group>)}
 </group>}
function Chair(){return <group>{[-1,1].flatMap(x=>[-1,1].map(z=><Box key={x+':'+z} p={[x*.32,.24,z*.34]} s={[.075,.48,.075]} c="#35271f"/>))}<Box p={[0,.5,0]} s={[.8,.10,.82]} c="#76553a"/>{[-1,1].map(a=><Box key={a} p={[a*.32,.91,-.36]} s={[.07,.78,.07]} c="#35271f"/>)}{[.77,1.02,1.22].map(y=><Box key={y} p={[0,y,-.36]} s={[.7,.1,.07]} c="#5c402b"/>)}</group>}
function Fixture({f}){
 if(f.type==='armchair')return <Armchair/>
 if(f.type==='chair')return <Chair/>
 if(f.type==='round')return <><Tube p={[0,.07,0]} r={f.w*.27} h={.14} c="#35271f"/><Tube p={[0,.44,0]} r={.1} h={.74} c="#433024"/><Tube p={[0,.84,0]} r={f.w/2} h={.1} c="#79593d"/><Candle position={[-f.w*.19,.89,0]}/><group position={[f.w*.18,.89,.1]} scale={.8}><Mug color="#ac9874"/></group>{f.id==='reading-table'&&<Box p={[0,.915,-.18]} s={[.25,.05,.22]} c="#524e37"/>}</>
 if(f.type==='counter')return <><Box p={[0,.53,0]} s={[f.w-.12,1.06,f.d-.06]} c="#37271f"/><Box p={[0,1.13,0]} s={[f.w,.14,f.d]} c="#6c4931"/>{[-3,-1.5,0,1.5,3].map(z=><group key={z}><Box p={[f.w/2-.025,.57,z]} s={[.05,.76,1.28]} c="#4c3427"/><Box p={[f.w/2-.02,.17,z]} s={[.055,.035,1.31]} c="#a4814b"/>{z<1?<group position={[0,1.2,z]}><Mug color="#c4b698"/><Candle position={[-.3,0,.4]}/></group>:<group position={[0,1.2,z]}><Tube p={[0,.14,0]} r={.10} h={.28} c="#ba975c" metal={.6}/><Tube p={[.25,.045,0]} r={.015} h={.3} rot={[Math.PI/2,0,0]} c="#b18b52" metal={.7}/></group>}</group>)}</>
 if(f.type==='shelf')return <group rotation={[0,Math.PI/2,0]}><Box p={[0,1.55,-.29]} s={[f.d,3.1,.06]} c="#33271f"/>{[.4,1.15,1.9,2.65].map((y,row)=><group key={y}><Box p={[0,y,0]} s={[f.d,.07,.65]} c="#6b4d32"/>{Array.from({length:12},(_,i)=><group key={i} position={[(i-5.5)*.75,y+.035,0]}>{row===3&&i%3===0?<Mug color="#b6aa8e"/>:<Bottle i={i+row}/>}</group>)}</group>)}</group>
 if(f.type==='fireplace')return <group rotation={[0,-Math.PI/2,0]}><Box p={[0,1.6,-.35]} s={[3.6,3.2,.8]} c="#63594b" finish="plaster"/><Box p={[0,1,.08]} s={[2.6,1.8,.08]} c="#201b17" finish="none"/>{[-1,1].map(a=><Box key={a} p={[a*1.5,.98,.35]} s={[.48,1.96,.65]} c="#81705a" finish="plaster"/>)}<Box p={[0,2.02,.25]} s={[3.6,.19,.95]} c="#927d5e" finish="plaster"/><Box p={[0,.10,.3]} s={[3.55,.20,.95]} c="#655641" finish="plaster"/><group position={[0,.2,.45]}><TavernFire/></group><Candle position={[-1.25,2.115,.24]}/><Candle position={[1.25,2.115,.24]}/></group>
 if(f.type==='pocket')return <Box p={[0,.045,0]} s={[f.w,.09,f.d-.04]} c="#76624b" finish="plaster"/>
 return <group>{[0,1,2].map(i=><Tube key={i} p={[(i-1)*.20,.13+i%2*.14,0]} r={.11} h={.65} rot={[Math.PI/2,0,0]} c="#513d2a"/>)}</group>
}
export default function TavernFixtures(){return <group>{TAVERN_FIXTURES.map(f=><group key={f.id} name={'shop-fixture-leaky-cauldron-'+f.id} position={[f.x,0,f.z]} rotation={[0,f.turn||0,0]}><Fixture f={f}/></group>)}</group>}
