import React,{useState} from 'react'
import {recordAccount} from './recordStorage.js'
const tabs=[['info','작품 정보'],['record','내 기록'],['analysis','문학 분석'],['history','독서 이력']]
export default function BookDetailTabs({bookId,children,initialTab,reading}){
 const key='mll-book-section:'+recordAccount()+':'+bookId
 const [tab,setTab]=useState(()=>{if(initialTab)return initialTab;try{const value=sessionStorage.getItem(key);return tabs.some(([id])=>id===value)?value:'info'}catch{return 'info'}})
 return <section className="book-detail-sections"><nav className="book-detail-tabs" aria-label="책 상세 영역">{(reading?[['read','읽기'],...tabs]:tabs).map(([id,label])=><button key={id} aria-pressed={tab===id} onClick={event=>{event.currentTarget.closest('.drawer')?.scrollTo(0,0);setTab(id);try{sessionStorage.setItem(key,id)}catch{}}}>{label}</button>)}</nav>{children(tab,()=>setTab('record'))}</section>
}
