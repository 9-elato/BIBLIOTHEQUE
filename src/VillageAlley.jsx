import {alleyZ} from './alleyPlacement.js'
import {TavernExterior} from './Tavern.jsx'
import React,{useContext,useMemo,useEffect,useLayoutEffect,useRef} from 'react'
import * as THREE from 'three'
import {SeasonContext} from './SeasonContext.js'
import {seasonProfile,hasSnowCover,groundColor} from './seasonPalette.js'
import {ALLEY_SHOPS,ALLEY_INTERIORS,ALLEY_BOUNDS,ALLEY_APPROACH,ALLEY_LANE,ALLEY_STREET_PROPS} from './villageLayout.js'
import {canReachEvent} from './interactionReach.js'
import StaticBatch from './StaticBatch.jsx'
import {Box,Ball,AlleyMaterials} from './AlleyPrimitives.jsx'
import AlleyFixtures from './AlleyFixtures.jsx'
import AlleyArchitecture from './AlleyArchitecture.jsx'
import AlleyShopSigns,{Sign} from './AlleySigns.jsx'
import {surfaceRelief} from './surfaceRelief.js'
import AlleyFacadeDetails from './AlleyFacadeDetails.jsx'
import {SeasonalShopDisplay} from './AlleyShopDetails.jsx'
import CandyFront from './CandyFront.jsx'
import {filmZone,isDark} from './filmAlley/places.js'
import FilmRoom from './filmAlley/Rooms.jsx'
import Street from './filmAlley/Street.jsx'
import AlleyInterior from './AlleyInterior.jsx'

function Gable({width,rise,position,color}){
 const shape=useMemo(()=>new THREE.Shape().moveTo(-width/2,0).lineTo(width/2,0).lineTo(0,rise).closePath(),[width,rise])
 return <mesh position={position} castShadow receiveShadow><shapeGeometry args={[shape]}/><meshStandardMaterial color={color} side={THREE.DoubleSide} roughness={.85}/></mesh>
}

