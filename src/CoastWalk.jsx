import React,{useEffect,useMemo} from 'react'
import {BufferGeometry,Color,Float32BufferAttribute} from 'three'
import StaticBatch from './StaticBatch.jsx'
import NaturalRocks from './NaturalRocks.jsx'
import {B,Link,Rod,seq,gold,wood} from './arts/Decor.jsx'
import {Lantern} from './between/Details.jsx'
import {WALK,STEPS,JETTY,BEACH,SHORE_BENCH,SEA_LEVEL,sandHeight,stairHeight,maruZ,occupiedSand,sandPoint} from './seaWalk.js'

const boards=['#af8965','#ac8565','#b49070','#aa8669','#b59172']
const posts='#584438'
function Pier({bounds:[l,r,n,s],y=0}){
 const count=Math.ceil((s-n)/.31),dz=(s-n)/count
 return <>
  <B p={[(l+r)/2,y-.18,(n+s)/2]} s={[r-l,.19,s-n]} c={posts}/>
  {seq(count,i=><B key={i} p={[(l+r)/2,y-.051,n+(i+.5)*dz]} s={[r-l,.102,dz-.008]} c={boards[(i*17+Math.floor(i/3))%5]}/>)}
  {[l+.2,r-.2].map(x=><group key={x}>
   <B p={[x,y-.34,(n+s)/2]} s={[.25,.29,s-n]}/>
   {seq(Math.ceil((s-n)/3.8),i=><Rod key={i} p={[x,(y-8.3)/2,n+.45+i*3.8]} w={.17} h={8.3+y} c={posts}/>)}
  </group>)}
 </>
}
function Rope({a,b}){
 const n=Math.ceil(Math.hypot(b[0]-a[0],b[2]-a[2])/2.4)
 const at=(i,lift)=>a.map((v,k)=>v+(b[k]-v)*i/n+(k===1?lift:0))
 return <>{seq(n+1,i=><group key={i}>
  <Rod p={at(i,.45)} h={1.1} w={.085} c={posts}/><Rod p={at(i,.96)} h={.048} w={.097} c={gold}/>
  {i<n&&[0,.5].map(j=><Link key={j} a={at(i+j,j?.73:.86)} b={at(i+j+.5,j?.86:.73)} c="#dbbf89" w={.029}/>)}
 </group>)}</>
}
function Landing(){
 const {north,south,start,end,count}=STEPS,run=(start-end)/count
 return <>
  {seq(count,i=>{
   const x=start-(i+.5)*run,y=stairHeight(x)
   return <group key={i}><B p={[x,y-.123,-24]} s={[run,.246,south-north]} c={boards[i%5]}/>
    <B p={[x-run/2+.02,y-.012,-24]} s={[.04,.025,south-north]} c="#ddbf89"/></group>
  })}
  {[north,south].map(z=><group key={z}>
   <Link a={[start,.94,z]} b={[end,BEACH.y+.94,z]} c={wood} w={.076}/>
   <Link a={[start,-.29,z]} b={[end,BEACH.y-.29,z]} c={posts} w={.16}/>
   {seq(12,i=>{const x=start-(start-end)*i/11,h=stairHeight(x)
    return <Rod key={i} p={[x,h+.26,z]} h={1.42} w={.063} c={wood}/>})}
  </group>)}
 </>
}
function ReadingBench(){
 const {x,z,width,level,height}=SHORE_BENCH
 return <group position={[x,level,z]}>
  {[-.95,.95].map(dx=><group key={dx}>
   <B p={[dx,.59,.34]} s={[.096,1.18,.096]} c={posts}/>
   <B p={[dx,.25,-.31]} s={[.096,.5,.096]} c={posts}/>
   <B p={[dx,.43,0]} s={[.115,.105,.8]} c={posts}/>
  </group>)}
  {seq(4,i=><B key={i} p={[0,height-.04,-.3+i*.18]} s={[width,.08,.168]} c={boards[i]}/>)}
  {seq(3,i=><B key={i} p={[0,.74+i*.18,.25]} s={[width,.16,.08]} c={boards[3-i]}/>)}
 </group>
}
function DuneGrass(){
 return <>{seq(20,i=>{
  const a=i<12?(.35+i*.205):3.24+(i-12)*.128
  const r=.77+.034*Math.sin(i*12)
  const [x,z]=sandPoint(a,r)
  if(occupiedSand(x,z)||x>-31&&z< -22)return null
  return <group key={i} position={[x,sandHeight(r)-.05,z]}>
   {seq(11,k=>{
    const b=5.7*k+i,h=.34+.27*Math.cos(i+k*31)**2
    return <B key={k} p={[.21*Math.cos(b),h*.38,.21*Math.sin(b)]} r={[.51*Math.sin(b),b,.65*Math.cos(b)]} s={[.064,h,.022]} c={['#999862','#789064','#c5b97d'][k%3]}/>
   })}
   <Rod p={[.12,.35,-.04]} h={.79} w={.014} c="#9a935d" r={[.12,0,-.14]}/>
   <Rod p={[.18,.79,.016]} h={.18} w={.042} top={.019} c="#e6cf93" r={[.12,0,-.14]}/>
  </group>
 })}</>
}
// The dry sand and wet intertidal band use the same profile as walkHeight.
function sandBar(){
 const g=new BufferGeometry(),p=[],colors=[],faces=[],n=96,rings=30
 const beach=new Color('#edcd96'),wet=new Color('#997a56')
 for(let j=0;j<=rings;j++)for(let i=0;i<n;i++){
  const r=j/25,a=i*2*Math.PI/n,edge=Math.max(0,r-.89)
  const swell=r+edge*(.23*Math.sin(5*a)+.14*Math.sin(12*a))
  const [x,z]=sandPoint(a,swell)
  p.push(x,sandHeight(r),z)
  const u=p[p.length-3],v=p[p.length-1]
  colors.push(...beach.clone().lerp(wet,Math.min(1,Math.max(0,(r-.75)*4.6))).multiplyScalar(.95+.035*Math.cos(u*2+v)+.017*Math.cos(u*12-v*5)).toArray())
  if(j){const u=j*n+i,v=j*n+(i+1)%n;faces.push(u-n,v,u,u-n,v-n,v)}
 }
 g.setAttribute('position',new Float32BufferAttribute(p,3));g.setAttribute('color',new Float32BufferAttribute(colors,3));g.setIndex(faces);g.computeVertexNormals()
 return g
}
const insertHeight=([x,z])=>[x,SEA_LEVEL+.06,z]
const rocks=[
 ...seq(16,i=>[...insertHeight(sandPoint(.45+i*.127,.993+.018*Math.cos(i))),1.6,.74+(i%4)*.47,1.05]),
 ...seq(8,i=>[...insertHeight(sandPoint(2.64+i*.12,1.03+.024*Math.sin(i))),1.7,.86+i%3*.56,1.6]),
 ...seq(10,i=>[-20+i*1.18,-5.64,maruZ(-11.4)+Math.sin(i)*.65,1.84,3.27+(i%3)*.54,2.54]),
 ...seq(6,i=>[-36+i,-6.99,-32+.23*i,1,.42+.35*(i%2),.74])
].map(([x,y,z,w,h,d],i)=>({position:[x,y,z],scale:[w,h,d],seed:210+i,waterLevel:SEA_LEVEL,moss:i%4===1}))
export default function CoastWalk({time}){
 const sand=useMemo(sandBar,[]),lit=time==='night'||time==='evening'
 useEffect(()=>()=>sand.dispose(),[sand])
 const [l,r,n,s]=WALK
 return <group name="해안 산책로">
  <mesh geometry={sand} receiveShadow><meshStandardMaterial vertexColors roughness={.95}/></mesh>
  <NaturalRocks rocks={rocks}/>
  <StaticBatch revision={lit}>
   <Pier bounds={[-20.6,-8.8,s,-6.75]}/><Pier bounds={WALK}/><Pier bounds={JETTY} y={BEACH.y+.048}/>
   {[-20.46,-8.94].map((x,i)=><group key={x}>
    <Rope a={[x,0,s]} b={[x,0,-6.97]}/>
    <Rope a={[x,0,s]} b={[i?r:l,0,s]}/>
    <Rope a={[x,0,n]} b={[i?r:l,0,n]}/>
    {[-13.8,-10.6,-7.2].map(z=><B key={z} p={[x,-3.7,maruZ(z)]} s={[.43,7.28,.43]} c={posts}/>)}
   </group>)}
   <Rope a={[l,0,n]} b={[l,0,STEPS.north]}/><Rope a={[l,0,STEPS.south]} b={[l,0,s]}/>
   <Rope a={[r,0,n]} b={[r,0,s]}/>
   <Landing/><DuneGrass/><ReadingBench/>
   {lit&&JETTY.slice(0,2).map((x,i)=>[0,4,8,12,16,19].map(step=><mesh key={i+'-'+step} position={[x+(i?-.16:.16),BEACH.y+.091,JETTY[2]+.42+step]}>
    <boxGeometry args={[.07,.027,.46]}/><meshBasicMaterial color="#efc888" toneMapped={false}/>
   </mesh>))}
   {JETTY.slice(0,2).map(x=><Rope key={x} a={[x,BEACH.y,JETTY[2]]} b={[x,BEACH.y,JETTY[3]]}/>)}
   {[l,r].flatMap(x=>[s,n].map(z=><Lantern key={x+'-'+z} p={[x,0,z]} lit={lit}/>))}
   <Lantern p={[-41.59,BEACH.y,-47.9]} lit={lit}/><Lantern p={[-30.36,BEACH.y,STEPS.south]} lit={lit}/>
  </StaticBatch>
 </group>
}
