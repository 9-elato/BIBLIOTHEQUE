import React,{useMemo,useEffect,useContext} from 'react'
import * as THREE from 'three'
import ForestTrees from './ForestTrees.jsx'
import {SeasonContext} from './SeasonContext.js'
import {groundColor,hasSnowCover} from './seasonPalette.js'
// The west-facing windows look only into this coastal landscape. The opaque
// horizon and side returns screen distant architecture without covering the sky.
export function cafeVistaHeight(x,z){const u=Math.max(0,Math.min(1,(x+83)/35));return -.5+6*u+Math.sin(Math.PI*u)*4+Math.sin(z*.13)*Math.sin(Math.PI*u)*.45}
export const CAFE_VISTA_TREES=Array.from({length:22},(_,i)=>{const x=-55-(i%4)*5.5,z=2+i*3.1;return [x,cafeVistaHeight(x,z),z,.85+(i%3)*.14]}).filter(([, ,z])=>z<18||z>32)
export default function CafeNatureVista({time,weather}){
 const season=useContext(SeasonContext),night=['evening','night'].includes(time),snow=hasSnowCover(season,weather)
 const horizon=useMemo(()=>{const c=document.createElement('canvas');c.width=32;c.height=512;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,512);g.addColorStop(0,night?'#233a50':'#8ebccb');g.addColorStop(.81,night?'#8e8b8c':weather==='rain'?'#c8d0ca':'#eceddb');g.addColorStop(.845,night?'#a69b91':'#e5e8d7');g.addColorStop(.85,night?'#344b57':'#84b5bd');g.addColorStop(1,night?'#1f414b':'#4c909e');x.fillStyle=g;x.fillRect(0,0,32,512);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t},[night,weather])
 const meadow=useMemo(()=>{const g=new THREE.PlaneGeometry(35,130,18,40);g.rotateX(-Math.PI/2);g.translate(-65.5,0,27.5);const p=g.attributes.position,colors=[],base=new THREE.Color(groundColor(season,weather));for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setY(i,cafeVistaHeight(x,z));const c=base.clone().multiplyScalar(.88+Math.sin(z*.17+x*.2)*.08);colors.push(c.r,c.g,c.b)}g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));g.computeVertexNormals();return g},[season,weather])
 useEffect(()=>()=>horizon.dispose(),[horizon]);useEffect(()=>()=>meadow.dispose(),[meadow])
 return <group name="Cafe forest meadow and sea vista" userData={{noCameraCollision:true}}>
  {[[[-150,38,27.5],[0,Math.PI/2,0],[250,110]],[[-104,38,-37.5],[0,0,0],[92,110]],[[-104,38,92.5],[0,Math.PI,0],[92,110]]].map(([position,rotation,size],i)=><mesh key={i} position={position} rotation={rotation}><planeGeometry args={size}/><meshBasicMaterial map={horizon} fog={false} side={THREE.DoubleSide}/></mesh>)}
  <mesh name="Cafe coastal meadow" geometry={meadow} receiveShadow><meshStandardMaterial vertexColors roughness={1}/></mesh>
  <mesh name="Cafe western sea" position={[-117,-.55,27.5]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[70,130]}/><meshStandardMaterial color={night?'#36535e':'#76aeb5'} roughness={.35} metalness={.12}/></mesh>
  {Array.from({length:10},(_,i)=><mesh key={i} position={[-86-i*5.4,-.52,14+Math.sin(i*2)*12]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[.10,18+(i%3)*8]}/><meshBasicMaterial color={night?'#667d82':'#d6e3da'} transparent opacity={.28}/></mesh>)}
  <ForestTrees positions={CAFE_VISTA_TREES} weather={weather}/>
  {[-4,9,42,57].map((z,i)=><mesh key={z} position={[-57-i%2*9,cafeVistaHeight(-57-i%2*9,z),z]} scale={[5,1.4,3]}><sphereGeometry args={[1,16,8]}/><meshStandardMaterial color={snow?'#e7ece4':season==='autumn'?'#9f9e59':'#789b5d'} roughness={1}/></mesh>)}
 </group>
}
