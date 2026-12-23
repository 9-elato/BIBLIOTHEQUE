import {seasonProfile,hasSnowCover} from './seasonPalette.js'
import React,{useId} from 'react'
import MapIllustration,{MapLandscape,CoveredRoof} from './MapIllustration.jsx'
import {wallSegments} from './worldMapLayout.js'
import {STAIRS} from './navigation.js'
import {GARDEN_BATHS} from './forestSpaLayout.js'
import {SPRING_POOL} from './basementLayout.js'
import {mapMiniGames} from './mapMiniGames.js'

import {floorNames} from './worldMapLayout.js'
const lines={'그랜드부다페스트 호텔 파티세리':['그랜드부다페스트','호텔 파티세리'],'센과 치히로의 행방불명 온천':['센과 치히로의','행방불명 온천'],'찰리와 초콜릿 공장':['찰리와','초콜릿 공장'],'기묘한 식물 정원':['기묘한 식물','정원'],'파충류 정원':['파충류','정원'],'바다 선착장':['바다','선착장'],'북쪽 복도':['북쪽','복도'],'작은 지붕 쉼터':['작은 지붕','쉼터'],'아트 갤러리':['아트','갤','러','리'],'중층 갤러리':['중층','갤러리']}
const rectProps=([l,r,t,b])=>({x:l,y:t,width:r-l,height:b-t})
export const currentMapRoom=(r,zone)=>(r.id==='cafe'&&(zone==='북카페'||zone.startsWith('BOOk')))||zone===r.name||(r.id==='estate'&&zone==='저택 정원')
export const mapDestination=room=>room.id||(['개인 작업실','향과 차의 방'].includes(room.name)?'corridor':null)

export function MiniGameSymbol(){return <><rect x="-1.35" y="-1.35" width="2.7" height="2.7" rx=".65" className="map-game-die"/>{[[-.65,-.65],[.65,-.65],[0,0],[-.65,.65],[.65,.65]].map(([x,y],i)=><circle key={i} cx={x} cy={y} r=".19" className="map-game-pip"/>)}</>}

function Door({door,unit}){
 const {from:[x,y],to:[tx,ty],type,side}=door,w=Math.hypot(tx-x,ty-y),angle=Math.atan2(ty-y,tx-x)*180/Math.PI,h=w/2,sweep=side>0?1:0
 return <g className={'plan-opening '+type} transform={`translate(${x} ${y}) rotate(${angle})`}>
  <path d={`M0 0H${w}`} className="plan-opening-gap" style={{strokeWidth:unit*.95}}/>
  <path d={`M0 ${-unit*.48}v${unit*.96}M${w} ${-unit*.48}v${unit*.96}`} className="plan-jamb"/>
  {type==='swing'&&<><path d={`M${w} 0A${w} ${w} 0 0 ${sweep} 0 ${side*w}`} className="plan-door-arc"/><path d={`M0 0V${side*w}`} className="plan-door-leaf"/></>}
  {type==='double'&&<><path d={`M${h} 0A${h} ${h} 0 0 ${sweep} 0 ${side*h}M${h} 0A${h} ${h} 0 0 ${1-sweep} ${w} ${side*h}`} className="plan-door-arc"/><path d={`M0 0V${side*h}M${w} 0V${side*h}`} className="plan-door-leaf"/></>}
 </g>
}

function PlanWindow({window,unit}){
 const {from:[x,y],to:[tx,ty]}=window,w=Math.hypot(tx-x,ty-y),angle=Math.atan2(ty-y,tx-x)*180/Math.PI
 return <g className="plan-window" transform={`translate(${x} ${y}) rotate(${angle})`}>
  <rect x="0" y={-unit*.32} width={w} height={unit*.64}/>
  <path d={`M0 0H${w}M${w/2} ${-unit*.32}v${unit*.64}`}/>
 </g>
}

