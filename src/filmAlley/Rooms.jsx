import React from 'react'
import Bath from './Bath.jsx'
import {Boutique} from './Sweets.jsx'
import {Cemetery,Dunes} from './Outposts.jsx'
import {roomZ} from './places.js'
const scenes={akari:Bath,mendls:Boutique,vesper:Cemetery,sirocco:Dunes}
export default function FilmRoom({film,time,open,player}){
 const Scene=scenes[film.id]
 return <group name={'cinema-world-'+film.id} position={[film.cx,0,roomZ]}><Scene time={time} open={open} player={player}/></group>
}
