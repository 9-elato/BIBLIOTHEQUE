import React from 'react'
import {BLANKETS} from './blanketStyles.js'
import {canReachEvent} from './interactionReach.js'
import {SoftPad} from './CafeSoftSeat.jsx'

// The folded throw can be picked up. Worn blankets live in avatar space.
export default function LoungeBlanket({onClick}){
 const {color,weave}=BLANKETS.lounge
 return <group position={[-16.8,.025,-1.8]} rotation={[0,.36,0]} onClick={e=>{e.stopPropagation();if(canReachEvent(e))onClick?.(e)}}>
  {[0,1].map(i=><SoftPad key={i} p={[0,.025+i*.046,0]} s={[.92,.05,.68]} c={color} fabric={weave} seam/>)}
 </group>
}
