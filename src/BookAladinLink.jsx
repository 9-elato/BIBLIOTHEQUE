import React,{useEffect,useState} from 'react'
import {aladinLink,aladinSearch} from './bookLinks.js'
import {recordStorage} from './recordStorage.js'
export default function BookAladinLink({book}){
 const [url,setUrl]=useState('')
 useEffect(()=>{
  const read=()=>{try{setUrl(aladinLink(JSON.parse(recordStorage.getItem('mll-book-links-v1')||'{}')[book.id]||''))}catch{setUrl('')}}
  read();window.addEventListener('library-records-updated',read)
  return()=>window.removeEventListener('library-records-updated',read)
 },[book.id])
 return <section><h3>알라딘 도서 정보</h3><a className="button" href={url||aladinSearch(book)} target="_blank" rel="noopener noreferrer">{url?'알라딘에서 이 책 보기':'알라딘에서 제목·저자 검색'} ↗</a></section>
}
