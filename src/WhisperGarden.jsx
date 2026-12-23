import React,{useEffect,useLayoutEffect,useMemo,useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import * as THREE from 'three'
import {useLibraryModel} from './useLibraryModel.js'
import {gate,passageX,passageY,pathX,pathWidth,groveY as H,canes,groveBench,basin,pillars,lamps} from './whisperGarden.js'
import {spaSnapshot} from './forestSpaState.js'
import {reducedMotion} from './interfacePreferences.js'

const {sin,cos,PI}=Math
const scenery={noCameraCollision:true}
const visit=id=>event=>{
 event.stopPropagation()
 window.dispatchEvent(new CustomEvent('whisper-visit',{detail:id}))
}
const scatter=i=>Math.abs(sin(i*37.283+4.77)*384.455)%1

function layout(){
 const walls=[],ivy=[],pavers=[],forest=[],ferns=[],arch=[]
 const distant=[],canopy=[],thickets=[],rocks=[],lilies=[]
 const block=(x,y,z,w,h,d,yaw=0,roll=0)=>[x,y,z,w,h,d,yaw,roll]
 // The alley folds out of sight before the stairs. Each top lands within
 // half a riser of the physical walking slope.
 for(let i=0;i<20;i++){
  const z=44.75+(i+.5)*.525,x=passageX(z),floor=passageY(z)
  const yaw=z>46&&z<48.5?-.582:0
  for(const s of [-1,1]){
   for(let j=0;j<5;j++){
    walls.push(block(x+s*1.56,floor+j*.527+.08,z,.52,.554,.732,yaw))
   }
   if(i%3===0)ivy.push(block(x+s*1.248,floor+2.49,z,1,.68+scatter(i),1,PI/2))
  }
 }
 for(let i=0;i<8;i++){
  const z=45.25+i*.5
  pavers.push(block(passageX(z),passageY(z)-.086,z,2.86,.18,.552))
 }
 for(let i=0;i<gate.steps;i++){
  const depth=(gate.bottom-gate.top)/gate.steps,z=gate.top+depth*(i+.5)
  pavers.push(block(gate.x,passageY(z)-.139,z,2.73,.29,depth+.054))
 }
 for(const s of [-1,1]){
  for(let i=0;i<6;i++)walls.push(block(gate.x+s*1.43,H+.23+.468*i,gate.z,.81,.48,.76))
  for(let i=0;i<4;i++)ivy.push(block(gate.x+s*(1.23+i*.23),H+2.96,gate.z-.43,1,1.4,1))
 }
 for(let i=0;i<7;i++)ivy.push(block(gate.x+(i-3)*.34,H+3.02,gate.z-.426,1,.44+.41*Math.abs(i-3),1))
 walls.push(block(gate.x,H+2.887,gate.z,4.96,.47,.87))
 for(let i=0;i<6;i++)pavers.push(block(gate.x,H-.085,52.765+i*.53,2.74,.17,.57))
 // A serpentine path bordered by a series of widened listening bays.
 for(let i=0;i<33;i++){
  const z=55.83+i*.518
  pavers.push(block(pathX(z),H-.059,z,1.5+scatter(i)*.48,.149,.64,.12*sin(i)))
 }
 for(let i=0;i<46;i++){
  const a=i*PI*2/46,r=basin.r
  walls.push(block(basin.x+sin(a)*r,H+.08,basin.z+cos(a)*r,.422,.32+.16*scatter(i),.39,a))
  pavers.push(block(basin.x+sin(a)*3.56,H-.06,basin.z+cos(a)*3.56,.58,.145,1.36,a))
 }
 // Broken arcade behind the pool, open on the path and the bench side.
 for(const {a,x,z} of pillars){
  for(let j=0;j<6;j++)walls.push(block(x,H+.29+j*.601,z,.75,.62,.8,a))
  walls.push(block(x,H+3.55,z,.92,.22,.96,a))
  ivy.push(block(x-.49*sin(a),H+3.7,z-.49*cos(a),1,1.22,1,a))
 }
 for(const a of [-.85,-.11,.625]){
  for(let i=0;i<15;i++){
   const b=PI*(i+.5)/15,l=1.87*cos(b)
   arch.push(block(basin.x+sin(a)*4.9+l*cos(a),H+3.68+1.87*sin(b),basin.z+cos(a)*4.9-l*sin(a),.47,.57,.77,a,b-PI/2))
  }
 }
 // Thicker near the edge of the clearing, with light culms behind them.
 for(let i=0;i<410;i++){
  const z=55.65+scatter(6*i)*31,s=i%2?1:-1
  const gap=pathWidth(z)+.49+scatter(i*6+1)**2*8
  const x=pathX(z)+s*gap
  if(z>80&&Math.hypot(x-25,z-76)<6.6||canes.some(p=>Math.hypot(p.x-x,p.z-z)<1.14))continue
  const scale=.65+scatter(i*6+2)*.62
  const near=gap<pathWidth(z)+2.1&&z<83
  if(!forest.some(p=>Math.hypot(x-p[0],z-p[2])<.58)){
   const row=block(x,H-.06,z,scale,.86+scatter(i*6+3)*.62,scale,i*2.4,.06*sin(i))
   if(near)forest.push(row)
   else distant.push(row)
  }
  if(near&&i%3)ferns.push(block(x,H,z,scale,scale,scale,i*.6))
 }
 // Layered banks of foliage enclose the forest, including behind the arches.
 for(let i=0;i<96;i++){
  const s=i%2?1:-1,z=56.7+i*.274
  const x=pathX(z)+s*(pathWidth(z)+1.28+scatter(i)*1.14)
  if(z<81.6||Math.hypot(x-25,z-76)>7.3){
   thickets.push(block(x,H+.2,z,1.18,.66+scatter(i+2)*.97,1.3,i*1.8))
  }
  const cx=x-s*scatter(i+1)*3.4
  canopy.push(block(cx,H+7.8+scatter(i+21)*3,z,2.9,1.32+scatter(i)*1.2,2.7,i*.72))
  if(i%2===0)thickets.push(block(x+s*4,H+.5,z,2.9,2.4+scatter(i)*1.8,2.6,i*.64))
 }
 for(let i=0;i<75;i++){
  const x=11+i*.39,z=83+scatter(i)*3.5
  distant.push(block(x,H-.1,z,1,.86+.65*scatter(i+48),1,i,.095*sin(i)))
  if(i%4===0)thickets.push(block(x,H+.21,z,2.2,2.5+scatter(i)*2,1.3,i))
 }
 for(let i=0;i<44;i++){
  const z=57+i*.32,x=pathX(z)+(i%2?1:-1)*(pathWidth(z)+.68)
  if(canes.every(p=>Math.hypot(p.x-x,p.z-z)>1)){
   rocks.push(block(x,H,z,.45+scatter(i)*.28,.24+scatter(i+3)*.54,.65,i))
  }
  ferns.push(block(x,H,z,1.85,2.65,1.85,i))
 }
 for(let i=0;i<8;i++){
  const a=[-1.9,-1.6,-.21,.06,.62,1.42,1.78,2.03][i],r=2.04+.29*sin(4*i),w=.64+.37*scatter(i+1)
  lilies.push(block(25+sin(a)*r,H+.07,76+cos(a)*r,w,w,w,a))
 }
 return {walls,ivy,pavers,forest,ferns,arch,distant,canopy,thickets,rocks,lilies}
}
const plan=layout()

// Break up the pools of light below the canopy without extra shadow maps.
function shade(shader){
 shader.vertexShader='varying vec2 groveUV;\n'+shader.vertexShader.replace('#include <project_vertex>',`
  #include <project_vertex>
  vec4 local=vec4(transformed,1.);
  #ifdef USE_INSTANCING
   local=instanceMatrix*local;
  #endif
  vec3 p=(modelMatrix*local).xyz;
  groveUV=p.xz+p.y*vec2(.53,-.48);`)
 shader.fragmentShader='varying vec2 groveUV;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
  #include <color_fragment>
  vec2 g=groveUV;
  float dapple=sin(g.x*3.9+sin(g.y*2.5))+sin(g.y*5.+g.x*.9)
    +.64*sin(11.*g.y-8.7*g.x)+.32*cos(18.*g.x+17.*g.y);
  diffuseColor.rgb*=mix(vec3(.53,.64,.68),vec3(1.48,1.35,1.05),
    smoothstep(-.3,2.,dapple)*.88+.11);`)
}

// One draw call per repeated material, including all the wind-bent culms.
function Instances({geometry,rows,color,wind,solid=false}){
 const ref=useRef()
 useLayoutEffect(()=>{
  const o=new THREE.Object3D()
  rows.forEach(([x,y,z,w,h,d,yaw,roll],i)=>{
   o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(0,yaw,roll,'YXZ');o.updateMatrix()
   ref.current.setMatrixAt(i,o.matrix)
  })
  ref.current.instanceMatrix.needsUpdate=true
  ref.current.computeBoundingSphere()
 },[rows])
 function sway(shader){
  shade(shader)
  shader.uniforms.breeze=wind.breeze
  shader.uniforms.eyeDistance=wind.eyeDistance
  // Only fade foreground vegetation between the camera and the visitor.
  shader.fragmentShader='uniform float eyeDistance;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>',`
   #include <clipping_planes_fragment>
   if(vViewPosition.z < eyeDistance-.28 &&
      length(vViewPosition.xy) < .45+vViewPosition.z*.66) discard;`)
  shader.vertexShader='uniform float breeze;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   float gust=sin(breeze+instanceMatrix[3].z*.65+instanceMatrix[3].x*.36);
   transformed.x+=gust*position.y*position.y*.0035;
   transformed.z+=cos(breeze*1.6+position.x*3.5)*position.y*.009;`)
 }
 return <instancedMesh args={[geometry,undefined,rows.length]} ref={ref} userData={solid?undefined:scenery}>
  <meshStandardMaterial vertexColors color={color} roughness={.93} side={THREE.DoubleSide} onBeforeCompile={wind?sway:shade}/>
 </instancedMesh>
}

