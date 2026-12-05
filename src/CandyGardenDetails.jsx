import React,{useMemo} from 'react'
import * as THREE from 'three'
import {Box,Ball,Tube} from './AlleyPrimitives.jsx'
import {CANDY_BEDS,CANDY_TREES,LOLLIPOPS,chocolateCenter} from './alleyInteriorLayout.js'

const berryProfile=[[0,-.34],[.09,-.25],[.20,-.07],[.27,.12],[.24,.24],[.12,.29],[0,.27]].map(p=>new THREE.Vector2(...p))
const sweetColors=['#db81aa','#e7bd6c','#a4c9b6','#b4a0ce']
export function FruitCandy({kind='orange'}){
 const orange=kind==='orange',pear=kind==='pear',color=orange?'#ee982f':pear?'#d2c86b':'#df5275'
 return <group name={'fruit-candy-'+kind}>
  <mesh scale={orange?[.26,.25,.25]:pear?[.25,.29,.24]:[1,1,1]}>{orange||pear?<sphereGeometry args={[1,20,16]}/>:<latheGeometry args={[berryProfile,24]}/>}<meshPhysicalMaterial color={color} roughness={.18} clearcoat={1} clearcoatRoughness={.12}/></mesh>
  {pear&&<Ball p={[0,.23,0]} s={[.15,.19,.15]} c={color}/>}
  <Tube p={[0,pear?.46:.30,0]} r={.027} h={.15} c="#776344"/>
  <Ball p={[.11,pear?.44:.31,0]} s={[.16,.04,.07]} c="#73965f"/>
  {!orange&&!pear&&<>{Array.from({length:18},(_,i)=>{const a=i*2.4,y=-.19+(i%4)*.11,r=y<-.1?.14:.245;return <Ball key={i} p={[Math.sin(a)*r,y,Math.cos(a)*r]} s={[.016,.028,.014]} c="#ffe1a1"/>})}{Array.from({length:5},(_,i)=><group key={i} rotation={[0,i*Math.PI*2/5,0]}><Ball p={[.09,.28,0]} s={[.14,.025,.055]} c="#6b965e"/></group>)}</>}
 </group>
}
function Branch({from,to,r=.045,color='#a77951'}){const a=new THREE.Vector3(...from),b=new THREE.Vector3(...to),direction=b.clone().sub(a),q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),direction.clone().normalize());return <mesh position={a.add(b).multiplyScalar(.5).toArray()} quaternion={q.toArray()} castShadow><cylinderGeometry args={[r*.65,r,direction.length(),10]}/><meshStandardMaterial color={color} roughness={.65}/></mesh>}
export function CandyTree({item:p}){return <group name={'candy-tree-'+p.fruit} position={[p.x,0,p.z]}>
 <Tube p={[0,1.6,0]} r={.25} top={.15} h={3.2} c="#aa7850"/>
 {[[-.52,3.96,0],[.55,4.10,.02],[0,4.55,-.04]].map((a,i)=><mesh key={i} name={'candy-canopy-'+i} position={a} scale={[i===2?.85:1.02,.58,.73]} castShadow><sphereGeometry args={[1,16,12]}/><meshStandardMaterial color={i%2?'#91b99b':'#b5ca96'} roughness={.8}/></mesh>)}
 {Array.from({length:10},(_,i)=>{const a=i*Math.PI/5,x=Math.cos(a)*1.48,z=Math.sin(a)*1.48,y=2.22+(i%2)*.14,stemTop=y+(p.fruit==='pear'?.535:.375)*1.35;return <group key={i}>
  <Branch from={[0,2.85,0]} to={[x,3.27,z]} r={.07}/><Branch from={[x,3.27,z]} to={[x,stemTop,z]} r={.023} color="#b59a6c"/>
  <group name={'hanging-fruit-'+i} position={[x,y,z]} rotation={[0,a,0]} scale={1.35}><FruitCandy kind={p.fruit}/></group>
 </group>})}
 </group>}
