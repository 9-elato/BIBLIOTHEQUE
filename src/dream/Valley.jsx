import React from 'react'
import StaticBatch from '../StaticBatch.jsx'
import DragonFlight from './DragonFlight.jsx'
import {Land,Rock} from './Islands.jsx'
import {Waterfall,Tree} from './Garden.jsx'
import {Ball,Post,Ring,Star,Sparkles,gold} from './Workshop.jsx'

export default function Valley({season,weather,dragonFlight,saddle}){
 return <>
 <StaticBatch revision={season+weather}>
 <Land r={13} c="#52665d"/>
 {Array.from({length:33},(_,i)=><group key={i} rotation={[0,.29+i*.18,0]}>
 <Rock p={[0,2.1,14.6]} s={[3.2,4+i%5*1.6,2.9]} c={i%2?'#485664':'#544e62'}/>
 <Post p={[0,4,17.6]} h={11+i%6*2.1} b={4.6} r={1} n={7} c="#394452"/>
 {i%2===0&&<Tree p={[0,.08,11.32]} season={season} weather={weather} green scale={1.34}/>}
 </group>)}
 {[-1,1].map(k=><group key={k}>
 <Post p={[k*5.82,2.38,-3.6]} r={.41} b={.54} h={4.76} n={10} c="#515463"/>
 {[.26,4.29].map(h=><Post key={h} p={[k*5.82,h,-3.6]} r={.639} b={.68} h={.25} n={10} c="#898073"/>)}
 <Ring p={[k*5.82,2.56,-3.07]} r={.32} w={.023} rot={[0,0,0]} c={gold}/>
 <Star p={[k*5.82,2.56,-3.05]} r={.22}/>
 {[0,1,2].map(i=><Post key={i} p={[k*(3.23+i*.49),.56,-8.12+i*.22]} r={.013} b={.46} h={1.7+i*.42} rot={[0,0,k*(i-1)*.31]} n={5} c="#9281e8" m="lit"/>)}
 <Rock p={[k*7.36,2,-6.97]} s={[2.7,5.92,4]} c="#383648"/>
 {Array.from({length:8},(_,i)=><Post key={i} p={[k*(2.15+i*.52),6.57,-4.56+Math.cos(i)]} h={1.45+i%4*.51} r={.48} b={.04} n={6} c="#555563"/>)}
 </group>)}
 <Rock p={[0,8.04,-8.18]} s={[10,2.4,5.9]} c="#454453"/>
 <Ball p={[-8.43,0,.41]} r={1} s={[3.62,.12,4.78]} c="#418588"/>
 {Array.from({length:16},(_,i)=><Rock key={i} p={[Math.sin(i*1.3)*.41,-.023,9.26-.86*i]} s={[1.45,.09,.55]} c={i%2?'#8d887e':'#777875'}/>)}
 </StaticBatch>
 <Waterfall p={[-10.79,6.7,.36]} h={6.7}/>
 <DragonFlight saddle={saddle} ride={dragonFlight}/>
 <pointLight position={[2,3,-5]} intensity={36} distance={11} color="#ffa75b"/>
 <Sparkles p={[0,2.17,-6.31]} span={[10,4.2,5]} count={100} color="#ffa969"/>
 </>
}
