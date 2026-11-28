import BlenderPropGeometry from './BlenderPropGeometry.jsx'
import React,{useState,useEffect,useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import {recordStorage} from './recordStorage'
import {cinemaInside} from './cafeExpansion'
import {SoftPad} from './CafeSoftSeat'
import LoungeBlanket from './LoungeBlanket'
import {readCinemaKit} from './cinemaKitState'
const read=()=>{try{return recordStorage.getItem('mll-cinema-kit')||'{}'}catch{return '{}'}}
export default function CinemaKit({player,pose,character}){
 const [saved,setSaved]=useState(read),root=useRef(),lap=useRef(),cola=useRef()
 useEffect(()=>{const sync=()=>setSaved(read());window.addEventListener('library-records-dirty',sync);window.addEventListener('library-records-updated',sync);return()=>{window.removeEventListener('library-records-dirty',sync);window.removeEventListener('library-records-updated',sync)}},[])
 const kit=readCinemaKit(saved)
 useFrame(()=>{const p=player.current;root.current.visible=p.level>=0&&p.level<.6&&cinemaInside(p.x,p.z);lap.current.visible=Boolean(p.seated?.seat.id.startsWith('cinema-recliner-'));if(cola.current)cola.current.visible=pose.current.snack?.kind!=='cola'})
 return <group ref={root} visible={false} userData={{noCameraCollision:true}}>

  <group ref={lap} visible={false}>
   {kit.blanket&&<LoungeBlanket lap pose={pose}/>}
   {kit.cushion&&<SoftPad p={[0,.52,.27]} s={[.65,.5,.2]} c="#b4a58b"/>}
   {kit.popcorn&&<group position={[.65,.35,-.15]}><mesh><BlenderPropGeometry kind="cylinder" args={[.18,.13,.35,14]}/><meshStandardMaterial color="#eadfc5"/></mesh>{Array.from({length:9},(_,i)=><mesh key={i} position={[Math.cos(i*2.4)*.1,.18+Math.sin(i)*.03,Math.sin(i*2.4)*.1]}><BlenderPropGeometry kind="sphere" args={[.055,0]}/><meshStandardMaterial color="#efe0ac"/></mesh>)}</group>}
   {kit.cola&&<group ref={cola} position={[-.65,.35,-.15]}><mesh><BlenderPropGeometry kind="cylinder" args={[.09,.07,.3,14]}/><meshStandardMaterial color="#302b27"/></mesh><mesh position={[.02,.24,0]}><BlenderPropGeometry kind="cylinder" args={[.008,.008,.2,6]}/><meshStandardMaterial color="#e6d9c3"/></mesh></group>}
  </group>
 </group>
}
