import React,{useMemo,useRef,useSyncExternalStore} from 'react'
import {useFrame} from '@react-three/fiber'
import * as THREE from 'three'
import {spaSnapshot,subscribeSpa,spaVisitSnapshot} from './forestSpaState.js'
import {waterPosition} from './forestSpaMotion.js'
import {ambientUpdateDue} from './ambientUpdates.js'

// Camera-facing wisps rise, widen, and dissipate. One draw per pool.
export function SpaSteam({position=[0,0,0],width=2,depth=2,amount=1,pulse}){
 const settings=useSyncExternalStore(subscribeSpa,spaSnapshot)
 const uniforms=useMemo(()=>({t:{value:0},span:{value:new THREE.Vector2(width,depth)},gain:{value:0}}),[width,depth])
 uniforms.gain.value=settings.steam*amount
 useFrame(({clock})=>{uniforms.t.value=clock.elapsedTime;if(pulse)uniforms.gain.value=settings.steam*amount*pulse.current})
 if(!settings.steam)return null
 return <instancedMesh name="Spa gentle steam" renderOrder={5} args={[null,null,settings.lightEffects?7:31]} position={position} frustumCulled={false} raycast={()=>null} userData={{noCameraCollision:true}}>
  <planeGeometry/>
  <shaderMaterial transparent depthWrite={false} uniforms={uniforms} vertexShader={`
   uniform vec2 span;uniform float t;varying vec2 q;varying float age,phase;
   void main(){
    float k=float(gl_InstanceID);
    phase=k*2.39996;
    age=fract(k*.438+t*(.138+.035*sin(phase)));
    float d=.39*sqrt(fract(k*.237+.08));
    vec2 drift=vec2(cos(phase),sin(phase))*span*d;
    drift+=.16*vec2(sin(phase+age*5.),cos(age*4.+phase))*age;
    vec4 center=modelViewMatrix*vec4(drift.x,.06+age*1.79,drift.y,1.);
    center.xy+=position.xy*vec2(.67+age*1.47,.86+age*1.18);
    q=position.xy*2.;gl_Position=projectionMatrix*center;
   }`} fragmentShader={`
   varying vec2 q;varying float age,phase;uniform float t,gain;
   void main(){
    vec2 p=q;
    p.x+=.21*sin(p.y*4.+phase-t*1.18);
    float cloud=1.-smoothstep(.02,1.,dot(p,p));
    float fold=.71+.27*sin(p.x*8.+p.y*4.-t*.84+phase);
    float life=smoothstep(.0,.17,age)*(1.-smoothstep(.26,1.,age));
    gl_FragColor=vec4(.97,.974,.925,.52*gain*cloud*life*fold);
   }`}/>
 </instancedMesh>
}
export function Condensation({position,rotation,width,height,wipe=false,intensity=1}){
 const settings=useSyncExternalStore(subscribeSpa,spaSnapshot)
 const uniforms=useMemo(()=>({t:{value:0},size:{value:new THREE.Vector2(width,height)},gain:{value:0}}),[width,height])
 useFrame(({clock})=>{
  uniforms.t.value=settings.lightEffects?0:clock.elapsedTime
  const recovery=wipe?Math.min(1,(Date.now()-spaVisitSnapshot().glassWiped)/12500):1
  uniforms.gain.value=recovery*intensity*settings.steam
 })
 if(!settings.steam)return null
 return <mesh renderOrder={4} position={position} rotation={rotation} raycast={()=>null} userData={{noCameraCollision:true}}>
  <planeGeometry args={[width,height]}/>
  <shaderMaterial transparent depthWrite={false} side={2} uniforms={uniforms}
   vertexShader="varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}"
   fragmentShader={`
    varying vec2 q; uniform float t,gain;uniform vec2 size;
    float seed(vec2 p){vec3 a=fract(p.xyx*vec3(.1031,.103,.0973)); a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
    void main(){
     vec2 edge=min(q,1.-q);
     vec2 u=q*size;
     float cloud=.84+.16*sin(4.*u.x+sin(u.y*3.+t*.39));
     float mist=1.-smoothstep(.0,.3,min(edge.x,edge.y)*cloud);
     vec2 cell=u*vec2(13.,3.);
     float lane=seed(vec2(floor(cell.x),.2));
     cell.y+=t*(.03+.26*pow(lane,6.))+lane*14.;
     float r=seed(floor(cell));
     vec2 p=fract(cell)-vec2(.24+.52*r,.23);
     p.y*=3.6;
     float d=length(p);
     float bead=1.-smoothstep(.075,.142,d);
     float streak=(1.-smoothstep(.0,.063,abs(p.x)))*smoothstep(.0,.1,p.y)*(1.-smoothstep(.1,1.98,p.y));
     float shine=1.-smoothstep(.01,.068,length(p-vec2(-.03,.046)));
     vec3 tint=mix(vec3(.85,.91,.88),vec3(.49,.59,.58),bead);
     gl_FragColor=vec4(tint+.63*shine,gain*(.09+.59*mist+.32*streak+r*(.72*bead+.66*shine)));
    }`}/>
 </mesh>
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
  outlet:{value:new THREE.Vector2(...(pool.id==='herb'?[-.85,-.41]:pool.id==='brook'?[0,-1.12]:[99,99]))},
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
  uniform vec2 wake,outlet;
  void main(){
   float d=distance(p,wake);
   float wave=disturb*sin(d*15.-clock*4.)*exp(-d*1.1);
   float drip=distance(p,outlet);
   wave+=sin(drip*25.-clock*5.)*max(0.,1.-drip)*.81;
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
