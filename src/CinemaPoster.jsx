import React from 'react'
import {Box as B} from './GroundFloor.jsx'
import {BookCoverMesh} from './BookCover.jsx'
import {canReachEvent} from './interactionReach.js'
export default function CinemaPoster({url,title,onOpen}){
 return <group onClick={e=>{e.stopPropagation();if(canReachEvent(e))onOpen?.({type:'cafe-sign',text:title,image:url})}}>
  <B p={[0,0,0]} s={[1.52,2.22,.06]} c="#171818"/>
  <BookCoverMesh url={url} position={[0,0,.04]} size={[1.4,2.1]}/>
 </group>
}
