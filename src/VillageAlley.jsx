import React,{useContext,useMemo,useEffect,useLayoutEffect,useRef} from 'react'
import * as THREE from 'three'
import {SeasonContext} from './SeasonContext.js'
import {seasonProfile,hasSnowCover,groundColor} from './seasonPalette.js'
import {ALLEY_SHOPS,ALLEY_BOUNDS,ALLEY_APPROACH,ALLEY_LANE,ALLEY_STREET_PROPS,shopFixtures} from './villageLayout.js'
import {canReachEvent} from './interactionReach.js'
import StaticBatch from './StaticBatch.jsx'

const Box=({p=[0,0,0],s,c,rot=[0,0,0],glow})=><mesh position={p} rotation={rot} castShadow receiveShadow><boxGeometry args={s}/><meshStandardMaterial color={c} roughness={.85} emissive={glow||'#000000'} emissiveIntensity={glow?.45:0}/></mesh>
const Ball=({p,s,c})=><mesh position={p} scale={s} castShadow><sphereGeometry args={[1,12,8]}/><meshStandardMaterial color={c} roughness={.72}/></mesh>
const Tube=({p,r,h,c,top=r})=><mesh position={p} castShadow><cylinderGeometry args={[top,r,h,16]}/><meshStandardMaterial color={c} roughness={.7}/></mesh>
function Gable({width,rise,position,color}){
 const shape=useMemo(()=>new THREE.Shape().moveTo(-width/2,0).lineTo(width/2,0).lineTo(0,rise).closePath(),[width,rise])
 return <mesh position={position} castShadow receiveShadow><shapeGeometry args={[shape]}/><meshStandardMaterial color={color} side={THREE.DoubleSide} roughness={.85}/></mesh>
}

