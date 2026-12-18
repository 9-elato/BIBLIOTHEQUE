import React,{useMemo,useRef,useEffect,useSyncExternalStore} from 'react'
import {useFrame} from '@react-three/fiber'
import * as THREE from 'three'
import {spaSnapshot,subscribeSpa,spaVisitSnapshot} from './forestSpaState.js'
import {waterPosition} from './forestSpaMotion.js'
import {ambientUpdateDue} from './ambientUpdates.js'

export function SpaSteam({position=[0,0,0],width=2,depth=2,amount=1}){
 const settings=useSyncExternalStore(subscribeSpa,spaSnapshot),ref=useRef(),last=useRef(null)
 const map=useMemo(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(245,247,237,.5)');g.addColorStop(1,'rgba(245,247,237,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)},[])
 const data=useMemo(()=>new Float32Array((settings.lightEffects?6:24)*3),[settings.lightEffects])
 useEffect(()=>()=>map.dispose(),[map])
 useFrame(({clock})=>{if(!ref.current||!settings.steam||(settings.lightEffects&&last.current!==null&&clock.elapsedTime-last.current<.1)||!ambientUpdateDue(ref.current,clock.elapsedTime,last.current))return;last.current=clock.elapsedTime;const a=ref.current.geometry.attributes.position;for(let i=0;i<a.count;i++){const t=(clock.elapsedTime*.1+i*.37)%1;a.setXYZ(i,Math.sin(i*2.4)*width*.43+Math.sin(t*3+i)*.12,.16+t*1.5,Math.cos(i*2.4)*depth*.43)}a.needsUpdate=true})
 if(!settings.steam)return null
 return <points ref={ref} name="Spa gentle steam" position={position} frustumCulled={false} userData={{noCameraCollision:true}}><bufferGeometry><bufferAttribute attach="attributes-position" args={[data,3]}/></bufferGeometry><pointsMaterial map={map} size={1.25} transparent opacity={settings.steam*amount*.45} depthWrite={false}/></points>
}
export function SpaWindowWeather({weather,winter=false}){
 const settings=useSyncExternalStore(subscribeSpa,spaSnapshot)
 const uniforms=useMemo(()=>({clock:{value:0},rain:{value:0},frost:{value:0},gain:{value:1}}),[])
 uniforms.rain.value=weather==='rain'?1:0;uniforms.frost.value=winter?1:0;uniforms.gain.value=settings.effects
 useFrame(({clock})=>{uniforms.clock.value=clock.elapsedTime})
 if(settings.lightEffects||!settings.effects||(!winter&&weather!=='rain'))return null
 return <mesh position={[26.04,-2.75,-.05]} rotation={[0,Math.PI/2,0]} userData={{noCameraCollision:true}}><planeGeometry args={[13,4.7]}/><shaderMaterial transparent depthWrite={false} side={THREE.DoubleSide} uniforms={uniforms} vertexShader="varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}" fragmentShader="varying vec2 q;uniform float clock;uniform float rain;uniform float frost;uniform float gain;void main(){float x=abs(fract(q.x*58.)-.5);float y=fract(q.y*3.+clock*.25+floor(q.x*58.)*.71);float drops=(1.-smoothstep(.025,.08,x))*(1.-smoothstep(.0,.24,y))*rain;float edge=1.-smoothstep(.0,.065,min(q.y,1.-q.y));float a=(drops*.35+edge*frost*.28)*gain;gl_FragColor=vec4(.83,.91,.94,a);}"/></mesh>
}
export default function ForestSpaWater({pool,level=-5.2,time='noon'}){
 const settings=useSyncExternalStore(subscribeSpa,spaSnapshot),water=useRef(),caustic=useRef(),last=useRef(null)
 const shape=useMemo(()=>{
 if(pool.outline)return new THREE.Shape(pool.outline.map(([x,z])=>new THREE.Vector2(x,-z)))
 if(pool.round){const s=new THREE.Shape();s.absellipse(0,0,pool.rx,pool.rz,0,Math.PI*2);return s}
 const {rx:x,rz:z,radius=.27}=pool,r=Math.min(radius,x,z),s=new THREE.Shape();s.moveTo(-x+r,-z);s.lineTo(x-r,-z);s.quadraticCurveTo(x,-z,x,-z+r);s.lineTo(x,z-r);s.quadraticCurveTo(x,z,x-r,z);s.lineTo(-x+r,z);s.quadraticCurveTo(-x,z,-x,z-r);s.lineTo(-x,-z+r);s.quadraticCurveTo(-x,-z,-x+r,-z);return s},[pool])
 const uniforms=useMemo(()=>({clock:{value:0},strength:{value:.6},lit:{value:1},
  tint:{value:new THREE.Color(pool.tint||'#96cfdb').convertLinearToSRGB()},
  opacity:{value:pool.id==='milk'?.98:pool.outline ? .91 : .78},wake:{value:new THREE.Vector2()},disturb:{value:0}}),[pool])
 uniforms.strength.value=settings.ripples;uniforms.lit.value=settings.underwater?1:.25
 useFrame(({clock})=>{if(settings.lightEffects||!ambientUpdateDue(water.current,clock.elapsedTime,last.current))return;last.current=clock.elapsedTime;uniforms.clock.value=clock.elapsedTime
 const rest=spaVisitSnapshot().rest
 const active=rest?.id===(pool.seat?.id||(pool.round?'spa-forest-bath':'spring-bath'))
 uniforms.disturb.value+=((active?1:0)-uniforms.disturb.value)*.12
 if(active)uniforms.wake.value.set(waterPosition.x-pool.x,pool.z-waterPosition.z)
 if(water.current)water.current.position.y=.13+Math.sin(clock.elapsedTime*.6)*.008*settings.ripples})
 return <group position={[pool.x,level,pool.z]} name="Spa living water" userData={{noCameraCollision:true}}>
 <mesh ref={water} position={[0,.13,0]} rotation={[-Math.PI/2,0,0]}><shapeGeometry args={[shape]}/>{settings.lightEffects?<meshStandardMaterial color={pool.tint||'#96cfdb'} transparent opacity={uniforms.opacity.value} roughness={.31} side={THREE.DoubleSide}/>:<shaderMaterial uniforms={uniforms} transparent depthWrite={false} side={THREE.DoubleSide} vertexShader="varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}" fragmentShader={`
  varying vec2 p;
  uniform float clock,strength,lit,opacity,disturb;
  uniform vec3 tint;
  uniform vec2 wake;
  void main(){
   float d=distance(p,wake);
   float wave=disturb*sin(d*15.-clock*4.)*exp(-d*1.1);
   float a=sin(p.x*5.+clock*.6)*sin(p.y*4.-clock*.8);
   float b=sin(p.x*9.+p.y*3.-clock*.7);
   float glint=pow(max(0.,a*b),5.)*.28+wave*.23;
   float depth=.91+.043*sin(p.y*1.2+p.x)+.04*lit;
   gl_FragColor=vec4(tint*depth+glint*strength*lit,opacity);
  }`}/>}</mesh>
 {!settings.lightEffects&&settings.ripples>0&&<mesh ref={caustic} position={[0,-.89,0]} rotation={[-Math.PI/2,0,0]}><shapeGeometry args={[shape]}/><shaderMaterial uniforms={uniforms} transparent depthWrite={false} vertexShader="varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}" fragmentShader="varying vec2 p;uniform float clock;uniform float strength;uniform float lit;void main(){float c=pow(max(0.,sin(p.x*5.+sin(p.y*3.+clock*.5))*cos(p.y*5.-clock*.4)),6.);gl_FragColor=vec4(.85,.94,.79,c*.32*strength*lit);}"/></mesh>}
 <SpaSteam position={[0,.15,0]} width={pool.rx*2} depth={pool.rz*2} amount={pool.mist??(pool.round?1:.45)}/>
 {settings.underwater&&[-1,1].map(side=><mesh key={side} position={[side*(pool.rx-.07),-.38,0]} rotation={[0,-side*Math.PI/2,0]}><circleGeometry args={[.10,16]}/><meshBasicMaterial color={['evening','night'].includes(time)?'#b5ded0':'#d1e6d5'}/></mesh>)}
 </group>
}
