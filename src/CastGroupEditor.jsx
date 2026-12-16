import React,{useState} from 'react'
import {Face} from './CastPortrait.jsx'
import {norm} from './literaryData.js'

export default function CastGroupEditor({people,groups,selected,onCommit}){
 const [ids,setIds]=useState(null),[name,setName]=useState('')
 const open=()=>{setName('');setIds(selected?[selected]:[])}
 function toggle(id){
  setIds(previous=>previous.includes(id)?previous.filter(v=>v!==id):[...previous,id])
 }
 function apply(label){
  const existing=groups.find(g=>g.key===norm(label))
  onCommit(ids,existing?.label||label.trim());setIds(null)
 }
 return <div className="cast-group-editor">
  {!ids?<button type="button" onClick={open}>그룹 묶기</button>:<fieldset>
   <legend>함께 묶을 인물 · {ids.length}명</legend>
   <div className="cast-members">{people.map(p=><button key={p.id} type="button" aria-pressed={ids.includes(p.id)} onClick={()=>toggle(p.id)}>
    <Face id={p.portrait} size={26}/><span>{p.name}{p.group&&<small>{p.group}</small>}</span>
   </button>)}</div>
   <label>그룹 이름<input maxLength={32} placeholder="예를 들면 고무라 도서관" value={name} onChange={e=>setName(e.target.value)}/></label>
   {groups.length>0&&<div className="cast-tools" aria-label="기존 그룹 선택">{groups.map(g=>
    <button type="button" key={g.key} aria-pressed={norm(name)===g.key} onClick={()=>setName(g.label)}>{g.label}</button>)}</div>}
   <small>선택한 인물만 옮깁니다. 기존 관계는 그대로 남아요.</small>
   <div className="cast-tools">
    <button type="button" className="accent" disabled={!ids.length||!name.trim()} onClick={()=>apply(name)}>그룹 적용</button>
    {groups.length>0&&<button type="button" disabled={!people.some(p=>p.group&&ids.includes(p.id))} onClick={()=>apply('')}>그룹에서 빼기</button>}
    <button type="button" onClick={()=>setIds(null)}>취소</button>
   </div>
  </fieldset>}
 </div>
}
