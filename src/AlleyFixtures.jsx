import TavernFixtures from './TavernFixtures.jsx'
import React,{useContext} from 'react'
import {SeasonContext} from './SeasonContext.js'
import {FixtureDetails,LogBasket} from './AlleyShopDetails.jsx'
import {Sign} from './AlleySigns.jsx'
import {shopFixtures} from './villageLayout.js'
import {Box,Ball,Tube,Ring,Mug,Pendant} from './AlleyPrimitives.jsx'

function CandyJar({i=0}){const season=useContext(SeasonContext),colors=season==='summer'?['#e2c363','#b1bc87','#f0dcb4']:season==='autumn'?['#d29959','#85549b','#eadba6']:['#dfa1c0','#85549b','#eadba6'];return <group><mesh position={[0,.26,0]}><cylinderGeometry args={[.19,.19,.5,16]}/><meshPhysicalMaterial color="#eee8f0" transparent opacity={.13} roughness={.12} depthWrite={false}/></mesh><Ring p={[0,.025,0]} r={.19} t={.012} c="#d6d8cd" rot={[Math.PI/2,0,0]}/><Ring p={[0,.49,0]} r={.19} t={.012} c="#d6d8cd" rot={[Math.PI/2,0,0]}/><Sign text={["BONBON","DROPS","MINT"][i%3]} position={[0,.25,.194]} width={.23} height={.11} color="#eee2cc" ink="#3c3340"/><Tube p={[0,.52,0]} r={.20} h={.045} c="#242129"/><Ball p={[0,.57,0]} s={[.05,.05,.05]} c="#d6b55e" metal={.6}/>{Array.from({length:10},(_,n)=><group key={n} position={[Math.sin(n*2.4)*.10,.065+(n%5)*.085,Math.cos(n*2.4)*.10]} rotation={[0,n*.7,.3]}>{n%3===0?<Box s={[.09,.055,.07]} c={colors[(n+i)%3]} finish="none"/>:n%3===1?<Tube r={.035} h={.095} c={colors[(n+i)%3]} rot={[Math.PI/2,0,0]}/>:<Ball s={[.05,.045,.05]} c={colors[(n+i)%3]}/>}</group>)}</group>}
function Goods({kind,i=0}){return kind==='candy'?<CandyJar i={i}/>:<Mug color={i%2?'#d9c9aa':'#a5b1a1'}/>}
function Kettle(){return <group><Ball p={[0,.24,0]} s={[.27,.24,.26]} c="#b8834c" metal={.7}/><Tube p={[0,.48,0]} r={.15} h={.035} c="#cc9c61" metal={.7}/><Ball p={[0,.54,0]} s={[.04,.06,.04]} c="#493b2e"/><Tube p={[.28,.28,0]} r={.045} top={.025} h={.35} rot={[0,0,-.8]} c="#bc8b52" metal={.7}/><Ring p={[-.26,.28,0]} r={.17} t={.035} c="#b58c51"/></group>}
function Shelves({f,shop:s}){
 const vertical=f.d>f.w,w=vertical?f.d:f.w,d=vertical?f.w:f.d,count=Math.min(7,Math.floor(w/.65)),turn=vertical?(f.x>0?-Math.PI/2:Math.PI/2):0
 return <group rotation={[0,turn,0]}><Box p={[0,1.27,-d/2+.025]} s={[w,2.54,.05]} c={s.trim}/>{[-1,1].map(a=><Box key={a} p={[a*(w/2-.035),1.3,0]} s={[.07,2.6,d]} c={s.trim}/>)}{[.5,1.22,1.94].map((y,row)=><group key={y}><Box p={[0,y,0]} s={[w,.06,d]} c={s.kind==='candy'?s.accent:s.top}/>{Array.from({length:count},(_,i)=><group key={i} position={[(i-(count-1)/2)*(w-.5)/Math.max(1,count-1),y+.035,.025]} scale={.88+(i%3)*.08} rotation={[0,(i%3-1)*.09,0]}><Goods kind={s.kind} i={i+row}/></group>)}</group>)}</group>
}
function WorkSurface({f,shop:s}){
 const low=f.type==='display',h=low?.78:.98,legs=f.type==='table'||f.id==='island',top=s.top
 return <group><Box p={[0,h-.05,0]} s={[f.w,.1,f.d]} c={top} finish={s.kind==='candy'?'plaster':'wood'}/>
  {legs?[-1,1].flatMap(x=>[-1,1].map(z=><Box key={x+':'+z} p={[x*(f.w/2-.07),(h-.1)/2,z*(f.d/2-.07)]} s={[.09,h-.1,.09]} c={s.trim}/>)):<Box p={[0,(h-.1)/2,0]} s={[f.w-.10,h-.1,f.d-.10]} c={s.kind==='candy'?s.accent:s.trim}/>}
  {!legs&&[-1,1].map(a=><Box key={a} p={[a*(f.w/2-.16),h*.46,f.d/2-.035]} s={[.035,h*.67,.035]} c={s.kind==='candy'?s.pink:s.accent}/>)}
  {f.id==='candy-table'?<><group position={[0,h,-1]}><Kettle/></group>{[-1,0,1].map(i=><Tube key={i} p={[i*.17,h+.025,.15]} r={.035} h={1.0} rot={[Math.PI/2,0,0]} c={i%2?s.pink:s.accent}/>)}<Box p={[.5,h+.025,.8]} s={[.18,.04,.32]} c="#b7b6af" finish="none"/></>:
   (f.d>f.w?[-.7,.7]:f.w>2?[-.65,.65]:[-.38,.38]).map((a,i)=><group key={i} position={f.d>f.w?[0,h,a]:[a,h,0]}>{<Goods kind={s.kind} i={i}/>}</group>)}
  <FixtureDetails shop={s} fixture={f} height={h}/>
 </group>
}
function Fireplace({f,shop:s}){const w=f.d,d=f.w;return <group name="tavern-fireplace" rotation={[0,-Math.PI/2,0]}>
 <Box p={[0,.98,-.08]} s={[w,1.96,d-.16]} c={'#aa9578'} finish="plaster"/>
 <Box p={[0,.78,d/2+.006]} s={[w*.65,1.05,.045]} c="#292522" finish="none"/>
 {Array.from({length:9},(_,i)=>{const a=i*Math.PI/8;return <Box key={i} p={[Math.cos(a)*w*.37,1.05+Math.sin(a)*w*.26,d/2+.04]} s={[w*.16,.18,.18]} rot={[0,0,a-Math.PI/2]} c={'#bfaa88'} finish="plaster"/>})}
 <Box p={[0,.20,d/2+.08]} s={[w*.86,.15,.26]} c={s.trim}/>
 {[-1,0,1].map(i=><group key={i} position={[i*w*.17,.33,d/2+.07]}><mesh><coneGeometry args={[.12,.48,9]}/><meshStandardMaterial color="#edb563" emissive="#ffaf4a" emissiveIntensity={.8}/></mesh></group>)}
 <Tube p={[0,(1.96+s.height-.14)/2,-d*.25]} r={.12} h={s.height-.14-1.96} c={s.trim}/>
 </group>}
