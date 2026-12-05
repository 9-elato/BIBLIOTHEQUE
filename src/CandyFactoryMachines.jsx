import React,{useMemo,useRef,useEffect} from 'react'
import {useFrame} from '@react-three/fiber'
import * as THREE from 'three'
import {Tube,Ring,Ball} from './AlleyPrimitives.jsx'
import {SoftBlock,FactoryLabel,Parcel,CandyJar,CurvedPipe,Valve} from './CandyFactoryPrimitives.jsx'
import {FACTORY_PALETTE as P,CANDY_PIPE_PATHS} from './candyFactoryLayout.js'
import {CANDY_MENU} from './candyFactoryState.js'
import {ambientUpdateDue} from './ambientUpdates.js'
import StaticBatch from './StaticBatch.jsx'

export function useFactoryMotion(ref,animate){
 const last=useRef(null),reduced=useRef(false),latest=useRef(animate);latest.current=animate
 useEffect(()=>{const media=window.matchMedia?.('(prefers-reduced-motion: reduce)');if(!media)return;const sync=()=>{reduced.current=media.matches};sync();media.addEventListener('change',sync);return()=>media.removeEventListener('change',sync)},[])
 useFrame(({clock})=>{if(!ambientUpdateDue(ref.current,clock.elapsedTime,last.current))return;last.current=clock.elapsedTime;latest.current(reduced.current?0:clock.elapsedTime)})
}
function Gear({r=.7}){return <group><Ring r={r} t={r*.13} c={P.brass}/>{Array.from({length:12},(_,i)=><group key={i} rotation={[0,0,i*Math.PI/6]}><SoftBlock p={[0,r,0]} s={[r*.24,r*.28,.14]} c={P.brass} metal={.6}/></group>)}{[0,Math.PI/3,Math.PI*2/3].map(a=><SoftBlock key={a} s={[r*1.7,.06,.09]} rot={[0,0,a]} c={P.copper} metal={.6}/>)}</group>}
function PipeNetwork(){
 const root=useRef(),candies=useRef(),sugar=useRef(),dummy=useMemo(()=>new THREE.Object3D(),[]),point=useMemo(()=>new THREE.Vector3(),[])
 const curves=useMemo(()=>CANDY_PIPE_PATHS.map(points=>new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)))),[])
 useFactoryMotion(root,t=>{if(!candies.current||!sugar.current)return;for(let i=0;i<72;i++){const curve=curves[Math.floor(i/18)],phase=(t*.025+i%18/18)%1;curve.getPointAt(phase,point);dummy.position.copy(point);dummy.rotation.set(t*.3,i,0);dummy.scale.set(.10,.085,.12);dummy.updateMatrix();candies.current.setMatrixAt(i,dummy.matrix);candies.current.setColorAt(i,new THREE.Color(CANDY_MENU[i%6].color))}candies.current.instanceMatrix.needsUpdate=true;candies.current.instanceColor.needsUpdate=true;for(let i=0;i<100;i++){curves[i%4].getPointAt((t*.014+i*.071)%1,point);point.x+=Math.sin(i+t)*.07;point.y+=Math.cos(i+t*.7)*.07;const attr=sugar.current.geometry.attributes.position;attr.setXYZ(i,point.x,point.y,point.z)}sugar.current.geometry.attributes.position.needsUpdate=true})
 const particles=useMemo(()=>new Float32Array(300),[])
 return <group ref={root} name="working-glass-pipe-network" userData={{noBatch:true,noCameraCollision:true}}>
  {CANDY_PIPE_PATHS.map((points,i)=><group key={i}><CurvedPipe points={points} r={.18} glass/>{points.slice(1,-1).map((p,j)=><group key={j} position={p}><Ring r={.23} t={.04} c={P.brass} rot={[Math.PI/2,0,0]}/><Tube p={[0,.3,0]} r={.025} h={.6} c={P.brass}/></group>)}</group>)}
  <instancedMesh name="candies-travelling-through-pipes" ref={candies} args={[null,null,72]} frustumCulled={false}><icosahedronGeometry args={[1,0]}/><meshStandardMaterial roughness={.24} metalness={.15}/></instancedMesh>
  <points name="sugar-dust-inside-pipes" ref={sugar} frustumCulled={false}><bufferGeometry><bufferAttribute attach="attributes-position" args={[particles,3]}/></bufferGeometry><pointsMaterial color="#fff2d0" size={.035} transparent opacity={.65} depthWrite={false}/></points>
 </group>}
