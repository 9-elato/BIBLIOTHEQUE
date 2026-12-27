import React,{useRef,useState} from 'react'
import atlas from 'world-atlas/countries-110m.json'
import {feature,mesh} from 'topojson-client'
import {hasPoint,moveView,project,routeView,splitCoastline,unproject,viewport,world} from './literaryPlaces.js'
import {located} from './literaryData.js'
import './placeMap.css'

const line=points=>'M'+points.map(([lon,lat])=>[(lon+180)*2,(90-lat)*2].map(n=>n.toFixed(2)).join(',')).join('L')
const land=feature(atlas,atlas.objects.land).features.flatMap(f=>f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates)
 .map(poly=>poly.flatMap(splitCoastline).map(ring=>line(ring)+'Z').join('')).join('')
const borders=mesh(atlas,atlas.objects.countries,(a,b)=>a!==b).coordinates.map(line).join('')
const BaseMap=React.memo(function BaseMap(){
 return <>
  <rect width="720" height="360" fill="#e5e5e5"/>
  <path d={land} fill="#fff" fillRule="evenodd" stroke="#818181" strokeWidth=".7" vectorEffect="non-scaling-stroke"/>
  <path d={borders} fill="none" stroke="#b2b2b2" strokeWidth=".55" vectorEffect="non-scaling-stroke"/>
 </>
})

const gesture=points=>{
 const [a,b]=points.values()
 return b?{x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y)}:{...a,d:0}
}
const local=e=>{
 const r=e.currentTarget.getBoundingClientRect()
 return {x:(e.clientX-r.left)*720/r.width,y:(e.clientY-r.top)*360/r.height}
}
const closer=(v,p)=>{
 const {x,y}=project(p)
 return viewport(x,y,Math.max(v.k,5))
}

