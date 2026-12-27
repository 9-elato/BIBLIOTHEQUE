import {groundColor} from './seasonPalette.js'
import {meadowGeometry} from './meadowGeometry.js'
import {SeasonContext} from './SeasonContext.js'
import GrassField from './GrassField'
import React,{useContext,useMemo,useEffect} from 'react'
import * as THREE from 'three'
import {meadowHeight} from './meadowLayout'
import {onAlleyGround} from './villageLayout.js'
import {onStationGround} from './transportLayout.js'
const plantedGround=(x,z)=>onAlleyGround(x,z)||onStationGround(x,z,.4)
export default function Meadow({time,weather,flying}){
 const season=useContext(SeasonContext)
 const night=time==='evening'
 const ground=useMemo(()=>meadowGeometry(groundColor(season,weather)),[season,weather])
 const turf=useMemo(()=>{if(flying)return null;const canvas=document.createElement('canvas');canvas.width=canvas.height=256;const ctx=canvas.getContext('2d');ctx.fillStyle='#b7c996';ctx.fillRect(0,0,256,256);for(let i=0;i<9000;i++){const x=(i*.61803398875%1)*256,y=(i*.41421356237%1)*256;ctx.strokeStyle=i%3?'#a6bd83':'#d1dba9';ctx.lineWidth=.6;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+1.5,y-2-i%4);ctx.stroke()}const map=new THREE.CanvasTexture(canvas);map.wrapS=map.wrapT=THREE.RepeatWrapping;map.repeat.set(72,70);map.colorSpace=THREE.SRGBColorSpace;return map},[flying])
 useEffect(()=>()=>turf?.dispose(),[turf])
 useEffect(()=>()=>ground.dispose(),[ground])
 return <group><mesh geometry={ground} castShadow receiveShadow>{flying?<meshLambertMaterial vertexColors emissive={groundColor(season,weather)} emissiveIntensity={night?.085:.14}/>:<meshStandardMaterial vertexColors map={turf} roughness={.94}/>}</mesh><GrassField bounds={[-48,48,33,112]} height={meadowHeight} exclude={plantedGround} weather={weather}/></group>
}
