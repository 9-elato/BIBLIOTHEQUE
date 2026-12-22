import {TavernInterior} from './Tavern.jsx'
import React from 'react'
import {Box,Ball} from './AlleyPrimitives.jsx'
import CandyFactory from './CandyFactory.jsx'
// A shallow covered threshold gives the return doorway a street-facing view.
// Walking transfers to the real alley before the visitor reaches this scenery.
function ExitView({shop:s,face}){return <group name="shop-exit-view" position={[0,0,face*(s.d/2+.11)]} rotation={[0,face===1?0:Math.PI,0]}>
 <Box p={[0,-.1,1.5]} s={[6,.2,3]} c="#b4aa94"/>
 <Box p={[0,3.45,1.5]} s={[6,.15,3]} c={s.trim}/>
 <Box p={[0,1.7,3]} s={[6,3.4,.12]} c="#d8cbb4" finish="plaster"/>
 {[-1,1].map(a=><Box key={a} p={[a*3,1.7,1.5]} s={[.12,3.4,2.88]} c="#d8cbb4" finish="plaster"/>)}
 <Box p={[0,1.9,2.91]} s={[2.6,1.9,.06]} c="#78958c"/>
 {[-1,0,1].map(a=><Box key={a} p={[a*1.27,1.9,2.85]} s={[.07,1.98,.06]} c="#536354"/>)}
 {[-1,1].map(a=><Box key={a} p={[0,1.9+a*.96,2.85]} s={[2.6,.07,.06]} c="#536354"/>)}
 {[-1,1].map(a=><group key={a} position={[a*2,.0,2.15]}><Box p={[0,.30,0]} s={[.60,.60,.60]} c="#a88c68"/><Ball p={[0,.89,0]} s={[.42,.46,.40]} c="#8b9d74"/></group>)}
 </group>}
export default function AlleyInterior({shop:s,time,season,onOpen,player}){
 if(s.kind==='pub')return <TavernInterior shop={s} time={time} season={season}/>
 return <group name={'alley-interior-'+s.id} position={[s.x,0,s.z]} rotation={[0,s.turn,0]}><CandyFactory player={player} shop={s} time={time} season={season} onOpen={onOpen} exitView={<ExitView shop={s} face={1}/>}/></group>}
