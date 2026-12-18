import {seasonProfile,autumnTreeColor} from './seasonPalette.js'
import React from 'react'
import {roomFurniture,furnitureTransform} from './mapFurniture.js'
import {gardenPaths,groves} from './spaGardenPlan.js'
import {GARDEN_BENCHES,GARDEN_BEDS,GARDEN_TREES} from './gardenLayout.js'

const bookColors=['#899675','#c2ac7d','#a48b77','#d7cba9']
const box=(w,d,props={})=><rect x={-w/2} y={-d/2} width={w} height={d} {...props}/>

export function Furniture({item:f}){
 const {type,w,d}=f
 let drawing
 if(type==='sofa'||type==='chair'){
  const seats=f.seats||1,pad=w*.72/seats
  drawing=<>{box(w,d,{rx:Math.min(w,d)*.12,className:'map-upholstery'})}{box(w*.86,d*.7,{rx:d*.08,className:'map-seat'})}<rect x={-w*.45} y={-d*.44} width={w*.9} height={d*.19} rx={d*.05} className="map-upholstery"/>{Array.from({length:seats},(_,i)=><rect key={i} x={-w*.36+i*pad+.025} y={-d*.2} width={Math.max(.03,pad-.05)} height={d*.49} rx={d*.06} className="map-seat"/>)}</>
 }else if(type==='shelf'){
  const vertical=d>w,a=vertical?d:w,b=vertical?w:d,count=Math.min(28,Math.max(3,Math.round(a/.26)))
  drawing=<g transform={vertical?'rotate(90)':undefined}>{box(a,b,{className:'map-wood'})}{Array.from({length:count},(_,i)=><rect key={i} x={-a*.46+i*a*.92/count} y={-b*.32} width={a*.77/count} height={b*.64} fill={bookColors[i%4]} stroke="none"/>)}<path d={`M${-a*.47} ${b*.36}H${a*.47}`}/></g>
 }else if(type==='drawers')drawing=<>{box(w,d,{className:'map-wood'})}{Array.from({length:6},(_,i)=><g key={i}><rect x={-w*.48+i*w*.16} y={-d*.38} width={w*.145} height={d*.76} className="map-tabletop"/><path d={`M${-w*.44+i*w*.16} ${d*.14}h${w*.06}`}/></g>)}</>
 else if(type==='wheel'||type==='stool')drawing=<><circle r={Math.min(w,d)*.45} className={type==='wheel'?'map-stone':'map-wood'}/><circle r={Math.min(w,d)*(type==='wheel'?.17:.34)} className={type==='wheel'?'map-pot':'map-seat'}/>{type==='wheel'&&<rect x={-w*.14} y={d*.28} width={w*.28} height={d*.18} className="map-stone"/>}</>
 else if(type==='machine')drawing=<>{box(w,d,{className:'map-wood'})}<path d={`M${-w*.27} 0V${-d*.32}H${w*.27}V0`} className="map-brass"/>{[-1,1].map(a=><circle key={a} cx={a*w*.27} r={d*.3} className="map-cup"/>)}{box(w*.16,d*.5,{className:'map-brass'})}</>
 else if(type==='oven'||type==='kiln')drawing=<>{box(w,d,{rx:Math.min(w,d)*.1,className:'map-stone'})}{box(w*.65,d*.62,{rx:Math.min(w,d)*.1,fill:type==='kiln'?'#777a73':'#bd9a68'})}<path d={`M${-w*.22} ${d*.28}H${w*.22}`} className="map-brass"/></>
 else if(type==='rug')drawing=<>{box(w,d,{rx:Math.min(w,d)*.22,className:'map-rug'})}{box(w*.87,d*.82,{rx:Math.min(w,d)*.17,fill:'none',className:'map-rug-border'})}</>
 else if(type==='cushion')drawing=<>{box(w,d,{rx:Math.min(w,d)*.22,className:'map-seat'})}<path d={`M${-w*.3} ${-d*.3}l${w*.6} ${d*.6}m${-w*.6} 0l${w*.6} ${-d*.6}`} opacity=".3"/></>
 else if(type==='round')drawing=<><circle r={w/2} className="map-wood"/><circle r={w*.4} className="map-tabletop"/><circle r={w*.12} className="map-pot"/></>
 else if(['table','desk','counter','display','record'].includes(type)){
  drawing=<>{box(w,d,{rx:Math.min(w,d)*.08,className:type==='display'?'map-display':'map-wood'})}{box(w*.86,d*.76,{rx:Math.min(w,d)*.05,className:'map-tabletop'})}{type==='desk'?<><rect x={-w*.16} y={-d*.2} width={w*.25} height={d*.4} className="map-paper"/><path d={`M${-w*.035} ${-d*.2}v${d*.4}`}/><circle cx={w*.33} cy={-d*.18} r={Math.min(w,d)*.12} className="map-brass"/></>:type==='record'?<circle r={Math.min(w,d)*.32} fill="#797964"/>:Array.from({length:type==='display'?4:type==='counter'?3:1},(_,i)=><circle key={i} cx={w*(i-(type==='display'?1.5:type==='counter'?1:0))*.22} cy="0" r={Math.min(w,d)*.15} className="map-cup"/>)}</>
 }else if(type==='fireplace')drawing=<>{box(w,d,{className:'map-stone'})}{box(w*.65,d*.62,{fill:'#8e7c60'})}<path d={`M${-w*.18} ${d*.22}Q${-w*.32} 0 0 ${-d*.3}Q${-w*.04} 0 ${w*.12} ${-d*.14}Q${w*.35} ${d*.12} ${w*.18} ${d*.22}Z`} fill="#dcb56c" stroke="none"/></>
 else if(type==='statue')drawing=<><circle className="map-stone" r={w*.49}/><ellipse rx={w*.31} ry={w*.135} className="map-brass"/><circle cy={-w*.09} r={w*.164} className="map-linen"/></>
 else if(type==='habitat')drawing=<>{box(w,d,{rx:.48,fill:'#c8d4af',stroke:'#94a47d'})}<ellipse cx={.18*w} cy={-.17*d} rx={w*.19} ry={d*.16} className="map-pool"/>{[-1,1].map(k=><circle key={k} cx={k*w*.35} cy={k*d*.33} r={.64} fill="#94a47d"/>)}</>
 else if(type==='plant'||type==='planter')drawing=<><circle r={Math.min(w,d)*.4} className="map-pot"/>{Array.from({length:6},(_,i)=><ellipse key={i} cx={w*.18} cy="0" rx={w*.27} ry={d*.12} transform={`rotate(${i*60})`} className={type==='planter'?'map-herb':'map-leaf'}/>)}<circle r={Math.min(w,d)*.1} fill="#859263" stroke="none"/></>
 else if(type==='pond'&&f.outline){
  const points=f.outline.map(p=>p.join(',')).join(' ')
  drawing=<><polygon points={points} className="map-pool-rim" transform="scale(1.11)"/><polygon points={points} className="map-pool" style={{fill:f.tint}}/></>
 }
 else if(type==='fountain'||type==='pond')drawing=<><ellipse rx={w/2} ry={d/2} className="map-pool-rim"/><ellipse rx={w*.4} ry={d*.4} className="map-pool" style={f.tint?{fill:f.tint}:undefined}/>{type==='fountain'&&<><circle r={w*.18} className="map-stone"/><circle r={w*.065} className="map-pool"/></>}</>
 else if(type==='bed')drawing=<>{box(w,d,{rx:.13,className:'map-wood'})}{box(w*.9,d*.91,{rx:.16,className:'map-linen'})}<rect x={-w*.42} y={-d*.42} width={w*.27} height={d*.37} rx=".13" className="map-seat"/><rect x={-w*.42} y={d*.05} width={w*.27} height={d*.37} rx=".13" className="map-seat"/><path d={`M${w*.22} ${-d*.44}v${d*.88}`} className="map-blanket"/></>
 else if(type==='screen')drawing=<>{box(w,d,{fill:'#8a938b'})}<path d={`M${-w} ${-d/2}h${w*2}M${-w} ${d/2}h${w*2}`}/></>
 else if(type==='telescope')drawing=<><path d={`M0 0L${-w*.5} ${d*.4}M0 0L${w*.5} ${d*.4}M0 0V${-d*.45}`}/><rect x={-w*.18} y={-d*.6} width={w*.36} height={d*.85} rx=".05" transform="rotate(35)" className="map-brass"/><circle r={w*.13} className="map-stone"/></>
 else if(type==='curve'){
  const radius=w/2,a=-110*Math.PI/180,b=110*Math.PI/180,path=`M${radius*Math.cos(a)} ${radius*Math.sin(a)}A${radius} ${radius} 0 1 1 ${radius*Math.cos(b)} ${radius*Math.sin(b)}`
  drawing=<><path d={path} className="map-curve-outline"/><path d={path} className="map-curve-cushion"/>{[-90,-45,0,45,90].map(deg=>{const t=deg*Math.PI/180;return <path key={deg} d={`M${(radius-.42)*Math.cos(t)} ${(radius-.42)*Math.sin(t)}L${(radius+.42)*Math.cos(t)} ${(radius+.42)*Math.sin(t)}`}/>})}</>
 }
 return <g data-map-fixture={f.id} className={'map-fixture map-fixture-'+type} transform={`translate(${f.x} ${f.z}) rotate(${-(f.turn||0)*180/Math.PI})`}>{drawing}</g>
}

