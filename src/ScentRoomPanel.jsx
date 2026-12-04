import React,{useState} from 'react'
import {perfumes,teas} from './scentCollection.js'
export default function ScentRoomPanel({kind}){
 const [category,itemId]=kind.split(':'),isPerfume=category==='perfume',items=isPerfume?perfumes:teas
 const [selected,setSelected]=useState(()=>Math.max(0,items.findIndex(item=>item.id===itemId)))
 const item=items[selected]
 return <section className="scent-room-panel">
  <p className="eyebrow">향과 차의 방</p><h2>{isPerfume?'향수 진열장':'찻잎과 다구'}</h2>
  <p>{isPerfume?'병마다 다른 향의 기록을 읽어보세요. 옆의 작은 시향지 받침은 향을 하나씩 살펴보는 자리입니다.':'찻잎은 뚜껑이 있는 용기에 나누어 보관하고, 찻잔과 주전자는 별도의 트레이에 두었습니다.'}</p>
  <div className="choice-row">{items.map((product,i)=><button key={product.id} aria-pressed={i===selected} onClick={()=>setSelected(i)}>{[product.brand,product.name].filter(Boolean).join(' ')}</button>)}</div>
  <article aria-live="polite">{item.brand&&<p className="eyebrow">{item.brand}</p>}<h3>{item.name}</h3><p>{item.description||(isPerfume?'향수 컬렉션 · 진열된 병을 선택해 살펴보세요.':'차 컬렉션 · 찻장에 따로 보관한 차입니다.')}</p></article>
  <p className="help-text">{isPerfume?'향수 진열장은 찻장과 떨어져 있습니다.':'향 설명은 취향을 고르기 위한 안내입니다.'}</p>
 </section>
}
