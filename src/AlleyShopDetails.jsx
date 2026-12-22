import React,{useContext} from 'react'
import {Box,Ball,Tube,Ring} from './AlleyPrimitives.jsx'
import {Sign} from './AlleySigns.jsx'
import {SeasonContext} from './SeasonContext.js'
import {seasonProfile} from './seasonPalette.js'

export function PriceCard({text='HANDMADE',position=[0,0,0],width=.42}){return <group position={position}><Box p={[0,.025,0]} s={[width,.05,.13]} c="#a18b66"/><Sign text={text} position={[0,.13,.025]} width={width} height={.19} color="#eee4d1" ink="#47443d" handwritten/></group>}
export function Parcel({tone='#d7c6a6',ribbon='#454545',scale=1}){return <group name="ribbon-wrapped-parcel" scale={scale}><Box p={[0,.12,0]} s={[.48,.24,.34]} c={tone}/><Box p={[0,.244,0]} s={[.05,.008,.35]} c={ribbon} finish="fabric"/><Box p={[0,.244,0]} s={[.49,.008,.045]} c={ribbon} finish="fabric"/><Box p={[0,.12,.173]} s={[.05,.24,.008]} c={ribbon} finish="fabric"/>{[-1,1].map(a=><group key={a} position={[a*.07,.27,0]} scale={[1,.45,1]}><Ring r={.067} t={.012} c={ribbon}/></group>)}</group>}
function Bouquet({season='spring',sprout=false}){const p=seasonProfile(season);return <group name="shop-season-bouquet"><Tube p={[0,.13,0]} r={.095} top={.12} h={.26} c="#e9e2d3"/>{[-1,0,1].map((a,i)=><group key={a} rotation={[0,i*2.4,a*.18]}><Tube p={[0,.35,0]} r={.009} h={.38} c={season==='autumn'?'#9d815b':'#687e50'}/><Ball p={[.06,.33,0]} s={[.075,.028,.03]} c={p.leaf}/><Ball p={[0,.54,0]} s={sprout?[.08,.025,.04]:[.065,.055,.065]} c={sprout?p.leaf:p.flower}/></group>)}</group>}
function Pumpkin(){return <group name="shop-halloween-pumpkin">{Array.from({length:7},(_,i)=><Ball key={i} p={[Math.cos(i*Math.PI*2/7)*.09,.14,Math.sin(i*Math.PI*2/7)*.09]} s={[.10,.13,.10]} c={i%2?'#bd803d':'#d4944c'}/>)}<Tube p={[0,.30,0]} r={.025} h={.12} c="#6b7650"/></group>}
function Wreath(){return <group name="shop-christmas-wreath"><Ring r={.24} t={.04} c="#485e46"/>{Array.from({length:12},(_,i)=>{const a=i*Math.PI/6;return <group key={i} position={[Math.cos(a)*.24,Math.sin(a)*.24,0]} rotation={[0,0,a]}><Ball s={[.09,.04,.035]} c={i%2?'#607455':'#3f5544'}/>{i%3===0&&<Ball p={[0,0,.04]} s={[.025,.025,.025]} c="#b75d54"/>}</group>})}<Box p={[0,-.25,.04]} s={[.18,.06,.025]} c="#c3ac78" finish="fabric"/></group>}
function ColdDrink(){return <group name="shop-summer-drink"><mesh position={[0,.15,0]}><cylinderGeometry args={[.115,.09,.3,16]}/><meshPhysicalMaterial color="#c6d9da" transparent opacity={.42} roughness={.15} depthWrite={false}/></mesh><Tube p={[0,.13,0]} r={.08} h={.20} c="#d3bf73"/>{[-1,1].map(a=><Box key={a} p={[a*.035,.25,0]} s={[.055,.055,.055]} c="#e5f0eb" finish="none"/>)}</group>}
export function SeasonalShopDisplay({kind}){
 const season=useContext(SeasonContext)
 if(!['spring','summer','autumn','winter'].includes(season))return null
 const labels={spring:{candy:'꽃빛 봉봉',pub:'봄 산책의 차'},summer:{candy:'레몬 드롭',pub:'레몬 아이스 티'},autumn:{candy:'할로윈 봉봉',pub:'따뜻한 가을차'},winter:{candy:'크리스마스 캔디',pub:'벽난로 곁의 차'}}
 let prop=season==='spring'?<Bouquet/>:season==='summer'?kind==='candy'?<group><Tube p={[0,.02,0]} r={.23} h={.04} c="#d8c6a0"/>{[-1,0,1].map(a=><Ball key={a} p={[a*.11,.10,0]} s={[.07,.045,.05]} c={a?'#dfc25c':'#b6c68a'}/>)}</group>:<ColdDrink/>:season==='autumn'?kind==='pub'?<Bouquet season="autumn"/>:<Pumpkin/>:<Parcel scale={.65} tone={kind==='candy'?'#b283a9':'#ded0ae'} ribbon={kind==='candy'?'#d6b469':'#5a6352'}/>
 return <group name={'shop-seasonal-display-'+kind+'-'+season}><group position={[0,0,-.04]} scale={.75}>{prop}</group><PriceCard text={labels[season][kind]} position={[0,0,.20]} width={.55}/>{season==='winter'&&<group position={[0,.65,-.19]} scale={.65}><Wreath/></group>}</group>
}
export function FixtureDetails({shop:s,fixture:f,height=.98}){
 return <group name={'shop-detail-'+s.kind+'-'+f.id}>
  {f.id==='window'&&<group position={[0,height,0]}><SeasonalShopDisplay kind={s.kind}/></group>}
  {s.kind==='pub'&&f.id.startsWith('table')&&[-.38,.38].map(x=><Tube key={x} p={[x,height+.005,0]} r={.15} h={.012} c="#bfa67b"/>)}
  {s.kind==='pub'&&f.id==='bar'&&<group position={[0,height,.8]}><SeasonalShopDisplay kind={s.kind}/></group>}
 </group>
}
export function LogBasket(){return <group name="tavern-log-basket"><Box p={[0,.18,0]} s={[.7,.36,.8]} c="#715e42"/>{[-.22,0,.22].map(x=><Tube key={x} p={[x,.4,0]} r={.09} h={.65} rot={[Math.PI/2,0,0]} c="#a08964"/>)}</group>}
