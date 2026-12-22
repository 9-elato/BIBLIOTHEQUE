import React,{useMemo,useEffect,useState} from 'react'
import * as THREE from 'three'
import {Box as B} from './GroundFloor.jsx'
import {BookCoverMesh} from './BookCover.jsx'
import {cafeExhibition} from './cafeExhibition.js'
import {installGalleryWalls} from './cafeWallCollision.js'
import {displayWall,EXHIBITION_ROOMS,EXHIBITION_WALLS,exhibitionFramePlacement,exhibitionSurfaces} from './cafeUpperLayout.js'
import {posterSource} from './cafePoster.js'
import {canReachEvent} from './interactionReach.js'
import CafeGoodsThumbnail from './CafeGoodsThumbnail.jsx'

function makeSurface(material){
 const c=document.createElement('canvas');c.width=c.height=256;const ctx=c.getContext('2d')
 ctx.fillStyle='#e7e4df';ctx.fillRect(0,0,256,256)
 for(let i=0;i<900;i++){const n=Math.sin(i*127.1+3)*43758.5453,f=n-Math.floor(n);ctx.fillStyle=`rgba(65,53,39,${.015+f*.07})`;ctx.fillRect((i*67)%256,(i*139)%256,material==='linen'?1:2,material==='linen'?5:2)}
 ctx.strokeStyle='rgba(65,53,39,.23)';ctx.lineWidth=1
 if(material==='wood'){for(let y=0;y<256;y+=64){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(256,y);ctx.stroke();ctx.beginPath();ctx.moveTo(y%128?64:180,y);ctx.lineTo(y%128?64:180,y+64);ctx.stroke();for(let j=0;j<9;j++){ctx.beginPath();ctx.moveTo(0,y+5+j*6);ctx.bezierCurveTo(80,y+j*5,175,y+12+j*5,256,y+5+j*6);ctx.stroke()}}}
 if(material==='stone'||material==='terrazzo'){ctx.strokeRect(2,2,252,252);for(let i=0;i<90;i++){ctx.fillStyle=i%2?'#c1bbb1':'#faf7f0';ctx.beginPath();ctx.ellipse((i*59)%256,(i*83)%256,material==='stone'?2:4,2,i,0,Math.PI*2);ctx.fill()}}
 if(material==='damask'){ctx.strokeStyle='rgba(55,48,29,.2)';for(let x=0;x<256;x+=64)for(let y=0;y<256;y+=64){ctx.beginPath();ctx.moveTo(x+32,y+4);ctx.bezierCurveTo(x+61,y+26,x+49,y+40,x+32,y+59);ctx.bezierCurveTo(x+15,y+40,x+3,y+26,x+32,y+4);ctx.stroke();ctx.beginPath();ctx.ellipse(x+32,y+32,6,16,0,0,Math.PI*2);ctx.stroke()}}
 return c
}
function Surface({surface,position,rotation,size}){
 const [loaded,setLoaded]=useState(null),src=posterSource(surface.texture)
 const texture=useMemo(()=>{const t=new THREE.CanvasTexture(makeSurface(surface.material));t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(size[0]/2.5,size[1]/2.5);return t},[surface.material,size[0],size[1]])
 useEffect(()=>()=>texture.dispose(),[texture])
 useEffect(()=>{if(!src)return;let active=true,loadedTexture;new THREE.TextureLoader().load(src,t=>{loadedTexture=t;if(!active){t.dispose();return}t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(size[0]/2.5,size[1]/2.5);setLoaded({src,texture:t})},undefined,()=>{});return()=>{active=false;loadedTexture?.dispose()}},[src,size[0],size[1]])
 return <mesh position={position} rotation={rotation} receiveShadow><planeGeometry args={size}/><meshStandardMaterial color={surface.color} map={src&&loaded?.src===src?loaded.texture:texture} roughness={surface.material==='stone'?.62:.94} side={THREE.DoubleSide}/></mesh>
}
const frameColors={brass:'#ac8951',walnut:'#51382b',black:'#222524',white:'#eee8dd'}
function ExhibitFrame({room,frame,onOpen,Sign}){
 const p=exhibitionFramePlacement(room.id,frame,room),color=frameColors[frame.frame],border=color ? .07 : 0
 return <group name={'Exhibition frame '+frame.id} position={p.position} rotation={p.rotation} onClick={e=>{e.stopPropagation();if(canReachEvent(e))onOpen({type:'cafe-sign',text:frame.title+(frame.credit?'\n'+frame.credit:''),image:frame.image})}}>
  <B p={[0,0,.035]} s={[p.width,p.height,.065]} c={color||frame.mat}/><B p={[0,0,.073]} s={[p.width-border*2,p.height-border*2,.012]} c={frame.mat}/>
  <BookCoverMesh url={posterSource(frame.image)} position={[0,0,.085]} size={[p.width-.22,p.height-.22]}/>
  <Sign text={frame.title+'\n'+(frame.credit||'')} position={[0,-p.height/2-.22,.025]} size={[Math.min(1.6,p.width),.26]} compact action={{type:'cafe-sign',text:frame.title+'\n'+(frame.credit||''),image:frame.image}}/>
 </group>
}
function RouteArrow({position,turn=0,flip=false}){return <group name="Exhibition route light" position={position} rotation={[0,turn,0]} scale={[flip?-1:1,1,1]} userData={{noCameraCollision:true}}>
 <B p={[0,0,0]} s={[.62,.018,.014]} c="#e9d3a4" glow="#d6ac66"/>{[-1,1].map(s=><mesh key={s} position={[.25,s*.07,0]} rotation={[0,0,-s*Math.PI/4]}><boxGeometry args={[.2,.018,.015]}/><meshStandardMaterial color="#efdcb5" emissive="#dbb878" emissiveIntensity={.65}/></mesh>)}
 </group>}
