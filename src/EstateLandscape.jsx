import {groundColor,hasSnowCover} from './seasonPalette.js'
import {SeasonContext} from './SeasonContext.js'
import {VERANDA_INLET,STUDY_INLET} from './coastTerrainMath.js'
import CafeWindowGarden from './CafeWindowGarden'
import TerrainContinuity from './TerrainContinuity'
import {ForestBanks} from './OutdoorTransitions.jsx'
import CoastTerrain from './CoastTerrain'
import NaturalRocks from './NaturalRocks'
import ForestTrees,{estateTrees} from './ForestTrees'
import Meadow from './Meadow'
import SeaWater from './SeaWater'
import {natureMood} from './natureMood'
import React,{useContext,useRef,useLayoutEffect,useMemo} from 'react'
import * as THREE from 'three'
import StaticBatch from './StaticBatch'
import {Box as B} from './GroundFloor'
// The same geography is seen from the garden and the walk-out basement:
// north/west coast, east/south woodland, a pond below the eastern slope.
export default function EstateLandscape({time,weather,end=45}){
 const season=useContext(SeasonContext)
 const trees=useMemo(()=>estateTrees(end),[end]),rocks=useMemo(()=>Array.from({length:30},(_,i)=>({position:[i<18?-39+i*4.8:-39,-4.8+(i%3)*.3,i<18?-34:-28+(i-18)*5.8],scale:[3.2+Math.sin(i)*.7,3.1+(i%3),2.6+Math.cos(i)*.6],seed:i+3,waterLevel:-7,moss:i%4===0})).filter(r=>r.position[2]>-14||r.position[0]+r.scale[0]<VERANDA_INLET[0]||r.position[0]-r.scale[0]>STUDY_INLET[1]),[]),hills=useRef(),m= natureMood(time,weather,season),night=m.evening
 useLayoutEffect(()=>{
  const o=new THREE.Object3D()
  for(let i=0;i<6;i++){o.position.set(130+i*8,-7,14+i*13);o.scale.set(20,16+(i%3)*6,25);o.rotation.set(0,i*.7,0);o.updateMatrix();hills.current.setMatrixAt(i,o.matrix)}
  for(const r of [hills]){r.current.instanceMatrix.needsUpdate=true;r.current.computeBoundingSphere()}
 },[weather,time])
 return <group><TerrainContinuity time={time} weather={weather}/><ForestBanks weather={weather}/><Meadow time={time} weather={weather}/>
 <CoastTerrain weather={weather}/><CafeWindowGarden weather={weather}/><ForestTrees positions={trees} weather={weather}/>
 <instancedMesh ref={hills} castShadow receiveShadow args={[null,null,6]}><sphereGeometry args={[1,16,10]}/><meshStandardMaterial color={m.far} roughness={1}/></instancedMesh>
 <NaturalRocks rocks={rocks}/>
 <StaticBatch revision={season+weather}>
 <B p={[16.7,-5.65,11.8]} s={[19,.3,10.3]} c={groundColor(season,weather)}/>
 <B p={[20,-5.68,31]} s={[29,.36,34]} c={groundColor(season,weather)}/>
 <B p={[42,-5.7,22]} s={[46,.5,64]} c={groundColor(season,weather)}/>
 <B p={[0,-.6,49]} s={[74,.5,28]} c={groundColor(season,weather)}/>
 {/* Exposed stone plinth ties the lower forest rooms to the east wing. */}
 <B p={[16.7,-5.7,-.2]} s={[19.1,.7,14.1]} c="#747969"/>
 <B p={[7.0,-2.7,2]} s={[.5,5,9]} c="#82816c"/>
 </StaticBatch>
 <SeaWater position={[-15.9,-7,-25.6]} size={[18.2,33]} time={time} weather={weather}/>
 <SeaWater position={[.425,-7,-32.575]} size={[14.75,5.85]} time={time} weather={weather}/>
 <SeaWater position={[0,-7,-88]} size={[200,105]} time={time} weather={weather}/>
 <SeaWater position={[-83,-7,-12]} size={[90,88]} time={time} weather={weather}/>
 <mesh position={[25,-5.38,17]} rotation={[-Math.PI/2,0,0]} scale={[1.5,1,1]}><circleGeometry args={[6,48]}/><meshPhysicalMaterial color={night?'#284a43':'#527f71'} metalness={.45} roughness={.18} clearcoat={1}/></mesh>
 </group>
}