function ChocolateProduction(){
 const root=useRef(),swirl=useRef(),gear=useRef(),press=useRef(),belt=useRef(),steam=useRef(),dummy=useMemo(()=>new THREE.Object3D(),[])
 const profile=useMemo(()=>[[0,0],[1.4,0],[2.1,.3],[2.4,1],[2.4,2.4],[2.2,2.55],[2.12,2.4],[2.12,.7],[1.3,.35],[0,.35]].map(p=>new THREE.Vector2(...p)),[])
 useFactoryMotion(root,t=>{swirl.current.rotation.y=t*.15;gear.current.rotation.z=-t*.4;press.current.position.y=1.9+Math.max(0,Math.sin(t*2))*.65;for(let i=0;i<18;i++){const z=-4.5+(t*.7+i*.54)%9;dummy.position.set(i%2?.7:-.7,1.54,z);dummy.scale.set(.55,.18,.36);dummy.rotation.set(0,0,0);dummy.updateMatrix();belt.current.setMatrixAt(i,dummy.matrix);belt.current.setColorAt(i,new THREE.Color(z>2.4?'#d0ad5e':i%2?'#633d2c':'#986149'))}belt.current.instanceMatrix.needsUpdate=true;belt.current.instanceColor.needsUpdate=true;steam.current.children.forEach((m,i)=>{const phase=(t*.17+i*.2)%1;m.position.set(Math.sin(t+i)*.3,3.3+phase*1.8,0);m.scale.setScalar(.12+phase*.22);m.material.opacity=(1-phase)*.15})})
 return <group ref={root} name="chocolate-production-line">
 <StaticBatch>
  <group position={[-20,.15,-7]}><mesh name="giant-copper-cauldron" castShadow><latheGeometry args={[profile,40]}/><meshStandardMaterial color={P.copper} metalness={.65} roughness={.3}/></mesh><Ring p={[0,2.55,0]} r={2.28} t={.12} c={P.brass} rot={[Math.PI/2,0,0]}/><Tube p={[0,2.32,0]} r={2.1} h={.06} c={P.cocoa} roughness={.18}/>{[-1,1].map(a=><Ring key={a} p={[a*2.5,1.6,0]} r={.45} t={.09} c={P.brass}/>)}</group>
  <SoftBlock p={[-19,.65,4]} s={[3.4,1.3,10]} c={P.mint}/><SoftBlock p={[-19,1.36,4]} s={[3.2,.12,9.8]} c="#44372e"/>
  {Array.from({length:17},(_,i)=><Tube key={i} p={[-19,1.42,-.6+i*.56]} r={.07} h={3.2} rot={[0,0,Math.PI/2]} c="#786956" metal={.5}/>)}
  {[-1,1].map(a=><SoftBlock key={a} p={[-19+a*1.58,2.1,5]} s={[.20,1.6,.3]} c={P.brass} metal={.5}/>)}<SoftBlock p={[-19,2.9,5]} s={[3.4,.25,.6]} c={P.copper} metal={.6}/>
  <FactoryLabel text="No. 03 · BONBON PRESS" sub="몰드 · 각인 · 금박" p={[-19,.8,9.05]} w={2.8} h={.55}/>
  <CurvedPipe points={[[-20,2.6,-7],[-20,4,-4],[-19,4,-1],[-19,1.6,0]]} glass r={.28}/><CurvedPipe points={[[-20,2.6,-7],[-20,4,-4],[-19,4,-1],[-19,1.6,0]]} r={.18} color={P.cocoa}/>
  <Valve p={[-17.58,1.6,-7]}/>
  <mesh position={[-11.6,2.2,-2]} rotation={[0,Math.PI/2,0]}><planeGeometry args={[21,3.8]}/><meshPhysicalMaterial color="#dbefdf" transparent opacity={.07} depthWrite={false} roughness={.13} side={THREE.DoubleSide}/></mesh>
  {[-12,-7,-2,3,8].map(z=><Tube key={z} p={[-11.6,2.1,z]} r={.045} h={4.2} c={P.brass}/>)}
 </StaticBatch>
 <group ref={swirl} name="swirling-melted-chocolate" position={[-20,2.51,-7]} userData={{noBatch:true}}>{[.6,1.2,1.8].map((r,i)=><mesh key={r} rotation={[-Math.PI/2,0,i]}><torusGeometry args={[r,.025,6,36,Math.PI*1.4]}/><meshStandardMaterial color="#bc8757" roughness={.2}/></mesh>)}</group>
 <group position={[-19,0,4]}><instancedMesh name="moving-chocolate-conveyor" ref={belt} args={[null,null,18]} frustumCulled={false} userData={{noBatch:true}}><boxGeometry args={[1,1,1]}/><meshStandardMaterial roughness={.28} metalness={.2}/></instancedMesh></group>
 <group ref={press} name="chocolate-stamping-head" position={[-19,2.3,5]} userData={{noBatch:true}}><SoftBlock s={[2.3,.3,.55]} c={P.brass} metal={.6}/></group>
 <group ref={gear} name="turning-brass-gear" position={[-20.75,1.1,9.1]} userData={{noBatch:true}}><Gear r={.65}/></group>
 <group ref={steam} position={[-20,0,-7]} userData={{noBatch:true,noCameraCollision:true}}>{[0,1,2,3].map(i=><mesh key={i}><sphereGeometry args={[1,8,6]}/><meshBasicMaterial color="#ede5cf" transparent opacity={.1} depthWrite={false}/></mesh>)}</group>
 </group>}