function Sign({text,sub,position,rotation=[0,0,0],width=6,height=.8,color='#30483e',ink='#f3e5c9',onClick}){
 const texture=useMemo(()=>{const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=220;const c=canvas.getContext('2d');c.fillStyle=color;c.fillRect(0,0,1024,220);c.strokeStyle=ink;c.lineWidth=3;c.strokeRect(12,12,1000,196);c.textAlign='center';c.fillStyle=ink;c.font='600 67px sans-serif';c.fillText(text,512,108,950);c.font='25px Georgia,serif';c.fillText(sub,512,166,940);const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;return map},[text,sub,color,ink])
 useEffect(()=>()=>texture.dispose(),[texture])
 return <mesh position={position} rotation={rotation} onClick={onClick} userData={{noBatch:true}}><planeGeometry args={[width,height]}/><meshBasicMaterial map={texture}/></mesh>
}
function Mug({color='#d4c3a6'}){return <group><mesh position={[0,.13,0]}><cylinderGeometry args={[.14,.115,.26,16,1,true]}/><meshStandardMaterial color={color} side={THREE.DoubleSide} roughness={.28}/></mesh><Tube p={[0,.017,0]} r={.116} h={.034} c={color}/><mesh position={[.15,.14,0]} rotation={[0,0,Math.PI/2]} scale={[.9,1,1]}><torusGeometry args={[.09,.025,7,16]}/><meshStandardMaterial color={color} roughness={.3}/></mesh></group>}
function Merchandise({kind,index=0}){
 const tone=['#c7d4c3','#9eb9b8','#d7ae8c'][index%3]
 if(kind==='pottery')return <group><Mug color={tone}/><mesh rotation={[-Math.PI/2,0,0]} position={[.4,.035,0]}><torusGeometry args={[.19,.035,7,18]}/><meshStandardMaterial color={tone} roughness={.35}/></mesh></group>
 if(kind==='candy')return <group><mesh position={[0,.24,0]}><cylinderGeometry args={[.18,.18,.48,16]}/><meshPhysicalMaterial color="#c6d7d0" transparent opacity={.18} roughness={.12} depthWrite={false}/></mesh><Tube p={[0,.49,0]} r={.19} h={.045} c="#a68a68"/>{Array.from({length:8},(_,i)=><Ball key={i} p={[Math.sin(i*2.4)*.09,.08+(i%4)*.085,Math.cos(i*2.4)*.09]} s={[.07,.045,.05]} c={['#d799a8','#e5bd69','#97ba9c'][(i+index)%3]}/>)}</group>
 if(kind==='bakery')return <group><Box p={[0,.035,0]} s={[.64,.07,.45]} c="#a7895e"/><Ball p={[0,.15,0]} s={[.28,index%2?.12:.18,.17]} c={index%2?'#b78046':'#cc9a59'}/>{[-1,0,1].map(i=><Box key={i} p={[i*.13,index%2?.25:.30,0]} s={[.025,.008,.16]} rot={[0,.4,0]} c="#e5c38a"/>)}</group>
 if(kind==='pub')return <Mug color={index%2?'#9e7854':'#b9c7a3'}/>
 return <group><Box p={[0,.12,0]} s={[.24,.24,.32]} c={tone}/><Box p={[0,.245,0]} s={[.25,.015,.33]} c="#c1a56f"/><Tube p={[.28,.1,0]} r={.07} h={.2} c="#efe0b7"/></group>
}
function Shelving({shop}){return <>{shopFixtures(shop).map(f=><group key={f.id} position={[f.x,0,f.z]}>
 {f.type==='shelf'?<><Box p={[-f.w/2+.05,1.35,0]} s={[.1,2.7,f.d]} c={shop.trim}/>{[-1,1].map(a=><Box key={a} p={[0,1.35,a*(f.d/2-.04)]} s={[f.w,2.7,.08]} c={shop.trim}/>)}{[.55,1.3,2.05].map(y=><group key={y}><Box p={[0,y,0]} s={[f.w,.065,f.d]} c="#c9b48a"/>{[-1.5,-.5,.5,1.5].map((z,i)=><group key={z} position={[.06,y+.035,z]} rotation={[0,Math.PI/2,0]}><Merchandise kind={shop.kind} index={i}/></group>)}</group>)}</>:<><Box p={[0,.95,0]} s={[f.w,.12,f.d]} c="#b39269"/><Box p={[0,.46,0]} s={[f.w-.14,.9,f.d-.14]} c={shop.trim}/>{(f.d>f.w?[-1,0,1]:f.w>3?[-1.7,-.55,.55,1.7]:[-.32,.32]).map((a,i)=><group key={i} position={f.d>f.w?[0,1.02,a*.7]:[a,1.02,0]}><Merchandise kind={shop.kind} index={i}/></group>)}</>}
 </group>)}{shop.kind==='pottery'&&<group position={[2.7,1.04,-.4]}><Tube p={[0,.06,0]} r={.4} h={.12} c="#77786a"/><Tube p={[0,.24,0]} r={.18} top={.1} h={.28} c="#ab7b59"/></group>}{shop.kind==='pub'&&<group position={[4.5,0,0]}><Ball p={[0,.45,0]} s={[.5,.42,.5]} c="#343c36"/><mesh position={[0,.76,0]} rotation={[Math.PI/2,0,0]}><torusGeometry args={[.4,.065,8,24]}/><meshStandardMaterial color="#514c3c"/></mesh>{[-1,1].map(a=><Box key={a} p={[a*.32,.15,0]} s={[.10,.3,.1]} c="#393d36"/>)}</group>}</>}
