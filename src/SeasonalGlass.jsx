import React,{useContext,useMemo,useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import {SeasonContext} from './SeasonContext.js'
import {ambientUpdateDue} from './ambientUpdates.js'
export default function SeasonalGlass({width,height,weather}){
 const season=useContext(SeasonContext),ref=useRef(),last=useRef(null)
 const uniforms=useMemo(()=>({clock:{value:0},rain:{value:weather==='rain'?1:0},frost:{value:season==='winter'?1:0}}),[weather,season])
 useFrame(({clock})=>{if(!ambientUpdateDue(ref.current,clock.elapsedTime,last.current))return;last.current=clock.elapsedTime;ref.current.material.uniforms.clock.value=clock.elapsedTime})
 if(weather!=='rain'&&season!=='winter')return null
 return <mesh name="seasonal-window-glass" ref={ref} position={[0,0,.085]} userData={{noBatch:true,noCameraCollision:true}}><planeGeometry args={[width,height]}/><shaderMaterial transparent depthWrite={false} uniforms={uniforms} vertexShader="varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}" fragmentShader={`
 varying vec2 v;uniform float clock,rain,frost;
 float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 void main(){vec2 d=fract(v*vec2(34.,9.)+vec2(sin(v.y*22.+clock*.2)*.012,clock*.19));
 float drop=smoothstep(.965,1.,d.x)*smoothstep(.35,.9,d.y)*rain;
 float edge=1.-smoothstep(.01,.13,min(min(v.x,1.-v.x),min(v.y,1.-v.y)));
 float ice=edge*(.10+.25*hash(floor(v*160.)))*frost;
 gl_FragColor=vec4(.78,.88,.94,clamp(drop*.45+ice,0.,.5));
 #include <colorspace_fragment>
 }`}/></mesh>
}