export default function MapIllustration({room,stackLayout,season}){
 const source=roomFurniture(room,stackLayout)
 return source&&<g className="map-art" transform={furnitureTransform(room,source)}>
  {room.id==='spa-garden'&&<>
   {gardenPaths.map((path,i)=><polyline key={i} points={path.map(p=>p.join(',')).join(' ')} stroke="#ccbda2" fill="none" strokeWidth=".53" strokeLinecap="round" strokeLinejoin="round" opacity=".58"/>)}
   {groves.map(([x,z,r],i)=><PlanTree key={i} x={x} y={z+.29} size={r*.39} season={season}/>)}
  </>}
  {source.items.map(f=><Furniture key={f.id} item={f}/>)}
 </g>
}

export function PlanTree({x,y,size=1,season='none'}){return <g transform={`translate(${x} ${y}) scale(${size})`} className="map-tree"><ellipse cy=".7" rx="1.7" ry=".43" fill="#899568" opacity=".15"/><path d="M-.17.8.02-1.9M0-.2l-1-1.2M.04-.7l1.1-1.3" fill="none" stroke="#8c865b" strokeWidth=".14"/><path d="M-1.8-1.2C-2.7-1.9-2-2.7-1.3-2.8C-1.5-3.7-.4-4 .2-3.5C1-4.1 2-3.3 1.7-2.6C2.6-2.1 2.1-1 1.3-1C.4-.2-.7-.6-1.2-1Z" fill={season==='spring'?'#eab5c9':season==='autumn'?autumnTreeColor(x%3-1):season==='winter'?'#b9cabe':seasonProfile(season).leaf} opacity={season==='winter'&&x%2===0?0:.85}/><path d="M-1.6-2.2Q-.6-3.5.6-2.7T1.5-1.5" fill="none" stroke="#aeba80" strokeWidth=".45" opacity=".4"/></g>}

