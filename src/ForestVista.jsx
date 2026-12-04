import {SeasonContext} from './SeasonContext.js'
import {ambientUpdateDue} from './ambientUpdates'
import React,{useMemo,useEffect,useRef,useContext} from 'react'
import {useFrame} from '@react-three/fiber'
import * as THREE from 'three'
import {createForestLayers} from './forestLandscape'
import {natureMood} from './natureMood'
import {forestViewShift} from './forestViewMotion.js'
const cache=new Map()
export default function ForestVista({width=1,height=1,geometry,time,weather}){
 const lastUpdate=useRef(null),ref=useRef(),season=useContext(SeasonContext),key=time+':'+weather+':'+season,mood=natureMood(time,weather,season)
 const entry=useMemo(()=>{if(!cache.has(key))cache.set(key,{maps:createForestLayers(time,weather,season),users:0});return cache.get(key)},[key])
 useEffect(()=>{entry.users++;return()=>{if(--entry.users===0){entry.maps.forEach(t=>t.dispose());cache.delete(key)}}},[entry,key])
 const local=useMemo(()=>new THREE.Vector3(),[]),uniforms=useMemo(()=>({farMap:{value:entry.maps[0]},midMap:{value:entry.maps[1]},nearMap:{value:entry.maps[2]},clock:{value:0},shift:{value:new THREE.Vector2()},wind:{value:mood.wind},rain:{value:mood.wet?1:0},snow:{value:mood.snow?1:0},frost:{value:mood.frost?1:0},petals:{value:season==='spring'?1:season==='autumn'?2:0},daylight:{value:mood.evening?.25:1}}),[entry,mood.wind,mood.wet,mood.snow,mood.evening,mood.frost,season])
 useFrame(({clock,camera})=>{
  if(!ambientUpdateDue(ref.current,clock.elapsedTime,null,0))return
  ref.current.material.uniforms.clock.value=clock.elapsedTime
  if(!ambientUpdateDue(ref.current,clock.elapsedTime,lastUpdate.current))return
  lastUpdate.current=clock.elapsedTime
  ref.current.worldToLocal(local.copy(camera.position))
  ref.current.material.uniforms.shift.value.set(...forestViewShift(local,width,height))
 })
 return <mesh ref={ref} geometry={geometry}>{!geometry&&<planeGeometry args={[width,height]}/>}<shaderMaterial uniforms={uniforms} toneMapped={false} vertexShader="varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}" fragmentShader={`
 varying vec2 v;uniform sampler2D farMap,midMap,nearMap;uniform vec2 shift;uniform float clock,wind,rain,snow,daylight,frost,petals;
 float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);}
 void main(){
 vec2 uv=v*.72+.14;
 // Roots remain planted; the crown bends and small leaves flutter independently.
 float crown=smoothstep(.08,.75,uv.y),breeze=.4+wind;
 float sway=(sin(clock*.65+uv.x*8.)+sin(clock*.31+uv.y*5.)*.35)*.009*breeze*crown;
 vec4 a=texture2D(farMap,uv+shift*.12);
 vec4 b=texture2D(midMap,uv+shift*.46+vec2(sway*.45,0.));
 vec4 c=texture2D(nearMap,uv+shift+vec2(sway+sin(clock*1.9+uv.x*61.+uv.y*43.)*.002*breeze*crown,cos(clock*1.2+uv.x*37.)*.0015*breeze*crown));
 float cloud=noise(vec2(uv.x*4.-clock*.018,uv.y*8.))*.65+noise(vec2(uv.x*9.-clock*.026,uv.y*17.))*.35;
 float skyMask=smoothstep(.77,.98,uv.y);
 a.rgb=mix(a.rgb,vec3(.86,.90,.87),smoothstep(.48,.78,cloud)*skyMask*.24*daylight);
 float light=1.+(cloud-.5)*.07*daylight*(1.-rain*.8);
 vec3 color=mix(mix(a.rgb,b.rgb*light,b.a),c.rgb*light,c.a);
 vec2 d=fract(v*vec2(47.,15.)+vec2(0.,clock*.26));float streak=smoothstep(.965,1.,d.x)*smoothstep(.35,.9,d.y)*rain;vec2 f=fract(v*vec2(27.,23.)+vec2(sin(clock*.2)*.15,clock*.09));float flake=(1.-smoothstep(.02,.065,length(f-.5)))*snow;color=mix(color,vec3(.78,.86,.83),streak*.16+flake*.6);
 float edge=1.-smoothstep(.0,.12,min(min(v.x,1.-v.x),min(v.y,1.-v.y)));
 color=mix(color,vec3(.84,.91,.94),frost*edge*(.14+.26*noise(v*90.)));
 vec2 pet=fract(v*vec2(9.,6.)+vec2(sin(clock*.14)*.2,clock*.025));
 float petal=(1.-smoothstep(.025,.065,length((pet-.5)*vec2(1.,1.6))))*step(.5,petals);
 color=mix(color,petals>1.5?vec3(.86,.57,.22):vec3(.98,.76,.83),petal*.8);
 gl_FragColor=vec4(color,1.);
 #include <colorspace_fragment>
 }`}/></mesh>
}