function StairTreads({stair}){
 const [x,,y]=stair.from,[tx,,ty]=stair.to,horizontal=x!==tx,half=stair.width/2
 return <g className="plan-stair">
  <rect {...rectProps(horizontal?[Math.min(x,tx),Math.max(x,tx),y-half,y+half]:[x-half,x+half,Math.min(y,ty),Math.max(y,ty)])}/>
  {Array.from({length:12},(_,i)=>{const px=x+(tx-x)*i/11,py=y+(ty-y)*i/11;return <line key={i} x1={px-(horizontal?0:half)} y1={py-(horizontal?half:0)} x2={px+(horizontal?0:half)} y2={py+(horizontal?half:0)}/>})}
  <path d={`M${x} ${y}L${tx} ${ty}`} className="plan-up"/>
 </g>
}

function labelSize(room,floor){
 if(floor===1&&['medusa','ancient','grandGlass'].includes(room.id))return 1.83
 if(floor===1&&['peculiar','reptile','herbarium','salonGlass','fossilRoom'].includes(room.id))return 1.43
 if(room.key){
  if(floor===2)return room.name.length>12?.68:.82
  if(floor===4)return 1.14
  if(floor===1)return 1.29
  if(floor===5)return 1.26
  return room.space[1]-room.space[0]<20?2.04:2.68
 }
 if(room.name==='비밀 통로')return 1.62
 if(room.id==='terrace')return 1.06
 if(room.id==='jetty')return 2.1
 if(room.id==='station')return 2.08
 if(floor===4)return room.id==='candy-shop'?.84:room.id==='leaky-cauldron'?1.05:.95
 if(floor===0)return room.name==='향과 차의 방'?1.8:['북쪽 복도','현관'].includes(room.name)?2.15:2.7
 if(floor===1)return ['mezzanine','grandStair','paintings'].includes(room.id)?.85:1.25
 if(floor===5)return room.id==='belvedere'?.92:1.3
 if(floor===2)return room.name==='작은 지붕 쉼터'?.53:room.kind==='covered'?.7:.86
 return room.id?.startsWith('spa-')&&room.space[1]-room.space[0]<6?.6:room.id==='springcourt'?.63:.9
}

