import React,{useMemo,useEffect,useContext} from 'react'
import {SeasonContext} from './SeasonContext.js'
import {groundColor,hasSnowCover} from './seasonPalette.js'
import * as THREE from 'three'
import {cutFloor} from './basementLayout.js'
import {VERANDA_INLET,STUDY_INLET} from './coastTerrainMath.js'
import {coastRibbonGeometry} from './coastRibbon.js'
export default function CoastTerrain({weather}){
 const season=useContext(SeasonContext),snow=hasSnowCover(season,weather)
 const geometry=useMemo(()=>[coastRibbonGeometry(groundColor(season,weather),snow)],[weather,season,snow])
 useEffect(()=>()=>geometry.forEach(g=>g.dispose()),[geometry])
 return <group>{cutFloor([-38,120,-34,-18],VERANDA_INLET).flatMap(r=>cutFloor(r,STUDY_INLET)).map(([l,r,b,f],i)=><mesh key={'bank'+i} position={[(l+r)/2,-.07,(b+f)/2]} rotation={[-Math.PI/2,0,0]} receiveShadow><planeGeometry args={[r-l,f-b]}/><meshStandardMaterial color={groundColor(season,weather)} roughness={1}/></mesh>)}{geometry.map((g,i)=><mesh key={i} geometry={g} receiveShadow><meshStandardMaterial vertexColors side={THREE.DoubleSide} roughness={.91}/></mesh>)}</group>
}
