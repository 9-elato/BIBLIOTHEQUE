import {SPA_ONSEN} from './forestSpaLayout.js'
import {spaSnapshot,subscribeSpa,spaLight} from './forestSpaState.js'
import ForestSpaWater from './ForestSpaWater.jsx'
import {SpaDeckFurniture} from './ForestSpaInterior.jsx'
import {SPRING_FINISH} from './spaceFinishes.js'
import {SPRING_STONE_TILES,SPRING_WOOD_BOARDS} from './springSurfaces.js'
import BlenderPropGeometry from './BlenderPropGeometry.jsx'
import NaturalRocks from './NaturalRocks'
import ForestTrees from './ForestTrees'
import React,{useMemo,useRef,useLayoutEffect,useSyncExternalStore} from 'react'
import {useFrame} from '@react-three/fiber'
import * as THREE from 'three'
import {Box as B} from './GroundFloor'
import StaticBatch from './StaticBatch'
import {BASEMENT_HEIGHT as H,SPRING_POOL as P,SPRING_WALK_REGION,BASEMENT_BOUNDS,SPRING_OUTDOOR_REGION,SPRING_CURBS,SPRING_CANOPY_HEIGHT,SPRING_LANTERNS,SPRING_WATER_HEIGHT,SPRING_BENCH_TOP,cutFloor} from './basementLayout'
const spaTiles=SPRING_STONE_TILES.flatMap(tile=>cutFloor(tile.rect,SPA_ONSEN.barrier).map(rect=>({...tile,rect})))
const rockCount=18
function LandscapeInstances(){
 const rocks=useMemo(()=>Array.from({length:rockCount},(_,i)=>{return {position:[13.4-(i%3)*.35,H+.12,7.3+i*.52],scale:[.3+(i%3)*.07,.18+(i%4)*.03,.35],seed:i+31,waterLevel:H+.13,moss:true}}).filter(r=>r.position[2]<8.25||r.position[2]>11.95),[]),leaves=useRef(),tiles=useRef()
 useLayoutEffect(()=>{const o=new THREE.Object3D(),c=new THREE.Color()

  for(let i=0;i<180;i++){const plant=Math.floor(i/12),j=i%12,side=plant%2?-1:1,baseX=28.5,baseZ=7.4+Math.floor(plant/2)*1.2,a=j*2.4;o.position.set(baseX+Math.cos(a)*.4,H+.6+Math.sin(j*.7)*.28,baseZ+Math.sin(a)*.4);o.scale.setScalar(side<0&&baseZ>8.25&&baseZ<11.95?0:1);if(!(side<0&&baseZ>8.25&&baseZ<11.95))o.scale.set(.11,.52,.045);o.rotation.set(.7,a,.65);o.updateMatrix();leaves.current.setMatrixAt(i,o.matrix);c.set(['#365a3a','#567448','#77935a'][j%3]);leaves.current.setColorAt(i,c)}
  spaTiles.forEach(({rect:[l,r,b,f],color},i)=>{o.position.set((l+r)/2,H+SPRING_FINISH.deckTop-.03,(b+f)/2);o.rotation.set(0,0,0);o.scale.set(r-l,.06,f-b);o.updateMatrix();tiles.current.setMatrixAt(i,o.matrix);c.set(['#c8c1ad','#d8d0ba','#d1cab7','#bfb9a8'][color]);tiles.current.setColorAt(i,c)})
  for(const ref of [leaves,tiles]){ref.current.instanceMatrix.needsUpdate=true;if(ref.current.instanceColor)ref.current.instanceColor.needsUpdate=true;ref.current.computeBoundingSphere()}
 },[])
 return <group><NaturalRocks rocks={rocks}/><instancedMesh ref={leaves} args={[null,null,180]}><sphereGeometry args={[1,6,4]}/><meshStandardMaterial roughness={.95}/></instancedMesh><instancedMesh ref={tiles} args={[null,null,spaTiles.length]} receiveShadow><boxGeometry args={[1,1,1]}/><meshStandardMaterial metalness={.12} roughness={.38}/></instancedMesh></group>
}
function Fireflies({time,active}){
 const positions=useMemo(()=>Float32Array.from(Array.from({length:44},(_,i)=>[
  17+(i*.61803%1)*12,H+.55+(i*.41421%1)*2.8,5+(i*.73205%1)*18,
 ]).flat()),[])
 const uniforms=useMemo(()=>({clock:{value:0},brightness:{value:1}}),[])
 useFrame(({clock})=>{if(active){uniforms.clock.value=clock.elapsedTime;uniforms.brightness.value=time==='evening'?.65:.30}})
 if(!active)return null
 return <points>
  <bufferGeometry><bufferAttribute attach="attributes-position" args={[positions,3]}/></bufferGeometry>
  <shaderMaterial uniforms={uniforms} transparent depthWrite={false} blending={THREE.AdditiveBlending}
   vertexShader={`uniform float clock;varying float glow;
   void main(){
    float phase=position.x*3.1+position.z*1.7;
    vec3 p=position+vec3(sin(clock*.7+phase)*.42,cos(clock*.6+phase)*.29,sin(clock*.43-phase)*.39);
    glow=pow(.5+.5*sin(clock*1.6+phase),3.0);
    vec4 view=modelViewMatrix*vec4(p,1.0);
    gl_Position=projectionMatrix*view;
    gl_PointSize=clamp(84.0/max(1.0,-view.z),2.0,12.0);
   }`}
   fragmentShader={`uniform float brightness;varying float glow;
   void main(){
    float r=length(gl_PointCoord-.5)*2.0;
    float halo=(1.0-smoothstep(.0,1.0,r))*.42;
    float core=1.0-smoothstep(.08,.31,r);
    gl_FragColor=vec4(.88,1.0,.61,(halo+core*.58)*brightness*glow);
   }`}/>
 </points>
}
export default function ForestSpring({time,weather,active=true}){
 const settings=useSyncExternalStore(subscribeSpa,spaSnapshot)
 const trees=useMemo(()=>[[29.3,H,21]],[])
 return <group><StaticBatch revision={time+':'+settings.lights.pool+':'+settings.lights.deck}>
 {cutFloor(SPRING_WALK_REGION,BASEMENT_BOUNDS).flatMap(bounds=>cutFloor(bounds,[P.x-P.rx,P.x+P.rx,P.z-P.rz,P.z+P.rz])).map(([l,r,b,f],i)=><B key={'slab'+i} p={[(l+r)/2,H-.11,(b+f)/2]} s={[r-l,.22,f-b]} c="#c1b69d"/>)}
 {[SPRING_OUTDOOR_REGION].map(([l,r,b,f])=><B key="outside-deck" p={[(l+r)/2,H-.11,(b+f)/2]} s={[r-l,.22,f-b]} c="#70664e"/>)}
 {[0,1,2].map(i=><B key={'stair'+i} p={[P.x,H-.19-i*.23,P.z-P.rz+.26+i*.47]} s={[2.8,.17,.5]} c="#c7cfbd"/>)}
 <B p={[P.x,H-1.04,P.z]} s={[P.rx*2,.16,P.rz*2]} c="#94afa4"/>
 {[-1,1].map(side=><group key={'rim'+side}>
 <B p={[P.x+side*(P.rx+.08),H-.46,P.z]} s={[.16,1.08,P.rz*2+.32]} c="#c9c3b2"/>
 <B p={[P.x+side*(P.rx+.08),H+SPRING_FINISH.copingTop-SPRING_FINISH.copingThickness/2,P.z]} s={[.28,.12,P.rz*2+.4]} c="#d9d2bc"/>
 <B p={[P.x,H-.46,P.z+side*(P.rz+.08)]} s={[P.rx*2,1.08,.16]} c="#c9c3b2"/>
 <B p={[P.x,H+SPRING_FINISH.copingTop-SPRING_FINISH.copingThickness/2,P.z+side*(P.rz+.08)]} s={[P.rx*2,.12,.28]} c="#d9d2bc"/>
 </group>)}
 <B p={[P.x+P.rx-.42,H+SPRING_BENCH_TOP-.12,P.z]} s={[.78,.24,P.rz*2-.6]} c="#65776a"/>
 <B p={[25.35,H+SPRING_CANOPY_HEIGHT,12]} s={[1.6,.18,10]} c="#493d2e"/>
 {[7.1,16.8].map(z=><B key={'post'+z} p={[25.85,H+SPRING_CANOPY_HEIGHT/2,z]} s={[.14,SPRING_CANOPY_HEIGHT,.14]} c="#493d2e"/>)}
 {/* Dry edge deck and quiet timber lintel frame the existing open garden. */}
 {SPRING_WOOD_BOARDS.map(([l,r,b,f],i)=><B key={'deck'+i} p={[(l+r)/2,H+SPRING_FINISH.deckTop-.02,(b+f)/2]} s={[r-l,.04,f-b]} c={i%3?'#705d45':'#806b50'}/>)}

 <B p={[24.68,H+.53,4.8]} s={[.65,.14,.19]} c="#887148"/>
 <mesh position={[24.39,H+.32,4.8]}><BlenderPropGeometry kind="cylinder" args={[.025,.04,.33,8]}/><meshStandardMaterial color="#b3cbb4" transparent opacity={.4}/></mesh>
 {SPRING_CURBS.map(({id,rect:[l,r,b,f]})=><B key={id} p={[(l+r)/2,H+.14,(b+f)/2]} s={[r-l,.28,f-b]} c="#59644f"/>)}
 {SPRING_LANTERNS.map(([x,z])=><group key={x+':'+z} position={[x,H+.20,z]}><mesh><boxGeometry args={[.18,.4,.18]}/><meshStandardMaterial color="#d8b77b" emissive="#e3ab59" emissiveIntensity={settings.lights[z>20?'deck':'pool']}/></mesh><B p={[0,.24,0]} s={[.28,.06,.28]} c="#374339"/></group>)}
 <mesh position={[29,H+3.4,26]} scale={[3.4,4,1.4]}><dodecahedronGeometry args={[1,1]}/><meshStandardMaterial color="#596b56" roughness={1}/></mesh>

 </StaticBatch>{[[25.85,5],[25.85,13],[15.1,16],[21,25.5]].map(([x,z])=><pointLight key={x+':'+z} position={[x,H+.32,z]} color="#ffd393" intensity={active?1.2*spaLight(time,z>20?'deck':'pool',settings):0} distance={4.5} decay={2}/>)}<ForestTrees positions={trees} weather={weather}/><LandscapeInstances/><ForestSpaWater pool={P} time={time}/><SpaDeckFurniture/>{!settings.lightEffects&&<Fireflies time={time} active={active}/>}
 </group>
}