function Lamp({p,night}){
 return <group position={p} userData={scenery}>
  <mesh position={[0,-.33,0]}><cylinderGeometry args={[.06,.096,.69,8]}/><meshStandardMaterial color="#423830"/></mesh>
  <mesh><cylinderGeometry args={[.113,.116,.251,8]}/><meshBasicMaterial color={night?'#ffdba1':'#f7dfa7'}/></mesh>
  <mesh position={[0,.186,0]}><coneGeometry args={[.208,.17,8]}/><meshStandardMaterial color="#453d34"/></mesh>
  {[-1,1].map(s=><mesh key={s} position={[0,.118*s,0]}><cylinderGeometry args={[.149,.151,.046,8]}/><meshStandardMaterial color="#524332"/></mesh>)}
 </group>
}

function Listener({geometry,cane,pulse,wind}){
 const stalk=useRef()
 useFrame(({clock})=>{
  const time=clock.elapsedTime,age=pulse.current.age,active=cane.id===pulse.current.id&&age<3
  stalk.current.rotation.z=wind.still?0:.008*sin(time+cane.z)+(active?.087*sin(11*age)*Math.exp(-age):0)
  stalk.current.children[1].material.emissiveIntensity=active?.8+Math.exp(-age)*2.8:.45
 })
 return <group position={[cane.x,H,cane.z]} ref={stalk} name={cane.name} onClick={visit(cane.id)}>
  <mesh geometry={geometry}><meshStandardMaterial vertexColors side={THREE.DoubleSide} color="#bfffab"/></mesh>
  {[0,1,2].map(i=><mesh key={i} position={[0,1.32+i*.036,0]} rotation={[-PI/2+.029*i,0,0]}>
   <torusGeometry args={[.135,.011,6,22]}/><meshStandardMaterial color="#cca359" emissive="#ebb85b" emissiveIntensity={.49}/>
  </mesh>)}
  <mesh position={[0,1.156,-.143]} rotation={[0,.07,.73]}>
   <boxGeometry args={[.145,.145,.02]}/><meshStandardMaterial color="#d2ac60" metalness={.33} roughness={.48}/>
  </mesh>
  <mesh position={[0,1.43,0]}><cylinderGeometry args={[.308,.308,2.86,8]}/><meshBasicMaterial transparent opacity={0} depthWrite={false}/></mesh>
 </group>
}