function CandyMachine({f,shop:s}){return <group name="candy-copper-apparatus"><Box p={[0,.5,0]} s={[f.w,1,f.d]} c={s.trim}/><Box p={[0,1.03,0]} s={[f.w+.03,.06,f.d+.03]} c={s.top}/>{[-1.15,1.15].map((x,i)=><group key={x} position={[x,1.08,0]}><Tube p={[0,.28,0]} r={.065} h={.56} c={s.gold} metal={.65}/><mesh position={[0,.75,0]}><sphereGeometry args={[.35,20,14]}/><meshPhysicalMaterial color="#e5d5e7" transparent opacity={.15} depthWrite={false} roughness={.08}/></mesh>{Array.from({length:8},(_,n)=><Ball key={n} p={[Math.sin(n*2.4)*.2,.57+(n%3)*.12,Math.cos(n*2.4)*.15]} s={[.07,.07,.07]} c={n%2?s.pink:s.accent}/>)}<Tube p={[0,1.18,0]} r={.045} h={.2} c={s.gold} metal={.6}/><Tube p={[0,1.32,-.2]} r={.04} h={.4} rot={[Math.PI/2,0,0]} c={s.gold} metal={.6}/><Tube p={[0,.6,-.4]} r={.04} h={1.45} c={s.gold} metal={.6}/></group>)}<Box p={[0,1.37,.12]} s={[.7,.6,.6]} c={s.trim}/>{[-.18,.18].map(x=><group key={x} position={[x,1.4,.44]}><Ring r={.12} t={.025} c={s.gold}/>{[0,1,2,3].map(i=><Box key={i} s={[.035,.30,.035]} rot={[0,0,i*Math.PI/4]} c={s.gold} metal={.7}/>)}</group>)}</group>}
function Seat({f,shop:s}){return <group><Tube p={[0,.48,0]} r={f.w*.45} h={.10} c={s.top}/>{[-1,1].flatMap(x=>[-1,1].map(z=><Box key={x+':'+z} p={[x*f.w*.29,.22,z*f.d*.27]} s={[.055,.44,.055]} c={s.trim}/>))}{f.type==='chair'&&<><Box p={[0,.82,-f.d*.36]} s={[f.w,.55,.07]} c={s.trim}/><Box p={[0,.55,0]} s={[f.w*.78,.08,f.d*.72]} c="#837353"/></>}</group>}
export default function AlleyFixtures({shop:s,windowOnly=false}){if(s.interior&&s.kind==='pub')return <TavernFixtures/>;const fixtures=shopFixtures(s),bar=fixtures.find(f=>f.id==='bar');return <group name={'shop-interior-'+s.kind}>
 {fixtures.filter(f=>!windowOnly||f.id==='window').map(f=><group key={f.id} name={'shop-fixture-'+s.id+'-'+f.id} position={[f.x,0,f.z]}>{f.id==='logs'?<LogBasket/>:f.type==='shelf'?<Shelves f={f} shop={s}/>:f.type==='fireplace'?<Fireplace f={f} shop={s}/>:f.type==='machine'?<CandyMachine f={f} shop={s}/>:['chair','stool'].includes(f.type)?<Seat f={f} shop={s}/>:<WorkSurface f={f} shop={s}/>}</group>)}
 {!windowOnly&&[-1.7,1.7].map(x=><Pendant key={x} p={[x,s.height-.7,-.6]} color={s.kind==='candy'?'#b5954e':s.trim}/>)}
 {!windowOnly&&bar&&<group position={[bar.x,1.0,bar.z-1.5]}><Kettle/></group>}
 </group>}
