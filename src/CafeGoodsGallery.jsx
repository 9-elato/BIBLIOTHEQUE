import React,{useState,useEffect,useRef} from 'react'
import {CAFE_GOODS_DETAILS,GOODS_CATEGORIES,goodsCategory} from './cafeGoods'
import {catalogItems} from './cafeCatalog.js'
import {posterSource} from './cafePoster.js'
import './cafeEditing.css'
import GoodsArt from './CafeGoodsArt'
import './cafeGoods.css'
import {NEW_THEMED_GOODS} from './goodsCollectionImages.js'
export default function CafeGoodsGallery({goods,initialName}){
 const items=catalogItems(goods),names=items.map(item=>item.id),[selected,setSelected]=useState(items.find(item=>item.id===initialName||item.name===initialName)?.id||null),[category,setCategory]=useState('전체'),[zoom,setZoom]=useState(1),heading=useRef(),viewport=useRef(),collection=useRef()
 const visibleNames=items.filter(item=>category==='전체'||(category==='새 굿즈'?NEW_THEMED_GOODS.includes(item.artName||item.name):(item.category||goodsCategory(item.artName||item.name))===category)).map(item=>item.id)
 const itemFor=id=>items.find(item=>item.id===id),art=id=>{const item=itemFor(id);return posterSource(item?.image)?<img src={posterSource(item.image)} alt={item.name+' 굿즈 이미지'}/>:<GoodsArt name={item?.artName||item?.name||''}/>}
 useEffect(()=>{setZoom(1);if(viewport.current){viewport.current.scrollLeft=0;viewport.current.scrollTop=0}(selected?heading:collection).current?.focus()},[selected])
 const index=names.indexOf(selected)
 return <section className="goods-collection"><p className="eyebrow">BOOk · OBJECTS TO KEEP</p><h3 ref={collection} tabIndex={-1}>유령단 굿즈 컬렉션</h3>
 {selected?<div className="goods-detail">
  <button onClick={()=>setSelected(null)}>← 굿즈 목록</button><h3 ref={heading} tabIndex={-1}>{itemFor(selected)?.name}</h3>
  <div className="goods-tools" role="group" aria-label="굿즈 디자인 확대"><button disabled={zoom<=1} onClick={()=>setZoom(v=>Math.max(1,v-.5))} aria-label="디자인 축소">−</button><output aria-live="polite">{zoom*100}%</output><button disabled={zoom>=3} onClick={()=>setZoom(v=>Math.min(3,v+.5))} aria-label="디자인 확대">＋</button><button onClick={()=>setZoom(1)}>전체 보기</button></div>
  <div ref={viewport} className="goods-viewport" tabIndex={0} aria-label="확대한 디자인을 상하좌우로 밀어 살펴보세요"><div style={{width:`${zoom*100}%`,'--goods-zoom':zoom}}>{art(selected)}</div></div>
  <p>{itemFor(selected)?.description||CAFE_GOODS_DETAILS[itemFor(selected)?.artName]||'책과 함께 오래 간직할 유령단의 작은 흔적.'}</p><p className="goods-note">디자인 미리보기 · 실제 주문 및 결제 기능은 없습니다.</p>
  {names.length>1&&<div className="goods-tools"><button onClick={()=>setSelected(names[(Math.max(0,index)-1+names.length)%names.length])}>← 이전 굿즈</button><button onClick={()=>setSelected(names[(index+1)%names.length])}>다음 굿즈 →</button></div>}
 </div>:<><p>진열대의 대표 상품부터 작은 책갈피와 생활 소품까지. 상품을 선택해 디자인을 크게 살펴보세요.</p>
 <div className="goods-tools goods-filters" role="group" aria-label="굿즈 종류">{GOODS_CATEGORIES.map(value=><button key={value} aria-pressed={category===value} onClick={()=>setCategory(value)}>{value}</button>)}</div>
 <p aria-live="polite">{visibleNames.length}개의 굿즈</p><div className="goods-grid">{visibleNames.map(name=><button key={name} onClick={()=>setSelected(name)} aria-label={itemFor(name).name+' 디자인 크게 보기'}>{art(name)}<span>{itemFor(name).name}</span></button>)}</div>{!visibleNames.length&&<p>책방지기가 다음 컬렉션을 준비하고 있습니다.</p>}</>}
 </section>
}