const waterVertex=`
 #include <fog_pars_vertex>
 varying vec2 v;
 void main(){
  v=uv*2.-1.;
  vec4 mvPosition=modelViewMatrix*vec4(position,1.);
  gl_Position=projectionMatrix*mvPosition;
  #include <fog_vertex>
 }`
const waterFragment=`
 #include <fog_pars_fragment>
 varying vec2 v;
 uniform float time, silver, light, ripple;
 void main(){
  float r=length(v);
  float wave=sin(4.*v.x+time*.86+cos(6.*v.y))*cos(12.*v.y-time*.56);
  float ring=sin(r*39.-time*2.35+wave*1.34);
  float streak=sin(19.*v.x+wave*3.7+sin(time*.53+v.y*16.)*.77);
  float glint=pow(max(0.,.52*ring+.48*streak),8.);
  float edge=1.-smoothstep(.67,1.,r);
  vec3 deep=mix(vec3(.025,.124,.131),vec3(.33,.51,.61),silver);
  vec3 sky=mix(vec3(.19,.34,.28),vec3(.84,.96,1.),silver);
  vec3 c=mix(deep,sky,clamp(.4*edge+.12*wave+.14*streak+.095*ring,0.,1.));
  c+=vec3(.6,.82,.89)*(glint*(.17+.52*silver)+ripple*max(ring,0.)*.6);
  gl_FragColor=vec4(c*light,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
 }`

