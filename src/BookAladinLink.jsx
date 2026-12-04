import React,{useEffect,useState} from 'react'
import {aladinLink,aladinSearch} from './bookLinks.js'
import {recordStorage,notifyRecords} from './recordStorage.js'
export default function BookAladinLink({book,editable=false}){
 const [url,setUrl]=useState(''),[draft,setDraft]=useState(''),[message,setMessage]=useState('')
 const read=()=>{try{const value=aladinLink(JSON.parse(recordStorage.getItem('mll-book-links-v1')||'{}')[book.id]||'');setUrl(value);setDraft(value)}catch{setMessage('저장된 링크를 읽지 못했습니다.')}}
 useEffect(()=>{read();window.addEventListener('library-records-updated',read);return()=>window.removeEventListener('library-records-updated',read)},[book.id])
 return <section><h3>알라딘 도서 정보</h3><a className="button" href={url||aladinSearch(book)} target="_blank" rel="noopener noreferrer">{url?'알라딘에서 이 책 보기':'알라딘에서 제목·저자 검색'} ↗</a>{editable&&<form onSubmit={e=>{e.preventDefault();if(draft&&!aladinLink(draft)){setMessage('알라딘의 https 도서 주소를 입력하세요.');return}try{const links=JSON.parse(recordStorage.getItem('mll-book-links-v1')||'{}');links[book.id]=aladinLink(draft);recordStorage.setItem('mll-book-links-v1',JSON.stringify(links));notifyRecords();setMessage('링크를 저장했습니다.')}catch{setMessage('저장하지 못했습니다. 기존 링크는 유지됩니다.')}}}><label>도서 페이지 링크<input type="url" value={draft} onChange={e=>setDraft(e.target.value)} placeholder="https://www.aladin.co.kr/shop/wproduct.aspx?ItemId=…" style={{width:'100%'}}/></label><button>링크 저장</button></form>}<p role="status">{message}</p></section>
}
