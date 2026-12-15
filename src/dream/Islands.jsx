import React,{useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import {Ball,Box,Post,Ring,Star,gold,ink,stone,wood} from './Workshop.jsx'
import {FlowerPot,Tree,Waterfall} from './Garden.jsx'
import StaticBatch from '../StaticBatch.jsx'
import {REALMS} from './atlas.js'

function Turret({p,scale=1,roof=ink}){
 return <group position={p} scale={scale}><Post p={[0,2,0]} r={.88} b={1.03} h={4} c="#b9a6a0" m="stone"/>
 {[.18,3.72,4].map(y=><Post key={y} p={[0,y,0]} r={1.09} h={.17} c="#77676b"/>)}
 {[0,1.57,3.14,4.71].map(t=><group key={t} rotation={[0,t,0]}><Box p={[0,2.8,.948]} s={[.29,.91,.033]} c="#ffde9a" m="lit"/>
 <Ball p={[0,3.25,.948]} s={[1,1,.16]} r={.146} c="#ffde9a" m="lit"/></group>)}
 <Post p={[0,7.57,0]} r={.039} h={1.13} c={gold}/>
 <Box p={[.49,7.81,0]} s={[.97,.53,.05]} c="#922f50"/><Star p={[.48,7.81,.04]} r={.173}/>
 <Post p={[0,5.58,0]} r={.033} b={1.26} h={3.05} c={roof}/><Ball p={[0,7.17,0]} r={.135} c={gold}/></group>
}

export function Bridge({bounds:[back,front]}){
 const count=Math.ceil((front-back)/.68),step=(front-back)/count
 return <group>{Array.from({length:count},(_,i)=>{
 const beam=i%4===0,spell=i>count*.32&&i<count*.65
 return <group key={i} position={[0,0,back+step*(i+.5)]}>
 <Box p={[0,-.122,0]} s={[3,.24,step-.012]} c={beam?'#987b65':i%2?'#a18774':'#947962'}/>
 {[-1,1].map(k=>back===-10&&k===1&&Math.abs(back+step*(i+.5))<1.5?null:<group key={k} position={[k*1.42,0,0]}>
 <Box p={[0,-.26,0]} s={[.14,.31,step+.014]} c={wood}/>
 {beam&&<><Post p={[0,.58,0]} r={.073} h={1.24} c="#544347"/><Ball p={[0,1.24,0]} r={.089} c="#ffda94" m="lit"/></>}
 {spell?<Box p={[0,.62,0]} s={[.035,1.16,step]} c="#97baff" m="glass"/>:<Box p={[0,1.07,0]} s={[.125,.087,step+.01]} c={wood}/>}
 <Box p={[0,.23,0]} s={[.042,.039,step+.008]} c={spell?'#a8d4ff':gold} m={spell?'lit':undefined}/>
 </group>)}
 </group>})}</group>
}
export function Rock({p,s,c='#4a505e',rot}){
 return <mesh position={p} scale={s} rotation={rot}><dodecahedronGeometry args={[1,0]}/><meshStandardMaterial color={c} roughness={.94} flatShading/></mesh>
}
export function Land({r,c}){
 return <group><Post p={[0,-.29,0]} r={r+.08} b={r*.98} h={.58} n={44} c={c} m="stone"/>
 <Post p={[0,-r*.61,0]} r={r*.96} b={.38} h={r*1.14} n={12} c="#615863"/>
 {Array.from({length:17},(_,i)=><group key={i} rotation={[0,i*2.4,0]}>
 <Rock p={[0,-r*.34,r*.69]} s={[r*.33,r*(.26+i%4*.022),r*.32]} c={i%2?'#716673':'#5d5a6a'}/></group>)}
 </group>
}
export function FloatingCastle({p,scale=1}){
 return <group position={p} scale={scale}><Land r={4} c="#87a477"/>
 <Box p={[0,1.53,0]} s={[4.42,3.13,2.8]} c="#bdada2"/>
 <Box p={[0,1,1.42]} s={[1.06,2.1,.15]} c={wood}/>
 <Ring p={[0,2,1.49]} rot={[0,0,0]} arc={Math.PI} r={.58} w={.081}/>
 <Turret p={[0,0,-.79]} scale={1.34}/>
 {[-1,1].map(k=><group key={k}><Turret p={[k*1.97,0,1.11]} scale={.77}/><Turret p={[k*2.33,0,-1.06]} scale={.93}/></group>)}
 </group>
}
function DistantIsles({realm}){
 const root=useRef()
 useFrame(({clock})=>{root.current.position.y=.38*Math.sin(clock.elapsedTime*.44)})
 return <group ref={root} userData={{noCameraCollision:true}}><StaticBatch>
 <FloatingCastle p={[realm==='bridge'?0:-15,1,-26]} scale={1.15}/>
 <group position={[15,3,-13]} scale={.86}><Land r={3.1} c="#b3be90"/><Tree p={[0,0,0]} scale={1.34}/></group>
 <group position={[-14,-.35,9]}><Land r={3.4} c={stone}/><Turret p={[0,0,0]}/></group>
 </StaticBatch><Waterfall p={[14,3,-10.4]} h={11}/></group>
}
export function SkyBridge(){
 return <><StaticBatch><Bridge bounds={REALMS.bridge.bridge}/><Box p={[2.82,-.115,0]} s={[3.23,.23,3.1]} c={stone}/><Turret p={[-3.7,-7,12.8]} scale={1.75}/></StaticBatch>
 <DistantIsles realm="bridge"/></>
}
export default function Islands({realm,season,weather}){
 const m=REALMS[realm],rock=realm==='rock',castle=realm==='castle',garden=realm==='garden'
 return <>
 <StaticBatch revision={realm+weather+season}>
 <Land r={m.radius} c={rock?'#454855':garden?'#779865':'#ab9d89'}/>
 <Bridge bounds={m.bridge}/>
 <Ring p={[0,.016,0]} r={4.8} w={.034} c={gold}/>
 {Array.from({length:11},(_,i)=><Box key={i} p={[.12*Math.sin(i),.018,4.9-i*1.06]} s={[1.95,.04,1]} c={rock?'#656473':i%2?'#d8c5a8':'#c5b397'}/>)}
 {[-1,1].map(k=><group key={k}>
 {castle&&<><Turret p={[k*3.92,0,-4.48]} scale={k>0?1.22:1.02}/>
 <Turret p={[k*5.68,0,-1.46]} scale={.8}/><group position={[k*4.77,0,-3.27]} rotation={[0,k*.58,0]}>
 <Box p={[0,1.46,0]} s={[.96,2.92,3.42]} c="#b39c93" m="stone"/>
 <Box p={[0,2.92,0]} s={[1.09,.142,3.42]} c={stone}/>
 {[-1,0,1].map(t=><Box key={t} p={[0,3.16,t*.94]} s={[.96,.44,.47]} c="#bbaba0"/>)}
 <group position={[-k*.5,2.12,0]} rotation={[0,-k*1.57,0]}>
 <Box s={[.78,1.37,.032]} c="#873345"/><Star p={[0,.17,.038]} r={.225}/>
 <Box p={[0,.72,0]} s={[.96,.053,.081]} c={gold}/>
 </group></group>
 {Array.from({length:4},(_,i)=><Box key={i} p={[k*3.88,.09+i*.151,-1.44-i*.35]} s={[1.74,.16+i*.3,.37]} c={stone}/>)}</>}
 {rock?Array.from({length:7},(_,i)=>!(k===1&&i===4)&&<Rock key={i} p={[k*(4.8+Math.cos(i*.56)),.31,i-3]} s={[1,1.35+i%4*.46,.91]} c={i%2?'#373648':'#454d5c'}/>)
 :[0,1,2,3,4,5].map(i=><FlowerPot key={i} p={[k*(5.2-i*.28),0,2.34+i*.48]} i={i} season={season} weather={weather} scale={.83}/>)}
 </group>)}
 {garden&&<><Tree p={[-4.25,0,-3.75]} season={season} weather={weather}/><Rock p={[-4.89,1.22,-2.8]} s={[1.48,2.49,1.6]}/></>}
 {realm==='lens'&&[-1,1].map(k=><group key={k} position={[3.1*k,0,-4.5]}><Post p={[0,2.24,0]} r={.24} h={4.5} c={stone}/><Ball p={[0,4.62,0]} r={.32} c="#b7e2ff" m="lit"/></group>)}
 </StaticBatch>
 {garden&&<Waterfall p={[-4.3,3.11,-2.06]} h={2.81}/>}
 <DistantIsles realm={realm}/>
 </>
}
