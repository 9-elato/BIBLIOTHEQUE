import React from 'react'
import {Box as B} from './GroundFloor.jsx'
import BlenderPropGeometry from './BlenderPropGeometry.jsx'
import {CINEMA_SPEAKERS} from './cinemaRoomLayout.js'
export default function CinemaSpeakers(){return <group name="cinema-wall-speakers">{CINEMA_SPEAKERS.map(s=><group key={s.id} name={s.id} position={s.p} rotation={[0,s.turn,0]}>
 <B p={[0,0,-.21]} s={[.20,.32,.20]} c="#544635" metal={.4}/><B s={[.66,1.14,.34]} c="#262c2c"/>
 <B p={[0,0,.18]} s={[.586,1.05,.03]} c="#373e3c"/>
 {[[.289,.128],[-.142,.216]].map(([y,r])=><group key={y} position={[0,y,.208]} rotation={[Math.PI/2,0,0]}><mesh><BlenderPropGeometry kind="cylinder" args={[r,r,.025,20]}/><meshStandardMaterial color="#171c1d" roughness={.95}/></mesh><mesh position={[0,.017,0]}><BlenderPropGeometry kind="sphere" args={[r*.36,12,8]}/><meshStandardMaterial color="#303838" roughness={.9}/></mesh></group>)}
 <B p={[0,-.437,.205]} s={[.12,.022,.018]} c="#b79a65" metal={.5}/>
 </group>)}</group>}
