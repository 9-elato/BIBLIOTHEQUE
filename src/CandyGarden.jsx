import React,{useMemo,useRef,useEffect} from 'react'
import {useFrame} from '@react-three/fiber'
import * as THREE from 'three'
import {Box,Ball,Tube} from './AlleyPrimitives.jsx'
import {Sign} from './AlleySigns.jsx'
import StaticBatch from './StaticBatch.jsx'
import {ambientUpdateDue} from './ambientUpdates.js'
import {CHOCOLATE_RIVER as R,chocolateCenter,candyBridgeLift,CANDY_TREES,LOLLIPOPS} from './alleyInteriorLayout.js'

export function FruitCandy({kind='orange'}){
 const orange=kind==='orange',pear=kind==='pear',color=orange?'#edaa4c':pear?'#b6c56b':'#d97094'
 return <group name={'fruit-candy-'+kind}>
  <mesh scale={orange?[.26,.25,.25]:pear?[.25,.29,.24]:[.26,.32,.24]} rotation={pear?[0,0,.1]:[0,0,Math.PI]}><sphereGeometry args={[1,16,12]}/><meshPhysicalMaterial color={color} roughness={.22} clearcoat={1} clearcoatRoughness={.16}/></mesh>
  {pear&&<Ball p={[0,.23,0]} s={[.15,.19,.15]} c={color}/>}
  <Tube p={[0,pear?.46:.30,0]} r={.027} h={.15} c="#776344"/>
  <Ball p={[.11,pear?.44:.31,0]} s={[.16,.04,.07]} c="#7aab7c"/>
  {!orange&&!pear&&Array.from({length:10},(_,i)=><Ball key={i} p={[Math.sin(i*2.4)*.20,-.15+(i%4)*.09,Math.cos(i*2.4)*.20]} s={[.018,.03,.016]} c="#f4d391"/>)}
 </group>
}
function Lollipop({item:p}){
 const spiral=useMemo(()=>new THREE.CatmullRomCurve3(Array.from({length:81},(_,i)=>{const t=i/80,r=.025+t*.40,a=t*Math.PI*4.5;return new THREE.Vector3(Math.cos(a)*r,Math.sin(a)*r,.09)})),[])
 return <group name="lollipop-flower" position={[p.x,0,p.z]} rotation={[0,p.x*.4,0]}>
  <Tube p={[0,p.height/2,0]} r={.045} h={p.height} c="#f3e5c8"/>
  <group position={[0,p.height,0]}><mesh rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[.47,.47,.15,32]}/><meshPhysicalMaterial color={p.color} roughness={.24} clearcoat={1}/></mesh>{[0,Math.PI].map(turn=><mesh key={turn} rotation={[0,turn,0]}><tubeGeometry args={[spiral,80,.033,6,false]}/><meshStandardMaterial color="#fff0d9" roughness={.36}/></mesh>)}</group>
  {[-1,1].map(a=><Ball key={a} p={[a*.17,.38,0]} s={[.26,.06,.10]} c="#9db88a"/>)}
 </group>
}
function CandyTree({item:p}){return <group name={'candy-tree-'+p.fruit} position={[p.x,0,p.z]}>
 <Tube p={[0,1.15,0]} r={.24} top={.14} h={2.3} c="#926647"/>
 {[-1,1].map(a=><Tube key={a} p={[a*.42,2.25,0]} r={.10} top={.065} h={1.5} rot={[0,0,-a*.6]} c="#926647"/>)}
 {[[-.8,2.8,0],[.65,3.15,.15],[0,3.65,0]].map((a,i)=><Ball key={i} p={a} s={[1.15,.85,.95]} c={p.fruit==='strawberry'?'#a8bd87':i%2?'#86b196':'#b2c697'}/>)}
 {Array.from({length:8},(_,i)=>{const a=i*Math.PI/4;return <group key={i} position={[Math.cos(a)*1.18,2.45+(i%3)*.30,Math.sin(a)*.83]} rotation={[0,a,0]}><FruitCandy kind={p.fruit}/></group>})}
 </group>}
