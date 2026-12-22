import React,{useState} from 'react'
import {cafeMenu,cafeGoods,catalogItems,saveCatalog} from './cafeCatalog.js'
import {GOODS_CATEGORIES} from './cafeGoods.js'
import {posterSource} from './cafePoster.js'
import CafeImageField from './CafeImageField.jsx'
import MenuItemArt from './MenuItemArt.jsx'
import GoodsArt from './CafeGoodsArt.jsx'
import './cafeEditing.css'
export default function CafeCatalogEditor({config,kind,onSave,onClose}){
 const [items,setItems]=useState(()=>catalogItems(kind==='menu'?cafeMenu(config):cafeGoods(config),kind)),[index,setIndex]=useState(0),[busy,setBusy]=useState(false),[error,setError]=useState('')
 const selected=items[index],label=kind==='menu'?'메뉴':'굿즈'
 const change=(key,value)=>setItems(list=>list.map((item,i)=>i===index?{...item,[key]:value}:item))
 const move=delta=>{setItems(list=>{const next=[...list];[next[index],next[index+delta]]=[next[index+delta],next[index]];return next});setIndex(index+delta)}
 return <section className="cafe-content-editor" aria-label={label+' 편집'}><p className="eyebrow">BOOk · COLLECTION EDITOR</p><h2>{label} 편집</h2><p>항목을 골라 이름과 이미지를 바꾸세요. 저장하면 진열과 안내에 함께 반영됩니다.</p>
 <fieldset disabled={busy}><legend>{label} 목록</legend><div className="cafe-editor-layout"><nav className="cafe-editor-index" aria-label={label+' 항목 선택'}>{items.map((item,i)=><button type="button" key={item.id} aria-pressed={i===index} onClick={()=>setIndex(i)}>{i+1}. {item.name||'이름 없음'}</button>)}</nav>
 {selected?<div className="cafe-editor-fields"><label>이름<input value={selected.name} onChange={e=>change('name',e.target.value)} maxLength={100}/></label><label>설명<textarea value={selected.description||''} onChange={e=>change('description',e.target.value)} rows={3}/></label>
 {kind==='menu'?<><label>가격 안내<input value={selected.price||''} onChange={e=>change('price',e.target.value)}/></label><label>메뉴 종류<select value={selected.kind||'auto'} onChange={e=>change('kind',e.target.value)}><option value="auto">이름·설명으로 구분</option><option value="drink">음료</option><option value="dessert">디저트</option></select></label></>:<label>굿즈 분류<select value={selected.category||'책갈피·문구'} onChange={e=>change('category',e.target.value)}>{GOODS_CATEGORIES.filter(c=>!['전체','새 굿즈'].includes(c)).map(c=><option key={c}>{c}</option>)}</select></label>}
 <CafeImageField key={selected.id} label={label+' 이미지'} value={selected.image} onChange={v=>change('image',v)} onBusy={setBusy} onError={setError}/>
 {!selected.image&&<div className="cafe-default-art">{kind==='menu'?<MenuItemArt item={selected} temperature="hot"/>:<GoodsArt name={selected.artName||selected.name}/>}<small>이미지가 없으면 기본 그림을 사용합니다.</small></div>}
 <div className="choice-row"><button type="button" disabled={index===0} onClick={()=>move(-1)}>앞으로</button><button type="button" disabled={index===items.length-1} onClick={()=>move(1)}>뒤로</button><button type="button" onClick={()=>{setItems(list=>list.filter((_,i)=>i!==index));setIndex(Math.max(0,index-1))}}>이 항목 제거</button></div>
 </div>:<p>등록된 {label}가 없습니다. 새 항목을 추가해보세요.</p>}</div>
 <button type="button" onClick={()=>{setItems(list=>[...list,{id:crypto.randomUUID(),name:'새 '+label,image:'',description:'',price:'',kind:'drink',category:'책갈피·문구'}]);setIndex(items.length)}}>＋ {label} 추가</button>
 <details open><summary>진열 미리보기 · {kind==='goods'?'앞 8개가 두 단에 놓입니다':'메뉴판'}</summary>
 <div className="cafe-display-preview">{items.slice(0,kind==='goods'?8:items.length).map((row,n)=><figure key={row.id} data-current={n===index}>
  {row.image&&posterSource(row.image)?<img src={posterSource(row.image)} alt=""/>:kind==='menu'?<MenuItemArt item={row} temperature="hot"/>:<GoodsArt name={row.artName||row.name}/>}
  <figcaption title={row.name}>{row.name}</figcaption>
 </figure>)}</div>{selected?.name.length>14&&<p>긴 이름은 작은 명패에서 축소됩니다. 전체 이름은 안내 목록에 표시됩니다.</p>}</details>
 <div className="cafe-editor-actions"><button type="button" onClick={async()=>{setBusy(true);setError('');try{if(await onSave(saveCatalog(config,kind,items))===false){setError('저장하지 못했습니다. 편집 내용은 유지됩니다.');return}onClose()}catch(error){setError(error.message)}finally{setBusy(false)}}}>{label} 저장</button><button type="button" onClick={onClose}>취소</button></div></fieldset><p role="alert">{error}</p></section>
}
