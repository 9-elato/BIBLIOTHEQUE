import useGraphicsQuality from './useGraphicsQuality'
import {oceanSegments,seaDepth} from './oceanGeometry.js'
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
  // One indexed water surface: concentrate vertices at the beach and rowing route, without
  // overlapping wave planes or a flat strip between the bay and open sea.
  const axis=(center,span,nearMin,nearMax,offshore=false)=>{
   const values=[],max=center+span/2
   for(let v=center-span/2;v<max;){
    values.push(v)
    const distance=Math.max(0,nearMin-v,v-nearMax)
    // The open-water swells are long. Ease the spacing beyond the pier
    // and keep fine ripples in the material, even on low-density displays.
    const extra=offshore?Math.min(.65,.041*Math.max(0,-46-v)):0
    v=Math.min(max,v+Math.min(12,(quality.density<1?1.25:.8)+extra+distance*.15))
   }
   return [...values,max]
  }
  const xs=axis(position[0],size[0],-67,10),zs=axis(position[2],size[1],-86,-8,true),g=new THREE.PlaneGeometry(1,1,xs.length-1,zs.length-1),p=g.attributes.position
  const depths=new Float32Array(p.count)
  for(let row=0;row<zs.length;row++)for(let col=0;col<xs.length;col++){
   const i=row*xs.length+col
   p.setXYZ(i,xs[col]-position[0],position[2]-zs[row],0)
   depths[i]=seaDepth(xs[col],zs[row])
  }
  g.setAttribute('waterDepth',new THREE.BufferAttribute(depths,1))
  g.computeBoundingSphere();return g
 },[coastal,quality.density,position[0],position[2],size[0],size[1]])
 useEffect(()=>()=>surface?.dispose(),[surface])
 const m=natureMood(time,weather),clock=useMemo(()=>({value:0}),[])
 const material=useMemo(()=>{
  const mat=new THREE.MeshStandardMaterial({color:m.sea,metalness:.18,roughness:.26})
  mat.customProgramCacheKey=()=>coastal?'beach-depth':'distant-water'
  mat.onBeforeCompile=s=>{
   s.uniforms.waveClock=clock;s.uniforms.waveOrigin={value:new THREE.Vector2(position[0],position[2])}
   s.uniforms.ripples={value:ripples}
   s.uniforms.skyTint={value:new THREE.Color(m.horizon).multiplyScalar(m.evening?.42:1)}
   s.uniforms.sunVector={value:new THREE.Vector3(...m.sunDirection)}
   s.uniforms.sunTint={value:new THREE.Color(m.sun).multiplyScalar(m.sunStrength)}
   s.uniforms.waterLight={value:time==='night'?.21:m.evening?.64:m.wet?.66:1}
   s.uniforms.windiness={value:m.wind}
   const waves=`uniform float waveClock;uniform vec2 waveOrigin;
    float waveHeight(vec2 p){return sin(dot(p,vec2(.22,.38))-waveClock*.65)*.12+sin(dot(p,vec2(-.51,.19))-waveClock*.91)*.055+sin(dot(p,vec2(1.35,.72))-waveClock*1.4)*.018;}`
   const common='varying vec2 waveUv;varying float shelfDepth;\n'
   s.vertexShader=waves+common+(coastal?'attribute float waterDepth;\n':'')+s.vertexShader
   s.vertexShader=s.vertexShader.replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
    vec2 wp=vec2(position.x,-position.y)+waveOrigin;
    vec3 wavePhase=vec3(dot(wp,vec2(.22,.38))-waveClock*.65,dot(wp,vec2(-.51,.19))-waveClock*.91,dot(wp,vec2(1.35,.72))-waveClock*1.4);
    vec3 slopes=cos(wavePhase)*vec3(.12,.055,.018);
    float dx=dot(slopes,vec3(.22,-.51,1.35));
    float dz=dot(slopes,vec3(.38,.19,.72));
    objectNormal=normalize(vec3(-dx,dz,1.));`)
   s.vertexShader=s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    waveUv=vec2(position.x,-position.y)+waveOrigin;transformed.z+=waveHeight(waveUv);
    shelfDepth=${coastal?'waterDepth':'7.'};`)
   s.fragmentShader=waves+common+'uniform sampler2D ripples;uniform vec3 skyTint,sunVector,sunTint;uniform float waterLight,windiness;\n'+s.fragmentShader
   s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    float crest=waveHeight(waveUv);
    vec2 tide=waveUv+vec2(crest*.45,crest*.91);
    float swell=texture2D(ripples,tide*vec2(.0018,.004)-waveClock*.00067).r;
    float wake=texture2D(ripples,vec2(dot(tide,vec2(.019,.013)),dot(tide,vec2(-.022,.031)))+vec2(.0017,-.004)*waveClock).r;
    float chop=texture2D(ripples,vec2(dot(tide,vec2(.043,-.032)),dot(tide,vec2(.052,.069)))+vec2(-.003,.009)*waveClock).r;
    // Water colour comes from the depth beneath the fragment, independently
    // of the camera. Surface motion moves the shoreline over the wet sand.
    float depthMetres=max(0.,shelfDepth+crest+.18*(swell-.5));
    float shoal=1.-smoothstep(.14,3.2,depthMetres);
    float basin=smoothstep(2.3,16.,depthMetres);
    vec3 lagoon=mix(vec3(.018,.37,.381),vec3(.28,.68,.49),exp(-depthMetres*1.45));
    vec3 water=mix(diffuseColor.rgb,lagoon*waterLight,shoal);
    water=mix(water,vec3(.007,.061,.155)*waterLight,basin);
    float line1=sin(tide.x*3.2+tide.y*2.1+2.6*wake+waveClock*.82);
    float line2=sin(tide.y*4.7+1.32*sin(tide.x*3.)+swell*4.-waveClock*.63);
    float caustic=pow(1.-min(1.,abs(line1+line2)*.63),8.);
    water*=.77+.31*swell+.13*wake+crest*.61;
    water+=sunTint*caustic*shoal*.115;
    float shoreBand=depthMetres+.048*sin(tide.x*2.+waveClock)+.092*(wake-.5);
    float foam=(1.-smoothstep(.01,.105,abs(shoreBand-.051)))*(.49+.45*chop);
    float breaker=sin(shoreBand*16.+waveClock*1.42+swell*2.3);
    foam+=smoothstep(.76,1.,breaker)*smoothstep(.45,.75,wake)*.47*(1.-smoothstep(.2,1.28,depthMetres));
    diffuseColor.rgb=mix(water,vec3(.82,.94,.94)*max(.48,waterLight),min(.94,foam));`)
   s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    vec3 waveDetail=mat3(viewMatrix)*vec3(wake-.5,0.,chop-.5);
    normal=normalize(normal+waveDetail*(.165+.202*windiness));`)
   s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 toEye=normalize(vViewPosition);
    vec3 reflection=reflect(-toEye,normal);
    float incidence=clamp(dot(normal,toEye),0.,1.);
    float fresnel=.045+.67*pow(1.-incidence,3.);
    float lobe=max(0.,dot(reflection,mat3(viewMatrix)*sunVector));
    float sparkle=pow(lobe,240.)*1.37+pow(lobe,22.)*.25;
    outgoingLight=mix(outgoingLight,skyTint,fresnel)+sunTint*sparkle;
    #include <opaque_fragment>`)
  }
  return mat
 },[time,weather,clock,ripples,position[0],position[2],coastal])
 useEffect(()=>()=>material.dispose(),[material]);useFrame(({clock:c})=>{clock.value=c.elapsedTime})
 return <mesh userData={{noBatch:true}} position={position} rotation={[-Math.PI/2,0,0]} material={material} geometry={surface||undefined}>{!surface&&<planeGeometry args={[...size,...segments]}/>}</mesh>
}
