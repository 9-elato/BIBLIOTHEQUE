import React,{useContext,useRef,useEffect} from 'react'
import {useFrame} from '@react-three/fiber'
import * as THREE from 'three'
import {Box,Ball,Tube,Ring,Mug} from './AlleyPrimitives.jsx'
import {Sign} from './AlleySigns.jsx'
import {SeasonContext} from './SeasonContext.js'
import {seasonProfile} from './seasonPalette.js'
import {shopFixtures} from './villageLayout.js'
import {ambientUpdateDue} from './ambientUpdates.js'

export function PriceCard({text='HANDMADE',position=[0,0,0],width=.42}){return <group position={position}><Box p={[0,.025,0]} s={[width,.05,.13]} c="#a18b66"/><Sign text={text} position={[0,.13,.025]} width={width} height={.19} color="#eee4d1" ink="#47443d" handwritten/></group>}
export function Parcel({tone='#d7c6a6',ribbon='#454545',scale=1}){return <group name="ribbon-wrapped-parcel" scale={scale}><Box p={[0,.12,0]} s={[.48,.24,.34]} c={tone}/><Box p={[0,.244,0]} s={[.05,.008,.35]} c={ribbon} finish="fabric"/><Box p={[0,.244,0]} s={[.49,.008,.045]} c={ribbon} finish="fabric"/><Box p={[0,.12,.173]} s={[.05,.24,.008]} c={ribbon} finish="fabric"/>{[-1,1].map(a=><group key={a} position={[a*.07,.27,0]} scale={[1,.45,1]}><Ring r={.067} t={.012} c={ribbon}/></group>)}</group>}
function Cloth({position=[0,0,0],size=[.65,.015,.48],color='#d8d0bb'}){return <group position={position}><Box s={size} c={color} finish="fabric"/>{[-2,-1,0,1,2].map(i=><Box key={i} p={[i*size[0]/6,.01,0]} s={[.008,.006,size[2]]} c="#b6ae9c" finish="fabric"/>)}</group>}
function Bouquet({season='spring',sprout=false}){const p=seasonProfile(season);return <group name="shop-season-bouquet"><Tube p={[0,.13,0]} r={.095} top={.12} h={.26} c="#e9e2d3"/>{[-1,0,1].map((a,i)=><group key={a} rotation={[0,i*2.4,a*.18]}><Tube p={[0,.35,0]} r={.009} h={.38} c={season==='autumn'?'#9d815b':'#687e50'}/><Ball p={[.06,.33,0]} s={[.075,.028,.03]} c={p.leaf}/><Ball p={[0,.54,0]} s={sprout?[.08,.025,.04]:[.065,.055,.065]} c={sprout?p.leaf:p.flower}/></group>)}</group>}
function Pumpkin(){return <group name="shop-halloween-pumpkin">{Array.from({length:7},(_,i)=><Ball key={i} p={[Math.cos(i*Math.PI*2/7)*.09,.14,Math.sin(i*Math.PI*2/7)*.09]} s={[.10,.13,.10]} c={i%2?'#bd803d':'#d4944c'}/>)}<Tube p={[0,.30,0]} r={.025} h={.12} c="#6b7650"/></group>}
function Wreath(){return <group name="shop-christmas-wreath"><Ring r={.24} t={.04} c="#485e46"/>{Array.from({length:12},(_,i)=>{const a=i*Math.PI/6;return <group key={i} position={[Math.cos(a)*.24,Math.sin(a)*.24,0]} rotation={[0,0,a]}><Ball s={[.09,.04,.035]} c={i%2?'#607455':'#3f5544'}/>{i%3===0&&<Ball p={[0,0,.04]} s={[.025,.025,.025]} c="#b75d54"/>}</group>})}<Box p={[0,-.25,.04]} s={[.18,.06,.025]} c="#c3ac78" finish="fabric"/></group>}
function ColdDrink(){return <group name="shop-summer-drink"><mesh position={[0,.15,0]}><cylinderGeometry args={[.115,.09,.3,16]}/><meshPhysicalMaterial color="#c6d9da" transparent opacity={.42} roughness={.15} depthWrite={false}/></mesh><Tube p={[0,.13,0]} r={.08} h={.20} c="#d3bf73"/>{[-1,1].map(a=><Box key={a} p={[a*.035,.25,0]} s={[.055,.055,.055]} c="#e5f0eb" finish="none"/>)}</group>}
function Postcards(){return <group name="summer-travel-postcards" rotation={[-.45,0,.12]}>{[-1,0,1].map((a,i)=><group key={a} position={[a*.06,.04+i*.008,0]} rotation={[-Math.PI/2,0,a*.12]}><Box s={[.27,.37,.008]} c="#e8debf"/><Box p={[0,.03,.007]} s={[.22,.16,.006]} c={i%2?'#a3b5ac':'#c4b594'}/><Box p={[0,-.12,.008]} s={[.18,.012,.005]} c="#766f5c"/></group>)}</group>}
export function BreadBasket(){return <group name="wicker-bread-basket"><mesh position={[0,.13,0]}><cylinderGeometry args={[.30,.23,.23,16,1,true]}/><meshStandardMaterial color="#b4986f" roughness={.95} side={THREE.DoubleSide}/></mesh>{[.04,.11,.18,.25].map(y=><Ring key={y} p={[0,y,0]} rot={[Math.PI/2,0,0]} r={.24+y*.22} t={.012} c="#aa8c61"/>)}{[-1,0,1].map(a=><Ball key={a} p={[a*.14,.28,0]} s={[.065,.22,.07]} c={a?'#d4aa67':'#c09451'}/>)}</group>}
function PaperBag(){return <group name="bakery-paper-bag"><Box p={[0,.2,0]} s={[.22,.4,.17]} c="#c8ae80"/><Box p={[0,.39,0]} s={[.23,.035,.19]} c="#b1966d"/><Sign text="PAIN FRAIS" position={[0,.23,.089]} width={.18} height={.065} color="#c8ae80" ink="#67573f"/></group>}
function OpenNotebook(){return <group name="open-shop-notebook"><Box p={[0,.014,0]} s={[.58,.028,.37]} c="#4a4a45"/>{[-1,1].map(a=><group key={a} position={[a*.145,.034,0]} rotation={[0,0,-a*.035]}><Box s={[.28,.018,.35]} c="#eee6d4"/>{[-2,-1,0,1,2].map(i=><Box key={i} p={[0,.011,i*.05]} s={[i%2?.19:.22,.002,.003]} c="#8f8a78" finish="none"/>)}</group>)}<Tube p={[.29,.06,.05]} r={.012} h={.25} rot={[Math.PI/2,0,.2]} c="#a18a5d"/></group>}
function CoolingRack(){return <group name="bread-cooling-rack">{[-1,1].map(a=><Box key={a} p={[a*.38,.10,0]} s={[.025,.025,.36]} c="#75766b" metal={.4}/>)}{Array.from({length:7},(_,i)=><Box key={i} p={[-.35+i*.116,.10,0]} s={[.015,.02,.4]} c="#8c8e80" metal={.4}/>)}{[-1,1].map(a=><Ball key={a} p={[a*.18,.17,0]} s={[.12,.07,.12]} c="#c39352"/>)}</group>}
function StarBiscuit(){const shape=React.useMemo(()=>{const s=new THREE.Shape();for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5,r=i%2?.065:.14;i?s.lineTo(Math.cos(a)*r,Math.sin(a)*r):s.moveTo(Math.cos(a)*r,Math.sin(a)*r)}return s.closePath()},[]);return <mesh rotation={[-Math.PI/2,0,0]} position={[0,.03,0]}><extrudeGeometry args={[shape,{depth:.025,bevelEnabled:false}]}/><meshStandardMaterial color="#c59b60" roughness={.9}/></mesh>}