export default function FloorPlan({plan,floor,zone='',onTravel,onClue,stackLayout,zoom=1,season='none',weather='sunny'}){
 const profile=seasonProfile(season),snow=hasSnowCover(season,weather),prefix=useId(),[left,right,north,south]=plan.bounds,unit=(right-left)/100
 const games=mapMiniGames(plan,stackLayout)
 const walls=wallSegments(plan.rooms).map(([[x,y],[tx,ty]])=>`M${x} ${y}L${tx} ${ty}`).join('')
 const stairs=plan.stairs||STAIRS.filter(s=>s.id!=='cafe'&&(floor===3?s.id==='basement':floor===2?s.id.startsWith('attic'):s.id!=='basement'))
 return <svg style={{width:`${zoom*100}%`,height:`${zoom*100}%`,'--map-unit':unit}} preserveAspectRatio="xMidYMid meet" className={`floor-drawing story-map floor-${floor} map-season-${season}${snow?' map-snow-cover':''}`} viewBox={`${left} ${north} ${right-left} ${south-north}`} role="group" aria-label={floorNames[floor]+' 공간 연결 안내도'}>
  <defs>
   <linearGradient id={prefix+'-grass'} x1="0" y1="0" x2="1" y2="1"><stop stopColor={snow?'#f0f5f2':profile.grass} stopOpacity=".56"/><stop offset=".55" stopColor={snow?'#e5eee9':profile.grass} stopOpacity=".72"/><stop offset="1" stopColor={snow?'#d8e4dd':profile.grass} stopOpacity=".86"/></linearGradient>
   <pattern id={prefix+'-boards'} width={unit*1.4} height={unit*1.4} patternUnits="userSpaceOnUse"><path d={`M0 ${unit*1.4}H${unit*1.4}`} stroke="#bba986" strokeWidth={unit*.035} opacity=".5"/></pattern>
   <filter id={prefix+'-paper'} x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency={.75/unit} numOctaves="3" seed="12" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter>
   <marker id={prefix+'-up'} markerWidth="4" markerHeight="4" refX="3" refY="2" orient="auto"><path d="M0 0L4 2L0 4Z" fill="#8c8265"/></marker>
   {plan.rooms.map((room,i)=><clipPath key={i} id={`${prefix}-room-${i}`}>{(room.id==='greenhouse'?plan.rooms.filter(r=>r.id==='greenhouse'):[room]).map((r,j)=><rect key={j} {...rectProps(r.space)}/>)}</clipPath>)}
  </defs>
  <rect {...rectProps(plan.bounds)} fill="#fcf6eb"/>
  <g aria-hidden="true" className="plan-decoration"><MapLandscape floor={floor} texture={prefix} season={season} weather={weather}/></g>
  {plan.rooms.map((room,i)=>{
   const destination=mapDestination(room),current=currentMapRoom(room,zone)
   const activate=()=>room.clue?onClue?.(room.name):onTravel?.(destination)
   const game=games.find(g=>g.roomName===room.name)
   const props=destination||room.clue?{role:'button',tabIndex:0,'aria-label':room.clue?room.name+' 단서':room.id?room.name+' 이동':room.name+' 입구 쪽 북쪽 복도로 이동','aria-description':game?'미니게임: '+game.title:undefined,'aria-current':current?'location':undefined,onClick:activate,onKeyDown:e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();activate()}}}:{}
   const cls=`plan-room ${room.kind}${current?' is-current':''}${room.clue?' has-clue':''}`
   return <React.Fragment key={i}>
    {room.hit&&<rect {...rectProps(room.space)} className={cls} onClick={activate}/>}
    <rect {...rectProps(room.hit||room.space)} rx={room.kind==='route'?unit*1.45:0} className={cls} {...props}/>
   </React.Fragment>
  })}
  <g className="plan-decoration" aria-hidden="true">
   {plan.rooms.filter(r=>r.kind==='deck').map((r,i)=><rect key={i} {...rectProps(r.space)} fill={`url(#${prefix}-boards)`}/>)}
   {plan.rooms.filter(r=>r.kind==='covered').map(r=><CoveredRoof key={r.name} room={r} unit={unit}/>)}
   {plan.rooms.map((room,i)=><g key={i} clipPath={`url(#${prefix}-room-${i})`}><MapIllustration room={room} stackLayout={stackLayout} season={season}/></g>)}
   <path d={walls} className="plan-wall-outline" style={{strokeWidth:unit*.76}}/>
   <path d={walls} className="plan-wall-core" style={{strokeWidth:unit*.43}}/>
   {floor===0&&plan.rooms.some(r=>r.id==='path')&&<path d="M32 88 Q43 76 29 76 C22 72 23 81 14 76" fill="none" stroke="#997849" strokeDasharray="1.2 1" strokeWidth=".48"/>}
   {plan.windows.map((window,i)=><PlanWindow key={i} window={window} unit={unit}/>)}
   {plan.doors.map((door,i)=><Door key={i} door={door} unit={unit}/>)}
   {floor===3&&<g className="map-spring-pool"><rect x={SPRING_POOL.x-SPRING_POOL.rx} y={SPRING_POOL.z-SPRING_POOL.rz} width={SPRING_POOL.rx*2} height={SPRING_POOL.rz*2} rx={unit*1.1} className="map-pool-rim"/><rect x={SPRING_POOL.x-SPRING_POOL.rx+unit*.6} y={SPRING_POOL.z-SPRING_POOL.rz+unit*.6} width={SPRING_POOL.rx*2-unit*1.2} height={SPRING_POOL.rz*2-unit*1.2} rx={unit*.8} className="map-pool"/>{[5,9,13].map(y=><path key={y} d={`M${SPRING_POOL.x-1.35} ${y}q.6-.35 1.2 0t1.2 0`} className="map-water-line"/>)}</g>}
   <g style={{'--plan-arrow':`url(#${prefix}-up)`}}>{stairs.map(stair=><StairTreads key={stair.id} stair={stair}/>)}</g>
   <rect {...rectProps(plan.bounds)} filter={`url(#${prefix}-paper)`} className="map-paper-grain"/>
   {plan.rooms.filter(r=>r.clue).map(r=>{
    const [l,right,t]=r.space,x=(l+right)/2
    return <path key={r.name} transform={`translate(${x} ${t+unit*1.36}) scale(${unit})`} d="M0-.79L.65 0L0 .79L-.65 0Z" stroke="#7a6545" fill="#fffbef" strokeWidth=".24"/>
   })}
   {plan.rooms.filter(r=>r.label).map(room=>{const size=labelSize(room,floor);return <text key={room.name+room.space.join(',')} x={room.label[0]} y={room.label[1]+(room.key?size*.41:0)} textAnchor="middle" className={currentMapRoom(room,zone)?'plan-label current':'plan-label'} style={{fontSize:size,strokeWidth:unit*.4}}>{lines[room.name]?.map((line,i)=><tspan key={line} x={room.label[0]} dy={i?size*1.3:0}>{line}</tspan>)||(floor===2?room.name.replace('마법사의 탑 · 연금술 작업실','탑 · 연금술 작업실'):room.name)}</text>})}
   {plan.rooms.filter(r=>r.label&&currentMapRoom(r,zone)).map(r=><g key={r.name+r.space.join(',')} transform={`translate(${r.space[0]+unit*1.5} ${r.space[2]+unit*1.5})`}><circle className="plan-current-marker" r={unit*.7}/><circle r={unit*1.1} fill="none" stroke="#6e8054" strokeWidth={unit*.12}/></g>)}
   <g className="plan-north" transform={`translate(${right-unit*4} ${north+unit*(floor===2?1.1:4.5)})`}><path d={`M0 0v${unit*3}m${-unit*.65} ${-unit*2.1}L0 0l${unit*.65} ${unit*.9}`}/><text y={unit*6} textAnchor="middle" style={{fontSize:unit*3.2}}>N</text></g>
  </g>
  {(floor===1||floor===5)&&<g transform={floor===1?'translate(6.7 -38.6)':'translate(25.8 -17.3) scale(.74)'} role="button" tabIndex={0} aria-label={floor===1?'온실 나선 계단 아래로 이동':'온실 나선 계단 위로 이동'} onClick={()=>onTravel?.(floor===1?'glassSpiral':'skyPlants')} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();onTravel?.(floor===1?'glassSpiral':'skyPlants')}}} style={{cursor:'pointer'}}>
   <circle r="2.93" fill="#f0e5cb" stroke="#78674e" strokeWidth=".15"/>
   {Array.from({length:15},(_,i)=><path key={i} d="M0 .86V2.94" transform={`rotate(${i*18-90})`} stroke="#7f715a" strokeWidth=".17"/>)}
   <circle r=".86" fill="#b99e6f"/>
  </g>}
  {floor===0&&zoom>=1.45&&[['seaLetter','유리병',-13,23.6],['seaBench','독서 벤치',-10.2,30.6]].map(([id,label,x,y])=>{
   const travel=()=>onTravel?.(id)
   return <g key={id} role="button" tabIndex={0} aria-label={'해변 '+label+' 이동'} style={{cursor:'pointer'}}
    onClick={travel} onKeyDown={e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();travel()}}}>
    <rect x={x-5} y={y-2.5} width="10" height="4.6" rx="1.65" fill="#fbf6e6" stroke="#a69371" strokeWidth=".17"/>
    <text x={x} y={y+.44} textAnchor="middle" className="plan-label" style={{fontSize:1.95,strokeWidth:.13}}>{label}</text>
   </g>
  })}
  {floor===3&&zoom>=1.45&&GARDEN_BATHS.map(b=>{
   const travel=()=>onTravel?.(b.seat.id)
   return <g key={b.id} role="button" tabIndex={0} aria-label={b.name+' 이동'} style={{cursor:'pointer'}}
    onClick={travel} onKeyDown={e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();travel()}}}>
    <rect x={b.x-b.rx-.26} y={b.z-b.rz-1} width={2*b.rx+.52} height={2*b.rz+1.24} fill="transparent"/>
    <text x={b.x} y={b.z-b.rz-.49} textAnchor="middle" className="plan-label" style={{fontSize:.74,strokeWidth:.1}}>{b.name.replace(' 온천','')}</text>
   </g>
  })}
  {games.map(game=><g key={game.id} className="map-game-marker" data-map-game={game.id} role="img" aria-label={`${game.roomName} 미니게임: ${game.title}`} transform={`translate(${game.point.join(' ')}) scale(${unit})`}><title>{`${game.title} · 미니게임`}</title><MiniGameSymbol/></g>)}
 </svg>
}
