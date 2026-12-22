import {SheetHandle} from './mobile/SheetHandle.jsx'
import TavernPanel from './TavernPanel.jsx'
import React,{useState,useEffect,useRef} from 'react'
import {ALLEY_SHOPS} from './villageLayout.js'
import {ALLEY_CATALOG,alleyProductImage} from './alleyCatalog.js'
import {recordStorage} from './recordStorage.js'
import PanelMover from './PanelMover.jsx'

export default function AlleyShopPanel({id,onClose}){
 const shop=ALLEY_SHOPS.find(s=>s.id===id),panel=useRef(),close=useRef(),[saved,setSaved]=useState(()=>{try{const value=JSON.parse(recordStorage.getItem('mll-alley-favourites')||'[]');return Array.isArray(value)?value.filter(v=>typeof v==='string'):[]}catch{return []}})
 useEffect(()=>{
  const previous=document.activeElement
  close.current?.focus()
  const key=e=>{
   if(e.key==='Escape'){e.preventDefault();e.stopPropagation();onClose()}
   if(e.key==='Tab'){
    const buttons=[...panel.current?.querySelectorAll('button:not(:disabled),[tabindex="0"]')||[]].filter(el=>el.getClientRects().length),first=buttons[0],last=buttons[buttons.length-1]
    if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus()}
    else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus()}
   }
  }
  window.addEventListener('keydown',key)
  return()=>{window.removeEventListener('keydown',key);if(previous?.isConnected)previous.focus()}
 },[onClose])
 if(!shop)return null
 const toggle=item=>{const key=shop.id+':'+item,next=saved.includes(key)?saved.filter(s=>s!==key):[...saved,key];try{recordStorage.setItem('mll-alley-favourites',JSON.stringify(next));setSaved(next)}catch{alert('찜을 저장하지 못했습니다. 저장 공간을 확인해 주세요.')}}
 return <div className="experience-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)onClose()}}><section ref={panel} className="experience-dialog alley-shop-panel" role="dialog" aria-modal="true" aria-labelledby="alley-shop-title" style={{'--shop-ink':shop.trim}}><SheetHandle/>
  <button ref={close} className="experience-close" onClick={onClose} aria-label="가게 둘러보기 닫기">닫기 ×</button><PanelMover name="가게 둘러보기 창"/><p className="eyebrow">LITTLE ALLEY · {shop.mark}</p><h2 id="alley-shop-title">{shop.name}</h2><p>{shop.subtitle}</p>
  {shop.kind==='pub'&&<TavernPanel onClose={onClose}/>}
  <p className="alley-shop-intro">작은 문을 지나면 바깥에서 보이는 것보다 넓은 공간이 펼쳐집니다.{shop.kind==='candy'?' 천장까지 사탕이 흐르는 거대한 과자 공장에서 초콜릿 강과 정원, 생산실과 보석 사탕 진열실을 만나보세요. 직접 고른 사탕 상자에는 황금 티켓이 숨어 있을지도 몰라요.':' 문 안쪽으로 걸어 들어가 천천히 둘러보세요.'}</p>
  {shop.kind!=='pub'&&<div className="alley-catalog">{ALLEY_CATALOG[shop.kind].map(([id,title,description],i)=>{const chosen=saved.includes(shop.id+':'+id);return <article key={id}><span className={'alley-product-art illustrated '+shop.kind}><img src={alleyProductImage(shop.kind)} alt={title+' 수채화 상품 그림'} width="1536" height="512" loading="lazy" decoding="async" style={{left:(-i*100)+'%'}}/></span><div><h3>{title}</h3><p>{description}</p><button type="button" aria-pressed={chosen} onClick={()=>toggle(id)}>{chosen?'♥ 마음에 담았어요':'♡ 마음에 담기'}</button></div></article>})}</div>}
  {shop.kind!=='pub'&&<p className="help-text">마음에 담은 물건은 현재 서가에 저장하고 백업에 포함합니다.</p>}<button className="accent" onClick={onClose}>골목 산책 계속하기</button>
 </section></div>
}
