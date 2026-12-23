import React,{useMemo,useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import * as T from 'three'
import StaticBatch from '../StaticBatch.jsx'
import {Orb,Rod,seq} from '../arts/Decor.jsx'
import {beds,habitats,isInside,GARDENS} from './plan.js'

const {sin,cos,PI}=Math
const mounds=[...Object.values(habitats),...beds.filter(([l])=>l>=10)]
const marshes=[[14.55,-45.33,2.16,1.68],[14.65,-34.42,2.24,1.2],[31.92,-34.95,2.12,1.31],[35.8,-39.5,1.51,2.04],[32.8,-47.5,1.32,1.17]]
const rim=a=>1+.085*sin(3*a)+.11*cos(5*a+.5)+.043*cos(8*a)
const smooth=(v,min,max)=>T.MathUtils.smoothstep(v,min,max)
const edge=z=>9.42+.6*sin(z*1.33)+.38*cos(z*2.58)
const hummock=(x,z)=>.5+.24*sin(x*1.3+z*.73)+.15*cos(z*2.2-x*.56)+.1*sin(z*4.1+x*3.15)

// Blend the habitat shelves into one continuous surface. The public path
// remains level, while the interior of each animal range rises to its feet.
function height(x,z){
 if(isInside(x,z,GARDENS.fossilRoom[1],.02))return -.02
 let rise=0
 for(const [l,r,n,s] of mounds){
  const dx=Math.max(l-x,x-r,0),dz=Math.max(n-z,z-s,0)
  const bank=1-smooth(dx*dx+dz*dz,0,.38+hummock(x,z)*.55)
  rise=Math.max(bank,rise)
 }
 const skirt=Math.max(0,x-39,-50-z,z+30.3)
 return .022+.218*rise+.013*hummock(x,z)*(1-rise)+smooth(skirt,0,4)*(1.55+hummock(x,z)*1.8)
}
function terrain(){
 const w=150,d=108,positions=[],colors=[],indices=[]
 const lo=new T.Color('#345449'),hi=new T.Color('#9eaf59'),path=new T.Color('#b6af69'),tint=new T.Color()
 for(let i=0;i<=d;i++){
  const z=-54+27*i/d,left=edge(z)
  for(let j=0;j<=w;j++){
   const x=left+(46-left)*j/w,y=height(x,z),k=positions.length/3
   const wear=1-smooth(Math.abs(z+40.05-.53*sin(x*.95)),.25,1.95)
   const light=1-smooth(y,.24,2)*.5
   tint.copy(lo).lerp(hi,.16+.72*hummock(x,z)).lerp(path,wear*.36*(1-smooth(x,23,27))).multiplyScalar(light)
   positions.push(x,y,z)
   colors.push(tint.r,tint.g,tint.b)
   if(i&&j)indices.push(k-w-2,k-1,k,k-w-2,k,k-w-1)
  }
 }
 return geometry(positions,colors,indices)
}
function geometry(positions,colors,indices){
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.setIndex(indices)
 g.computeVertexNormals()
 return g
}

function grass(){
 const positions=[],colors=[],indices=[]
 let seed=173
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const tones=['#43663d','#7d994e','#bac567','#688e50','#65805f'].map(c=>new T.Color(c))
 for(let i=0;i<5400;i++){
  const x=9+random()*31,z=-50.4+random()*20.6
  if(x<edge(z)||isInside(x,z,GARDENS.fossilRoom[1],.2))continue
  if(marshes.some(([a,b,rx,rz])=>((x-a)/rx)**2+((z-b)/rz)**2<.95))continue
  const y=height(x,z)-.012,high=y>.18||x>38||z< -49||z> -31
  const h=(.08+.18*random())*(high?1.42:.53)
  for(let j=0;j<4;j++){
   const angle=6.28*random(),a=cos(angle),b=sin(angle)
   const c=tones[Math.floor(random()*tones.length)],w=.12*h,k=positions.length/3
   positions.push(x-a*w,y,z-b*w,x+a*w,y,z+b*w,x+b*h*.63,y+h*(.64+.58*random()),z-a*h*.63)
   colors.push(c.r*.55,c.g*.55,c.b*.55,c.r*.7,c.g*.7,c.b*.7,c.r,c.g,c.b)
   indices.push(k,k+1,k+2)
  }
 }
 return geometry(positions,colors,indices)
}

function Pools(){
 const water=useRef()
 const shape=useMemo(()=>{
  const outline=new T.Shape()
  for(let k=0;k<=96;k++){
   const a=k*PI/48
   outline[k?'lineTo':'moveTo'](cos(a)*rim(a),sin(a)*rim(a))
  }
  return outline
 },[])
 useFrame(({clock})=>{
  water.current.children.forEach((ring,i)=>{
   const phase=(clock.elapsedTime*.29+i*.39)%1
   ring.material.opacity=.68*sin(phase*PI)
   ring.scale.setScalar(.12+phase*.81)
  })
 })
 return <>
 {marshes.map(([x,z,rx,rz])=><group key={x} position={[x,.261,z]}>
  <mesh rotation={[-PI/2,0,0]} scale={[rx,rz,1]}>
   <shapeGeometry args={[shape]}/><meshStandardMaterial color="#477e76" roughness={.22} metalness={.14}/>
  </mesh>
  <StaticBatch>
   {seq(26,i=>{
    const a=i*2.4,w=rim(a),px=rx*cos(a)*w,pz=-rz*sin(a)*w,h=.45+.21*cos(i*4)
    return <group key={i} position={[px,0,pz]}>
     {i%3===0?<Orb p={[0,-.036,0]} s={[.29,.15,.25]} c={i%2?'#696957':'#636f42'}/>:<>
      <Rod p={[0,h/2,0]} w={.014} h={h} c="#738644"/>
      <Orb p={[0,h,0]} s={[.032,.114,.032]} c="#875833"/>
     </>}
    </group>
   })}
   {seq(6,i=><Orb key={i} p={[rx*.53*cos(i*.74),.015+i*.002,rz*.56*sin(i*.74)]} s={[.16,.016,.133]} c={i%2?'#739846':'#558854'}/>)}
  </StaticBatch>
 </group>)}
 <group ref={water}>{marshes.flatMap(([x,z],i)=>[0,1].map(n=>
  <mesh key={i*2+n} position={[x,.27,z]} rotation={[-PI/2,0,0]}>
   <ringGeometry args={[.98,1,48]}/><meshBasicMaterial color="#cff5dc" transparent depthWrite={false}/>
  </mesh>))}</group>
 </>
}

// The closer tree ferns and vines are part of the wind-driven foliage.
// Use low, overlapping crowns only on the far side of those trunks.
function Forest(){
 return <StaticBatch>
 {seq(36,i=>{
  const side=i<14?-1:i<28?1:0
  const x=side?13+(i%14)*2.28:43.4
  const z=side?-40.15+side*14.15:-51+(i-28)*3.32
  const h=6.2+sin(i*4.38)*1.75
  return <group key={i} position={[x,0,z]}>
   <Rod p={[0,h/2,0]} w={.47} top={.23} h={h} c="#554631"/>
   {seq(4,j=><Orb key={j} p={[1.2*cos(i+j*2.4),h+j*1.43,1.5*sin(i+j*2.4)]}
    r={[.11*cos(i*j),i,.24*sin(i+j)]} s={[3.22,1.24,2.54]} c={['#284b42','#325a49','#40694f','#5c7951'][j]}/>)}
  </group>
 })}
 </StaticBatch>
}

export default function Wetlands({night}){
 const land=useMemo(terrain,[]),leaves=useMemo(grass,[])
 return <>
  <mesh geometry={land} receiveShadow><meshStandardMaterial vertexColors roughness={.95}/></mesh>
  <group userData={{noCameraCollision:true}}>
   <mesh geometry={leaves}><meshLambertMaterial side={T.DoubleSide} vertexColors/></mesh>
   <Pools/><Forest/>
   <pointLight position={[22,7,-40]} color={night?'#accadb':'#ffe6ae'} intensity={night?36:56} distance={23}/>
  </group>
 </>
}