export function MapLandscape({floor,texture,season,weather}){
 if(floor===5)return <g className="plan-landscape">
  <path d="M-7 15Q-5 11 5 13T21 16L25 4Q29 1 33 6T44 15L43 24Q42 28 35 27L-3 27Q-8 26-7 15Z" fill={`url(#${texture}-grass)`} opacity=".46"/>
  {[[-6,12],[6,10.6],[14.6,11.4],[28,7],[39.5,10.6],[43.1,23]].map(([x,y],i)=><PlanTree key={i} x={x} y={y} size={.62} season={season}/>)}
 </g>
 if(floor===4)return <g className="plan-landscape"><rect x="-38" y="58" width="45" height="59" rx="5" fill={`url(#${texture}-grass)`}/><path d="M-9 55V115M-13 82.25H-16" stroke="#ede1ca" strokeWidth="6" fill="none"/>{[[-36,70],[-32,111],[6,72],[6,83],[6,94],[6,105]].map(([x,y],i)=><PlanTree key={i} x={x} y={y} size={.65} season={season}/>)}</g>
 if(floor===0)return <g className="plan-landscape">
  <path d="M27 7C39 10 47 3 57 3S74 7 85 5C98 3 98 15 96 23S101 37 96 45L97 70C96 77 96 88 94 97S86 108 73 109C57 113 41 110 29 109S4 109 3 98C0 88 4 82 3 74S1 55 3 46C4 37 8 32 12 23S20 11 27 7Z" fill={`url(#${texture}-grass)`}/>
  <path d="M-17 7Q-15 1-6 2T31 2Q41 6 46 3L48 10H28V26H22V34L9 36Q4 38 3 44Q-9 46-15 34Q-20 31-17 7" fill="#acd0ce"/>
  <path d="M-16 24C-12 18-4 19 0 23S3 30-1 32S-17 34-16 24" fill="#ead7ad" stroke="#fcf3de" strokeWidth=".77"/>
  <path d="M-14 22Q-9 18-4 20T3 25M-15 33Q-5 36 1 33" fill="none" stroke="#f2ffff" strokeWidth=".4"/>
  <g fill="none" stroke="#fffaf0" strokeWidth=".2" opacity=".8"><path d="M-16 12q1-1 2 0t2 0M-2 16q2-1 4 0t3 0M-.5 8q1-1 2 0t2 0M-6 38q2-1 4 0t4 0M4 21q2-1 4 0t3 0"/></g>
  <g fill="none" stroke="#fcf4e3" strokeWidth="3.3" strokeLinecap="round"><path d="M39 75C39 80 46 81 56 80C75 79 87 83 83 89S62 91 50 91C33 92 24 100 31 108"/><path d="M20 89C27 89 25 96 30 98M51 92Q68 98 81 106" strokeWidth="2.1"/></g>
  {GARDEN_TREES.map(([x,z],i)=><PlanTree season={season} key={i} x={54+x*2.4} y={76+(z-12.2)*.9} size={1.7}/>)}
  <PlanTree season={season} x={60} y={11.5} size={1.9}/><PlanTree season={season} x={90} y={29} size={1.65}/>
  <g className="map-art">{GARDEN_BENCHES.map(([x,z],i)=><Furniture key={i} item={{id:'garden-bench-'+i,type:'sofa',x:54+x*1.7,z:75+(z-12.2)*.95,w:4,d:1.25,seats:3,turn:Math.PI}}/>)}{GARDEN_BEDS.map(([x,z],i)=><Furniture key={i} item={{id:'garden-bed-'+i,type:'planter',x:54+x*1.7,z:75+(z-12.2)*.95,w:3,d:2}}/>)}</g>
 </g>
 if(floor===1)return <g className="plan-landscape"><path d="M-8-30Q-5-33 2-32T8-25L10-19Q13-13 8-8L5-6H-6L-10-11Q-13-16-9-21Z" fill={`url(#${texture}-grass)`} opacity=".65"/><PlanTree season={season} x={-10} y={-23} size={.7}/><PlanTree season={season} x={8.5} y={-25} size={.7}/><path d="M-7-26H-5.5L-4-29H0V-30" stroke="#948463" strokeDasharray=".34 .25" strokeWidth=".12" fill="none"/></g>
 if(floor===2)return <g className="plan-landscape">
  <path d="M-21.85-8.6V-6.1H-17M-9-8.5H-.7V20.7M-6.1 2.45H-.7M-6.1 2.45V15H-11.1V17.05M-16 14V17.05H-11.1M-.7 13.4H-5.8V19H-21.3V24.35M-21.3 22.52H-.7V24.35M-11.1 22.52V24.35" stroke="#9b926d" fill="none" strokeWidth=".064" strokeDasharray=".23 .16"/>
  <path d="M-24 5Q-20 2-16 5T-7 5Q-3 13-8 15H-23Q-27 11-24 5Z" fill="#dbe0cc" opacity=".4"/><PlanTree season={season} x={-24.8} y={13} size={.4}/><PlanTree season={season} x={-6.4} y={12} size={.4}/></g>
 return <g className="plan-landscape"><path d="M6-5Q8-8 17-7T28-5L29 5Q30 15 28.7 25Q27 29 18 28T8 26Q5 20 10 15L8 8Q4 2 6-5Z" fill={`url(#${texture}-grass)`} opacity=".8"/>{[[6.3,7.5],[10,16],[8.5,24],[28.6,18],[28.7,7]].map(([x,y],i)=><PlanTree season={season} key={i} x={x} y={y} size={.75}/>)}</g>
}