export default function PlaceMap({places,active,onSelect,onPick,focus,route=[]}){
 const [view,setView]=useState(()=>focus&&hasPoint(focus)?closer(world,focus):route.length>1?routeView(route):world)
 const lastFocus=useRef(focus)
 React.useEffect(()=>{
  if(!onPick&&focus&&focus!==lastFocus.current&&hasPoint(focus))setView(v=>closer(v,focus))
  lastFocus.current=focus
 },[focus,onPick])
 const pointers=useRef(new Map()),tap=useRef(null)
 const zoom=ratio=>setView(v=>viewport(v.x,v.y,v.k*ratio))
 function down(e){
  if(e.button!==0)return
  const points=pointers.current
  points.set(e.pointerId,local(e))
  tap.current=points.size===1?{x:e.clientX,y:e.clientY,key:e.target.closest('[data-key]')?.dataset.key}:null
  e.currentTarget.setPointerCapture(e.pointerId)
 }
 function move(e){
  const points=pointers.current
  if(!points.has(e.pointerId))return
  const start=tap.current
  if(start&&Math.hypot(e.clientX-start.x,e.clientY-start.y)<4)return
  tap.current=null
  const from=gesture(points)
  points.set(e.pointerId,local(e))
  const to=gesture(points)
  setView(v=>moveView(v,from,to,from.d&&to.d?to.d/from.d:1))
 }
 function up(e){
  if(!pointers.current.delete(e.pointerId)||!tap.current)return
  const {key}=tap.current
  tap.current=null
  const picked=key&&places.find(p=>p.key===key)
  if(picked&&onSelect)return onSelect(picked)
  if(onPick){
   const pt=local(e)
   onPick(unproject({x:view.x+(pt.x-360)/view.k,y:view.y+(pt.y-180)/view.k}))
  }
 }
 function navigate(e){
  const step=50/view.k
  const dir={ArrowLeft:[-step,0],ArrowRight:[step,0],ArrowUp:[0,-step],ArrowDown:[0,step]}[e.key]
  if(dir)setView(viewport(view.x+dir[0],view.y+dir[1],view.k))
  else if(e.key==='+'||e.key==='=')zoom(2)
  else if(e.key==='-')zoom(.5)
  else if(e.key==='Home')setView(world)
  else if(e.key==='Enter'&&onPick)onPick(unproject(view))
  else return
  e.preventDefault()
  e.stopPropagation()
 }
 const {x,y,k}=view
 const pins=places.filter(onPick?hasPoint:located).sort((a,b)=>Number(a.key===active)-Number(b.key===active))
 const current=pins.find(p=>p.key===active),point=current&&project(current)
 const caption=current?.name?.trim()
 const pinX=point&&(point.x-x)*k+360,pinY=point&&(point.y-y)*k+180
 return <div className="place-chart">
  <div className="map-tools">
   <button type="button" aria-label="지도 축소" disabled={k<=1} onClick={()=>zoom(.5)}>−</button>
   <output>{Math.round(k*10)/10}배</output>
   <button type="button" aria-label="지도 확대" disabled={k>=32} onClick={()=>zoom(2)}>＋</button>
   <button type="button" onClick={()=>setView(world)}>전체 보기</button>
   {route.length>1&&<button type="button" onClick={()=>setView(routeView(route))}>경로 맞춤</button>}
  </div>
  <div className="lit-scroll">
   <svg data-picking={Boolean(onPick)} viewBox={[x-360/k,y-180/k,720/k,360/k].join(' ')} tabIndex="0" aria-label={onPick?'장소 위치 선택':'문학 세계 지도'}
    onPointerDown={down} onPointerMove={move} onPointerUp={up} onLostPointerCapture={e=>pointers.current.delete(e.pointerId)}
    onKeyDown={navigate}>
    <BaseMap/>
    {route.length>1&&<polyline className="setting-route" points={route.map(p=>[p.x,p.y].join(',')).join(' ')}
     fill="none" stroke="#444" strokeWidth="1.6" vectorEffect="non-scaling-stroke" pointerEvents="none"/>}
    {pins.map(p=>{
     const point=project(p),selected=p.key===active
     return <g key={p.key} transform={`translate(${point.x} ${point.y}) scale(${1/k})`}
      data-key={p.key} data-place={p.type} aria-label={p.name} role={onSelect?'button':undefined} tabIndex={onSelect?0:undefined}
      onKeyDown={e=>{if(onSelect&&(e.key==='Enter'||e.key===' ')){e.preventDefault();onSelect(p)}}}>
      <title>{p.name} · {p.type}</title>
      <circle r="15" fill="transparent"/>
      {selected&&<circle r="14" stroke="#111" fill="#fff" strokeWidth="2"/>}
      {p.type==='작가 출생지'?<path d="M0 -9L9 0 0 9 -9 0Z" fill="white" stroke="#161616" strokeWidth="3"/>:
       p.type==='작가 활동지'?<rect x="-7" y="-7" width="14" height="14" fill="#222" stroke="white" strokeWidth="2"/>:
       p.type==='작가 국적'?<path d="M0 -9L9 7H-9Z" fill="#555" stroke="white" strokeWidth="2"/>:
       <circle r="7" fill="#121212" stroke="#fff" strokeWidth="2"/>}
      {!p.verified&&<circle r="11" fill="none" stroke="#222" strokeWidth="1.6" strokeDasharray="3 2"/>}
     </g>
    })}
    {caption&&pinX>=0&&pinX<=720&&pinY>=0&&pinY<=360&&
     <text x={x+Math.max(-210,Math.min(210,pinX-360))/k} y={point.y+(pinY<50?39:-19)/k}
      textAnchor="middle" fontWeight="600" fontSize={24/k} fill="#171717" stroke="#fff" strokeWidth={5/k}
      paintOrder="stroke" pointerEvents="none">{caption.length>12?caption.slice(0,11)+'…':caption}</text>}
   </svg>
  </div>
  <small>{onPick?'지점을 누르거나 방향키로 중앙을 옮긴 뒤 Enter를 누르세요.':
   pins.some(p=>!p.verified)?'점선 테두리는 확인 전 위치예요.':'확대한 뒤 지도를 끌어 이동하세요.'} · Natural Earth</small>
 </div>
}
