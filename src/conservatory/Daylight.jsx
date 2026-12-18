import React,{useMemo,useEffect} from 'react'
import * as T from 'three'
import {catalog} from './catalog.js'
import {FLOOR,seats,waterBed} from './plan.js'

// Low contrast contact shadows and the long shadow of the barrel vault.
// One atlas-free draw instead of a shadow map per lamp or per animal.
export default function Daylight({time,weather}){
 const geometry=useMemo(()=>{
  const vertices=[],coords=[],index=[]
  function shade(x,y,z,w,d){
   const i=vertices.length/3
   vertices.push(x-w,y,z-d,x-w,y,z+d,x+w,y,z+d,x+w,y,z-d)
   coords.push(-1,-1,-1,1,1,1,1,-1)
   index.push(i,i+1,i+2,i,i+2,i+3)
  }
  for(const {x,z,level,key,kind} of catalog){
   if(key==='lily'||kind==='생물'||key==='silence')continue
   const r=key==='gorgon'?2.42:kind==='석상'?1.54:1.07
   shade(x,level-FLOOR+.033,z,key==='rib'?4.8:key==='desk'?2.68:r,r)
  }
  for(const {x,z} of seats)shade(x,.039,z,1.04,1.65)
  shade(waterBed.x,.03,waterBed.z,3.56,2.99)
  shade(6.7,.033,-38.6,3.93,3.93)
  for(let x=-33;x<39;x+=6)for(const z of [-48.7,-31.64])shade(x,.031,z,2.05,1.28)
  const geom=new T.BufferGeometry()
  geom.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geom.setAttribute('uv',new T.Float32BufferAttribute(coords,2))
  geom.setIndex(index)
  return geom
 },[])
 useEffect(()=>()=>geometry.dispose(),[geometry])
 const light=weather==='sunny'&&time!=='night'
 const angle={morning:-.48,noon:-.07,afternoon:.24,evening:.56}[time]||0
 return <group userData={{noCameraCollision:true}}>
  <mesh geometry={geometry} renderOrder={1}>
   <shaderMaterial depthWrite={false} transparent
    vertexShader="varying vec2 point;void main(){point=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}"
    fragmentShader="varying vec2 point;void main(){gl_FragColor=vec4(.15,.115,.064,.41*(1.-smoothstep(.065,1.,dot(point,point))));}"/>
  </mesh>
  {light&&<mesh position={[0,.027,-40.15]} rotation={[-Math.PI/2,0,0]}>
   <planeGeometry args={[77.7,19.19]}/>
   <shaderMaterial uniforms={{slant:{value:angle}}} transparent depthWrite={false}
    vertexShader="varying vec2 tile;void main(){tile=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}"
    fragmentShader={`uniform float slant; varying vec2 tile;
     void main(){
      float x=tile.x+tile.y*slant;
      float span=abs(fract(x/6.)-.5)*6.;
      float bar=abs(fract(tile.y*.34+.25)-.5)*2.94;
      float shade=.085*(1.-smoothstep(.04,.23,span))+.057*(1.-smoothstep(.01,.12,bar));
      float fade=smoothstep(.05,.69,cos(x*.23+tile.y*.26)*.5+.5);
      gl_FragColor=vec4(.26,.19,.125,.036*fade+shade*(1.-.67*fade));
     }`}/>
  </mesh>}
 </group>
}