export function CoveredRoof({room,unit}){
 const [l,r,t,b]=room.space,w=r-l,rise=Math.min((b-t)*.3,unit*2.6),tent=room.id==='tent'
 return <g className={'plan-roof'+(tent?' is-tent':'')}>
  <rect x={l} y={t} width={w} height={b-t} className="map-covered-floor"/>
  {Array.from({length:5},(_,i)=>{const x=l+w*(i+.15)/4.3;return <g key={i}><path d={`M${x} ${t+rise}V${b-unit*.5}`} className="map-roof-post"/><path d={`M${x} ${t+rise+unit*.9}l${unit*.6} ${-unit*.9}`} fill="none"/></g>})}
  <path d={`M${l-unit*.3} ${t+rise}L${l+unit*1.2} ${t}H${r-unit*1.2}L${r+unit*.3} ${t+rise}Z`} className="map-roof-surface"/>
  {Array.from({length:Math.max(5,Math.round(w/(unit*1.2)))},(_,i)=>{const x=l+unit*1.5+i*(w-unit*3)/Math.max(4,Math.round(w/(unit*1.2))-1);return <path key={i} d={`M${x} ${t+unit*.12}l${-unit*.6} ${rise-unit*.2}`} className="map-roof-hatch"/>})}
 </g>
}
