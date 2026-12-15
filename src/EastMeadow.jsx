import {groundColor,hasSnowCover} from './seasonPalette.js'
import {SeasonContext} from './SeasonContext.js'
import {onRainPaving} from './quietLayout.js'
import {inRainGarden} from './outdoorTransitions.js'
import StudyGardenDoor from './StudyGardenDoor.jsx'
import {STUDY_INLET} from './coastTerrainMath.js'
import {cutFloor} from './basementLayout.js'
import React,{useContext,useMemo} from 'react'
import ForestTrees from './ForestTrees'
import GrassField from './GrassField'
import {CarvedBox as B} from './StorybookDecor'
import StaticBatch from './StaticBatch'
import SeasonalGlass from './SeasonalGlass.jsx'
import {EAST_MEADOW,STUDY_WINDOW,STUDY_EXIT,STUDY_EXIT_PAVING} from './eastMeadowLayout'
import {slab} from './floorSurfaces.js'

export function EastMeadow({studyOpen,end=43.1,weather,gardenDoor,playerPosition}){
 const season=useContext(SeasonContext)
 const [left,baseRight,north,south]=EAST_MEADOW,right=Math.max(120,end+45)
 const trees=useMemo(()=>Array.from({length:20},(_,i)=>[10+i*1.58,-.01,-32+Math.sin(i*1.7)*1.4]),[])
 const exclude=useMemo(()=>((x,z)=>onRainPaving(x,z)||inRainGarden(x,z)||(x>end-1&&x<end+12&&z>-16)),[end])
 const halfDoor=STUDY_EXIT.width/2
 const [northJamb,southJamb,sill,lintel]=STUDY_WINDOW,w=southJamb-northJamb,h=lintel-sill
 return <group><ForestTrees positions={trees} weather={weather}/><GrassField bounds={[8,right,-34,-6.1]} exclude={exclude} weather={weather}/><GrassField bounds={[end+12.4,right,-6.1,24]} weather={weather}/><StaticBatch revision={`${studyOpen}:${end}:${weather}:${season}`}>
  {cutFloor([left,right,north,south],STUDY_INLET).map(([l,r,b,f],i)=><B key={'meadow-bank-'+i} p={[(l+r)/2,-.18,(b+f)/2]} s={[r-l,.34,f-b]} c={groundColor(season,weather)}/>)}
  <B p={[(end+12+right)/2,-.18,-5]} s={[right-end-12,.34,58]} c={groundColor(season,weather)}/><B p={[end+13,-.075,0]} s={[2,.15,5]} c="#c2b99b"/>
  <B {...slab(STUDY_EXIT_PAVING,0,.15)} c="#c2b99b"/>
  <B p={[7.23,5.3,STUDY_EXIT.z]} s={[.23,4.6,STUDY_EXIT.width]} c="#ccc2a9"/>
  {[[-29.61,northJamb],[southJamb,STUDY_EXIT.z-halfDoor],[STUDY_EXIT.z+halfDoor,-18.99]].map(([a,b])=><B key={a} p={[7.23,3.8,(a+b)/2]} s={[.23,7.6,b-a]} c="#ccc2a9"/>)}
  <group position={[7.23,0,(southJamb+northJamb)/2]} rotation={[0,-Math.PI/2,0]}>
   <B p={[0,sill/2,0]} s={[w,sill,.23]} c="#ccc2a9"/>
   <B p={[0,(lintel+7.6)/2,0]} s={[w,7.6-lintel,.23]} c="#ccc2a9"/>
   {[-2,-1,0,1,2].map(a=><B key={a} p={[a*w/4,sill+h/2,0]} s={[a%2?.064:.139,h,.42]} c="#f1e5cb"/>)}
   {[sill,lintel,lintel-.91].map(y=><B key={y} p={[0,y,0]} s={[w+.26,.14,y===sill?.68:.43]} c="#f6ecda"/>)}
   {studyOpen?<group position={[0,sill+h/2,0]}><SeasonalGlass weather={weather} width={w} height={h}/></group>:<B p={[0,sill+h/2,0]} s={[w,h,.04]} c="#758684"/>}
  </group>
  {Array.from({length:130},(_,i)=>{
   const x=9+(i*.6180339%1)*30,z=-8-(i*.41421356%1)*24
   if(onRainPaving(x,z)||inRainGarden(x,z))return null
   return <mesh key={i} position={[x,.002,z]} rotation={[-Math.PI/2,0,i]} scale={[.32+(i%7)*.17,.17+(i%3)*.1,1]}>
    <circleGeometry args={[1,7]}/><meshStandardMaterial color={groundColor(season,weather)}/>
   </mesh>
  })}
 </StaticBatch><StudyGardenDoor door={gardenDoor} playerPosition={playerPosition} unlocked={studyOpen}/></group>
}
