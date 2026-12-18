import {groundColor,hasSnowCover} from './seasonPalette.js'
import {SeasonContext} from './SeasonContext.js'
import React,{useContext,useMemo} from 'react'
import {COURT_PASSAGE_LINTEL,FOREST_BANKS,LOWER_BANKS,RAIN_GARDEN} from './outdoorTransitions.js'
import NaturalRocks from './NaturalRocks.jsx'
import ForestTrees from './ForestTrees.jsx'
import {CarvedBox as B} from './StorybookDecor.jsx'
import StaticBatch from './StaticBatch.jsx'

export function ForestBanks({weather,spaView=false}){
 const season=useContext(SeasonContext)
 const rocks=useMemo(()=>FOREST_BANKS.flatMap(({id,rect:[l,r,b,f]},k)=>{
  if(spaView&&['forest-bank-east','forest-bank-south'].includes(id))return []
  const alongX=r-l>f-b,length=alongX?r-l:f-b,count=Math.ceil(length/1.6)
  return Array.from({length:count},(_,i)=>({
   position:[alongX?l+(i+.5)*(r-l)/count:(l+r)/2,-2.45,alongX?(b+f)/2:b+(i+.5)*(f-b)/count],
   scale:[alongX?(r-l)/count*.64:(r-l)*.42,3.08+(i%3)*.10,alongX?(f-b)*.42:(f-b)/count*.64],
   seed:211+k*31+i,moss:true,waterLevel:-5.3,
  }))
 }),[spaView])
 const {rect:[ll,lr,lb,lf],bottom,top}=COURT_PASSAGE_LINTEL
 return <group><StaticBatch revision={season+weather+spaView}>
 <B p={[(ll+lr)/2,(bottom+top)/2,(lb+lf)/2]} s={[lr-ll,top-bottom,lf-lb]} c="#626555"/>
  {(spaView?LOWER_BANKS:FOREST_BANKS).map(({id,rect:[l,r,b,f]})=>{const low=spaView&&['forest-bank-east','forest-bank-south'].includes(id);return <group key={id}>
   <B p={[(l+r)/2,low?-5.13:-2.85,(b+f)/2]} s={[r-l,low?.5:5.7,f-b]} c="#626555"/>
   <B p={[(l+r)/2,low?-4.83:.1,(b+f)/2]} s={[r-l,.2,f-b]} c={groundColor(season,weather)} r={.08}/>
  </group>})}
 </StaticBatch><NaturalRocks rocks={rocks}/></group>
}

// An open sightline from the alcove bench ends at water, moss and foliage,
// with more than 1.6m between the shelter edge and the planted bed.
export function RainViewGarden({weather}){
 const season=useContext(SeasonContext)
 const rocks=useMemo(()=>Array.from({length:9},(_,i)=>({position:[20.3+i*.58,.16,-8.8-Math.sin(i*.7)*.38],scale:[.38,.3+(i%3)*.08,.32],seed:290+i,moss:true,waterLevel:weather==='rain'?.15:-1})),[weather])
 const [l,r,b,f]=RAIN_GARDEN.rect,[x,y,z]=RAIN_GARDEN.basin
 return <group><StaticBatch revision={season+weather}>
  <B p={[(l+r)/2,.045,(b+f)/2]} s={[r-l,.09,f-b]} c={groundColor(season,weather)} r={.04}/>
  <group position={[x,y,z]}>
   <mesh scale={[1.1,.18,.72]}><sphereGeometry args={[1,24,12]}/><meshStandardMaterial color="#7a8070" roughness={.87}/></mesh>
   <mesh position={[0,.13,0]} rotation={[-Math.PI/2,0,0]} scale={[1,.62,1]}><circleGeometry args={[.84,32]}/><meshPhysicalMaterial color="#557e78" roughness={.19} metalness={.25} clearcoat={1}/></mesh>
   {[.24,.47,.68].map(a=><mesh key={a} position={[0,.134,0]} rotation={[-Math.PI/2,0,0]} scale={[1,.62,1]}><ringGeometry args={[a,a+.008,32]}/><meshBasicMaterial color="#b4c4ac" transparent opacity={weather==='rain'?.4:.13} depthWrite={false}/></mesh>)}
  </group>
  {Array.from({length:18},(_,i)=><group key={i} position={[20.3+(i%6)*.92,0,-12.35+Math.floor(i/6)*1.4]}>
   {[0,1,2].map(j=><mesh key={j} position={[Math.sin(j*2)*.10,.25,Math.cos(j*2)*.1]} rotation={[.25,j*2,.4]} scale={[.075,.36,.05]}><sphereGeometry args={[1,6,4]}/><meshStandardMaterial color={weather==='snow'?'#d8dfcf':['#59714b','#7b8b59','#889c6d'][j]} roughness={1}/></mesh>)}
  </group>)}
 </StaticBatch><NaturalRocks rocks={rocks}/><group position={RAIN_GARDEN.tree} scale={.44}><ForestTrees positions={[[0,0,0]]} weather={weather}/></group></group>
}