function FlowerBox({season,width=1.5}){const p=seasonProfile(season);return <group><Box p={[0,0,0]} s={[width,.25,.34]} c="#7f6c4f"/>{Array.from({length:5},(_,i)=><group key={i} position={[(i-2)*width/5,.16,0]}><Ball p={[0,.12,0]} s={[.16,.2,.14]} c={p.leaf}/><Ball p={[.03,.29,0]} s={[.08,.06,.08]} c={p.flower}/></group>)}</group>}
function Lantern({position,evening=false}){return <group position={position}><Box p={[0,0,0]} s={[.22,.34,.22]} c="#ead6a0" glow={evening?'#ffc87f':undefined}/>{[-1,1].map(a=><Box key={a} p={[a*.13,0,0]} s={[.035,.42,.27]} c="#3c473d"/>)}{[-1,1].map(a=><Box key={a} p={[0,a*.2,0]} s={[.30,.05,.3]} c="#3c473d"/>)}</group>}
function Shop({shop:s,time,weather,season,onOpen,player}){
 if(s.kind==='candy')return <CandyFront player={player} shop={s} time={time} season={season} snow={hasSnowCover(season,weather)} onOpen={onOpen}/>
 if(s.kind==='pub')return <TavernExterior shop={s} time={time} weather={weather} season={season} onOpen={onOpen}/>
 const pub=s.kind==='pub',gap=pub?3:1.9,h=s.height,front=s.d/2,night=isDark(time),snow=hasSnowCover(season,weather),rise=1.1,roofAngle=Math.atan2(rise,s.w/2),open=e=>{e.stopPropagation();if(canReachEvent(e))onOpen('alley-'+s.id)}
 return <group name={'alley-shop-'+s.id} position={[s.x,0,s.z]} rotation={[0,s.turn,0]}>
 <StaticBatch revision={season+weather+time}>
  <Box p={[0,-.09,0]} s={[s.w,.18,s.d]} c={s.floor}/>
  {[-1,1].map(a=><Box key={'side'+a} p={[a*s.w/2,h/2,0]} s={[.22,h,s.d]} c={s.wall} finish="plaster"/>)}
  {(pub?[-1,1]:[1]).map(face=><group key={face}>
   {[-1,1].map(a=>{const width=(s.w-gap)/2,center=a*(s.w+gap)/4;return <group key={a}>
    <Box p={[center,.43,face*front]} s={[width,.86,.22]} c={s.trim}/>
    <Box p={[center,(h+2.8)/2,face*front]} s={[width,h-2.8,.22]} c={s.wall} finish="plaster"/>
    <mesh position={[center,1.82,face*front]}><boxGeometry args={[width-.24,1.92,.06]}/><meshPhysicalMaterial color="#cbd7c5" transparent opacity={.12} roughness={.2} depthWrite={false}/></mesh>
    {[-1,0,1].map(v=><Box key={v} p={[center+v*(width-.12)/2,1.82,face*front]} s={[.08,2.1,.16]} c={s.trim}/>)}
    <Box p={[center,.89,face*(front+.04)]} s={[width,.10,.33]} c="#ad966f"/>
    <Box p={[center,2.78,face*front]} s={[width,.1,.16]} c={s.trim}/>
   </group>})}
   <Box p={[0,(h+(pub?3.1:2.92))/2,face*front]} s={[gap,h-(pub?3.1:2.92),.22]} c={s.wall} finish="plaster"/>
   {[-1,1].map(a=><Box key={a} p={[a*(gap/2+.05),1.46,face*(front+.05)]} s={[.12,2.92,.32]} c={s.trim}/>)}
   {pub&&Array.from({length:13},(_,i)=>{const angle=i*Math.PI/12;return <Box key={i} p={[Math.cos(angle)*1.55,1.5+Math.sin(angle)*1.55,face*(front+.10)]} s={[.34,.25,.4]} rot={[0,0,angle-Math.PI/2]} c={i%2?'#9b6b52':'#b28463'}/>})}
  </group>)}
  {!pub&&<Box p={[0,h/2,-front]} s={[s.w,h,.22]} c={s.wall} finish="plaster"/>}
  {[-1,1].map(a=><Gable key={'gable'+a} width={s.w} rise={rise} position={[0,h,a*front]} color={s.wall}/>)}
  {[-1,1].map(a=><group key={'roof'+a}><Box p={[a*s.w/4,h+rise/2,0]} s={[Math.hypot(s.w/2,rise)+.4,.15,s.d+.7]} rot={[0,0,-a*roofAngle]} c={s.roof}/>{snow&&<Box p={[a*s.w/4,h+rise/2+.09,0]} s={[Math.hypot(s.w/2,rise)+.4,.04,s.d+.7]} rot={[0,0,-a*roofAngle]} c="#e6eeea"/>}</group>)}
  <Box p={[0,h+rise+.03,0]} s={[.20,.17,s.d+.75]} c={snow?'#edf1ec':s.trim}/>
  <group position={[-s.w*.3,.9,front+.28]}><FlowerBox season={season} width={1.2}/></group>
  <Lantern position={[gap/2+.38,2.15,front+.32]} evening={night}/>
  <AlleyArchitecture shop={s} snow={snow}/><AlleyFacadeDetails shop={s}/><AlleyFixtures shop={s} windowOnly/>
  {pub&&<><Box p={[-3,.43,front-.7]} s={[1.2,.86,.7]} c={s.trim}/><group position={[-3,.86,front-.7]}><SeasonalShopDisplay kind="pub"/></group></>}
 </StaticBatch>
 <pointLight position={[0,h-.95,-.6]} intensity={night?(time!=='night'?26:4):15} color={s.kind==='pottery'?'#fff1d9':'#ffe0b3'} distance={15} decay={2}/>
 <AlleyShopSigns shop={s} onClick={open}/>
 <Sign text="문 안쪽으로 걸어 들어오세요" sub="작은 문 너머, 더 넓은 공간" position={[0,2.75,front-.42]} width={gap-.12} height={.28} color={s.trim}/>
 {pub&&<><Sign text="작은 골목" sub="THROUGH THE BRICK ARCH" position={[0,3.55,-front+.18]} width={6.4} height={.66} color={s.trim}/><Sign text={s.name} sub="BACK TO THE LIBRARY" position={[0,3.55,-front-.18]} rotation={[0,Math.PI,0]} width={6.4} height={.66} color={s.trim}/></>}
 <mesh position={[0,1.25,front-.4]} onClick={open} userData={{noBatch:true,noCameraCollision:true}}><planeGeometry args={[gap,2.4]}/><meshBasicMaterial transparent opacity={0} side={THREE.DoubleSide} depthWrite={false}/></mesh>
 </group>
}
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
 if(film?.gate)return <AlleyMaterials.Provider value={materials}><FilmRoom film={film} open={onOpen} time={time}/></AlleyMaterials.Provider>
 return <AlleyMaterials.Provider value={materials}><group name="village-alley">
 {(activeZone==='작은 골목'||ALLEY_SHOPS.some(s=>s.name===activeZone))&&<><Street season={season} time={time} weather={weather}/><Cobblestones rect={[-13,-3,alleyZ(115),alleyZ(136)]} wet={weather==='rain'} snow={snow}/></>}
 <StaticBatch revision={season+weather+time}>
  <Box name="station-alley-path-bed" p={[(ALLEY_APPROACH[0]+ALLEY_APPROACH[1])/2,-.065,(ALLEY_APPROACH[2]+ALLEY_APPROACH[3])/2]} s={[ALLEY_APPROACH[1]-ALLEY_APPROACH[0],.13,ALLEY_APPROACH[3]-ALLEY_APPROACH[2]]} c={snow?'#e2e9df':'#a99f88'}/>
  <Box p={[(l+r)/2,-.27,(b+f)/2]} s={[r-l,.44,f-b]} c={groundColor(season,weather)}/>
  {[-13.2,-2.8].map(x=><Box key={x} p={[x,.045,alleyZ(92.5)]} s={[.25,.09,45]} c={snow?'#e2e9df':'#b9b098'}/>)}
  {ALLEY_STREET_PROPS.map(p=><group key={p.id} position={[p.x,0,p.z]}>
   {p.type==='lamp'?<><Box p={[0,1.7,0]} s={[.1,3.4,.1]} c="#455046"/><Lantern position={[0,3.42,0]} evening={night}/></>:p.type==='planter'?<group position={[0,.22,0]} rotation={[0,Math.PI/2,0]}><FlowerBox season={season} width={p.d}/></group>:<><Box p={[0,.52,0]} s={[.8,.14,2.1]} c="#937a55"/><Box p={[-.35,.88,0]} s={[.12,.65,2.1]} c="#937a55"/>{[-.8,.8].map(z=><Box key={z} p={[0,.25,z]} s={[.65,.5,.07]} c="#455046"/>)}{snow&&<Box p={[0,.61,0]} s={[.8,.04,2.1]} c="#edf1ed"/>}</>}
  </group>)}
  <Box p={[-14.4,1.25,34.5]} s={[.09,2.5,.09]} c="#6d634c"/>
 </StaticBatch>
 <Sign text="작은 골목 ↓" sub="북카페 · 공방 · 작은 가게들" position={[-14.4,2.25,34.45]} rotation={[0,Math.PI,0]} width={2.6} height={.8}/>
 <Cobblestones rect={ALLEY_APPROACH} wet={weather==='rain'} snow={snow}/><Cobblestones rect={ALLEY_LANE} wet={weather==='rain'} snow={snow}/>
 {ALLEY_SHOPS.map(s=><Shop player={player} key={s.id} shop={s} time={time} weather={weather} season={season} onOpen={onOpen}/>)}
 {ALLEY_INTERIORS.filter(s=>s.name===activeZone).map(s=><AlleyInterior player={player} key={s.id} shop={s} time={time} season={season} onOpen={onOpen}/>)}
 {night&&[-12.2,-3.8].map((x,i)=><pointLight key={x} position={[x,3,alleyZ(78+i*26)]} intensity={5} color="#ffd49b" distance={11} decay={2}/>)}
 </group></AlleyMaterials.Provider>
}
