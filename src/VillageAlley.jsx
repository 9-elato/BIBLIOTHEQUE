import {STATION} from './transportLayout.js'
import {alleyZ} from './alleyPlacement.js'
import {TavernExterior} from './Tavern.jsx'
import React,{useContext,useMemo,useEffect,useLayoutEffect,useRef} from 'react'
import * as THREE from 'three'
import {SeasonContext} from './SeasonContext.js'
import {seasonProfile,hasSnowCover,groundColor} from './seasonPalette.js'
import {ALLEY_SHOPS,ALLEY_INTERIORS,ALLEY_BOUNDS,ALLEY_APPROACH,ALLEY_LANE,ALLEY_STREET_PROPS} from './villageLayout.js'
import StaticBatch from './StaticBatch.jsx'
import {Box,Ball,AlleyMaterials} from './AlleyPrimitives.jsx'
import {Sign} from './AlleySigns.jsx'
import {surfaceRelief} from './surfaceRelief.js'
import CandyFront from './CandyFront.jsx'
import {filmZone,isDark} from './filmAlley/places.js'
import FilmRoom from './filmAlley/Rooms.jsx'
import Street from './filmAlley/Street.jsx'
import AlleyInterior from './AlleyInterior.jsx'

function FlowerBox({season,width=1.5}){const p=seasonProfile(season);return <group><Box p={[0,0,0]} s={[width,.25,.34]} c="#7f6c4f"/>{Array.from({length:5},(_,i)=><group key={i} position={[(i-2)*width/5,.16,0]}><Ball p={[0,.12,0]} s={[.16,.2,.14]} c={p.leaf}/><Ball p={[.03,.29,0]} s={[.08,.06,.08]} c={p.flower}/></group>)}</group>}
function Lantern({position,evening=false}){return <group position={position}><Box p={[0,0,0]} s={[.22,.34,.22]} c="#ead6a0" glow={evening?'#ffc87f':undefined}/>{[-1,1].map(a=><Box key={a} p={[a*.13,0,0]} s={[.035,.42,.27]} c="#3c473d"/>)}{[-1,1].map(a=><Box key={a} p={[0,a*.2,0]} s={[.30,.05,.3]} c="#3c473d"/>)}</group>}
function Shop({shop:s,time,weather,season,onOpen,player}){
 if(s.kind==='candy')return <CandyFront player={player} shop={s} time={time} season={season} snow={hasSnowCover(season,weather)} onOpen={onOpen}/>
 if(s.kind==='pub')return <TavernExterior shop={s} time={time} weather={weather} season={season} onOpen={onOpen}/>
}
// Continue the paved surface from the open edge, without drawing a second
// floor through the station's boarding and parking markings.
const [west,east,start,end]=ALLEY_APPROACH
const approachPaving=[[west,STATION.rect[0],start,STATION.rect[3]],[west,east,STATION.rect[3],end]]
function Cobblestones({rect,wet,snow}){
 const ref=useRef(),[l,r,b,f]=rect,cols=Math.floor((r-l)/.6),rows=Math.floor((f-b)/.48),count=cols*rows
 useLayoutEffect(()=>{const o=new THREE.Object3D(),c=new THREE.Color();for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){const i=row*cols+col;o.position.set(l+.3+col*.6+(row%2?.10:0),-.012,b+.24+row*.48);o.scale.set(.565,.036,.445);o.updateMatrix();ref.current.setMatrixAt(i,o.matrix);c.set(snow&&col%9===0?'#e4e9df':wet?'#8b9894':'#b4ab94').multiplyScalar(.9+(i%7)*.025);ref.current.setColorAt(i,c)}ref.current.instanceMatrix.needsUpdate=true;ref.current.instanceColor.needsUpdate=true;ref.current.computeBoundingSphere()},[l,r,b,f,cols,rows,wet,snow])
 return <instancedMesh name="alley-cobblestones" ref={ref} args={[null,null,count]} receiveShadow userData={{noBatch:true,noCameraCollision:true}}><boxGeometry args={[1,1,1]}/><meshStandardMaterial roughness={wet?.28:.93}/></instancedMesh>
}
export default function VillageAlley({time,weather,onOpen,activeZone,player}){
 const materials=useMemo(()=>({wood:surfaceRelief('wood'),plaster:surfaceRelief('stone'),fabric:surfaceRelief('fabric')}),[])
 useEffect(()=>()=>Object.values(materials).forEach(m=>m.dispose()),[materials])
 const season=useContext(SeasonContext),night=isDark(time),snow=hasSnowCover(season,weather),[l,r,b,f]=ALLEY_BOUNDS
 const film=filmZone(activeZone)
 if(film?.id==='bonbon'){
  const shop=ALLEY_INTERIORS.find(s=>s.id===film.shop)
  return <AlleyMaterials.Provider value={materials}><AlleyInterior shop={shop} player={player} time={time} season={season} onOpen={onOpen}/></AlleyMaterials.Provider>
 }
 if(film?.gate)return <AlleyMaterials.Provider value={materials}><FilmRoom film={film} open={onOpen} time={time} player={player}/></AlleyMaterials.Provider>
 return <AlleyMaterials.Provider value={materials}><group name="village-alley">
 {(activeZone==='작은 골목'||ALLEY_SHOPS.some(s=>s.name===activeZone))&&<><Street season={season} time={time} weather={weather}/><Cobblestones rect={[-13,-3,alleyZ(115),alleyZ(136)]} wet={weather==='rain'} snow={snow}/></>}
 <StaticBatch revision={season+weather+time}>
  {approachPaving.map(([a,b,c,d])=><Box key={c} name="station-alley-path-bed" p={[(a+b)/2,-.065,(c+d)/2]} s={[b-a,.13,d-c]} c={snow?'#e2e9df':'#a99f88'}/>)}
  <Box p={[(l+r)/2,-.27,(b+f)/2]} s={[r-l,.44,f-b]} c={groundColor(season,weather)}/>
  {[-13.2,-2.8].map(x=><Box key={x} p={[x,.045,alleyZ(92.5)]} s={[.25,.09,45]} c={snow?'#e2e9df':'#b9b098'}/>)}
  {ALLEY_STREET_PROPS.map(p=><group key={p.id} position={[p.x,0,p.z]}>
   {p.type==='lamp'?<><Box p={[0,1.7,0]} s={[.1,3.4,.1]} c="#455046"/><Lantern position={[0,3.42,0]} evening={night}/></>:p.type==='planter'?<group position={[0,.22,0]} rotation={[0,Math.PI/2,0]}><FlowerBox season={season} width={p.d}/></group>:<><Box p={[0,.52,0]} s={[.8,.14,2.1]} c="#937a55"/><Box p={[-.35,.88,0]} s={[.12,.65,2.1]} c="#937a55"/>{[-.8,.8].map(z=><Box key={z} p={[0,.25,z]} s={[.65,.5,.07]} c="#455046"/>)}{snow&&<Box p={[0,.61,0]} s={[.8,.04,2.1]} c="#edf1ed"/>}</>}
  </group>)}
  <Box p={[-14.4,1.25,34.5]} s={[.09,2.5,.09]} c="#6d634c"/>
 </StaticBatch>
 <Sign text="작은 골목 ↓" sub="북카페 · 찰리와 초콜릿 공장 · 영화 골목" position={[-14.4,2.25,34.45]} rotation={[0,Math.PI,0]} width={2.6} height={.8}/>
 {approachPaving.map(rect=><Cobblestones key={rect[2]} rect={rect} wet={weather==='rain'} snow={snow}/>)}<Cobblestones rect={ALLEY_LANE} wet={weather==='rain'} snow={snow}/>
 {ALLEY_SHOPS.map(s=><Shop player={player} key={s.id} shop={s} time={time} weather={weather} season={season} onOpen={onOpen}/>)}
 {ALLEY_INTERIORS.filter(s=>s.name===activeZone).map(s=><AlleyInterior player={player} key={s.id} shop={s} time={time} season={season} onOpen={onOpen}/>)}
 {night&&[-12.2,-3.8].map((x,i)=><pointLight key={x} position={[x,3,alleyZ(78+i*26)]} intensity={5} color="#ffd49b" distance={11} decay={2}/>)}
 </group></AlleyMaterials.Provider>
}
