import React,{useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import {MathUtils} from 'three'
import {privateSeatMotion} from './privateRest.js'
import {SoftPad} from './CafeSoftSeat.jsx'
import CafeThrow from './CafeThrow.jsx'
export default function PrivateSeatDetails({id}){const cushion=useRef(),throwRef=useRef();useFrame((_,dt)=>{const amount=privateSeatMotion.get(id)||0;cushion.current.scale.y=MathUtils.damp(cushion.current.scale.y,1-.055*amount,9,dt);cushion.current.position.y=.45-.01*amount;throwRef.current.visible=amount<.15});return <><group ref={cushion} position={[0,.45,0]}><SoftPad p={[0,0,0]} s={[1.3,.36,1.3]} c="#344f3f" fabric="linen" seam dimple={.012}/></group><group ref={throwRef}><CafeThrow privateSeat/></group><group rotation={[.12,0,.12]} position={[.26,.82,-.30]}><SoftPad s={[.38,.31,.14]} c="#73806b" fabric="linen"/></group></>}
