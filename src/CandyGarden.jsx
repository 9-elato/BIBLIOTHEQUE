import React,{useMemo,useRef,useEffect} from 'react'
import {useFrame} from '@react-three/fiber'
import * as THREE from 'three'
import {Box,Ball,Tube} from './AlleyPrimitives.jsx'
import {Sign} from './AlleySigns.jsx'
import StaticBatch from './StaticBatch.jsx'
import {ambientUpdateDue} from './ambientUpdates.js'
import {CHOCOLATE_RIVER as R,chocolateCenter,candyBridgeLift,CANDY_TREES,LOLLIPOPS} from './alleyInteriorLayout.js'
import {CandyTree,Lollipop,CandyBeds,ChocolateFountain,CandyGarlands} from './CandyGardenDetails.jsx'
export {FruitCandy,CandyTree} from './CandyGardenDetails.jsx'

function ChocolateRiver(){
 const mesh=useRef(),shader=useRef(),last=useRef(null),reduced=useRef(false)
 const geometry=useMemo(()=>{const vertices=[],uv=[],indices=[];for(let i=0;i<=100;i++){const x=R.left+(R.right-R.left)*i/100,z=chocolateCenter(x);for(const side of [-1,1]){vertices.push(x,.035,z+side*R.width/2);uv.push(i/100,(side+1)/2)}if(i<100){const a=i*2;indices.push(a,a+1,a+2,a+1,a+3,a+2)}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();return g},[])
 useEffect(()=>()=>geometry.dispose(),[geometry])
 useEffect(()=>{const media=window.matchMedia?.('(prefers-reduced-motion: reduce)');if(!media)return;const update=()=>{reduced.current=media.matches};update();media.addEventListener('change',update);return()=>media.removeEventListener('change',update)},[])
 useFrame(({clock})=>{if(reduced.current||!shader.current||!ambientUpdateDue(mesh.current,clock.elapsedTime,last.current))return;last.current=clock.elapsedTime;shader.current.uniforms.riverTime.value=clock.elapsedTime})
 return <mesh name="flowing-chocolate-river" ref={mesh} geometry={geometry} receiveShadow userData={{noBatch:true,noCameraCollision:true}}><meshPhysicalMaterial color="#824b31" roughness={.19} clearcoat={1} onBeforeCompile={s=>{s.uniforms.riverTime={value:0};s.vertexShader='varying vec2 riverUv;\n'+s.vertexShader;s.vertexShader=s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nriverUv=uv;');s.fragmentShader='varying vec2 riverUv;uniform float riverTime;\n'+s.fragmentShader;s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nfloat ripple=sin(riverUv.x*95.-riverTime*.7+sin(riverUv.y*19.+riverUv.x*21.)*1.4);diffuseColor.rgb*=.88+.25*smoothstep(.3,1.,ripple);');shader.current=s}} customProgramCacheKey={()=>'alley-chocolate-flow-v2'}/></mesh>
}
function CaramelRipples(){const curves=useMemo(()=>Array.from({length:18},(_,i)=>{const x=R.left+.35+i*(R.right-R.left-.7)/18,z=chocolateCenter(x)+((i%3)-1)*.58;return new THREE.CatmullRomCurve3(Array.from({length:12},(_,j)=>new THREE.Vector3(x+j*.1,.047,z+Math.sin(j*.7+i)*.055)))}),[]);return <group name="caramel-ripples">{curves.map((curve,i)=><mesh key={i}><tubeGeometry args={[curve,16,.012,5,false]}/><meshStandardMaterial color="#ba8054" roughness={.3}/></mesh>)}</group>}
export default function CandyGarden(){return <group name="candy-story-garden">
 <ChocolateRiver/>
 <StaticBatch>
  {[-1,1].flatMap(side=>Array.from({length:60},(_,i)=>{const x=R.left+(R.right-R.left)*i/59,z=chocolateCenter(x)+side*(R.width/2+.12);if(Math.abs(x)<1.5)return null;return <group key={side+':'+i} position={[x,0,z]}>
   {i%7===0?<><Box p={[0,.10,0]} s={[.32,.18,.24]} rot={[0,.25,0]} c="#d5ad74"/>{[-.09,0,.09].map(v=><Box key={v} p={[v,.197,0]} s={[.015,.01,.24]} c="#b38451"/>)}</>:i%4===0?<Tube p={[0,.15,0]} r={.17} h={.28} rot={[.1,0,.2]} c={i%8?'#f1d1db':'#fff0d7'}/>:<Ball p={[0,.09,0]} s={[.20,.11,.16]} c={i%3?'#dec8a5':'#f4e6cb'}/>}
  </group>}))}
  <CaramelRipples/><ChocolateFountain/>
  <group name="wafer-bridge">{Array.from({length:28},(_,i)=>{const z=R.bridgeBack+(R.bridgeFront-R.bridgeBack)*(i+.5)/28;return <Box key={i} p={[0,candyBridgeLift(0,z)-.012,z]} s={[R.bridgeHalfWidth*2,.024,.20]} c={i%2?'#c79763':'#d3aa76'}/>})}{[-1,1].map(a=><group key={a}>{Array.from({length:5},(_,i)=>{const z=R.bridgeBack+.2+i*(R.bridgeFront-R.bridgeBack-.4)/4;return <Tube key={i} p={[a*1.31,.50+candyBridgeLift(0,z),z]} r={.055} h={1.0} c="#cba6bd"/>})}<Tube p={[a*1.31,1.02,(R.bridgeBack+R.bridgeFront)/2]} r={.055} h={R.bridgeFront-R.bridgeBack-.2} rot={[Math.PI/2,0,0]} c="#f1d7df"/></group>)}</group>
  <CandyBeds/>
  {LOLLIPOPS.map((p,i)=><Lollipop key={i} item={p}/>)}
  {CANDY_TREES.map(p=><CandyTree key={p.fruit} item={p}/>)}
  <CandyGarlands/>
  <Box p={[3.3,.53,3.3]} s={[.055,1.06,.055]} c="#a48455"/><Box p={[-5.7,.28,-2.6]} s={[.06,.56,.06]} c="#8c9d6f"/><Box p={[6.4,.45,-2.5]} s={[.06,.90,.06]} c="#a48455"/>
 </StaticBatch>
 <Sign text="초콜릿 강" sub="작은 다리를 건너 사탕 정원으로" position={[3.3,1.12,3.3]} width={2.6} height={.62} color="#f1dfbf" ink="#75533f"/>
 <Sign text="롤리팝 잔디밭" position={[-5.7,.65,-2.6]} width={2.5} height={.5} color="#eef0d1" ink="#657853"/>
 <Sign text="과일 사탕 나무" sub="오렌지 · 딸기 · 배" position={[6.4,1.1,-2.5]} width={2.5} height={.6} color="#edd6cf" ink="#775749"/>
 </group>}
