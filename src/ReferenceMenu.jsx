import React,{useState} from 'react'
import {goodsAsset} from './goodsReferences.js'
import {isReferenceMenu,menuSections} from './menuPresentation.js'
import './referenceMenu.css'
export default function ReferenceMenu({menu}){
 const [zoom,setZoom]=useState(false)
 return <section className="reference-menu" aria-label="북카페 메뉴판">
  {isReferenceMenu(menu)?<><div className="menu-sheet-scroll"><button className="menu-sheet-toggle" aria-label={zoom?'메뉴판 전체 보기':'메뉴판 글씨 확대'} aria-pressed={zoom} onClick={()=>setZoom(v=>!v)} style={{width:zoom?'180%':'100%'}}><img src={goodsAsset('menu-2026')} alt="유령단 DRINKS & DESSERTS. 크림색 두 단 메뉴판. 드립, 커피, 에이드, 티, 논커피, 시그니처, 디저트. 파랑 눈송이는 ICE, 붉은 불꽃은 HOT."/></button></div><p>메뉴판을 누르면 글씨가 확대됩니다. 주문과 가격은 아래 목록에서 확인하세요.</p></>:<div className="menu-paper"><p className="menu-paper-kicker">BOOk · 독립서점 북카페</p><h3>DRINKS &amp; DESSERTS</h3><div className="menu-paper-columns">{menuSections(menu).map(s=><section key={s.title}><h4>{s.title}</h4>{s.items.map((item,i)=><div className="menu-paper-item" key={i}><strong>{item.name}</strong>{item.description&&<small>({item.description})</small>}<span>{item.price}</span></div>)}</section>)}</div><p className="menu-paper-footer">책 한 권과 머무는 시간 · GHOST COLLECTIVE</p></div>}
 </section>
}
