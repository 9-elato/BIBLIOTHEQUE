import {SheetHandle} from './mobile/SheetHandle.jsx'
import React,{useRef} from 'react'
import ShareAccess from './ShareAccess.jsx'
import './style.css'
import './miniatureUi.css'

export default function SharedShelfEntrance({db,back}){
 const drafts=useRef(null)
 const leave=()=>{
  if(!drafts.current||confirm('저장하지 않은 공유 기록을 닫고 돌아갈까요?'))back()
 }
 return <main className="shared-entrance">
  <section className="drawer" aria-label="공유받은 서가"><SheetHandle/>
   <button type="button" onClick={leave}>← 입장 방법 선택</button>
   <ShareAccess db={db} draftRef={drafts}/>
  </section>
 </main>
}
