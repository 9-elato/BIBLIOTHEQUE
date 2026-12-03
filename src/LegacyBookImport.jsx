import {BookPlus} from 'lucide-react'
import './recordActions.css'
import {publicBook,importPrivateBookNotes} from './privateBookNotes'
import React,{useState} from 'react'
export default function LegacyBookImport({db,owner,onImported}){
 const [message,setMessage]=useState(''),[busy,setBusy]=useState(false)
 if(!db||!owner)return null
 return <section className="sync-card"><button type="button" className="record-action" disabled={busy} onClick={async()=>{if(!confirm('이 브라우저의 기존 책 중 서버에 없는 책을 공개 서재에 추가할까요? 책 정보만 공개하며 감상·인용문은 본인 계정 기록으로 따로 가져옵니다. 같은 ID의 책은 덮어쓰지 않습니다.'))return;setBusy(true);try{const local=JSON.parse(localStorage.getItem('virtual-library-v1')||'[]');if(!Array.isArray(local))throw Error('기존 책 기록 형식을 확인해주세요.');importPrivateBookNotes(local);const result=await db.from('books').select('*');if(result.error)throw result.error;const remote=result.data||[],ids=new Set(remote.map(b=>b.id)),missing=local.filter(b=>!ids.has(b.id));const fields=['id','title','author','translator','publisher','pages','keywords','spine','category','status','rating','year','completed','notes','quote','cover','color'];if(missing.length){const rows=missing.map(b=>({...Object.fromEntries(fields.filter(k=>b[k]!==undefined).map(k=>[k,b[k]])),completed:b.completed||null}));const saved=await db.from('books').upsert(rows.map(publicBook),{onConflict:'id',ignoreDuplicates:true});if(saved.error)throw saved.error;}setMessage(`${missing.length}권을 추가했습니다. 같은 ID ${local.length-missing.length}권은 서버 기록을 유지했습니다. 기존 브라우저 원본은 남아 있습니다.`);onImported?.()}catch(e){setMessage('가져오기 실패: '+e.message)}finally{setBusy(false)}}}><BookPlus aria-hidden="true"/>이 브라우저의 기존 책을 서버에 추가</button><p role="status">{message}</p></section>
}
