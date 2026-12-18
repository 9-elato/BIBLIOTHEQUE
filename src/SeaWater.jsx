import useGraphicsQuality from './useGraphicsQuality'
import {BEACH} from './seaWalk.js'
import {oceanSegments} from './oceanGeometry.js'
import React,{useMemo,useEffect} from 'react'
import {useFrame} from '@react-three/fiber'
import * as THREE from 'three'
import {natureMood} from './natureMood'

// A small repeating, mipmapped water texture. Filtering keeps the fine
// reflections from aliasing at the horizon on narrow displays.
function rippleMap(){
 const data=new Uint8Array(128*128)
 let seed=97
 for(let i=0;i<data.length;i++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  data[i]=seed>>>24
 }
 const t=new THREE.DataTexture(data,128,128,THREE.RedFormat)
 t.wrapS=t.wrapT=THREE.RepeatWrapping
 t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter
 t.generateMipmaps=true;t.needsUpdate=true
 return t
}
export default function SeaWater({position,size,time,weather,coastal=false}){
 const quality=useGraphicsQuality(),segments=oceanSegments(size,quality.density<1)
 const ripples=useMemo(rippleMap,[])
 useEffect(()=>()=>ripples.dispose(),[ripples])
 const surface=useMemo(()=>{
  if(!coastal)return null
  // One indexed water surface: concentrate vertices at the windows, without
  // overlapping wave planes or a flat strip between the bay and open sea.
  const axis=(center,span,nearMin,nearMax)=>{
   const values=[],max=center+span/2
   for(let v=center-span/2;v<max;){
    values.push(v)
    const distance=Math.max(0,nearMin-v,v-nearMax)
    v=Math.min(max,v+Math.min(12,(quality.density<1?1.25:.68)+distance*.15))
   }
   return [...values,max]
  }
  const xs=axis(position[0],size[0],-57,10),zs=axis(position[2],size[1],-60,-10),g=new THREE.PlaneGeometry(1,1,xs.length-1,zs.length-1),p=g.attributes.position
  for(let row=0;row<zs.length;row++)for(let col=0;col<xs.length;col++)p.setXYZ(row*xs.length+col,xs[col]-position[0],position[2]-zs[row],0)
  g.computeBoundingSphere();return g
 },[coastal,quality.density,position[0],position[2],size[0],size[1]])
 useEffect(()=>()=>surface?.dispose(),[surface])
 const m=natureMood(time,weather),clock=useMemo(()=>({value:0}),[])
 const material=useMemo(()=>{
  const mat=new THREE.MeshStandardMaterial({color:m.sea,metalness:.18,roughness:.26})
  mat.onBeforeCompile=s=>{
   s.uniforms.waveClock=clock;s.uniforms.waveOrigin={value:new THREE.Vector2(position[0],position[2])}
   s.uniforms.ripples={value:ripples}
   s.uniforms.skyTint={value:new THREE.Color(m.horizon).multiplyScalar(m.evening?.42:1)}
   s.uniforms.beach={value:new THREE.Vector4(BEACH.x,BEACH.z,BEACH.rx,BEACH.rz)}
   const waves=`uniform float waveClock;uniform vec2 waveOrigin;
    float waveHeight(vec2 p){return sin(dot(p,vec2(.22,.38))-waveClock*.65)*.12+sin(dot(p,vec2(-.51,.19))-waveClock*.91)*.055+sin(dot(p,vec2(1.35,.72))-waveClock*1.4)*.018;}`
   s.vertexShader=waves+'varying vec2 waveUv;\n'+s.vertexShader
   s.vertexShader=s.vertexShader.replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
    vec2 wp=vec2(position.x,-position.y)+waveOrigin;
    vec3 wavePhase=vec3(dot(wp,vec2(.22,.38))-waveClock*.65,dot(wp,vec2(-.51,.19))-waveClock*.91,dot(wp,vec2(1.35,.72))-waveClock*1.4);
    vec3 slopes=cos(wavePhase)*vec3(.12,.055,.018);
    float dx=dot(slopes,vec3(.22,-.51,1.35));
    float dz=dot(slopes,vec3(.38,.19,.72));
    objectNormal=normalize(vec3(-dx,dz,1.));`)
   s.vertexShader=s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    waveUv=vec2(position.x,-position.y)+waveOrigin;transformed.z+=waveHeight(waveUv);`)
   s.fragmentShader=waves+'varying vec2 waveUv;uniform sampler2D ripples;uniform vec3 skyTint;uniform vec4 beach;\n'+s.fragmentShader
   s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    float crest=waveHeight(waveUv);
    vec2 tide=waveUv+vec2(crest*.45,crest*.91);
    float swell=texture2D(ripples,tide*vec2(.0018,.004)-waveClock*.00067).r;
    float wake=texture2D(ripples,tide*vec2(.009,.047)+vec2(.0007,-.005)*waveClock).r;
    float chop=texture2D(ripples,tide*vec2(.024,.107)+vec2(-.003,.009)*waveClock).r;
    float shoal=1.-smoothstep(8.,62.,length(vViewPosition));
    float glitter=smoothstep(.674,.87,chop*.38+wake*.62+crest*.42);
    float veil=pow(1.-clamp((cameraPosition.y+7.)/length(vViewPosition),0.,1.),3.);
    vec3 water=diffuseColor.rgb*mix(vec3(.73,.89,.89),vec3(1.43,1.52,1.22),shoal);
    water*=.64+.4*swell+.20*wake+.1*chop+crest*.32;
    water=mix(water,skyTint,clamp(.28*veil+.055*swell+.063*wake+.49*glitter,0.,.86));
    ${coastal?`float radius=length((waveUv-beach.xy)/beach.zw);
    float foam=abs(radius-.94+crest*.34+.02*(wake-.5));
    water=mix(water,water*vec3(1.36,1.54,1.12),1.-smoothstep(.97,1.69,radius));
    water=mix(water,skyTint,(1.-smoothstep(.01,.061,foam))*(.54+.42*chop));`:''}
    diffuseColor.rgb=water;`)
  }
  return mat
 },[m.sea,m.horizon,m.evening,clock,ripples,position[0],position[2],coastal])
 useEffect(()=>()=>material.dispose(),[material]);useFrame(({clock:c})=>{clock.value=c.elapsedTime})
 return <mesh userData={{noBatch:true}} position={position} rotation={[-Math.PI/2,0,0]} material={material} geometry={surface||undefined}>{!surface&&<planeGeometry args={[...size,...segments]}/>}</mesh>
}
