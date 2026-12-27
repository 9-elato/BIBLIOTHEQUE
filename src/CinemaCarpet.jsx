import React,{useEffect,useMemo} from 'react'
import {DataTexture,DoubleSide,RepeatWrapping,LinearMipmapLinearFilter,LinearFilter} from 'three'
import {CINEMA_ROOM} from './cinemaRoomLayout.js'

// Low-pile black wool. Share one repeating weave between the floor and the raised rows.
function wool(){
 const size=128,texels=new Uint8Array(size*size*4)
 let seed=613
 for(let i=0;i<size*size;i++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  const x=i%size,y=Math.floor(i/size)
  const thread=170+(seed>>>26)+((x+(y>>1))%3)*9+(y%2)*10
  texels.set([thread,thread,thread,255],i*4)
 }
 const map=new DataTexture(texels,size,size)
 map.wrapS=map.wrapT=RepeatWrapping
 map.repeat.set(CINEMA_ROOM.halfWidth*2,(CINEMA_ROOM.front-CINEMA_ROOM.back)*.65)
 map.generateMipmaps=true
 map.minFilter=LinearMipmapLinearFilter
 map.magFilter=LinearFilter
 map.needsUpdate=true
 return map
}
function ramp(){
 const vertices=[],uv=[],normals=[]
 const points=[[22.2,0],[23,.36],[27,.36],[27.8,0]]
 for(let i=1;i<points.length;i++){
  const [a,b]=[points[i-1],points[i]]
  const dz=b[0]-a[0],dy=b[1]-a[1],length=Math.hypot(dz,dy)
  for(const [x,[z,y]] of [[-33.6,a],[-33.6,b],[-16.4,a],[-16.4,a],[-33.6,b],[-16.4,b]]){
   vertices.push(x,y,z)
   uv.push((x+34)/18,(CINEMA_ROOM.front-z)/(CINEMA_ROOM.front-CINEMA_ROOM.back))
   normals.push(0,dz/length,-dy/length)
  }
 }
 return {vertices:new Float32Array(vertices),uv:new Float32Array(uv),normals:new Float32Array(normals)}
}
const step=ramp()
export default function CinemaCarpet(){
 const map=useMemo(wool,[])
 useEffect(()=>()=>map.dispose(),[map])
 const finish={color:'#1b1b1d',map,bumpMap:map,bumpScale:.004,roughness:1,metalness:0}
 const {front,back,centerX,halfWidth}=CINEMA_ROOM
 return <group name="cinema-black-rug">
  <mesh receiveShadow position={[centerX,-.1,(front+back)/2]}>
   <boxGeometry args={[halfWidth*2,.2,front-back]}/>
   <meshStandardMaterial {...finish}/>
  </mesh>
  <mesh receiveShadow>
   <bufferGeometry>
    <bufferAttribute attach="attributes-position" args={[step.vertices,3]}/>
    <bufferAttribute attach="attributes-normal" args={[step.normals,3]}/>
    <bufferAttribute attach="attributes-uv" args={[step.uv,2]}/>
   </bufferGeometry>
   <meshStandardMaterial {...finish} side={DoubleSide}/>
  </mesh>
 </group>
}
