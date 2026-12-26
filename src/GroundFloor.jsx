import StoryWindow from './WindowLandscape.jsx'
import ShelfBookInteraction from './ShelfBookInteraction.jsx'
import BlenderPropGeometry from './BlenderPropGeometry.jsx'
import StacksSeatModel from './StacksSeatModel.jsx'
import {groundRoomFloors,VESTIBULE_FLOORS,slab} from './floorSurfaces.js'
import {SCENT_FRONT_SEGMENTS,SCENT_ROOM} from './scentRoomLayout.js'
import {canReachEvent} from './interactionReach.js'
import {WING_FURNITURE} from './stacksLayout'
import StaticBatch from './StaticBatch'
import {CORRIDOR_CEILING,PASSAGE_CEILING,underside,suspension} from './fixtureMounts'
import {bookHeight,shelfRow} from './bookAppearance'
import {shelfImage,spineSource} from './bookMetadata'
import {HALL_ARCH,archInfillPoints,SECRET_BOOKCASE_SCALE,SECRET_BOOKCASE_TOP,CORRIDOR_TOP} from './groundArchitecture'
import {cutFloor} from './basementLayout'
import {advanceGate,gatePose} from './secretGate'
import React, {useEffect,useMemo,useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import * as THREE from 'three'
import {DESKS} from './layout'
import LoungeRoom from './LoungeRoom'
import {BookCoverMesh,SpineTitle} from './BookCover'

const cream='#cbb394', oak='#765036', gold='#c79c55'
const covers=['#7a4739','#536047','#7a6a46','#4b596c','#734d57','#a27a52']
const click = action => action ? {onClick:e=>{e.stopPropagation();if(canReachEvent(e))action()},onPointerOver:()=>{document.body.style.cursor='pointer'},onPointerOut:()=>{document.body.style.cursor=''}} : {}

export function Box({p,s,c=oak,rot=[0,0,0],metal=0,opacity=1,glow}) {
  return <mesh position={p} rotation={rot} receiveShadow><BlenderPropGeometry kind="box" args={s}/><meshStandardMaterial color={c} metalness={metal} roughness={.72} transparent={opacity<1} opacity={opacity} depthWrite={opacity===1} emissive={glow||'#000'} emissiveIntensity={glow?.length?1.5:0}/></mesh>
}
function Round({p,r=.2,c=gold,scale=[1,1,1]}) {
  return <mesh position={p} scale={scale}><BlenderPropGeometry kind="sphere" args={[r,16,12]}/><meshStandardMaterial color={c} roughness={.55}/></mesh>
}
function Ring({p,r=.3,c=gold,rot=[0,0,0]}) {
  return <mesh position={p} rotation={rot}><BlenderPropGeometry kind="torus" args={[r,.021,8,30]}/><meshStandardMaterial color={c} metalness={.45} roughness={.5}/></mesh>
}
function Plate({p,label,w=1.65,h=.32,c=gold,onClick}) {
  const texture=useMemo(()=>{
    const canvas=document.createElement('canvas')
    canvas.width=768;canvas.height=160
    const ctx=canvas.getContext('2d')
    ctx.fillStyle=c;ctx.fillRect(0,0,768,160)
    ctx.strokeStyle='#62472d';ctx.lineWidth=4;ctx.strokeRect(13,13,742,134)
    ctx.font='bold 69px "Malgun Gothic", "Noto Sans CJK KR", sans-serif'
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#271b13'
    ctx.fillText(label,384,82,705)
    const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace
    return map
  },[c,label])
  useEffect(()=>()=>texture.dispose(),[texture])
  return <group position={p} {...click(onClick)}>
    <Box p={[0,0,0]} s={[w,h,.07]} c={c} metal={.42}/>
    <mesh position={[0,0,.038]}><BlenderPropGeometry kind="plane" args={[w*.97,h*.93]}/><meshBasicMaterial map={texture}/></mesh>
  </group>
}
function Floor({x,z,w,d,c=oak,opening=false}) {
  if(opening)return <group>{cutFloor([x-w/2,x+w/2,z-d/2,z+d/2]).map(([l,r,b,f],i)=><Floor key={i} x={(l+r)/2} z={(b+f)/2} w={r-l} d={f-b} c={c}/>)}</group>
  return <group>
    <Box p={[x,-.135,z]} s={[w,.27,d]} c={c}/>
    {Array.from({length:Math.ceil(d/.75)-1},(_,i)=><Box key={i} p={[x,.001,z-d/2+(i+1)*.75]} s={[w,.008,.012]} c="#4b3026"/>)}
  </group>
}
function Marble({p,s}){
 const texture=useMemo(()=>{
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=512
  const ctx=canvas.getContext('2d')
  ctx.fillStyle='#d5c8b4';ctx.fillRect(0,0,512,512)
  for(let i=0;i<70;i++){
   ctx.strokeStyle=i%3?'#887b6a25':'#fffbee60'
   ctx.beginPath()
   for(let x=0;x<=512;x+=3){
    const y=(i%10)*76-130+.42*x+18*Math.sin(x/38+i)+4*Math.cos(x/9+i)+Math.sin(x*5)
    ctx.lineTo(x,y)
   }
   ctx.stroke()
  }
  ctx.strokeStyle='#907c5a';ctx.lineWidth=3;ctx.strokeRect(0,0,512,512)
  const t=new THREE.CanvasTexture(canvas);t.colorSpace=THREE.SRGBColorSpace
  t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(Math.max(1,Math.round(s[0]/1.6)),Math.max(1,Math.round(s[2]/1.6)))
  return t
 },[s[0],s[2]])
 useEffect(()=>()=>texture.dispose(),[texture])
 return <mesh position={p} receiveShadow><boxGeometry args={s}/><meshStandardMaterial map={texture} roughness={.42}/></mesh>
}
function RoomFloor({region,end=30,c=oak}){
 return groundRoomFloors(end).filter(f=>f.region===region).map(({id,rect})=>{
  const {p,s}=slab(rect,0,.27)
  if(region==='hall')return <Marble key={id} p={p} s={s}/>
  return <Floor key={id} x={p[0]} z={p[2]} w={s[0]} d={s[2]} c={c}/>
 })
}
function Wall({x,z,w,d,h=5}) {
  return <group>
    <Box p={[x,h/2,z]} s={[w,h,d]} c={cream}/>
    <Box p={[x,.59,z]} s={[w+.04,1.18,d+.04]} c="#63402d"/>
    <Box p={[x,1.19,z]} s={[w+.08,.11,d+.08]} c="#926744"/>
    <Box p={[x,h-.15,z]} s={[w+.06,.21,d+.06]} c="#8f6746"/>
  </group>
}
function Arch({x=0,z,turn=0,title,top=HALL_ARCH.wallTop}) {
  const curve=useMemo(()=>new THREE.CatmullRomCurve3(Array.from({length:31},(_,i)=>{
    const t=i*Math.PI/30
    return new THREE.Vector3(HALL_ARCH.halfWidth*Math.cos(t),HALL_ARCH.spring+HALL_ARCH.rise*Math.sin(t),0)
  })),[])
  const infill=useMemo(()=>{const shape=new THREE.Shape(archInfillPoints().map(([x,y])=>new THREE.Vector2(x,y===HALL_ARCH.wallTop?top:y)));return new THREE.ExtrudeGeometry(shape,{depth:.28,bevelEnabled:false})},[top])
  useEffect(()=>()=>infill.dispose(),[infill])
  return <group position={[x,0,z]} rotation={[0,turn,0]}>
    <Box p={[0,top-.07,0]} s={[4.4,.14,.9]} c={cream}/>
    <mesh geometry={infill} position={[0,0,-.14]} receiveShadow><meshStandardMaterial color={cream} roughness={.85}/></mesh>
    {[-2.02,2.02].map(a=><group key={a}><Box p={[a,2.17,0]} s={[.33,4.34,.39]} c="#976d48"/><Box p={[a,.16,0]} s={[.54,.32,.54]}/><Box p={[a,4.31,0]} s={[.46,.22,.51]} c={gold}/></group>)}
    <mesh><tubeGeometry args={[curve,36,.15,10,false]}/><meshStandardMaterial color="#a78059"/></mesh>
    <Plate p={[0,6.12,.13]} label={title} w={1.65}/>
  </group>
}
function Lamp({p,ceiling}) {
  const mount=suspension(p[1],underside(ceiling))
  return <group position={p}><Box p={[0,mount.center,0]} s={[.06,mount.length,.06]} c={gold}/><Box p={[0,mount.cap,0]} s={[.3,.10,.3]} c={gold} metal={.6}/><Round p={[0,0,0]} r={.23} c="#ffdfa1"/><Box p={[0,-.03,0]} s={[.58,.12,.58]} c="#876143" metal={.6}/></group>
}
function Rug({x,z,w,d,c}) {
  return <group>
    <Box p={[x,.018,z]} s={[w,.024,d]} c={gold}/>
    <Box p={[x,.033,z]} s={[w-.14,.014,d-.14]} c={c}/>
    <Ring p={[x,.052,z]} r={Math.min(w,d)*.3} rot={[Math.PI/2,0,0]}/>
  </group>
}
// The two existing desks already have collision and seat anchors. Everything
// sits inside their tops, keeping the first aisle and both chairs clear.
function ArchiveDesk({index,onNote,tower}){
 if(index===0)return <>
  <group name="기록 서랍" position={[-.52,1.215,-.08]} {...click(()=>onNote('cabinet'))}>
   <Box p={[0,0,0]} s={[.75,.56,.49]} c="#533729"/>
   <Box p={[0,.293,0]} s={[.81,.045,.53]} c="#855e42"/>
   {[-1,1].flatMap(x=>[-1,1].map(y=><group key={x+'-'+y} position={[x*.18,y*.13,.256]}>
    <Box p={[0,0,0]} s={[.34,.232,.035]} c="#845a3f"/>
    <Box p={[0,.03,.02]} s={[.198,.089,.009]} c="#b29258" metal={.45}/>
    <Box p={[0,.03,.026]} s={[.17,.061,.006]} c="#eddfc6"/>
    <Box p={[0,-.055,.034]} s={[.112,.03,.046]} c="#b29258" metal={.45}/>
   </group>))}
  </group>
  <group name="독서 장부" position={[.265,.956,.084]} rotation={[0,-.12,0]} {...click(()=>onNote('ledger'))}>
   {[-1,1].map(sign=><group key={sign} position={[sign*.158,0,0]} rotation={[0,0,sign*.08]}>
    <Box p={[0,0,0]} s={[.32,.035,.436]} c="#405248"/>
    <Box p={[0,.04,0]} s={[.3,.055,.405]} c="#ecdbb6"/>
    {[-.12,-.06,0,.06,.12].map(z=><Box key={z} p={[0,.069,z]} s={[.236,.002,.008]} c="#ad9874"/>)}
   </group>)}
   <Box p={[.042,.066,.04]} s={[.022,.009,.49]} c="#883b30"/>
  </group>
 </>
 return <group name="올해의 책 탑" position={[-.25,.95,0]} {...click(()=>onNote('tower'))}>
  <Box p={[0,0,0]} s={[1.24,.042,.595]} c="#543c2d"/>
  <Box p={[0,.025,.25]} s={[.32,.012,.09]} c={gold} metal={.4}/>
  {tower.slice(0,30).map((book,i)=>{
   const level=Math.floor(i/2),offset=tower.length>1?i%2?.3:-.3:0
   const spine=spineSource(book.spine),cloth=book.color||covers[i%covers.length],length=bookHeight(book)
   return <group key={book.id} position={[offset,.07+level*.098,-.025]} rotation={[0,Math.sin(i*19)*.065,0]}>
    <Box p={[0,0,-.005]} s={[length-.016,.076,.328]} c="#dfcfae"/>
    {[-.0435,.0435].map(y=><Box key={y} p={[0,y,0]} s={[length,.011,.355]} c={cloth}/>)}
    <Box p={[0,0,.168]} s={[length,.076,.019]} c={cloth}/>
    {spine?<BookCoverMesh binding url={spine} position={[0,0,.179]} rotation={[0,0,Math.PI/2]} size={[.098,length]}/>:
     <SpineTitle horizontal book={book} color={cloth} size={[length,.098]} position={[0,0,.179]}/>}
   </group>
  })}
 </group>
}
function Desk({x,z,wide=false,onNote,tower,index}) {
  const w=wide?3.2:1.95
  return <group position={[x,0,z]}>
    <Box p={[0,.86,0]} s={[w,.15,.8]}/>
    {[-w/2+.14,w/2-.14].flatMap(a=>[-.28,.28].map(b=><Box key={a+'/'+b} p={[a,.42,b]} s={[.12,.82,.12]} c="#503226"/>))}
    <ArchiveDesk index={index} onNote={onNote} tower={tower}/>
    <Round p={[.76,1.25,-.19]} r={.15} c="#d9ae59"/>
    <Box p={[.76,1.055,-.19]} s={[.07,.24,.08]} c={gold}/>
    <group position={[0,0,.78]}><StacksSeatModel id="desk-chair"/></group>
  </group>
}
function ArtFrame({x,y,z,kind='map'}) {
  const colors=kind==='art'?['#c98e5b','#53695d','#a85f4b']:['#ad8656','#906d46','#c8a870']
  return <group position={[x,y,z]}><Box p={[0,0,0]} s={[.7,.63,.075]} c={gold}/><Box p={[0,0,.046]} s={[.59,.52,.025]} c="#e2c89a"/>
    {colors.map((c,i)=><Box key={c} p={[i*.12-.12,(i%2-.5)*.13,.066]} s={[.22,.07+i*.065,.015]} c={c} rot={[0,0,i*.43-.4]}/>)}
  </group>
}
function Display({id}) {
  if (id==='literature') return <>{[0,1,2].map(i=><Box key={i} p={[.3,3.78+i*.085,.18]} s={[.57-i*.025,.073,.37]} c={covers[i]} rot={[0,i*.1,0]}/>)}</>
  if (id==='humanities') return <>
    <Box p={[-.55,3.77,.17]} s={[.43,.13,.33]} c="#cdbca0"/>
    <Round p={[-.55,3.94,.17]} r={.19} c="#dacbb1" scale={[1,.66,.74]}/>
    <Round p={[-.55,4.16,.17]} r={.13} c="#dacbb1" scale={[.81,1.21,.84]}/>
    <Round p={[.5,3.99,.18]} r={.23} c="#708784"/><Ring p={[.5,3.99,.18]} r={.26} rot={[.4,0,-.5]}/>
    <ArtFrame x={0} y={4.72} z={-.14} kind="portrait"/>
  </>
  if (id==='history') return <>{[-.79,0,.79].map(x=><ArtFrame key={x} x={x} y={4.23} z={-.14}/>)}<Ring p={[0,4.23,-.048]} r={.17}/></>
  if (id==='science') return <>
    <Round p={[-.57,4.01,.12]} r={.18} c="#dfb365"/><Ring p={[-.57,4.01,.12]} r={.3} rot={[1,.2,0]}/><Round p={[-.32,4.08,.17]} r={.073} c="#819a9c"/>
    <Box p={[.56,4.22,.15]} s={[.66,.16,.17]} c={gold} rot={[0,0,.44]}/>
    <Box p={[.51,3.96,.15]} s={[.07,.39,.07]} c="#483628"/>
    <Box p={[.97,3.9,.16]} s={[.085,.26,.09]} c="#ab9c79" rot={[0,0,-.27]}/>
    <Box p={[.97,3.78,.15]} s={[.24,.045,.23]} c={gold}/>
  </>
  if (id==='art') return <>
    <ArtFrame x={-.55} y={4.17} z={-.08} kind="art"/><ArtFrame x={.16} y={4.45} z={-.13} kind="art"/>
    <Round p={[.76,3.93,.16]} r={.17} c="#c48663" scale={[1,1.38,1]}/>
    <Round p={[.9,3.83,.29]} r={.14} c="#dfb476" scale={[1.5,.63,.82]}/>
  </>
  return <>
    <ArtFrame x={-.68} y={4.17} z={-.08}/><ArtFrame x={.48} y={4.17} z={-.08} kind="art"/>
    <Round p={[.07,3.85,.23]} r={.13} c="#e0c6a4" scale={[1,.6,1]}/><Ring p={[.22,3.85,.23]} r={.065}/>
  </>
}
export function Bookcase({item,genre,onGenre,onPick,heldBook}) {
  const {wood,trim,plate,id,name}=genre
  const history=id==='history'
  return <group position={[item.x,0,item.z]} rotation={[0,item.z>0?Math.PI:0,0]}>
    <StaticBatch revision={[id,wood,trim,plate].join(':')}>
    <Box p={[0,1.83,-.27]} s={[2.9,3.66,.22]} c={wood}/>
    <Box p={[0,.28,.02]} s={[2.95,.56,.75]} c={wood}/>
    {[.19,.39].map(y=><group key={y}><Box p={[0,y,.41]} s={[2.53,.15,.06]} c={trim}/>{(history||id==='science'?[-.81,0,.81]:[0]).map(x=><Box key={x} p={[x,y,.46]} s={[.13,.04,.045]} c={plate} metal={.5}/>)}</group>)}
    {[-1.37,1.37].map(x=><group key={x}>
      <Box p={[x,1.96,.02]} s={[.22,3.33,.66]} c={wood}/>
      {(id==='literature'?[-.072,0,.072]:[0]).map(a=><Box key={a} p={[x+a,1.96,.363]} s={[.022,3.02,.025]} c={trim}/>)}
      {[.6,3.37].map(y=><Box key={y} p={[x,y,.07]} s={[.33,.18,.73]} c={trim}/>)}
    </group>)}
    {[.67,1.32,1.97,2.62].map((y,row)=><group key={y}>
      <Box p={[0,y-.05,.02]} s={[2.55,.11,.68]} c={trim}/>
      {shelfRow(item.books,row).map(({book,x,thickness:thick,index})=>{
        if(!book||book.id===heldBook)return null
        const h=bookHeight(book),spine=spineSource(book.spine),cover=spine?'':shelfImage(book),cloth=book.color||covers[index%covers.length]
        return <ShelfBookInteraction key={book.id} book={book} position={[x,y+.005+h/2,.145]} onPick={onPick}>
          <Box p={[0,0,0]} s={[thick,h,.35]} c={cloth}/>
          <Box p={[0,h/2,-.005]} s={[thick-.016,.002,.32]} c="#e1cfaa"/>
          {spine?<BookCoverMesh binding url={spine} position={[0,0,.176]} size={[thick,h]}/>:<>
           {cover&&<BookCoverMesh url={cover} position={[0,h/4,.176]} size={[thick-.012,h*.45]}/>}
           <SpineTitle book={book} color={cloth} size={[thick,cover?h/2:h]} position={[0,cover?-h/4:0,.176]}/>
          </>}
        </ShelfBookInteraction>
      })}
    </group>)}
    {history&&[-.65,.65].map(x=><group key={x}>
      <Box p={[x,1.96,.34]} s={[1.16,2.6,.02]} c="#b3c8c6" opacity={.16}/>
      <Box p={[x-.61,1.96,.35]} s={[.052,2.66,.065]} c={trim}/>
    </group>)}
    <Box p={[0,3.51,.02]} s={[3.01,.31,.73]} c={wood}/>
    <Box p={[0,3.7,.03]} s={[3.14,.13,.82]} c={trim}/>
    {(id==='literature'||id==='humanities'||id==='art')&&[-.97,.97].map(x=><Round key={x} p={[x,3.51,.41]} r={.105} c={trim} scale={[1.32,.82,.52]}/>)}
    <group userData={{noBatch:true}}><Plate label={`${name} · ${item.number}`} p={[0,3.5,.437]} c={plate} onClick={()=>onGenre(id)}/></group>
    {id==='languages'&&<><Plate p={[-.68,3.16,.36]} label="English" w={.82} h={.21} c={plate}/><Plate p={[.68,3.16,.36]} label="Français" w={.82} h={.21} c={plate}/></>}
    <Display id={id}/>
    </StaticBatch>
    <group userData={{noBatch:true}} position={[.8,3.79,0]}>
     {item.decoration==='vase'&&<><Round p={[0,.15,0]} r={.15} c="#b6c0ab" scale={[.7,1,.7]}/><Box p={[0,.34,0]} s={[.014,.24,.014]} c="#596941"/><Round p={[.04,.43,0]} r={.06} c="#d9b8ac"/></>}
     {item.decoration==='frame'&&<><Box p={[0,.17,0]} s={[.32,.34,.06]} c={gold}/><Box p={[0,.17,.034]} s={[.27,.28,.01]} c="#c7d2b6"/><Round p={[0,.18,.05]} r={.07} c="#7d9684" scale={[1,1,.1]}/></>}
     {item.decoration==='candle'&&<><Round p={[0,.025,0]} r={.12} c={gold} scale={[1,.2,1]}/><Box p={[0,.16,0]} s={[.055,.28,.055]} c="#eee0c2"/><Round p={[0,.33,0]} r={.025} c="#f2bd65" scale={[.7,1.6,.7]}/></>}
     {item.decoration==='bookmark'&&<><Box p={[0,.014,0]} s={[.31,.025,.22]} c="#6b7d66"/><Box p={[0,.034,.05]} s={[.06,.012,.22]} c="#bca773"/></>}
    </group>
  </group>
}
function Stacks({layout,onGenre,onPick,heldBook,onNote,tower}) {
  const w=layout.end-7.15,x=7.15+w/2
  return <group>
    <RoomFloor region="stacks" end={layout.end} c="#825e43"/>
    {/* The enlarged upstairs room owns the walls above its supporting slab. */}
    {[-5.85,5.85].map(z=><group key={z}>
      <Wall x={(7.15+18.6)/2} z={z} w={18.6-7.15} d={.26} h={6.94}/>
      <Wall x={(18.6+layout.end-1)/2} z={z} w={layout.end-1-18.6} d={.26} h={10.3}/>
    </group>)}
    <RoomFloor region="wing" end={layout.end}/>
    {[-16,16].map(z=><group key={z}>
      <Wall x={layout.end+5.5} z={z} w={13} d={.26} h={1.4}/>
      <Box p={[layout.end+5.5,9.65,z]} s={[13,1.3,.26]} c={cream}/>
      {[-1,3.33,7.66,12].map(x=><Box key={x} p={[layout.end+x,5.2,z]} s={[.14,7.6,.28]} c={oak}/>)}
      <Box p={[layout.end+5.5,5.2,z]} s={[12.8,7.6,.04]} c="#afccd0" opacity={.12}/>
    </group>)}
    {[-1,1].map(a=><group key={a}>
      <Wall x={layout.end-1} z={a*10.9} w={.26} d={10.2} h={10.3}/>
      <Wall x={layout.end+12} z={a*9.1} w={.26} d={13.8} h={10.3}/>
    </group>)}
    <group position={[layout.end+12,0,0]} scale={[1,1,1.24]}><Arch z={0} turn={-Math.PI/2} title="동쪽 잔디 들판" top={10.3}/></group>
    <Box p={[layout.end+5.5,10.4,0]} s={[13,.16,32]} c={cream}/>
    <StaticBatch revision={layout.end}><group>
     {WING_FURNITURE.map(f=><group key={f.id} position={[layout.end+f.x,0,f.z]} rotation={[0,f.turn,0]}>
      <StacksSeatModel id={f.id}/>
     </group>)}
     <Rug x={layout.end+4.5} z={-10} w={6} d={4} c="#939576"/>
    </group></StaticBatch>
    {DESKS.map(([a,z],index)=><Desk key={a+'/'+z} x={a} z={z} index={index} onNote={onNote} tower={tower}/>)}
    {layout.sections.map(({genre,cases,start})=><group key={genre.id}>
      <Rug x={start} z={0} w={2.45} d={3.45} c={genre.wood}/>

      {cases.map(item=><Bookcase key={item.number} item={item} genre={genre} onGenre={onGenre} onPick={onPick} heldBook={heldBook}/>)}
    </group>)}
  </group>
}
function SecretCabinet({x=0,half=0,moving,open,onKey,onReady}) {
  const ref=useRef()
  const ready=useRef(false),progress=useRef(0)
  useFrame((_,dt)=>{
    if(!moving||!ref.current)return
    progress.current=advanceGate(progress.current,open,dt)
    const pose=gatePose(progress.current,half)
    ref.current.position.set(pose.x,0,pose.z)
    ref.current.rotation.y=pose.rotation
    if(open&&half===1&&!ready.current&&progress.current===1){ready.current=true;onReady()}

  })
  useEffect(()=>{if(!open)ready.current=false},[open])
  const w=moving?1.48:2.72
  return <group position={[x,0,-14.65]} scale={[1,SECRET_BOOKCASE_SCALE,1]}><group ref={ref}>
    <Box p={[0,1.79,-.24]} s={[w,3.58,.27]} c="#57382a"/>
    {[-1,1].map(a=><Box key={a} p={[a*(w/2-.065),1.8,0]} s={[.13,3.6,.57]} c="#67422e"/>)}
    {[.44,1.12,1.8,2.48,3.19].map((y,j)=><group key={y}>
      <Box p={[0,y,0]} s={[w,.115,.64]} c="#986943"/>
      {j<4&&Array.from({length:moving?5:10},(_,i)=>{
        const flag=moving&&half===1&&j===1&&i===1
        return <group key={i} position={[-w/2+.24+i*(moving ? .235 : .245),y+.29,.08]} {...click(flag&&!open?onKey:null)}>
          {<><Box p={[0,0,0]} s={[.185,.45+(i%3)*.045,.34]} c={flag?'#9c5636':covers[(i+j)%covers.length]}/>{flag&&<><Box p={[0,.08,.177]} s={[.185,.046,.026]} c="#ffce76" glow="#b17b2b"/><Round p={[0,-.056,.177]} r={.057}/></>}</>}
        </group>
      })}
    </group>)}
    <Box p={[0,3.57,.01]} s={[w+.04,.14,.68]} c="#a07349"/>
  </group></group>
}
function North({open,onKey,onReady,onNote}) {
  return <group>
    <RoomFloor region="corridor"/>
    <RoomFloor region="cross-corridor"/>
    {[-1,1].map(a=><group key={a}>
      <Wall x={a*2.24} z={-10} w={.22} d={6.48} h={6.5}/>
      <Wall x={a*3.5} z={-13.08} w={2.62} d={.22} h={6.5}/>
      <Wall x={a*4.74} z={-14.01} w={.22} d={1.95} h={6.5}/>
      <Wall x={a*3.12} z={-14.96} w={3.46} d={.22} h={6.5}/>
      <SecretCabinet x={a*3.13}/>
    </group>)}
    {[-1,1].map(a=><SecretCabinet key={a} x={a*.75} half={a} moving open={open} onKey={onKey} onReady={onReady}/>)}
    <Box p={[0,(CORRIDOR_TOP+SECRET_BOOKCASE_TOP)/2,-14.96]} s={[3.05,CORRIDOR_TOP-SECRET_BOOKCASE_TOP,.24]} c={cream}/>
    <Box p={[0,SECRET_BOOKCASE_TOP+.06,-14.59]} s={[3.1,.12,.22]} c="#896744"/>
    <Lamp p={[0,3.63,-10.6]} ceiling={CORRIDOR_CEILING}/><Lamp p={[0,3.4,-13.3]} ceiling={CORRIDOR_CEILING}/>
    {open&&<>
      <RoomFloor region="study-passage"/>
      <RoomFloor region="study" c="#79523b"/>
      <RoomFloor region="scent-room" c="#79523b"/>
      {[-1,1].map(a=><group key={a}>
        <Wall x={a*1.47} z={-16.95} w={.21} d={4.08} h={5.9}/>
        {a>0?<Wall x={a*4.3} z={-19} w={5.6} d={.23} h={7.6}/>:<>{SCENT_FRONT_SEGMENTS.map(([l,r])=><Wall key={l} x={(l+r)/2} z={-19} w={r-l} d={.23} h={7.6}/>)}<Box p={[-3.1,5.9,-19]} s={[SCENT_ROOM.door[1]-SCENT_ROOM.door[0],3.4,.23]} c={cream}/></>}
        {a<0&&<><Box p={[a*7.23,.75,-24.3]} s={[.23,1.5,10.62]} c={cream}/><Box p={[a*7.23,7.125,-24.3]} s={[.23,.95,10.62]} c={cream}/><Box p={[a*7.23,4.1,-20.1]} s={[.23,5.2,2.2]} c={cream}/></>}
        <group position={[a*5.55,0,-29]}><Box p={[0,1.79,0]} s={[2,1.5,.55]} c="#593a2d"/>{[1.09,1.84,2.48].map(y=><Box key={y} p={[0,y,.25]} s={[1.8,.11,.4]} c="#ac7e55"/>)}</group>
      </group>)}
      <Box p={[0,.75,-29.63]} s={[14.6,1.5,.24]} c={cream}/><Box p={[0,7.125,-29.63]} s={[14.6,.95,.24]} c={cream}/>
      <Lamp p={[0,2.93,-17.2]} ceiling={PASSAGE_CEILING}/>




      <pointLight position={[0,5.8,-25]} intensity={12} distance={10} color="#ffd4a4"/>
    </>}
  </group>
}
export default function GroundFloor({sceneTime,event,layout,map,weather,time,open,onKey,onReady,onGenre,onPick,onNote,tower=[],heldBook}) {
  return <group>
    {VESTIBULE_FLOORS.map(({id,rect})=><Box key={id} {...slab(rect,0,.27)} c={id.startsWith('sill')||id.startsWith('garden')?'#aa8360':'#76685c'}/>)}
    <RoomFloor region="hall" end={layout.end} c="#8a654a"/>
    <StoryWindow position={[4.18,3.67,-6.61]} width={2.95} height={4.6} time={sceneTime||time} weather={weather}/>
    <Rug x={0} z={0} w={5.1} d={4.7} c="#684a41"/>
    {[-1,1].map(a=><group key={a}>
      <Wall x={a*4.79} z={-6.8} w={5.44} d={.28} h={7.2}/>
      <Wall x={a*4.79} z={7.2} w={5.44} d={.24} h={7.2}/>
      {[-4.48,4.65].map(z=><Wall key={z} x={a*7.5} z={z} w={.25} d={z<0?4.78:5.1} h={7.2}/>)}
      <Arch x={a*7.5} z={0} turn={-a*Math.PI/2} title={a<0?'벽난로 라운지':'서가'}/>
    </group>)}
    <Arch z={-6.82} title="북쪽 복도"/><Arch z={7.25} turn={Math.PI} title="중앙 홀"/>
    <LoungeRoom time={sceneTime||time} weather={weather} event={event}/>
    <Stacks layout={layout} onGenre={onGenre} onPick={onPick} heldBook={heldBook} onNote={onNote} tower={tower}/>
    <North open={open} onKey={onKey} onReady={onReady} onNote={onNote}/>
  </group>
}