export default function CafeExhibition({config,Sign,onOpen}){
 const data=useMemo(()=>cafeExhibition(config),[config])
 const panels=useMemo(()=>data.rooms.map(displayWall).filter(Boolean),[data])
 React.useLayoutEffect(()=>installGalleryWalls(panels.map(w=>w.rect)),[panels])
 return <group name="BOOk curated exhibition">
  {EXHIBITION_WALLS.map(([l,r,n,s],i)=><B key={i} p={[(l+r)/2,3.2,(n+s)/2]} s={[r-l,6.4,s-n]} c="#d6c8ac"/>)}
  {/* Door heads retain open, full-height walking passages below 3.8 metres. */}
  {[[-31.5,17.2,Math.PI/2],[-24,24,Math.PI/2],[-18.6,27,0],[-24,37,Math.PI/2],[-31.5,37,Math.PI/2]].map(([x,z,turn],i)=><group key={i} position={[x,5.1,z]} rotation={[0,turn,0]}><B p={[0,0,0]} s={[2.4,2.6,.16]} c="#d2bea1"/><B p={[0,-1.29,0]} s={[2.55,.1,.25]} c="#a28353"/></group>)}
  {data.rooms.map(room=>{const layout=EXHIBITION_ROOMS.find(r=>r.id===room.id),[l,r,n,s]=layout.bounds,w=displayWall(room);return <group key={room.id} name={'Exhibition room '+room.id}>
   <Surface surface={room.floor} position={[(l+r)/2,.02,(n+s)/2]} rotation={[-Math.PI/2,0,0]} size={[r-l,s-n]}/>
   <Surface surface={room.ceiling} position={[(l+r)/2,6.38,(n+s)/2]} rotation={[Math.PI/2,0,0]} size={[r-l,s-n]}/>
   {exhibitionSurfaces(layout).map((w,i)=><React.Fragment key={i}><Surface surface={room.wall} position={[w.x,3.2,w.z]} rotation={[0,w.turn,0]} size={[w.span,6.35]}/><group position={[w.x,.16,w.z]} rotation={[0,w.turn,0]}><B p={[0,0,.025]} s={[w.span,.22,.06]} c="#8d7756"/></group></React.Fragment>)}
   <pointLight position={[(l+r)/2,4.8,(n+s)/2]} color="#ffead1" intensity={12} distance={16} decay={2}/>
   <Sign text={room.name} position={[(l+r)/2,4.9,n+.15]} size={[3.6,.42]} compact dark action={{type:'cafe-sign',exhibition:true}}/>
   {w&&<group key={w.id} position={[w.center,0,w.z]} rotation={[0,w.turn,0]} name="이동식 전시벽">
    <B p={[0,3.1,0]} s={[w.span,6.2,.2]} c={room.wall.color}/>
    <B p={[0,.08,0]} s={[w.span+.04,.16,.25]} c="#74543a"/>
    <Surface surface={room.wall} position={[0,3.1,.103]} rotation={[0,0,0]} size={[w.span,6.2]}/>
   </group>}
   {room.frames.map(frame=><ExhibitFrame key={frame.id} frame={frame} room={room} Sign={Sign} onOpen={onOpen}/>)}
   <B p={[(l+r)/2,6.14,(n+s)/2]} s={[.09,.08,s-n-2]} c="#352e29"/>
   {[-2.5,2.5].map(d=><group key={d} position={[(l+r)/2,5.98,(n+s)/2+d]}><B p={[0,0,0]} s={[.28,.25,.32]} c="#a28a63"/><B p={[0,-.13,0]} s={[.2,.018,.24]} c="#ffebc5" glow="#d4a363"/></group>)}
  </group>})}
  {[[[-29.7,.38,15.18],0,false],[[-27,.38,26.82],Math.PI,true],[[-23.82,.38,21],Math.PI/2,true],[[-16.18,.38,24],-Math.PI/2,false],[[-16.18,.38,32],-Math.PI/2,false],[[-20,.38,40.32],Math.PI,false],[[-26.4,.38,27.18],0,true],[[-30,.38,40.32],Math.PI,false]].map(([position,turn,flip],i)=><RouteArrow key={i} position={position} turn={turn} flip={flip}/>)}
  <Sign text={data.artist+' · '+data.title+'\n기획 전시실 → 01 · 02 · 03 · 04'} position={[-29.9,1.6,15.2]} size={[2.4,.7]} compact action={{type:'cafe-sign',exhibition:true}}/>
  <group position={[-27.5,0,39.6]} onClick={e=>{e.stopPropagation();if(canReachEvent(e))onOpen({type:'cafe-sign',exhibition:true,goodsZone:true})}}><B p={[0,.5,0]} s={[3.6,1,1]} c="#644c39"/><B p={[0,1.04,0]} s={[3.7,.08,1.05]} c="#c0a27a"/>
   {data.goods.slice(0,4).map((item,i)=><group key={item.id} position={[-1.3+i*.85,1.45,0]} rotation={[-.12,Math.PI,0]}><B p={[0,0,0]} s={[.64,.78,.045]} c="#e5d5b7"/><CafeGoodsThumbnail item={item} position={[0,0,.03]} size={[.56,.68]}/><Sign text={item.name} position={[0,-.54,.05]} size={[.72,.23]} compact action={{type:'cafe-sign',exhibition:true,goodsZone:true}}/></group>)}
  </group><Sign text={'EXHIBITION GOODS\n전시 굿즈 · 관람의 여운'} position={[-27.5,2.6,40.3]} rotation={[0,Math.PI,0]} size={[2.4,.65]} compact dark action={{type:'cafe-sign',exhibition:true,goodsZone:true}}/>
 </group>
}
