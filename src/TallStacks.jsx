import {shelfRow} from './bookAppearance.js'
import StacksFinishes from './StacksFinishes.jsx'
import BlenderPropGeometry from './BlenderPropGeometry.jsx'
import ForestReadingNook,{ForestWindow} from './ForestReadingNook'
import StaticBatch from './StaticBatch'
import * as THREE from 'three'
import React,{useRef,useLayoutEffect} from 'react'
import {useFrame} from '@react-three/fiber'
import {Box as B} from './GroundFloor'
import StoryWindow from './WindowLandscape'
import {toggleLadder} from './ladderSystem'
import {canReachEvent} from './interactionReach.js'
import {stackBayTop,belowBookbar} from './stacksLayout.js'
export function Ladder({item}){
 const ref=useRef();useFrame(()=>{if(ref.current)ref.current.position.x=item.x})
 return <group ref={ref} position={[item.x,0,item.z]} onClick={e=>{e.stopPropagation();if(canReachEvent(e))toggleLadder(item)}}>
  <group scale={[1,(item.height??7.5)/7.5,1]}>
  {[-.35,.35].map(x=><B key={x} p={[x,3.7,-.4]} s={[.09,7.5,.11]} rot={[-.12,0,0]} c="#8f613b"/>)}
  {Array.from({length:23},(_,i)=><B key={i} p={[0,.18+i*.32,-i*.038]} s={[.8,.07,.15]} c="#b18a59"/>)}
  {[-.35,.35].map(x=><mesh key={x} position={[x,.12,0]} rotation={[0,0,Math.PI/2]}><BlenderPropGeometry kind="cylinder" args={[.12,.12,.08,14]}/><meshStandardMaterial color="#775733" metalness={.7}/></mesh>)}
  </group>
 </group>
}
const colors=['#735342','#4c6657','#6c4b56','#b09569','#475570']
function BookRows({offset=0,rows=6}){
 const ref=useRef()
 useLayoutEffect(()=>{const m=new THREE.Object3D();for(let k=0;k<rows;k++)for(let i=0;i<12;i++){
  m.position.set(-1.23+i*.22,4.41+k*.75,.08);m.scale.set(.16,.43+(i%3)*.06,.35);m.updateMatrix()
  ref.current.setMatrixAt(k*12+i,m.matrix);ref.current.setColorAt(k*12+i,new THREE.Color(colors[(i+k+offset)%5]))
 }ref.current.instanceMatrix.needsUpdate=true;ref.current.instanceColor.needsUpdate=true;ref.current.computeBoundingSphere()},[offset,rows])
 return <instancedMesh ref={ref} args={[null,null,rows*12]}><BlenderPropGeometry kind="box" args={[1,1,1]}/><meshStandardMaterial roughness={.85}/></instancedMesh>
}
export default function TallStacks({layout,ladders,time,weather,event}){
 return <group><ForestReadingNook time={time} weather={weather}/><StaticBatch revision={layout}><StacksFinishes layout={layout}/>
 {[-9,-5.7,5.7,9].map(z=><group key={z} position={[layout.end+11.55,0,z]} rotation={[0,-Math.PI/2,0]}>
  <B p={[0,4.4,-.2]} s={[3.1,8.8,.22]} c="#654632"/>
  {Array.from({length:12},(_,k)=><B key={k} p={[0,.35+k*.75,.06]} s={[3.2,.1,.7]} c="#aa8757"/>)}
  <BookRows/><group position={[0,-4.1,0]}><BookRows rows={5}/></group>
 </group>)}
 {layout.sections.map(({start,cases,genre},j)=><group key={genre.id}>
  {cases.map(c=><group key={c.number} position={[c.x,0,c.z]} rotation={[0,c.z>0?Math.PI:0,0]}>
   {c.z<0&&<><B p={[0,(stackBayTop(c.x)+3.95)/2,-.3]} s={[2.95,stackBayTop(c.x)-3.95,.3]} c={genre.wood}/>
   {[-1.4,1.4].map(x=><B key={x} p={[x,(stackBayTop(c.x)+3.95)/2,.02]} s={[.14,stackBayTop(c.x)-3.95,.65]} c={genre.trim}/>)}
   {[4.1,4.85,5.6,6.35,7.1,7.85,8.6].filter(y=>y<stackBayTop(c.x)-.06).map((y,k)=><group key={y}>
    <B p={[0,y,.02]} s={[3,.12,.7]} c={genre.trim}/>

   </group>)}
   <BookRows offset={j} rows={stackBayTop(c.x)<7?3:6}/></>}
   {/* Decorative folios fill unused lower shelves; real records keep their slots. */}
   {[0,1,2,3].map(row=>shelfRow(c.books,row).map(({book,index,x,thickness})=>!book&&<B key={index} p={[x,.875+row*.65,.1]} s={[thickness,.4,.3]} c={colors[(index+j)%5]}/>))}
  </group>)}
  {cases.filter(c=>c.z>0).map(c=><ForestWindow key={c.number} x={c.x} width={3.1} height={stackBayTop(c.x)<7?2.5:4.4} y={stackBayTop(c.x)<7?5.3:6.25} time={time} weather={weather}/>)}
  {j<layout.sections.length-1&&[-1].map(a=>{const x=Math.max(...cases.map(c=>c.x))+2.5,low=belowBookbar(x-1.2,x+1.2);return <group key={a} userData={{noBatch:true}}><StoryWindow position={[x,low?3.85:4.6,a*5.65]} rotation={[0,a>0?Math.PI:0,0]} width={1.35} height={low?4.9:6.4} time={time} weather={weather} event={event} curtain={j%2?'#582d3a':'#294b3d'}/></group>})}
  <mesh position={[(ladders[j].min+ladders[j].max)/2,ladders[j].railHeight??7.25,-4.7]} rotation={[0,0,Math.PI/2]}><BlenderPropGeometry kind="cylinder" args={[.045,.045,ladders[j].max-ladders[j].min+1,12]}/><meshStandardMaterial color="#b4975b" metalness={.75}/></mesh>
  <group userData={{noBatch:true}}><Ladder item={ladders[j]}/></group>
 </group>)}
 </StaticBatch></group>
}