function ChocolateRiver(){
 const mesh=useRef(),shader=useRef(),last=useRef(null),reduced=useRef(false)
 const geometry=useMemo(()=>{const vertices=[],uv=[],indices=[];for(let i=0;i<=100;i++){const x=R.left+(R.right-R.left)*i/100,z=chocolateCenter(x);for(const side of [-1,1]){vertices.push(x,.035,z+side*R.width/2);uv.push(i/100,(side+1)/2)}if(i<100){const a=i*2;indices.push(a,a+1,a+2,a+1,a+3,a+2)}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();return g},[])
 useEffect(()=>()=>geometry.dispose(),[geometry])
 useEffect(()=>{const media=window.matchMedia?.('(prefers-reduced-motion: reduce)');if(!media)return;const update=()=>{reduced.current=media.matches};update();media.addEventListener('change',update);return()=>media.removeEventListener('change',update)},[])
 useFrame(({clock})=>{if(reduced.current||!shader.current||!ambientUpdateDue(mesh.current,clock.elapsedTime,last.current))return;last.current=clock.elapsedTime;shader.current.uniforms.riverTime.value=clock.elapsedTime})
 return <mesh name="flowing-chocolate-river" ref={mesh} geometry={geometry} receiveShadow userData={{noBatch:true,noCameraCollision:true}}><meshPhysicalMaterial color="#693c2c" roughness={.28} clearcoat={.9} onBeforeCompile={s=>{s.uniforms.riverTime={value:0};s.vertexShader='varying vec2 riverUv;\n'+s.vertexShader;s.vertexShader=s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nriverUv=uv;');s.fragmentShader='varying vec2 riverUv;uniform float riverTime;\n'+s.fragmentShader;s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nfloat ripple=sin(riverUv.x*95.-riverTime*.7+sin(riverUv.y*19.+riverUv.x*21.)*1.4);diffuseColor.rgb*=.94+.09*smoothstep(.3,1.,ripple);');shader.current=s}} customProgramCacheKey={()=>'alley-chocolate-flow-v1'}/></mesh>
}
export default function CandyGarden(){return <group name="candy-story-garden">
 <ChocolateRiver/>
 <StaticBatch>
  {[-1,1].flatMap(side=>Array.from({length:68},(_,i)=>{const x=R.left+(R.right-R.left)*i/67;if(Math.abs(x)<1.5)return null;return <Ball key={side+':'+i} p={[x,.08,chocolateCenter(x)+side*(R.width/2+.12)]} s={[.20,.10,.15]} c={i%3?'#dbc39e':'#eee0c3'}/>}))}
  <group name="wafer-bridge">{Array.from({length:23},(_,i)=>{const z=R.bridgeBack+(R.bridgeFront-R.bridgeBack)*(i+.5)/23;return <Box key={i} p={[0,candyBridgeLift(0,z)-.012,z]} s={[R.bridgeHalfWidth*2,.024,.21]} c={i%2?'#c79763':'#d3aa76'}/>})}{[-1,1].map(a=><group key={a}>{[-4.3,-3,-1.6,0].map(z=><Tube key={z} p={[a*1.31,.50+candyBridgeLift(0,z),z]} r={.055} h={1.0} c="#cba6bd"/>)}<Tube p={[a*1.31,1.02,-2.15]} r={.055} h={4.7} rot={[Math.PI/2,0,0]} c="#f1d7df"/></group>)}</group>
  <mesh name="lollipop-meadow" position={[-7.1,.025,-6.8]} scale={[3.7,.07,3.6]}><sphereGeometry args={[1,32,12]}/><meshStandardMaterial color="#a4c58f" roughness={.92}/></mesh>
  {LOLLIPOPS.map((p,i)=><Lollipop key={i} item={p}/>)}
  {CANDY_TREES.map(p=><CandyTree key={p.fruit} item={p}/>)}
  {Array.from({length:60},(_,i)=><group key={i} position={[-7.1+Math.sin(i*2.399)*(1+(i%7)*.37),.06,-6.8+Math.cos(i*2.399)*(1+(i%5)*.45)]}><Tube p={[0,.16,0]} r={.013} h={.32} c="#8cae77"/><Ball p={[0,.35,0]} s={[.10,.08,.10]} c={i%3?'#d6b5c8':'#f0d6a4'}/></group>)}
  <Box p={[3.6,.53,3]} s={[.055,1.06,.055]} c="#a48455"/><Box p={[-7.1,.28,-3.8]} s={[.06,.56,.06]} c="#8c9d6f"/><Box p={[6.7,.45,-3.6]} s={[.06,.90,.06]} c="#a48455"/>
 </StaticBatch>
 <Sign text="초콜릿 강" sub="작은 다리를 건너 사탕 정원으로" position={[3.6,1.12,3]} width={2.6} height={.62} color="#f1dfbf" ink="#75533f"/>
 <Sign text="롤리팝 잔디밭" position={[-7.1,.65,-3.8]} width={2.5} height={.5} color="#eef0d1" ink="#657853"/>
 <Sign text="과일 사탕 나무" sub="오렌지 · 딸기 · 배" position={[6.7,1.1,-3.6]} width={2.5} height={.6} color="#edd6cf" ink="#775749"/>
 </group>}
