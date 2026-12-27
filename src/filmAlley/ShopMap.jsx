import React,{useEffect,useState} from 'react'
import {SheetHandle} from '../mobile/SheetHandle.jsx'
import {useDialog} from './FilmPanel.jsx'
import {planLevels,planBounds,planLocation} from './shopPlan.js'
import {railX,railZ,stairRun,stairWidth,stairX} from './hotelLayout.js'
import {CHOCOLATE_RIVER} from '../alleyInteriorLayout.js'
import {CHOCOLATE_DOCK,FACTORY_RETURN} from '../candyFactoryLayout.js'
import {candyFactoryAccess} from '../candyFactoryState.js'
import {TAVERN_FIXTURES} from '../tavernLayout.js'
import {EXHIBITION_WALLS,PRIVATE_PARTITIONS,PRIVATE_ROOM_LAYOUT} from '../cafeUpperLayout.js'
import {cinemaZ} from '../cafeExpansion.js'
import {CINEMA_ROOM,CINEMA_SEATS} from '../cinemaRoomLayout.js'
import './shopMap.css'

const rose='#e5b9ac',pond='#a6cdc9',cream='#fff7e6',brass='#b07739',sage='#c2cfaa'
function Rect({x,z,w,d,fill='#edd9b9',r=.1}){
 return <rect x={x-w/2} y={z-d/2} width={w} height={d} fill={fill} rx={r}/>
}
function Steps({x,z,w,d,down=false}){
 return <g transform={`translate(${x} ${z})`}>
  <Rect x={0} z={0} w={w} d={d} fill="#e7c48e"/>
  {Array.from({length:11},(_,i)=><path key={i} d={`M${-w/2} ${(i-5)*d/12}h${w}`}/>)}
  <path transform={down?'rotate(180)':undefined} d={`M0 ${-w*.62}l${-.35*w} ${w*.64}h${.7*w}z`} fill={brass}/>
 </g>
}
function Fixtures({shop,floor}){
 switch(shop.id){
  case 'mendls':return <>
   {floor?<Rect x={0} z={0} w={railX*2} d={railZ*2} fill="#e1d8ca" r={0}/>:<><Rect x={0} z={1} w={13.2} d={22.56} fill="#edc4bc"/><circle cx={0} cy={-4.65} r={2.45} fill={cream}/></>}
   {[-1,1].map(a=><g key={a}>
    <Steps x={a*stairX} z={0} w={stairWidth} d={stairRun*2} down={floor===2}/>
    {floor===0&&<><Rect x={a*4.65} z={2} w={2.64} d={5.9} fill={cream}/>{[-8,0,8].map(z=><Rect key={z} x={a*7.59} z={z} w={1.1} d={1.1}/>)}</>}
   </g>)}
   {!floor&&<Rect x={0} z={13} w={3} d={.27} fill={brass}/>}
  </>
  case 'bonbon':return <>
   <Rect x={0} z={0} w={52} d={CHOCOLATE_RIVER.width} fill="#976047"/>
   {CHOCOLATE_RIVER.crossings.map(x=><Rect key={x} x={x} z={0} w={CHOCOLATE_RIVER.bridgeHalfWidth*2} d={14} fill="#ecd2a5"/>)}
   <circle cx={0} cy={-23} r={8} fill="#f4d8bb"/>
   <Rect x={18} z={-21} w={10} d={13} fill={rose} r={1}/>
   {candyFactoryAccess.secret&&<Rect x={-18} z={-24} w={12} d={13} fill="#d6bfd6"/>}
   {[-1,1].map(a=><g key={a}>
    <Rect x={a*18} z={12} w={12} d={8} fill={a<0?'#d2a38a':rose}/>
    <ellipse cx={a*15} cy={-10} rx={8} ry={3.2} fill={sage}/>
   </g>)}
   <circle cx={0} cy={21} r={2.7} fill={pond}/><circle cx={10} cy={22} r={3.1} fill="#e6b776"/>
   <Rect x={CHOCOLATE_DOCK.x} z={CHOCOLATE_DOCK.z-1.6} w={6} d={2} fill={brass}/>
   <Rect x={0} z={34} w={4} d={.6} fill={brass}/><Rect x={FACTORY_RETURN.x+1} z={FACTORY_RETURN.z} w={.7} d={3.2} fill={brass}/>
  </>
  case 'akari':return <>
   {floor?<Rect x={0} z={3.5} w={20} d={19} fill="#e1d8ca"/>:<>
    <Rect x={0} z={-1.5} w={7.4} d={8.8} fill={pond} r={1.35}/>
    <Rect x={6.45} z={7.35} w={4.5} d={2.4} fill={rose}/><Rect x={0} z={13} w={3} d={.27} fill={brass}/>
   </>}
   <Steps x={-7.275} z={-.5} w={3.25} d={11} down={floor===1}/>
   {floor===1&&<Rect x={3} z={-10} w={3} d={2} fill={sage}/>}
  </>
  case 'pub':return <>
   {TAVERN_FIXTURES.map(f=><Rect key={f.id} {...f} fill={f.id==='hearth'?rose:'#e1caaa'} r={f.type==='round'?1:.12}/>)}
   {[-11,11].map(z=><Rect key={z} x={0} z={z} w={3} d={.24} fill={brass}/>)}
  </>
  case 'cafe':return <>
   {floor?<>{PRIVATE_ROOM_LAYOUT.map(r=><Rect key={r.id} x={-43} z={r.z} w={9.9} d={8.4} fill="#dce4cd"/>)}
    {[...PRIVATE_PARTITIONS,...EXHIBITION_WALLS].map(([l,r,t,b],i)=><Rect key={i} x={(l+r)/2} z={(t+b)/2} w={r-l} d={b-t} fill="#ad8963"/>)}</>:<>
    <Rect x={-25} z={(32+cinemaZ(CINEMA_ROOM.front+17))/2} w={17.9} d={cinemaZ(CINEMA_ROOM.front+17)-32} fill="#d6c7bd"/>
    <Rect x={-25} z={cinemaZ(CINEMA_ROOM.screen+17)} w={CINEMA_ROOM.screenWidth} d={.33} fill={brass}/>
    {CINEMA_SEATS.map(([code,x,z])=><Rect key={code} x={x} z={cinemaZ(z+17)} w={2.1} d={1.7} r={.31} fill="#aa9181"/>)}
    <Rect x={-20} z={18.5} w={7} d={3.5} fill={rose}/>
    <Rect x={-16} z={22.25} w={.29} d={2.5} fill={brass}/>
    <Rect x={-25} z={26} w={4.2} d={2.2} fill={sage}/>
   </>}
   <Steps x={-33} z={23.2} w={1.92} d={12.4} down={floor===1}/>
  </>
 }
}
function labels(id,floor){
 switch(id){
  case 'mendls':return floor?[[0,-11.65,'북쪽 회랑'],[0,0,'로비 내려다보기'],[0,11.69,'남쪽 회랑']]:[[0,-7.97,'파티시에'],[-4.65,2,'진열'],[4.65,2,'포장'],[0,6.48,'로비'],[0,11,'현관']]
  case 'akari':return floor?[[3,-10,'찻자리'],[0,-7.2,'회랑'],[1,2,'아래층 약탕']]:[[0,-1.5,'약탕'],[6.42,7.35,'탕지기'],[0,11,'현관']]
  case 'bonbon':return [[0,-23,'보석 회랑'],[18,-21,'포장실'],[21,-16,'출구'],[-15,-10,'사탕 정원'],[7.7,7.4,'선착장'],[-18,12,'카카오'],[18,12,'제조실'],[10,22,'계단'],[-5.8,21,'분수'],[-5.8,31,'현관'],...(candyFactoryAccess.secret?[[-18,-24,'비밀 창고']]:[])]
  case 'pub':return [[0,-9,'벽돌문'],[-6,-1,'바'],[6.78,0,'벽난로'],[2,3,'테이블'],[0,9,'현관']]
  case 'cafe':return floor?[...PRIVATE_ROOM_LAYOUT.map(r=>[-43,r.z,r.name]),[-23.9,23,'기획 전시실'],[-23.9,35,'전시 굿즈']]:[[-20,18.4,'주문'],[-25,26,'북카페'],[-20.77,22.42,'현관'],[-25,36.35,'영화관'],...CINEMA_SEATS.map(([code,x,z])=>[x,cinemaZ(z+17),code]),[-25,cinemaZ(CINEMA_ROOM.screen+15),'스크린']]
 }
}
function Drawing({shop,floor,position,detail=false}){
 const [l,r,t,b]=planBounds(shop,floor),w=r-l,d=b-t,u=Math.max(w,d)/100
 return <svg className="shop-drawing" aria-hidden={!detail} role="img" aria-label={shop.name+' '+(floor+1)+'층 평면도'} viewBox={`${l-u*2} ${t-u*2} ${w+u*4} ${d+u*4}`}>
  <g stroke="#876b4b" strokeWidth={u*(detail?.34:.62)} strokeLinejoin="round">
   <rect x={l} y={t} width={w} height={d} strokeWidth={u*1.12} fill="#fff4de"/>
   <Fixtures shop={shop} floor={floor}/>
  </g>
  {detail&&labels(shop.id,floor).map(([x,z,label])=><text key={label} x={x} y={z} textAnchor="middle" dominantBaseline="central" fill="#423126" stroke="#fff6e4" strokeWidth={u*1.62} paintOrder="stroke" fontSize={u*4.45} fontWeight="600">{label}</text>)}
  {position.floor===floor&&<g transform={`translate(${position.x} ${position.z}) scale(${u*(detail?.72:1.2)}) rotate(${position.angle})`}>
   <path d="M0 -7L3 2H-3Z" stroke="white" strokeWidth="1.2" fill="#a33222"/>
   <circle r="3.25" stroke="white" strokeWidth="1.25" fill="#a33222"/>
  </g>}
 </svg>
}
function PlanDialog({shop,position,close}){
 const [floor,setFloor]=useState(position.floor),panel=useDialog(close),levels=planLevels(shop.id)
 return <div className="experience-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)close()}}>
  <section className="experience-dialog shop-plan" role="dialog" aria-modal="true" aria-labelledby="plan-title" ref={panel}>
   <SheetHandle/><button className="experience-close" onClick={close} aria-label="상점 지도 닫기">닫기 ×</button>
   <h2 id="plan-title">{shop.name}</h2>
   {levels.length>1&&<div className="shop-tabs">{levels.map((h,i)=><button key={h} aria-pressed={floor===i} onClick={()=>setFloor(i)}>{i+1}층{position.floor===i?' · 현재':''}</button>)}</div>}
   <Drawing shop={shop} position={position} floor={floor} detail/>
   <div className="shop-symbols"><span>● 내 위치</span><span>━ 출입구</span>{shop.id!=='pub'&&<span>▤ 계단</span>}</div>
  </section>
 </div>
}
export default function ShopMap({shop,player,expanded,close,show}){
 const [position,setPosition]=useState(()=>planLocation(shop,player.current))
 const [folded,setFolded]=useState(false)
 useEffect(()=>{
  if(expanded)return
  const sync=()=>{
   const p=planLocation(shop,player.current)
   setPosition(old=>old&&p&&old.floor===p.floor&&Math.hypot(old.x-p.x,old.z-p.z)<.025&&Math.abs(old.angle-p.angle)<1?old:p)
  }
  sync()
  const id=setInterval(sync,120)
  return()=>clearInterval(id)
 },[player,shop,expanded])
 if(!position)return null
 if(expanded)return <PlanDialog shop={shop} position={position} close={close}/>
 return <aside className={'shop-mini'+(folded?' folded':'')}>
  <button className="shop-expand" onClick={show} aria-label={shop.name+' 미니맵 확대'}>
   {!folded&&<Drawing shop={shop} floor={position.floor} position={position}/>}
   <span>지도 · {position.floor+1}층</span>
  </button>
  <button className="shop-fold" aria-label={folded?'미니맵 펼치기':'미니맵 접기'} onClick={()=>setFolded(!folded)}>{folded?'+':'−'}</button>
 </aside>
}
