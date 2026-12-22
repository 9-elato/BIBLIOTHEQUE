import {SheetHandle} from './mobile/SheetHandle.jsx'
import TavernPanel from './TavernPanel.jsx'
import React,{useState,useEffect,useRef} from 'react'
import {ALLEY_SHOPS} from './villageLayout.js'
import {ALLEY_CATALOG,alleyProductImage} from './alleyCatalog.js'
import {recordStorage} from './recordStorage.js'
import PanelMover from './PanelMover.jsx'

const WORKSHOPS={
 pottery:{name:'찻잔 유약 입히기',options:['백자','청자','흑유'],colors:['#efe7d9','#83ad9b','#473a36']},
 bakery:{name:'오늘의 빵 굽기',options:['12분 · 부드러운 속','18분 · 노릇한 껍질','24분 · 진한 갈색'],colors:['#e7bb7c','#c18345','#855032']},
 gifts:{name:'내 책갈피에 리본 달기',options:['장미색','솔잎색','남색'],colors:['#b46369','#4b735b','#354c7b']}
}
function Workshop({kind}){
 const task=WORKSHOPS[kind]
 const [n,choose]=useState(0),[result,show]=useState(()=>{try{return JSON.parse(recordStorage.getItem('mll-alley-crafts-v1'))?.[kind]}catch{return null}})
 const [error,tell]=useState('')
 if(!task)return null
 const finish=()=>{
  try{
   const all=JSON.parse(recordStorage.getItem('mll-alley-crafts-v1')||'{}')
   const item={choice:n,at:new Date().toISOString()}
   recordStorage.setItem('mll-alley-crafts-v1',JSON.stringify({...all,[kind]:item}))
   show(item);tell('')
  }catch{tell('저장 공간을 확인해 주세요.')}
 }
 return <details><summary>{task.name}</summary>
  {task.options.map((option,i)=><button key={option} aria-pressed={n===i} onClick={()=>choose(i)}>{option}</button>)}
  <button className="accent" onClick={finish}>만들어 진열하기</button>
  {result&&<figure style={{borderBottom:'5px solid #835c3e'}}>
   <svg width="112" height="70" viewBox="0 0 112 70" fill={task.colors[result.choice]}>
    {kind==='pottery'?<><path d="M14 18h62Q73 67 45 67T14 18"/><path d="M72 25Q110 24 69 50" stroke={task.colors[result.choice]} fill="none" strokeWidth="7"/><ellipse cx="45" cy="18" rx="30" ry="6" fill="#967550"/></>:
     kind==='bakery'?<><rect x="4" y="19" width="104" height="48" rx="22"/><path d="M28 25l10 17m9-19 10 17m9-15 10 17" stroke="#f1d39b" strokeWidth="5"/></>:
     <><path d="M41 17h30v51L56 56 41 68" fill="#c1a062"/><path d="M56 14Q15 -7 41 23L56 14Q97 -7 71 23Z"/></>}
   </svg> {task.options[result.choice]} · {new Date(result.at).toLocaleDateString('ko-KR')}
  </figure>}{error&&<p role="alert">{error}</p>}
 </details>
}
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
  <Workshop key={shop.kind} kind={shop.kind}/>
  {shop.kind==='pub'&&<TavernPanel onClose={onClose}/>}
  <p className="alley-shop-intro">작은 문을 지나면 바깥에서 보이는 것보다 넓은 공간이 펼쳐집니다.{shop.kind==='candy'?' 천장까지 사탕이 흐르는 거대한 과자 공장에서 초콜릿 강과 정원, 생산실과 보석 사탕 진열실을 만나보세요. 직접 고른 사탕 상자에는 황금 티켓이 숨어 있을지도 몰라요.':' 문 안쪽으로 걸어 들어가 천천히 둘러보세요.'}</p>
  {shop.kind!=='pub'&&<div className="alley-catalog">{ALLEY_CATALOG[shop.kind].map(([id,title,description],i)=>{const chosen=saved.includes(shop.id+':'+id);return <article key={id}><span className={'alley-product-art illustrated '+shop.kind}><img src={alleyProductImage(shop.kind)} alt={title+' 수채화 상품 그림'} width="1536" height="512" loading="lazy" decoding="async" style={{left:(-i*100)+'%'}}/></span><div><h3>{title}</h3><p>{description}</p><button type="button" aria-pressed={chosen} onClick={()=>toggle(id)}>{chosen?'♥ 마음에 담았어요':'♡ 마음에 담기'}</button></div></article>})}</div>}
  {shop.kind!=='pub'&&<p className="help-text">마음에 담은 물건은 현재 서가에 저장하고 백업에 포함합니다.</p>}<button className="accent" onClick={onClose}>골목 산책 계속하기</button>
 </section></div>
}
