import React,{useMemo,useEffect} from 'react'
import * as THREE from 'three'
import {Box,Ring,Mug} from './AlleyPrimitives.jsx'

export function ticketShape(w,h){
 const x=w/2,y=h/2,c=h*.13,r=h*.17,s=new THREE.Shape()
 s.moveTo(-x+c,-y);s.lineTo(x-c,-y);s.lineTo(x,-y+c);s.lineTo(x,-r)
 s.absarc(x,0,r,-Math.PI/2,-Math.PI*1.5,true)
 s.lineTo(x,y-c);s.lineTo(x-c,y);s.lineTo(-x+c,y);s.lineTo(-x,y-c);s.lineTo(-x,r)
 s.absarc(-x,0,r,Math.PI/2,-Math.PI/2,true)
 s.lineTo(-x,-y+c);s.closePath();return s
}
export function Sign({text,sub,position,rotation=[0,0,0],width=6,height=.8,color='#303132',ink='#eee5d2',onClick,plain=false,handwritten=false}){
 const texture=useMemo(()=>{const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=256;const c=canvas.getContext('2d');if(!plain){c.fillStyle=color;c.fillRect(0,0,1024,256);c.strokeStyle=ink;c.lineWidth=3;c.strokeRect(15,15,994,226)}c.textAlign='center';c.fillStyle=ink;c.font=handwritten?'italic 500 76px "Segoe Print",cursive':/^[A-Za-z]/.test(text)?'600 76px Georgia,serif':'600 76px sans-serif';c.fillText(text,512,120,936);c.font='30px Georgia,serif';c.fillText(sub||'',512,191,920);const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;return map},[text,sub,color,ink,plain,handwritten])
 useEffect(()=>()=>texture.dispose(),[texture])
 return <mesh name={'alley-sign-'+text} position={position} rotation={rotation} onClick={onClick} userData={{noBatch:true}}><planeGeometry args={[width,height]}/><meshBasicMaterial map={texture} transparent={plain} depthWrite={!plain}/></mesh>
}
export function GoldenTicket({text,width=5.7,height=1.05,onClick}){
 const shape=useMemo(()=>ticketShape(width,height),[width,height])
 const foil=useMemo(()=>{const data=new Uint8Array(128*64*4);for(let y=0;y<64;y++)for(let x=0;x<128;x++){const grain=Math.round(Math.sin(x*13.7+y*29.3)*2+Math.sin(x*.4)*2),i=(y*128+x)*4;data.set([225+grain,189+grain,99+grain,255],i)}const t=new THREE.DataTexture(data,128,64);t.colorSpace=THREE.SRGBColorSpace;t.magFilter=THREE.LinearFilter;t.needsUpdate=true;return t},[])
 useEffect(()=>()=>foil.dispose(),[foil])
 return <group name="golden-ticket-sign">
  <mesh><extrudeGeometry args={[shape,{depth:.01,bevelEnabled:true,bevelThickness:.004,bevelSize:.004,bevelSegments:1,steps:1,curveSegments:16}]}/><meshStandardMaterial color="#a9823a" metalness={.5} roughness={.38}/></mesh>
  <mesh position={[0,0,.016]} scale={[.982,.91,1]}><shapeGeometry args={[shape,16]}/><meshBasicMaterial map={foil}/></mesh>
  <Sign position={[-width*.07,0,.028]} width={width*.75} height={height*.8} text={text} sub="수제 사탕" ink="#211e26" plain onClick={onClick}/>
  {Array.from({length:7},(_,i)=><Box key={i} p={[width*.32,(i-3)*height*.102,.025]} s={[.014,height*.048,.008]} c="#765425" finish="none"/>)}
  <Sign position={[width*.405,0,.028]} rotation={[0,0,-Math.PI/2]} width={height*.65} height={width*.13} text="No. 001" sub="" ink="#60431e" plain/>
 </group>
}
function HangingEmblem({kind,shop}){
 if(kind==='pub')return <group name="lantern-shop-sign"><Ring p={[0,.58,0]} r={.13} c="#ac8c51"/><Box s={[.42,.56,.28]} c="#d7af61" glow="#e9ae55" finish="none"/>{[-1,1].map(a=><Box key={a} p={[a*.25,0,.02]} s={[.055,.69,.35]} c={shop.trim}/>)}{[-.36,.36].map(y=><Box key={y} p={[0,y,0]} s={[.58,.07,.4]} c={shop.trim}/>)}<mesh position={[0,.5,0]}><coneGeometry args={[.42,.25,4]}/><meshStandardMaterial color={shop.trim}/></mesh></group>
 if(kind==='pottery')return <group name="ceramic-cup-sign" position={[-.14,-.32,0]} scale={2.6}><Mug/></group>
 if(kind==='gifts')return <group name="brass-key-sign"><Ring p={[0,.24,0]} r={.2} t={.045}/><Box p={[0,-.13,0]} s={[.065,.52,.07]} c={shop.accent} metal={.7}/>{[-.25,-.37].map(y=><Box key={y} p={[.1,y,0]} s={[.2,.055,.07]} c={shop.accent} metal={.7}/>)}</group>
 return <group name="wheat-shop-sign"><mesh rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[.48,.48,.08,32]}/><meshStandardMaterial color={shop.trim}/></mesh>{[-1,0,1].map(a=><group key={a} position={[a*.14,0,.055]} rotation={[0,0,-a*.15]}><Box p={[0,-.07,0]} s={[.018,.6,.018]} c={shop.accent}/>{[-1,1].flatMap(side=>[0,.13,.26].map(y=><mesh key={side+':'+y} position={[side*.065,y,0]} rotation={[0,0,-side*.45]} scale={[.045,.09,.022]}><sphereGeometry args={[1,8,6]}/><meshStandardMaterial color={shop.accent}/></mesh>))}</group>)}</group>
}
export default function AlleyShopSigns({shop:s,onClick}){
 const front=s.d/2,candy=s.kind==='candy',mainY=s.height-.4
 return <group>
  {candy?<group position={[0,mainY,front+.24]}><GoldenTicket text={s.name} onClick={onClick}/></group>:<Sign text={s.kind==='bakery'?'BOULANGERIE':s.name} sub={s.kind==='bakery'?'동네 빵집':s.mark} position={[0,mainY,front+.18]} width={s.w-.5} height={.8} color={s.trim} ink={s.kind==='pottery'?'#f1ebdf':'#e5d5b5'} onClick={onClick}/>}
  <group position={[s.w/2-.4,3.1,front+.12]} userData={{noCameraCollision:true}}>
   <Box p={[0,.55,.42]} s={[.07,.075,.95]} c={s.trim}/><Box p={[0,.27,.83]} s={[.035,.55,.035]} c={s.trim}/>
   <group position={[0,-.2,.84]} rotation={[0,Math.PI/2,0]}>{candy?<><GoldenTicket text={s.name} width={1.65} height={.75} onClick={onClick}/><group rotation={[0,Math.PI,0]} position={[0,0,-.035]}><GoldenTicket text={s.name} width={1.65} height={.75} onClick={onClick}/></group></>:<HangingEmblem kind={s.kind} shop={s}/>}</group>
  </group>
 </group>
}
