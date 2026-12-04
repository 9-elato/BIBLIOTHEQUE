import React,{useMemo,useEffect,useContext} from 'react'
import {SeasonContext} from './SeasonContext.js'
import {groundColor,hasSnowCover} from './seasonPalette.js'
import * as THREE from 'three'
import {cutFloor} from './basementLayout.js'
import {coastPoint,VERANDA_INLET,STUDY_INLET} from './coastTerrainMath.js'
export default function CoastTerrain({weather}){
 const season=useContext(SeasonContext),snow=hasSnowCover(season,weather)
 const geometry=useMemo(()=>[false,true].map(west=>{
 const g=new THREE.PlaneGeometry(1,1,80,14),p=g.attributes.position,c=[]
 for(let i=0;i<p.count;i++){
 const along=west?-34+(p.getX(i)+.5)*68:-38+(p.getX(i)+.5)*158,t=p.getY(i)+.5
 p.setXYZ(i,...coastPoint(along,t,west))
 const color=new THREE.Color(snow&&t<.25?'#e3ebe7':t<.18?groundColor(season,weather):t<.63?'#9c9471':'#626e63');color.multiplyScalar(.94+.06*Math.sin(along*.6+t*11));c.push(color.r,color.g,color.b)
 }
 // Leave the veranda's view corridor entirely open to the shared sea.
 if(!west){const kept=[],idx=g.index.array;for(let i=0;i<idx.length;i+=3){const xs=[p.getX(idx[i]),p.getX(idx[i+1]),p.getX(idx[i+2])];if(Math.max(...xs)<=VERANDA_INLET[0]||Math.min(...xs)>=STUDY_INLET[1])kept.push(idx[i],idx[i+1],idx[i+2])}g.setIndex(kept)}
 g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.computeVertexNormals();return g
 }),[weather,season,snow])
 useEffect(()=>()=>geometry.forEach(g=>g.dispose()),[geometry])
 return <group>{cutFloor([-38,120,-34,-18],VERANDA_INLET).flatMap(r=>cutFloor(r,STUDY_INLET)).map(([l,r,b,f],i)=><mesh key={'bank'+i} position={[(l+r)/2,-.07,(b+f)/2]} rotation={[-Math.PI/2,0,0]} receiveShadow><planeGeometry args={[r-l,f-b]}/><meshStandardMaterial color={groundColor(season,weather)} roughness={1}/></mesh>)}{geometry.map((g,i)=><mesh key={i} geometry={g} receiveShadow><meshStandardMaterial vertexColors side={THREE.DoubleSide} roughness={.91}/></mesh>)}</group>
}