export function Lollipop({item:p}){
 const size=p.size??1,spiral=useMemo(()=>new THREE.CatmullRomCurve3(Array.from({length:65},(_,i)=>{const t=i/64,r=(.025+t*.40)*size,a=t*Math.PI*4.5;return new THREE.Vector3(Math.cos(a)*r,Math.sin(a)*r,.09)})),[size])
 return <group name="lollipop-flower" position={[p.x,0,p.z]} rotation={[0,p.x*.4,0]}>
  <Tube p={[0,p.height/2,0]} r={.045} h={p.height} c="#f3e5c8"/>
  <group position={[0,p.height,0]}><mesh rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[.47*size,.47*size,.15,28]}/><meshPhysicalMaterial color={p.color} roughness={.24} clearcoat={1}/></mesh>{[0,Math.PI].map(turn=><mesh key={turn} rotation={[0,turn,0]}><tubeGeometry args={[spiral,64,.033,6,false]}/><meshStandardMaterial color="#fff0d9" roughness={.36}/></mesh>)}</group>
  {[-1,1].map(a=><Ball key={a} p={[a*.17,.38,0]} s={[.26,.06,.10]} c="#92b77d"/>)}
 </group>
}
export function CandyBeds(){return <>{CANDY_BEDS.map((b,bi)=><group key={bi} name={bi===0?'lollipop-meadow':'candy-flower-bed-'+bi}>
 <mesh position={[b.x,.020,b.z]} rotation={[-Math.PI/2,0,0]} scale={[b.rx,b.rz,1]} receiveShadow><circleGeometry args={[1,56]}/><meshStandardMaterial color={bi%2?'#b3ca8d':'#a4c58f'} roughness={.92}/></mesh>
 {Array.from({length:64},(_,i)=>{const a=i*2.399,r=Math.sqrt((i+.5)/64)*.93,x=b.x+Math.sin(a)*r*b.rx,z=b.z+Math.cos(a)*r*b.rz;if(CANDY_TREES.some(t=>Math.hypot(t.x-x,t.z-z)<.48)||LOLLIPOPS.some(t=>Math.hypot(t.x-x,t.z-z)<.16))return null;const h=.18+(i%4)*.08;return <group key={i} position={[x,.024,z]}>
  <Tube p={[0,h/2,0]} r={.018} h={h} c="#7c9e67"/><Ball p={[0,h,0]} s={[.11,.075,.11]} c={sweetColors[i%4]}/>{i%3===0&&[-1,1].map(a=><Ball key={a} p={[a*.095,h-.025,0]} s={[.09,.045,.06]} c="#f3d7ad"/>)}
  {i%5===0&&<><Box p={[.15,.13,0]} s={[.025,.26,.06]} rot={[0,0,-.3]} c="#7fa565"/><Box p={[.18,.1,.04]} s={[.02,.20,.05]} rot={[0,0,.3]} c="#91b97a"/></>}
 </group>})}
 {Array.from({length:10},(_,i)=>{const a=i*2.399,x=b.x+Math.sin(a)*b.rx*.85,z=b.z+Math.cos(a)*b.rz*.85;return <group key={i} position={[x,.024,z]}><Tube p={[0,.12,0]} r={.055} h={.24} c="#eee1c3"/><Ball p={[0,.28,0]} s={[.25,.17,.23]} c={sweetColors[(i+bi)%4]}/><Ball p={[.05,.40,.03]} s={[.04,.025,.04]} c="#fff0d7"/></group>})}
 </group>)}</>}
export function ChocolateFountain(){return <group name="chocolate-fountain" position={[-7.65,0,chocolateCenter(-7.65)]}>
 <Tube p={[0,.11,0]} r={.94} top={1.02} h={.22} c="#d6b485"/><mesh position={[0,.24,0]}><cylinderGeometry args={[.94,.94,.08,40]}/><meshPhysicalMaterial color="#824b31" roughness={.19} clearcoat={1}/></mesh>
 <Tube p={[0,1.13,0]} r={.12} h={1.8} c="#cfa471"/>
 {[{y:.95,r:.70,bottom:.28},{y:1.68,r:.44,bottom:1.03}].map((p,i)=><group key={i}>
  <Tube p={[0,p.y,0]} r={p.r*.65} top={p.r} h={.18} c="#d9b986"/>
  <mesh position={[0,p.y+.105,0]}><cylinderGeometry args={[p.r*.98,p.r*.98,.045,32]}/><meshPhysicalMaterial color="#824b31" roughness={.16} clearcoat={1}/></mesh>
  {Array.from({length:7},(_,j)=>{const a=j*Math.PI*2/7;return <mesh key={j} position={[Math.cos(a)*p.r*.92,(p.y+p.bottom)/2,Math.sin(a)*p.r*.92]}><cylinderGeometry args={[.035,.07,p.y-p.bottom,10]}/><meshPhysicalMaterial color="#8d5437" roughness={.20} clearcoat={1}/></mesh>})}
 </group>)}
 <Ball p={[0,2.12,0]} s={[.20,.23,.20]} c="#9d6640"/>
 </group>}
export function CandyGarlands(){return <>{[5.2,-6].map((z,row)=><group key={z} name="candy-garland">
 {Array.from({length:16},(_,i)=>{const x=-8.4+i*1.12,y=5.7-Math.sin(i/15*Math.PI)*.42;return <React.Fragment key={i}>
  {i<15&&<Branch from={[x,y,z]} to={[x+1.12,5.7-Math.sin((i+1)/15*Math.PI)*.42,z]} r={.012} color="#d4b274"/>}
  <Ball p={[x,y-.09,z]} s={[.12,.12,.12]} c={sweetColors[(i+row)%4]}/><Tube p={[x,y-.09,z]} r={.075} top={0} h={.48} rot={[0,0,Math.PI/2]} c="#f2ddc3"/>
 </React.Fragment>})}
 </group>)}</>}
