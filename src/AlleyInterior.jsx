import {TavernInterior} from './Tavern.jsx'
import React,{Suspense} from 'react'
import {useTexture} from '@react-three/drei'
import {Box,Ball,Pendant} from './AlleyPrimitives.jsx'
import AlleyFixtures from './AlleyFixtures.jsx'
import {ShopWallDetails,ShopAtmosphere} from './AlleyShopDetails.jsx'
import {Sign} from './AlleySigns.jsx'
import {interiorShell,SHOP_FLOOR_TOP} from './alleyInteriorLayout.js'
import StaticBatch from './StaticBatch.jsx'
import CandyGarden from './CandyGarden.jsx'
import CandyFactory from './CandyFactory.jsx'
import {alleyProductImage} from './alleyCatalog.js'

function ProductPrint({shop:s}){const texture=useTexture(alleyProductImage(s.kind));return <group name="shop-product-artwork" position={s.kind==='pub'?[-s.w/2+.15,3.65,0]:[s.kind==='candy'?-2.5:0,s.kind==='candy'?5.05:3.55,-s.d/2+.16]} rotation={[0,s.kind==='pub'?Math.PI/2:0,0]}>
 <Box p={[0,0,-.018]} s={[s.kind==='candy'?7.2:4.9,s.kind==='candy'?2.5:1.75,.07]} c={s.accent}/>
 <mesh position={[0,0,.022]} userData={{noCameraCollision:true}}><planeGeometry args={s.kind==='candy'?[7,7/3]:[4.7,4.7/3]}/><meshBasicMaterial map={texture} toneMapped={false}/></mesh>
 </group>}
// A shallow covered threshold gives the return doorway a street-facing view.
// Walking transfers to the real alley before the visitor reaches this scenery.
function ExitView({shop:s,face}){return <group name="shop-exit-view" position={[0,0,face*(s.d/2+.11)]} rotation={[0,face===1?0:Math.PI,0]}>
 <Box p={[0,-.1,1.5]} s={[6,.2,3]} c="#b4aa94"/>
 <Box p={[0,3.45,1.5]} s={[6,.15,3]} c={s.trim}/>
 <Box p={[0,1.7,3]} s={[6,3.4,.12]} c="#d8cbb4" finish="plaster"/>
 {[-1,1].map(a=><Box key={a} p={[a*3,1.7,1.5]} s={[.12,3.4,2.88]} c="#d8cbb4" finish="plaster"/>)}
 <Box p={[0,1.9,2.91]} s={[2.6,1.9,.06]} c="#78958c"/>
 {[-1,0,1].map(a=><Box key={a} p={[a*1.27,1.9,2.85]} s={[.07,1.98,.06]} c="#536354"/>)}
 {[-1,1].map(a=><Box key={a} p={[0,1.9+a*.96,2.85]} s={[2.6,.07,.06]} c="#536354"/>)}
 {[-1,1].map(a=><group key={a} position={[a*2,.0,2.15]}><Box p={[0,.30,0]} s={[.60,.60,.60]} c="#a88c68"/><Ball p={[0,.89,0]} s={[.42,.46,.40]} c="#8b9d74"/></group>)}
 </group>}
export default function AlleyInterior({shop:s,time,season,artwork=true,onOpen}){
 if(s.kind==='pub')return <TavernInterior shop={s} time={time} season={season}/>
 const pub=s.kind==='pub',candy=s.kind==='candy',floor=s.kind==='pottery'?'#d5cdbb':s.floor,cols=Math.round(s.w/2),rows=Math.round(s.d/2)
 if(candy)return <group name={'alley-interior-'+s.id} position={[s.x,0,s.z]} rotation={[0,s.turn,0]}><CandyFactory shop={s} time={time} season={season} onOpen={onOpen} exitView={<ExitView shop={s} face={1}/>}/></group>
 return <group name={'alley-interior-'+s.id} position={[s.x,0,s.z]} rotation={[0,s.turn,0]}>
  <StaticBatch revision={season}>
   {interiorShell(s).map(p=><Box key={p.id} name={'interior-shell-'+p.id} p={p.p} s={p.s} c={p.role==='floor'?floor:p.role==='ceiling'?(candy?'#ede0e7':'#eee5d1'):s.wall} finish="plaster"/>)}
   {candy?Array.from({length:cols*rows},(_,i)=>{const col=i%cols,row=Math.floor(i/cols),w=(s.w-.22)/cols,d=(s.d-.22)/rows;return <Box key={i} p={[-s.w/2+.11+(col+.5)*w,.008,-s.d/2+.11+(row+.5)*d]} s={[w-.012,.016,d-.012]} c={(col+row)%2?'#dbc7d4':'#eee1ce'} finish="plaster"/>}):Array.from({length:Math.floor(s.d/1.2)},(_,i)=><Box key={i} p={[0,.007,-s.d/2+.65+i*1.2]} s={[s.w-.23,.014,.014]} c={s.kind==='pottery'?'#b7af9e':'#786149'} finish="none"/>)}
   {[-1,1].map(a=><group key={a}><Box p={[a*(s.w/2-.15),.31,0]} s={[.08,.62,s.d-.23]} c={s.trim}/><Box p={[a*(s.w/2-.18),s.height-.15,0]} s={[.14,.18,s.d-.23]} c={s.trim}/></group>)}
   {[-1,0,1].map(a=><Box key={a} p={[0,s.height-.12,a*s.d*.3]} s={[s.w-.22,.16,.20]} c={s.trim}/>)}
   <group position={[0,SHOP_FLOOR_TOP,0]}><AlleyFixtures shop={s}/></group><ShopWallDetails shop={s}/>
   {(pub?[-1,1]:[1]).map(face=><group key={face}>{[-1,1].map(a=><Box key={a} p={[a*(pub?1.56:1.26),1.6,face*(s.d/2-.15)]} s={[.1,3.2,.16]} c={s.accent}/>)}<Box p={[0,3.21,face*(s.d/2-.15)]} s={[pub?3.25:2.65,.12,.16]} c={s.accent}/></group>)}
   {[-1,1].flatMap(x=>[-1,1].map(z=><Pendant key={x+':'+z} p={[x*s.w*.25,3.8,z*s.d*.28]} suspension={s.height-3.8} color={s.trim}/>))}
   {(pub?[-1,1]:[1]).map(face=><ExitView key={face} shop={s} face={face}/>)}
  </StaticBatch>
  {[-1,1].map(z=><pointLight key={z} position={[0,3.72,z*s.d*.28]} intensity={candy?70:55} distance={candy?22:19} decay={2} color={s.kind==='pottery'?'#fff1dd':'#ffdfb6'}/>)}
  {artwork&&<Suspense fallback={null}><ProductPrint shop={s}/></Suspense>}
  <Sign text={s.name} sub={candy?'초콜릿 강 · 롤리팝 정원 · 과일 사탕 나무':s.subtitle} position={[0,3.65,s.d/2-.14]} rotation={[0,Math.PI,0]} width={pub?6.5:5.8} height={.72} color={s.trim}/>
  <Sign text={pub?'도서관 정원으로':'작은 골목으로'} position={[0,2.75,s.d/2-.16]} rotation={[0,Math.PI,0]} width={pub?2.8:2.1} height={.3} color={s.trim}/>
  {pub&&<Sign text="작은 골목으로" position={[0,2.75,-s.d/2+.16]} width={2.8} height={.3} color={s.trim}/>}
  <ShopAtmosphere shop={s}/>{candy&&<CandyGarden/>}
 </group>
}
