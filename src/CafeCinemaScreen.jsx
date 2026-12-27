import {CINEMA_ROOM} from './cinemaRoomLayout.js'
import React,{useRef,useState} from 'react'
import {useFrame} from '@react-three/fiber'
import {Html} from '@react-three/drei'
import {BookCoverMesh} from './BookCover.jsx'
import CafeFilmPlayer from './CafeFilmPlayer.jsx'
import {cafeLocal,cinemaZ} from './cafeExpansion.js'
export default function CafeCinemaScreen({config}){
 const [inside,setInside]=useState(false),last=useRef(false),elapsed=useRef(0)
 useFrame(({camera},dt)=>{
  elapsed.current+=dt;if(elapsed.current<.15)return;elapsed.current=0
  const [x,z]=cafeLocal(camera.position.x,camera.position.z)
  const next=x> -34&&x< -16&&z>cinemaZ(39.1)&&z<cinemaZ(CINEMA_ROOM.front+17)&&camera.position.y<6.4
  if(next!==last.current){last.current=next;setInside(next)}
 })
 return <group position={[CINEMA_ROOM.centerX,CINEMA_ROOM.screenY,CINEMA_ROOM.screen]} scale={CINEMA_ROOM.screenWidth/6.1} rotation={[0,Math.PI,0]} userData={{noBatch:true}}>
  <BookCoverMesh url={config.screenImage||config.filmPoster} size={[6.1,3.43]}/>
  {inside&&<Html transform scale={.254} position={[0,0,.025]} zIndexRange={[30,10]}><CafeFilmPlayer key={config.filmUrl} config={config} fixed/></Html>}
 </group>
}