function FlowerBox({season,width=1.5}){const p=seasonProfile(season);return <group><Box p={[0,0,0]} s={[width,.25,.34]} c="#7f6c4f"/>{Array.from({length:5},(_,i)=><group key={i} position={[(i-2)*width/5,.16,0]}><Ball p={[0,.12,0]} s={[.16,.2,.14]} c={p.leaf}/><Ball p={[.03,.29,0]} s={[.08,.06,.08]} c={p.flower}/></group>)}</group>}
function Lantern({position,evening=false}){return <group position={position}><Box p={[0,0,0]} s={[.22,.34,.22]} c="#ead6a0" glow={evening?'#ffc87f':undefined}/>{[-1,1].map(a=><Box key={a} p={[a*.13,0,0]} s={[.035,.42,.27]} c="#3c473d"/>)}{[-1,1].map(a=><Box key={a} p={[0,a*.2,0]} s={[.30,.05,.3]} c="#3c473d"/>)}</group>}
function Shop({shop:s,time,weather,season,onOpen}){
 const pub=s.kind==='pub',gap=pub?3:1.9,h=s.height,front=s.d/2,night=time==='evening',snow=hasSnowCover(season,weather),rise=1.1,roofAngle=Math.atan2(rise,s.w/2),open=e=>{e.stopPropagation();if(canReachEvent(e))onOpen('alley-'+s.id)}
 return <group name={'alley-shop-'+s.id} position={[s.x,0,s.z]} rotation={[0,s.turn,0]}>
 <StaticBatch revision={season+weather+time}>
  <Box p={[0,-.09,0]} s={[s.w,.18,s.d]} c="#a3947c"/>
  {[-1,1].map(a=><Box key={'side'+a} p={[a*s.w/2,h/2,0]} s={[.22,h,s.d]} c={s.wall}/>)}
  {(pub?[-1,1]:[1]).map(face=><group key={face}>
   {[-1,1].map(a=>{const width=(s.w-gap)/2,center=a*(s.w+gap)/4;return <group key={a}>
    <Box p={[center,.43,face*front]} s={[width,.86,.22]} c={s.trim}/>
    <Box p={[center,(h+2.8)/2,face*front]} s={[width,h-2.8,.22]} c={s.wall}/>
    <mesh position={[center,1.82,face*front]}><boxGeometry args={[width-.24,1.92,.06]}/><meshPhysicalMaterial color="#cbd7c5" transparent opacity={.12} roughness={.2} depthWrite={false}/></mesh>
    {[-1,0,1].map(v=><Box key={v} p={[center+v*(width-.12)/2,1.82,face*front]} s={[.08,2.1,.16]} c={s.trim}/>)}
    <Box p={[center,.89,face*(front+.04)]} s={[width,.10,.33]} c="#ad966f"/>
    <Box p={[center,2.78,face*front]} s={[width,.1,.16]} c={s.trim}/>
   </group>})}
   <Box p={[0,(h+(pub?3.1:2.92))/2,face*front]} s={[gap,h-(pub?3.1:2.92),.22]} c={s.wall}/>
   {[-1,1].map(a=><Box key={a} p={[a*(gap/2+.05),1.46,face*(front+.05)]} s={[.12,2.92,.32]} c={s.trim}/>)}
   {pub&&Array.from({length:13},(_,i)=>{const angle=i*Math.PI/12;return <Box key={i} p={[Math.cos(angle)*1.55,1.5+Math.sin(angle)*1.55,face*(front+.10)]} s={[.34,.25,.4]} rot={[0,0,angle-Math.PI/2]} c={i%2?'#9b6b52':'#b28463'}/>})}
  </group>)}
  {!pub&&<Box p={[0,h/2,-front]} s={[s.w,h,.22]} c={s.wall}/>}
  {[-1,1].map(a=><Gable key={'gable'+a} width={s.w} rise={rise} position={[0,h,a*front]} color={s.wall}/>)}
  {[-1,1].map(a=><group key={'roof'+a}><Box p={[a*s.w/4,h+rise/2,0]} s={[Math.hypot(s.w/2,rise)+.4,.15,s.d+.7]} rot={[0,0,-a*roofAngle]} c={s.roof}/>{snow&&<Box p={[a*s.w/4,h+rise/2+.09,0]} s={[Math.hypot(s.w/2,rise)+.4,.04,s.d+.7]} rot={[0,0,-a*roofAngle]} c="#e6eeea"/>}</group>)}
  <Box p={[0,h+rise+.03,0]} s={[.20,.17,s.d+.75]} c={snow?'#edf1ec':s.trim}/>
  <Box p={[s.w*.3,h+.95,-s.d*.25]} s={[.65,1.7,.7]} c={pub?'#936e58':s.wall}/><Box p={[s.w*.3,h+1.82,-s.d*.25]} s={[.8,.12,.85]} c={snow?'#edf1ec':s.roof}/>
  {!pub&&<group position={[0,2.72,front+.62]} rotation={[-.12,0,0]}><Box s={[s.w-.35,.09,1.4]} c={s.awning}/>{Array.from({length:9},(_,i)=><Box key={i} p={[-s.w/2+.5+i*(s.w-.9)/8,.052,0]} s={[.25,.016,1.4]} c="#eee2c7"/>)}</group>}
  <group position={[-s.w*.3,.9,front+.28]}><FlowerBox season={season} width={1.2}/></group>
  <Lantern position={[gap/2+.38,2.15,front+.32]} evening={night}/>
  <Shelving shop={s}/>
 </StaticBatch>
 <Sign text={s.name} sub={s.mark} position={[0,h-.41,front+.18]} width={s.w-.35} height={.72} color={s.trim} onClick={open}/>
 {pub&&<><Sign text="작은 골목" sub="THROUGH THE BRICK ARCH" position={[0,3.55,-front+.18]} width={6.4} height={.66} color={s.trim}/><Sign text={s.name} sub="BACK TO THE LIBRARY" position={[0,3.55,-front-.18]} rotation={[0,Math.PI,0]} width={6.4} height={.66} color={s.trim}/></>}
 <mesh position={[0,1.25,front-.4]} onClick={open} userData={{noBatch:true,noCameraCollision:true}}><planeGeometry args={[gap,2.4]}/><meshBasicMaterial transparent opacity={0} side={THREE.DoubleSide} depthWrite={false}/></mesh>
 </group>
}
function Cobblestones({rect,wet,snow}){
 const ref=useRef(),[l,r,b,f]=rect,cols=Math.floor((r-l)/.6),rows=Math.floor((f-b)/.48),count=cols*rows
 useLayoutEffect(()=>{const o=new THREE.Object3D(),c=new THREE.Color();for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){const i=row*cols+col;o.position.set(l+.3+col*.6+(row%2?.10:0),-.012,b+.24+row*.48);o.scale.set(.565,.036,.445);o.updateMatrix();ref.current.setMatrixAt(i,o.matrix);c.set(snow&&col%9===0?'#e4e9df':wet?'#8b9894':'#b4ab94').multiplyScalar(.9+(i%7)*.025);ref.current.setColorAt(i,c)}ref.current.instanceMatrix.needsUpdate=true;ref.current.instanceColor.needsUpdate=true;ref.current.computeBoundingSphere()},[l,r,b,f,cols,rows,wet,snow])
 return <instancedMesh name="alley-cobblestones" ref={ref} args={[null,null,count]} receiveShadow userData={{noBatch:true}}><boxGeometry args={[1,1,1]}/><meshStandardMaterial roughness={wet?.28:.93}/></instancedMesh>
}
export default function VillageAlley({time,weather,onOpen}){
 const season=useContext(SeasonContext),night=time==='evening',snow=hasSnowCover(season,weather),[l,r,b,f]=ALLEY_BOUNDS
 return <group name="village-alley">
 <StaticBatch revision={season+weather+time}>
  <Box p={[(l+r)/2,-.27,(b+f)/2]} s={[r-l,.44,f-b]} c={groundColor(season,weather)}/>
  {[-13.2,-2.8].map(x=><Box key={x} p={[x,.045,92.5]} s={[.25,.09,45]} c={snow?'#e2e9df':'#b9b098'}/>)}
  {ALLEY_STREET_PROPS.map(p=><group key={p.id} position={[p.x,0,p.z]}>
   {p.type==='lamp'?<><Box p={[0,1.7,0]} s={[.1,3.4,.1]} c="#455046"/><Lantern position={[0,3.42,0]} evening={night}/></>:p.type==='planter'?<group position={[0,.22,0]} rotation={[0,Math.PI/2,0]}><FlowerBox season={season} width={p.d}/></group>:<><Box p={[0,.52,0]} s={[.8,.14,2.1]} c="#937a55"/><Box p={[-.35,.88,0]} s={[.12,.65,2.1]} c="#937a55"/>{[-.8,.8].map(z=><Box key={z} p={[0,.25,z]} s={[.65,.5,.07]} c="#455046"/>)}{snow&&<Box p={[0,.61,0]} s={[.8,.04,2.1]} c="#edf1ed"/>}</>}
  </group>)}
  <Box p={[-11.8,1.25,30.7]} s={[.09,2.5,.09]} c="#6d634c"/>
 </StaticBatch>
 <Sign text="작은 골목 ↓" sub="북카페 · 공방 · 작은 가게들" position={[-11.8,2.25,30.65]} rotation={[0,Math.PI,0]} width={2.6} height={.8}/>
 <Cobblestones rect={ALLEY_APPROACH} wet={weather==='rain'} snow={snow}/><Cobblestones rect={ALLEY_LANE} wet={weather==='rain'} snow={snow}/>
 {ALLEY_SHOPS.map(s=><Shop key={s.id} shop={s} time={time} weather={weather} season={season} onOpen={onOpen}/>)}
 {night&&[-12.2,-3.8].map((x,i)=><pointLight key={x} position={[x,3,78+i*26]} intensity={5} color="#ffd49b" distance={11} decay={2}/>)}
 </group>
}
