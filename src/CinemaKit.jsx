import React,{useState,useEffect,useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import {recordStorage} from './recordStorage'
import {cinemaInside} from './cafeExpansion'
import {SoftPad} from './CafeSoftSeat'
import {readCinemaKit} from './cinemaKitState'
const read=()=>{try{return recordStorage.getItem('mll-cinema-kit')||'{}'}catch{return '{}'}}
export default function CinemaKit({player}){
 const [saved,setSaved]=useState(read),root=useRef(),lap=useRef()
 useEffect(()=>{const sync=()=>setSaved(read());window.addEventListener('library-records-dirty',sync);window.addEventListener('library-records-updated',sync);return()=>{window.removeEventListener('library-records-dirty',sync);window.removeEventListener('library-records-updated',sync)}},[])
 const kit=readCinemaKit(saved)
 useFrame(()=>{const p=player.current;root.current.visible=p.level>=0&&p.level<1.2&&cinemaInside(p.x,p.z);lap.current.visible=Boolean(p.seated?.seat.id.startsWith('cinema-recliner-'))})
 return <group ref={root} visible={false} userData={{noCameraCollision:true}}>

  <group ref={lap} visible={false}>
   {kit.cushion&&<SoftPad p={[0,.52,.27]} s={[.65,.5,.2]} c="#b4a58b"/>}
  </group>
 </group>
}
