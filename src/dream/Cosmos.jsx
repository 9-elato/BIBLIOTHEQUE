import React from 'react'
import StaticBatch from '../StaticBatch.jsx'
import {Planet,Stars} from './Sky.jsx'
import {Shelf,Ring,Post,Star,FlyingBook,Sparkles,gold} from './Workshop.jsx'

export default function Cosmos(){
 return <>
 <mesh rotation={[-Math.PI/2,0,0]} receiveShadow>
 <circleGeometry args={[9.2,64]}/><meshPhysicalMaterial color="#283155" metalness={.29} roughness={.13} clearcoat={1} transparent opacity={.58} depthWrite={false}/>
 </mesh>
 <group position={[0,-3,0]}><Stars galaxy radius={12} count={1250}/></group>
 <StaticBatch>
 {[1.69,3.63,5.7,7,8.9].map(r=><Ring key={r} p={[0,.022,0]} r={r} w={.025} c="#b8cbff" m="lit"/>)}
 {Array.from({length:24},(_,i)=><group key={i} rotation={[0,i*Math.PI/12,0]}>
 <Star p={[0,.04,5.7]} rot={[-Math.PI/2,0,0]} r={i%3?.077:.21}/>
 {i%12>=3&&i%12<=9&&<group position={[0,0,8.83]} rotation={[0,Math.PI,0]}>
 <Shelf rows={i%2?6:8} width={2.22}/>
 <Post p={[-1.07,2.72,.31]} r={.049} h={5.44} c={gold}/>
 <Star p={[-1.07,5.54,.31]} r={.18}/>
 </group>}
 </group>)}
 <Ring r={8.9} p={[0,5.29,0]} w={.07}/>
 </StaticBatch>
 {[-1,1].map(k=><group key={k} position={[k*5.7,2,2.6]} rotation={[.18,k*.8,.14]}><FlyingBook c="#866eaa"/></group>)}
 <Planet id="rings" p={[5,6,-22]} r={5.2}/>
 <Planet id="luna" p={[-9,2,-15]} r={2.35}/>
 <Planet id="storm" p={[16,3,6]} r={4.1}/>
 <pointLight position={[0,4,-.9]} intensity={33} distance={13} color="#aba9ff"/>
 <Sparkles p={[0,2,0]} span={[15,5,15]} count={132} color="#c5dcff"/>
 </>
}