function Water({pulse,silver=false,night}){
 const uniforms=useMemo(()=>({...THREE.UniformsUtils.clone(THREE.UniformsLib.fog),time:{value:0},light:{value:night&&!silver?.53:1},silver:{value:silver?1:0},ripple:{value:0}}),[night,silver])
 useFrame(({clock})=>{
  const age=pulse.current.age
  uniforms.time.value=clock.elapsedTime*.75
  uniforms.ripple.value=pulse.current.id==='basin'?Math.exp(-.86*age):0
 })
 return <mesh rotation={[-PI/2,0,0]} position={[0,silver?1.264:.054,0]}>
  <circleGeometry args={[silver?.689:2.73,64]}/>
  <shaderMaterial fog uniforms={uniforms} vertexShader={waterVertex} fragmentShader={waterFragment}/>
 </mesh>
}

function MemoryPool({model,pulse,night}){
 const lights=useRef(),orb=useMemo(()=>new THREE.Object3D(),[])
 useFrame(()=>{
  const age=pulse.current.age
  lights.current.visible=pulse.current.id==='basin'&&age<3.85
  if(!lights.current.visible)return
  for(let i=0;i<lights.current.count;i++){
   const t=Math.max(0,age-i*.065)
   orb.position.set(.29*sin(t*3.21+i*.032),2.63-.62*t,.26*cos(t*3.21+i*.032))
   orb.scale.setScalar(t===0?0:i===0?.088:.036*(1-i/21))
   orb.updateMatrix()
   lights.current.setMatrixAt(i,orb.matrix)
  }
  lights.current.instanceMatrix.needsUpdate=true
 })
 return <group name="기억의 연못" position={[basin.x,H,basin.z]}>
  <Water {...{pulse,night}}/>
  <group name="기억의 그릇" onClick={visit('basin')}>
   <mesh geometry={model.SilverBasin}><meshStandardMaterial vertexColors roughness={.49} metalness={.24}/></mesh>
   <Water silver {...{pulse,night}}/>
   <instancedMesh ref={lights} args={[undefined,undefined,19]} visible={false} frustumCulled={false}>
    <sphereGeometry args={[1,10,8]}/><meshBasicMaterial color="#e3fbff" toneMapped={false}/>
   </instancedMesh>
  </group>
  <pointLight color="#b4f5ff" intensity={8} distance={6.5} position={[0,2.15,0]}/>
 </group>
}