function SugarDrum(){const root=useRef(),drum=useRef();useFactoryMotion(root,t=>{drum.current.rotation.z=t*.22});return <group ref={root} name="rotating-sugar-coating-drum" position={[23,0,16]}>
 <StaticBatch><SoftBlock p={[0,.5,0]} s={[3.2,1,3.2]} c={P.pink}/><FactoryLabel text="SUGAR POLISHER" sub="천천히, 반짝이도록" p={[0,.6,1.62]} w={2.5} h={.5}/></StaticBatch>
 <group ref={drum} position={[0,2.1,0]} rotation={[0,0,.15]}><mesh rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[1.3,1.2,1.8,28,1,true]}/><meshPhysicalMaterial color="#d8e9df" transparent opacity={.19} depthWrite={false} roughness={.15} side={THREE.DoubleSide}/></mesh>{[-.9,.9].map(z=><Ring key={z} p={[0,0,z]} r={1.3} t={.09} c={P.copper}/>)}{Array.from({length:15},(_,i)=><Ball key={i} p={[Math.sin(i*2.4)*.8,Math.cos(i*2.4)*.8,(i%3-1)*.55]} s={[.16,.16,.14]} c={CANDY_MENU[i%6].color}/>)}</group>
 </group>}
function PackingRoom(){const root=useRef(),ribbon=useRef(),box=useRef();useFactoryMotion(root,t=>{ribbon.current.rotation.z=t*.35;box.current.position.x=17+((t*.25)%1)*3});return <group ref={root} name="bonbon-packing-room">
 <StaticBatch><SoftBlock p={[19,.7,-28]} s={[10,1.4,2.2]} c="#4c332c"/><SoftBlock p={[19,1.47,-28]} s={[10,.14,2.2]} c="#72503b"/>
 {[-30,-27,-24,-21].map(z=><group key={z} position={[25,0,z]}><SoftBlock p={[0,2.5,0]} s={[.7,5,2.7]} c={P.cocoa}/>{[.8,2.1,3.4].map((y,j)=><group key={y}><SoftBlock p={[-.07,y,0]} s={[.8,.07,2.7]} c={P.brass}/>{[-.8,0,.8].map((d,i)=><group key={d} position={[-.28,y+.06,d]} rotation={[0,-Math.PI/2,0]}><Parcel scale={.6} color={[P.pink,P.mint,P.butter][(i+j)%3]}/></group>)}</group>)}</group>)}
 <SoftBlock p={[15.5,1.95,-28]} s={[1.7,.8,1.3]} c={P.copper} metal={.3}/><FactoryLabel text="Bonbon & Co." sub="CASH REGISTER" p={[15.5,2.2,-27.32]} w={1.3} h={.4}/>{[-.4,0,.4].map(x=><Ball key={x} p={[15.5+x,1.85,-27.3]} s={[.09,.06,.08]} c={P.brass}/>)}
 <Tube p={[22,2,-28]} r={.05} h={1} c={P.brass} metal={.6}/><SoftBlock p={[22,2.5,-28]} s={[1.5,.06,.08]} c={P.brass} metal={.6}/>{[-1,1].map(a=><group key={a}><Tube p={[22+a*.65,2.2,-28]} r={.012} h={.55} c={P.brass}/><Tube p={[22+a*.65,1.91,-28]} r={.38} top={.45} h={.06} c={P.brass} metal={.7}/></group>)}
 <FactoryLabel text="마지막 한 번의 리본" sub="PACKED WITH A LITTLE MAGIC" p={[19,5,-31.5]} w={9} h={1.6}/>
 <SoftBlock p={[19,2.8,-28.1]} s={[3.1,.2,.3]} c={P.mint}/>{[-1,1].map(a=><SoftBlock key={a} p={[19+a*1.5,2.15,-28.1]} s={[.15,1.3,.3]} c={P.mint}/>)}
 </StaticBatch>
 <group ref={ribbon} name="ribbon-spool" position={[19,3.4,-28.1]}><Tube r={.5} h={.45} rot={[Math.PI/2,0,0]} c={P.brass}/><Ring r={.53} t={.05} c={P.pink}/></group>
 <group ref={box} name="packing-machine-box" position={[18,1.55,-28]}><Parcel scale={.7} sticker/></group>
 </group>}
export default function CandyFactoryMachines(){return <><PipeNetwork/><ChocolateProduction/><SugarDrum/><PackingRoom/></>}
