import React,{useState} from 'react'
import {recordAccount} from './recordStorage.js'

const tabs=[['info','작품 정보'],['record','내 기록'],['analysis','문학 분석']]
const normalize=id=>id==='read'?'history':id
export default function BookDetailTabs({bookId,children,initialTab}){
 const key='mll-book-section:'+recordAccount()+':'+bookId
 const [view,setView]=useState(()=>{
  let value=initialTab
  try{value||=sessionStorage.getItem(key)}catch{}
  return ['record','analysis','read','history'].includes(value)?normalize(value):'info'
 })
 const tab=view==='history'?'record':view
 const show=(id,event)=>{
  event?.currentTarget.closest('.drawer')?.scrollTo(0,0)
  setView(id)
  try{sessionStorage.setItem(key,id)}catch{}
 }
 return <section className="book-detail-sections">
  <nav className="book-detail-tabs" aria-label="책 상세 영역">{tabs.map(([id,label])=>
   <button type="button" key={id} aria-pressed={tab===id} onClick={event=>show(id,event)}>{label}</button>)}
  </nav>
  {tab==='record'&&<div className="round-nav">
   <button type="button" onClick={event=>show(view==='history'?'record':'history',event)}>
    {view==='history'?'← 현재 기록 쓰기':'기록 읽기 · 이전 회차'}
   </button>
  </div>}
  {children(view,()=>show('record'))}
 </section>
}