export default function WhisperGarden({doors,time,player}){
 const {scene}=useLibraryModel(import.meta.env.BASE_URL+'models/whisper_garden.glb')
 const model=useMemo(()=>Object.fromEntries(scene.children.map(m=>[m.name,m.geometry])),[scene])
 const door=useRef(),wind=useMemo(()=>({breeze:{value:0},eyeDistance:{value:0}}),[]),pulse=useRef({age:5,id:''})
 const night=time==='night'||time==='evening'
 useEffect(()=>{
  const save=e=>{pulse.current={age:0,id:e.detail}}
  window.addEventListener('whisper-saved',save)
  return ()=>window.removeEventListener('whisper-saved',save)
 },[])
 useFrame(({clock,camera},dt)=>{
  const t=clock.elapsedTime
  const p=player.current
  wind.eyeDistance.value=Math.hypot(camera.position.x-p.x,camera.position.z-p.z)
  // A paused canvas or a long frame must not skip the entire save animation.
  if(pulse.current.age<5)pulse.current.age+=Math.min(.1,dt)
  door.current.position.x=gate.x-(doors.bamboo||0)*2.17
  wind.still=reducedMotion()||spaSnapshot().lightEffects
  if(!wind.still)wind.breeze.value=t*.69
 },-1)
 return <group name="대나무 숲과 기억의 연못">
  <mesh position={[25,H-.012,69.8]} rotation={[-PI/2,0,0]}>
   <planeGeometry args={[35,34.6]}/><meshStandardMaterial color="#53623e" roughness={.91} onBeforeCompile={shade}/>
  </mesh>
  <Instances geometry={model.MossStone} rows={plan.pavers} color="#ede4d0" solid/>
  <Instances geometry={model.MossStone} rows={plan.walls} color="#bbbda9" solid/>
  <Instances geometry={model.MossStone} rows={plan.arch} color="#b2b8a4" solid/>
  <Instances geometry={model.TrailingIvy} rows={plan.ivy}/>
  <Instances geometry={model.WhisperBamboo} rows={plan.forest} wind={wind}/>
  <Instances geometry={model.FarBamboo} rows={plan.distant} wind={wind}/>
  <Instances geometry={model.GroveThicket} rows={plan.thickets} wind={wind}/>
  <Instances geometry={model.GroveThicket} rows={plan.canopy} wind={wind} color="#c0d5bf"/>
  <Instances geometry={model.LichenRock} rows={plan.rocks}/>
  <Instances geometry={model.PondLily} rows={plan.lilies}/>
  <Instances geometry={model.GroundLeaves} rows={plan.ferns}/>
  <mesh ref={door} name="담쟁이 나무문" position={[gate.x,H,gate.z]} geometry={model.OldOakDoor} onClick={visit('gate')}>
   <meshStandardMaterial vertexColors roughness={.91}/>
  </mesh>
  <pointLight color="#ffc68b" position={[gate.x-.86,H+1.56,gate.z-1.7]} intensity={4.4} distance={5.7}/>
  {lamps.map((p,i)=><Lamp key={i} p={p} night={night}/>)}
  <group position={[groveBench.anchor.x,H,groveBench.anchor.z]} rotation={[0,groveBench.turn,0]}>
   <mesh geometry={model.QuietBench}><meshStandardMaterial vertexColors/></mesh>
  </group>
  {canes.map(c=><Listener key={c.id} cane={c} geometry={model.WhisperBamboo} pulse={pulse} wind={wind}/>)}
  <MemoryPool {...{model,pulse,night}}/>
 </group>
}
