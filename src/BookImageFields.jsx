import React,{useEffect,useRef,useState} from 'react'
import {CoverImage} from './BookCover.jsx'
import {normalizeCoverUrl} from './coverUrl.js'
import {importSpine,spineSource} from './bookMetadata.js'

export function BookImagesView({book}){
 return <div className="book-image-view">{book.cover&&<CoverImage url={book.cover} title={book.title||'책표지'}/>} {spineSource(book.spine)&&<img src={spineSource(book.spine)} alt={`${book.title||'책'} 책등`} loading="lazy"/>}</div>
}

export default function BookImageFields({book,onChange,onBusy,disabled=false}){
 const [message,setMessage]=useState(''),[coverStatus,setCoverStatus]=useState(''),request=useRef(0)
 useEffect(()=>()=>{request.current++},[])
 return <fieldset className="book-image-fields wide" disabled={disabled}><legend>표지와 책등</legend>
 <label>표지 이미지 링크<input type="url" value={book.cover||''} placeholder="https://… (이미지 주소)" onChange={e=>{onChange({cover:e.target.value});setCoverStatus('')}}/></label>
 <small>표지는 내 책장과 책 상세 화면에, 책등은 도서관 서가에 표시됩니다.</small>
 {book.cover&&<div className="cover-preview"><CoverImage url={book.cover} title={book.title||'표지 미리보기'} onStatus={setCoverStatus}/><p role="status">{normalizeCoverUrl(book.cover)?coverStatus:'http 또는 https 이미지 주소를 입력해주세요.'}</p><button type="button" onClick={()=>{onChange({cover:''});setCoverStatus('')}}>표지 제거</button></div>}
 <label>책등 이미지 추가<input type="file" accept="image/jpeg,.jpg,.jpeg" onChange={async e=>{
  const file=e.target.files?.[0];e.target.value='';if(!file)return
  const ticket=++request.current;onBusy?.(true);setMessage('책등 이미지를 준비하고 있습니다…')
  try{const spine=await importSpine(file);if(ticket===request.current){onChange({spine});setMessage('책등을 불러왔습니다. 저장하면 서가에도 반영됩니다.')}}catch(error){if(ticket===request.current)setMessage(error.message)}finally{if(ticket===request.current)onBusy?.(false)}
 }}/></label><small>10MB 이하 JPG·JPEG. 책등이 없으면 표지와 제목으로 표시합니다.</small>
 {spineSource(book.spine)&&<div className="spine-preview"><img src={spineSource(book.spine)} alt="책등 미리보기"/><button type="button" onClick={()=>{onChange({spine:''});setMessage('저장하면 표지와 제목으로 표시합니다.')}}>책등 제거</button></div>}
 {message&&<p role="status">{message}</p>}
 </fieldset>
}
