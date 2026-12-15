import React from 'react'
import {types,numberOf,baseTitle,compareBooks} from './workGroups.js'

export default function VolumeFields({book,library,archive,change}){
 const link=book.link,groups=Object.values(archive.groups||{})
 const candidates=library.filter(b=>b.id!==book.id).map(b=>({...b,link:archive.books[b.id]?.volume})).map(b=>({b,...compareBooks(book,b)}))
 const hints=candidates.filter(c=>c.likely||link&&c.b.link?.id===link.id)
 const patch=v=>change({...link,...v})
 return <fieldset className="volume-fields"><legend>작품 연결</legend>
 <label>출판 형태<select value={link?.type||''} onChange={e=>change(e.target.value?{type:e.target.value,id:crypto.randomUUID(),name:book.series||baseTitle(book.title),no:numberOf(book.title)}:null)}>
 <option value="">독립 도서 · 연결 안 함</option>{Object.entries(types).map(([k,l])=><option key={k} value={k}>{l}</option>)}</select></label>
 {link&&<><p>{link.type==='split'?'하나의 작품을 나누어 출판한 경우입니다.':'각 권을 독립 작품으로 보관합니다.'}</p>
 <div className="edit-grid"><label>작품군<select value={groups.some(g=>g.id===link.id)?link.id:''} onChange={e=>{const g=groups.find(x=>x.id===e.target.value);patch({id:g?.id||crypto.randomUUID(),name:g?.name||baseTitle(book.title)})}}>
 <option value="">새 작품군 만들기</option>{groups.filter(g=>g.type===link.type).map(g=><option key={g.id} value={g.id}>{g.name} · {library.find(b=>b.id===g.members[0].id)?.author} · {g.id.slice(0,5)}</option>)}</select></label>
 {!archive.groups?.[link.id]&&<label>작품군 이름<input value={link.name} onChange={e=>patch({name:e.target.value})}/></label>}
 <label>권차<input type="number" min="1" step="1" value={link.no} onChange={e=>patch({no:e.target.value})}/></label></div></>}
 {hints.length>0&&<details open><summary>연결 후보 확인 · {hints.length}권</summary>
 {hints.map(({b,matches,different})=><p key={b.id}><b>{b.title} · {b.author}</b>　{b.link?types[b.link.type]+' · '+b.link.name+' '+b.link.no+'권':'미연결'}<br/>일치 · {matches.join(', ')||'없음'}　차이 · {different.join(', ')||'없음'}
 {b.link&&link?.id!==b.link.id&&<button type="button" onClick={()=>change({id:b.link.id,type:b.link.type,name:b.link.name,no:numberOf(book.title)})}>이 작품군에 연결</button>}</p>)}
 <small>미연결 도서는 작품 정보 수정에서 같은 작품군을 선택해 주세요.</small></details>}
 </fieldset>
}
