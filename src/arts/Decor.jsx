import React,{useEffect,useMemo,useRef} from 'react'
import * as T from 'three'
import {useFrame} from '@react-three/fiber'
import {MeshReflectorMaterial} from '@react-three/drei'
import SeasonalGlass from '../SeasonalGlass.jsx'
import {SoftPad} from '../CafeSoftSeat.jsx'
import {seasonProfile} from '../seasonPalette.js'

export const gold='#b0884c',ivory='#f3e6cd',wood='#674336',sage='#728b74',iron='#374e49',rose='#c7908c'
export const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i))
export const click=id=>e=>{e.stopPropagation();window.dispatchEvent(new CustomEvent('arts-object',{detail:id}))}
export function B({p,s,c=wood,r,alpha=1,lit=false}){
 return <mesh position={p} rotation={r} receiveShadow><boxGeometry args={s}/><meshStandardMaterial color={c} metalness={c===gold?.48:0} roughness={.62} transparent={alpha<1} opacity={alpha} depthWrite={alpha===1} emissive={lit?c:'black'}/></mesh>
}
export function Orb({p,s,c=ivory,r,lit=false}){
 return <mesh position={p} scale={s} rotation={r}><sphereGeometry args={[1,14,9]}/><meshStandardMaterial color={c} emissive={lit?c:'black'} roughness={.62}/></mesh>
}
export function Rod({p,h,w=.04,c=gold,r,top=w}){
 return <mesh position={p} rotation={r}><cylinderGeometry args={[top,w,h,16]}/><meshStandardMaterial color={c} metalness={c===gold?.48:0} roughness={.62}/></mesh>
}
export function Hoop({p,w,t=.035,c=gold,r,arc=Math.PI*2}){
 return <mesh position={p} rotation={r}><torusGeometry args={[w,t,8,36,arc]}/><meshStandardMaterial color={c} roughness={.62}/></mesh>
}
export function Link({a,b,c=gold,w=.045}){
 const d=new T.Vector3(...b).sub(new T.Vector3(...a))
 return <mesh position={a.map((v,i)=>(v+b[i])/2)} quaternion={new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.clone().normalize())}><cylinderGeometry args={[w,w,d.length(),8]}/><meshStandardMaterial color={c} roughness={.62}/></mesh>
}
export function Rail({a,b}){
 const n=Math.ceil(Math.hypot(a[0]-b[0],a[2]-b[2])/.42)
 return <group>{[.18,1,1.08].map((y,i)=><Link key={i} a={[a[0],a[1]+y,a[2]]} b={[b[0],b[1]+y,b[2]]} c={i===2?wood:gold} w={i===2?.065:.027}/>)}
 {seq(n+1,i=><Rod key={i} p={a.map((v,j)=>v+(b[j]-v)*i/n+(j===1?.54:0))} h={1.08} w={i%4?.021:.055} c={i%4?gold:wood}/>)}</group>
}
export function Floor({rect,level,kind}){
 const [l,r,b,f]=rect,w=r-l,d=f-b
 const map=useMemo(()=>{
  const canvas=document.createElement('canvas');canvas.width=canvas.height=512
  const ctx=canvas.getContext('2d'),tile=kind==='check'||kind==='marble',parquet=kind==='parquet'
  ctx.fillStyle=tile?'#baaf93':'#825d47';ctx.fillRect(0,0,512,512)
  const colors=kind==='check'?['#afbea5','#eee5cb']:kind==='marble'?['#e3d6be','#eadfc9']:parquet?['#b68861','#c9986c','#dbb183','#bd9067']:['#deb991','#d4ad85','#e4c5a3','#dfba98']
  const plank=(x,y,w,h,i)=>{
   ctx.fillStyle=colors[Math.abs(i)%colors.length];ctx.fillRect(x+.5,y+.5,w-1,h-1)
   ctx.strokeStyle=tile?'#fff6e740':'#61361824'
   for(let j=0;j<(tile?3:7);j++){ctx.beginPath();const v=(j+1)*(h/9);ctx.moveTo(x,y+v);ctx.quadraticCurveTo(x+w/2,y+v+Math.cos(i*j)*(tile?48:3),x+w,y+v+(tile?19:0));ctx.stroke()}
  }
  for(let i=-4;i<20;i++)for(let j=-4;j<20;j++){
   if(tile)plank(i*128,j*128,128,128,i+j)
   else if(parquet){
    const x=32*(i+4*j),y=32*(i-4*j)
    plank(x,y,128,32,i+2*j);ctx.save();ctx.translate(x+160,y-96);ctx.rotate(Math.PI/2);plank(0,0,128,32,2*i+j);ctx.restore()
   }else plank(j*256+i%2*128,i*32,256,32,i*3+j)
  }
  const m=new T.CanvasTexture(canvas);m.colorSpace=T.SRGBColorSpace;m.wrapS=m.wrapT=T.RepeatWrapping;m.repeat.set(w/4,d/4);m.anisotropy=4
  if(parquet)m.rotation=Math.PI/4
  return m
 },[kind,w,d])
 useEffect(()=>()=>map.dispose(),[map])
 return <group position={[(l+r)/2,level,(b+f)/2]}><B p={[0,-.132,0]} s={[w,.24,d]} c={ivory}/><mesh rotation={[-Math.PI/2,0,0]} receiveShadow><planeGeometry args={[w,d]}/><meshStandardMaterial map={map} roughness={.55}/></mesh></group>
}
export function Window({x,z,turn=0,w=3,h=5,weather}){
 const top=h-1.45
 return <group position={[x,0,z]} rotation={[0,turn,0]}>
  <B p={[0,h/2,0]} s={[w-.1,h,.035]} c="#c2d8d9" alpha={.12}/>
  <group position={[0,h/2,.01]}><SeasonalGlass width={w} height={h} weather={weather}/></group>
  {[-1,1].map(a=><group key={a}><B p={[a*w/2,h/2,0]} s={[.21,h,.36]} c={ivory}/><B p={[a*w*.245,top/2,0]} s={[.04,top,.08]} c={gold}/></group>)}
  {[.14,1.5,top].map(y=><B key={y} p={[0,y,0]} s={[w,.09,.14]} c={ivory}/>)}
  <B p={[0,(top+w*.44)/2,0]} s={[.08,top+w*.44,.14]} c={ivory}/>
  <group position={[0,top,0]} scale={[1,2.65/w,1]}><Hoop p={[0,0,0]} w={w*.47} c={ivory} arc={Math.PI} t={.085}/>
  {[-1,1].map(a=><Link key={a} a={[0,0,0]} b={[w*.33*a,w*.33,0]} w={.028}/>)}</group>
 </group>
}
export function Wall({x,z,turn=0,w,h,c}){
 return <group position={[x,0,z]} rotation={[0,turn,0]}>
  <B p={[0,h/2,0]} s={[w,h,.18]} c={c}/>
  {[.15,1.04,h-.27,h-.1].map((y,i)=><B key={i} p={[0,y,.12]} s={[w,i===3?.18:.09,.16]} c={i===2?gold:ivory}/>)}
  {seq(Math.ceil(w/2)+1,i=><B key={i} p={[-w/2+i*w/Math.ceil(w/2),.55,.11]} s={[.055,.95,.07]} c={ivory}/>)}
 </group>
}
export function Arch({x,z,w=4,turn=Math.PI/2,h=4.4}){
 const y=h-w*.44
 const shoulder=useMemo(()=>{
  const path=new T.Shape()
  path.moveTo(-w*.51,y);path.lineTo(-w*.48,y);path.absarc(0,y,w*.48,Math.PI,0,true)
  path.lineTo(w*.51,y);path.lineTo(w*.51,h+.14);path.lineTo(-w*.51,h+.14);path.closePath()
  return path
 },[w,h,y])
 return <group position={[x,0,z]} rotation={[0,turn,0]}>
  <mesh><shapeGeometry args={[shoulder]}/><meshStandardMaterial color={ivory} side={T.DoubleSide}/></mesh>
  {[-1,1].map(a=><group key={a}><Rod p={[a*w*.48,y/2,0]} h={y} w={.14} top={.11} c={ivory}/>
   {[.15,y-.08].map(k=><B key={k} p={[a*w*.48,k,0]} s={[.37,.23,.38]} c={ivory}/>)}</group>)}
  <Hoop p={[0,y,0]} w={w*.48} arc={Math.PI} t={.14} c={ivory}/><Hoop p={[0,y,0]} w={w*.44} arc={Math.PI}/>
 </group>
}
export function Chandelier({p,lit}){
 return <group position={p}>
  <Rod p={[0,-.8,0]} h={1.6} w={.046}/><Orb p={[0,-1.6,0]} s={[.22,.48,.22]} c={gold}/>
  <Hoop p={[0,-1.6,0]} r={[Math.PI/2,0,0]} w={1.03} t={.052}/>
  {seq(10,i=><group key={i} rotation={[0,i*.62832,0]}>
   <Link a={[0,-.56,0]} b={[1.02,-1.58,0]} w={.018}/>
   <Link a={[0,-2.02,0]} b={[1.02,-1.62,0]} w={.023}/>
   <Rod p={[1.03,-1.45,0]} h={.33} w={.061} c={ivory}/>
   <Orb p={[1.03,-1.21,0]} s={[.075,.133,.075]} lit={lit} c="#ffe6b5"/>
   {[.4,.7,1].map(x=><Orb key={x} p={[x,-2.4+x*.6,0]} s={[.065,.16,.065]} c="#e4d8c9" lit={lit}/>)}
  </group>)}
 </group>
}
export function Bouquet({p,season}){
 const theme=seasonProfile(season)
 return <group position={p}><Rod p={[0,.21,0]} h={.42} w={.19} top={.115} c={ivory}/><Hoop p={[0,.42,0]} w={.12} t={.019} r={[Math.PI/2,0,0]}/>
 {seq(7,i=><group key={i} rotation={[0,i*2.4,0]}><Link a={[0,.41,0]} b={[.23,.72+.08*(i%3),0]} w={.013} c={sage}/>
 <Orb p={[.2,.62,0]} s={[.16,.055,.08]} c={theme.leaf} r={[0,0,.45]}/>
 <Orb p={[.24,.72+.08*(i%3),0]} s={[.126,.115,.128]} c={i%3?theme.flower:ivory}/></group>)}</group>
}
export function Settle({seat}){
 const [id,,x,z,turn,y]=seat,w=id==='salon-seat'?2.58:id.startsWith('movement')||id.startsWith('arcade')||id.endsWith('-settle')?2.24:.87
 const tone=id.startsWith('salon')?rose:id.startsWith('atelier')?'#8f7b9b':sage
 return <group position={[x,y,z]} rotation={[0,turn,0]}>
  {[-1,1].flatMap(a=>[-1,1].map(b=><Rod key={a+'-'+b} p={[a*w*.4,.25,b*.28]} h={.5} top={.07} c={wood}/>))}
  <B p={[0,.46,0]} s={[w,.115,.76]}/><SoftPad p={[0,.56,0]} s={[w,.16,.8]} c={tone} seam/>
  {seq(w>1?5:1,i=><group key={i} position={[w>1?(i-2)*w*.2:0,.94,w>1?-.33+(i-2)**2*.026:-.32]} rotation={[0,w>1?(2-i)*.14:0,0]}>
    <SoftPad p={[0,0,0]} s={[w>1?w*.225:w,.79,.22]} c={tone} seam/><Orb p={[0,.06,.117]} s={[.037,.037,.02]} c={gold}/>
  </group>)}
 </group>
}
export function Mirror({p,w,h,turn=0,active=false,horizontal=false}){
 return <group position={p} rotation={[horizontal?-Math.PI/2:0,turn,0]}>
 <B p={[0,0,-.053]} s={[w+.18,h+.18,.08]} c={gold}/>
 <mesh><planeGeometry args={[w,h]}/>{active?<MeshReflectorMaterial resolution={horizontal?128:256} mirror={.9} mixStrength={.74} color="#e3ded9" roughness={.16}/>:<meshStandardMaterial color="#bdd2d5" metalness={.18} roughness={.27}/>}</mesh></group>
}
export function TimeShadows({time,x,z,n=4}){
 const g=useRef()
 useFrame((_,dt)=>{if(g.current)g.current.rotation.y=T.MathUtils.damp(g.current.rotation.y,time==='morning'?-.55:time==='evening'?.65:.1,3,dt)})
 return <group position={[x,.03,z]} ref={g} visible={time!=='night'} userData={{noCameraCollision:true}}>
 {seq(n,i=><B key={i} p={[(i-(n-1)/2)*1.46,0,0]} s={[.16,.006,1.95]} c="#5c4e4a" alpha={.16}/>)}</group>
}