export function SeasonalShopDisplay({kind}){
 const season=useContext(SeasonContext)
 if(!['spring','summer','autumn','winter'].includes(season))return null
 const labels={spring:{gifts:'봄의 기록',pottery:'새잎을 담다',candy:'꽃빛 봉봉',bakery:'봄의 빵',pub:'봄 산책의 차'},summer:{gifts:'여름방학 엽서',pottery:'시원한 여름잔',candy:'레몬 드롭',bakery:'여름 피크닉',pub:'레몬 아이스 티'},autumn:{gifts:'가을의 편지',pottery:'낙엽과 찻잔',candy:'할로윈 봉봉',bakery:'호박 빵',pub:'따뜻한 가을차'},winter:{gifts:'크리스마스 선물',pottery:'겨울의 도자기',candy:'크리스마스 캔디',bakery:'별 모양 쿠키',pub:'벽난로 곁의 차'}}
 let prop=season==='spring'?<Bouquet sprout={kind==='pottery'}/>:season==='summer'?kind==='gifts'?<Postcards/>:kind==='candy'?<group><Tube p={[0,.02,0]} r={.23} h={.04} c="#d8c6a0"/>{[-1,0,1].map(a=><Ball key={a} p={[a*.11,.10,0]} s={[.07,.045,.05]} c={a?'#dfc25c':'#b6c68a'}/>)}</group>:<ColdDrink/>:season==='autumn'?kind==='pottery'||kind==='pub'?<Bouquet season="autumn"/>:<Pumpkin/>:kind==='pottery'?<Bouquet season="winter"/>:kind==='bakery'?<StarBiscuit/>:<Parcel scale={.65} tone={kind==='candy'?'#b283a9':'#ded0ae'} ribbon={kind==='candy'?'#d6b469':'#5a6352'}/>
 return <group name={'shop-seasonal-display-'+kind+'-'+season}><group position={[0,0,-.04]} scale={.75}>{prop}</group><PriceCard text={labels[season][kind]} position={[0,0,.20]} width={.55}/>{season==='winter'&&<group position={[0,.65,-.19]} scale={.65}><Wreath/></group>}</group>
}
export function FixtureDetails({shop:s,fixture:f,height=.98}){
 return <group name={'shop-detail-'+s.kind+'-'+f.id}>
  {f.id==='window'&&<group position={[0,height,0]}><SeasonalShopDisplay kind={s.kind}/>{s.kind==='bakery'&&<group position={[.85,0,-.1]}><PaperBag/></group>}</group>}
  {s.kind==='gifts'&&f.id==='island'&&<><group position={[0,height,.48]}><OpenNotebook/></group><PriceCard text="수첩 ₩5,000" position={[-.64,height,.48]}/></>}
  {s.kind==='gifts'&&f.id==='wrapping'&&<group position={[0,height,.05]}><Parcel/></group>}
  {s.kind==='pottery'&&f.id==='worktable'&&<><Cloth position={[-.6,height+.005,0]}/>{[-1,0,1].map(a=><mesh key={a} position={[-.6+a*.11,height+.025,.10+a*.06]} rotation={[-Math.PI/2,0,a]}><circleGeometry args={[.04+a*.008,7]}/><meshBasicMaterial color="#af9b82"/></mesh>)}<Tube p={[.8,.20,0]} r={.20} top={.23} h={.4} c="#797f76"/><Tube p={[.8,.405,0]} r={.205} h={.008} c="#9faea7"/></>}
  {s.kind==='bakery'&&f.id==='kneading'&&<><group position={[-.7,height,-.20]}><CoolingRack/></group>{Array.from({length:16},(_,i)=><mesh key={i} position={[.3+Math.sin(i*2.4)*.45,height+.003,Math.cos(i*2.4)*.32]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[.017+(i%3)*.012,7]}/><meshBasicMaterial color="#e9ddbc"/></mesh>)}</>}
  {s.kind==='bakery'&&f.id==='bread-counter'&&<PriceCard text="크루아상 ₩3,500" position={[0,height,.95]} width={.65}/>}
  {s.kind==='pub'&&f.id.startsWith('table')&&[-.38,.38].map(x=><Tube key={x} p={[x,height+.005,0]} r={.15} h={.012} c="#bfa67b"/>)}
  {s.kind==='pub'&&f.id==='bar'&&<group position={[0,height,.8]}><SeasonalShopDisplay kind={s.kind}/></group>}
 </group>
}
export function ShopWallDetails({shop:s}){
 return <group name={'shop-lived-in-details-'+s.kind}>
  {s.kind==='pottery'&&<group position={[-s.w/2+.14,1.6,-1.5]} rotation={[0,Math.PI/2,0]}><Box p={[0,.62,0]} s={[1.3,.10,.07]} c="#b29e7d"/>{[-.4,0,.4].map(x=><Tube key={x} p={[x,.6,.07]} r={.018} h={.16} rot={[Math.PI/2,0,0]} c="#817252"/>)}<Ring p={[0,.39,.08]} r={.14} t={.02} c="#bcb29c"/><Cloth position={[0,0,.08]} size={[.63,.65,.035]} color="#d8d0be"/><Cloth position={[0,-.5,.08]} size={[.82,.52,.035]} color="#d8d0be"/><Box p={[0,-.33,.11]} s={[.28,.20,.02]} c="#c3b9a4" finish="fabric"/></group>}
  {s.kind==='bakery'&&<group position={[-s.w/2+.15,2.05,-2]} rotation={[0,Math.PI/2,0]}><Box s={[1.18,1.0,.08]} c="#9e855e"/><Sign text="오늘의 빵" sub="바게트 · 크루아상" width={1.02} height={.85} position={[0,0,.05]} color="#39473e" ink="#eee5ce"/></group>}
  {s.kind==='pub'&&<group position={[-s.w/2+.15,2.15,-2.8]} rotation={[0,Math.PI/2,0]}><Sign text="차와 수프" sub="따뜻한 차 · 오늘의 수프" width={1.65} height={.9} color="#30463b"/></group>}
 </group>
}
export function LogBasket(){return <group name="tavern-log-basket"><Box p={[0,.18,0]} s={[.7,.36,.8]} c="#715e42"/>{[-.22,0,.22].map(x=><Tube key={x} p={[x,.4,0]} r={.09} h={.65} rot={[Math.PI/2,0,0]} c="#a08964"/>)}</group>}
export function ShopAtmosphere({shop:s}){
 const root=useRef(),steam=useRef(),flame=useRef(),last=useRef(null),world=useRef(new THREE.Vector3())
 const reduced=useRef(false)
 useEffect(()=>{const media=window.matchMedia?.('(prefers-reduced-motion: reduce)');if(!media)return;const sync=()=>{reduced.current=media.matches};sync();media.addEventListener('change',sync);return()=>media.removeEventListener('change',sync)},[])
 useFrame(({clock,camera})=>{const node=root.current;if(!node||s.kind!=='pub')return;node.getWorldPosition(world.current);const near=world.current.distanceToSquared(camera.position)<225;node.visible=near;if(!near||reduced.current||!ambientUpdateDue(node,clock.elapsedTime,last.current))return;last.current=clock.elapsedTime;const t=clock.elapsedTime;if(steam.current)steam.current.children.forEach((p,i)=>{const phase=(t*.23+i*.31)%1;p.position.set(Math.sin(phase*8+i)*.03,.06+phase*.42,0);p.scale.setScalar(.025+phase*.025);p.material.opacity=(1-phase)*.2});if(flame.current)flame.current.intensity=2.2+.35*Math.sin(t*3.1)+.15*Math.sin(t*5.7)})
 if(s.kind!=='pub')return null
 const fixtures=shopFixtures(s),bar=fixtures.find(f=>f.id==='bar'),hearth=fixtures.find(f=>f.id==='hearth')
 return <group ref={root} name="tavern-steam-and-firelight" userData={{noBatch:true,noCameraCollision:true}}>
  <group ref={steam} position={[bar.x,1.58,bar.z-1.5]}>{[0,1,2].map(i=><mesh key={i} scale={.025} position={[0,i*.12,0]}><sphereGeometry args={[1,7,5]}/><meshBasicMaterial color="#f0ece0" transparent opacity={.12} depthWrite={false}/></mesh>)}</group>
  <pointLight ref={flame} position={[hearth.x-hearth.w/2-.25,.8,hearth.z]} color="#ffb66e" intensity={.7} distance={4} decay={2}/>
 </group>
}
