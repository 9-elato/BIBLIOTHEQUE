import React,{useEffect,useRef,useState} from 'react'
import {perfumes,teas} from './scentCollection.js'
import {SCENT_DEFAULTS} from './scentProfiles.js'
import {readScentRecords,scentProfile,saveScentProfile} from './scentRecords.js'
import {importPoster,posterSource} from './cafePoster.js'
import {normalizeCoverUrl} from './coverUrl.js'
import './scentRoom.css'

function ProductImage({profile,name}){
 const [failed,setFailed]=useState(false),[large,setLarge]=useState(false),src=posterSource(profile.image)
 useEffect(()=>{setFailed(false);setLarge(false)},[src])
 return <figure className={'scent-product-image'+(large?' is-large':'')}>
  {src&&!failed?<button type="button" aria-label={name+(large?' 이미지 줄이기':' 이미지 크게 보기')} aria-expanded={large} onClick={()=>setLarge(!large)}><img src={src} alt={name} onError={()=>setFailed(true)} referrerPolicy="no-referrer"/></button>:<div className="scent-image-empty">{failed?'이미지를 불러오지 못했어요. 링크를 바꾸거나 사진을 올려주세요.':'아직 사진이 없습니다. 이미지 링크나 사진을 추가해보세요.'}</div>}
  {profile.imageCaption&&<figcaption>{profile.imageCaption}</figcaption>}
 </figure>
}
export default function ScentRoomPanel({kind}){
 const [category,itemId]=kind.split(':'),isPerfume=category==='perfume',items=isPerfume?perfumes:teas
 const [selected,setSelected]=useState(()=>Math.max(0,items.findIndex(item=>item.id===itemId)))
 const [records,setRecords]=useState({}),[draft,setDraft]=useState(null),[message,setMessage]=useState(''),[storageError,setStorageError]=useState(''),[busy,setBusy]=useState(false)
 const request=useRef(0),baseline=useRef(null)
 const item=items[selected],profile=scentProfile(item.id,records)
 useEffect(()=>{
  const refresh=()=>{try{setRecords(readScentRecords());setStorageError('')}catch(e){setStorageError(e.message)}}
  refresh();window.addEventListener('library-records-updated',refresh);window.addEventListener('library-records-dirty',refresh);window.addEventListener('storage',refresh)
  return()=>{request.current++;window.removeEventListener('library-records-updated',refresh);window.removeEventListener('library-records-dirty',refresh);window.removeEventListener('storage',refresh)}
 },[])
 const fields=[['description',isPerfume?'향':'향과 맛'],['features','특징 · 나의 인상'],['background','배경'],...(isPerfume?[['top','탑 노트'],['middle','미들 노트'],['base','베이스 노트'],['duration','내 지속력 기록']]:[['blend','찻잎 · 블렌드'],['brewing','나의 우리는 방법']]),['notes','자유 메모']]
 const update=(key,value)=>setDraft(d=>({...d,[key]:value}))
 const begin=()=>{baseline.current=profile;setDraft({...profile,tags:profile.tags.join(', ')});setMessage('')}
 return <section className="scent-room-panel">
  <p className="eyebrow">향과 차의 방</p><h2>{isPerfume?'향수 진열장':'찻잎과 다구'}</h2>
  <p>마음에 남은 향과 맛을 사진, 설명, 나만의 태그로 기록하세요.</p>
  <div className="choice-row">{items.map((product,i)=><button type="button" key={product.id} disabled={!!draft||busy} aria-pressed={i===selected} onClick={()=>{setSelected(i);setMessage('')}}>{[product.brand,product.name].filter(Boolean).join(' ')}</button>)}</div>
  {storageError&&<p role="alert">{storageError}</p>}
  <article><p className="eyebrow">{item.brand}</p><h3>{item.name}</h3>
   <ProductImage profile={draft||profile} name={[item.brand,item.name].filter(Boolean).join(' ')}/>
   {draft?<form onSubmit={e=>{e.preventDefault();if(busy||storageError)return;try{saveScentProfile(item.id,draft,baseline.current);setDraft(null);setMessage('저장했습니다. 같은 계정으로 로그인한 기기에서는 기록 동기화에 포함됩니다.')}catch(error){setMessage(error.message)}}}>
    <fieldset disabled={busy||!!storageError}><legend>사진과 설명 수정</legend>
     <label>이미지 주소<input type="url" value={draft.image.startsWith('data:')?'':draft.image} placeholder={draft.image.startsWith('data:')?'업로드한 사진 사용 중':'https://… 이미지 파일 주소'} onChange={e=>{update('image',e.target.value);update('imageCaption','')}}/></label>
     <label>사진 업로드<input type="file" accept="image/jpeg,image/png,image/webp" onChange={async e=>{
      const file=e.target.files?.[0];e.target.value='';if(!file)return
      const ticket=++request.current;setBusy(true);setMessage('사진을 준비하고 있습니다…')
      try{const image=await importPoster(file,{maxEdge:720,quality:.76});if(ticket!==request.current)return;if(image.length>260000)throw Error('사진 용량이 큽니다. 더 작은 사진을 선택해주세요.');setDraft(d=>({...d,image,imageCaption:''}));setMessage('사진을 추가했습니다. 저장을 눌러주세요.')}
      catch(error){if(ticket===request.current)setMessage(error.message)}finally{if(ticket===request.current)setBusy(false)}
     }}/></label><small>JPG·PNG·WebP, 10MB 이하. 저장할 때 사용할 작은 이미지로 변환합니다.</small>
     <div className="scent-actions">{SCENT_DEFAULTS[item.id]?.image&&<button type="button" onClick={()=>setDraft(d=>({...d,image:SCENT_DEFAULTS[item.id].image,imageCaption:SCENT_DEFAULTS[item.id].imageCaption||''}))}>기본 상품 이미지</button>}<button type="button" onClick={()=>setDraft(d=>({...d,image:'',imageCaption:''}))}>이미지 제거</button></div>
     <label>사진 설명<input value={draft.imageCaption} maxLength={6000} onChange={e=>update('imageCaption',e.target.value)}/></label>
     {fields.map(([key,label])=><label key={key}>{label}<textarea rows={key==='description'||key==='notes'?4:2} value={draft[key]} maxLength={6000} onChange={e=>update(key,e.target.value)}/></label>)}
     <label>내 태그<input value={draft.tags} placeholder="Italy, 포근함, 봄" onChange={e=>update('tags',e.target.value)}/></label><small>쉼표로 구분해 최대 20개를 적을 수 있어요.</small>
     <label>상품 정보 출처<input type="url" value={draft.source} placeholder="https://…" onChange={e=>update('source',e.target.value)}/></label>
    </fieldset>
    <div className="scent-actions"><button disabled={busy||!!storageError} type="submit">저장</button><button type="button" disabled={busy} onClick={()=>{setDraft(null);setMessage('수정 내용을 취소했습니다.')}}>취소</button></div>
   </form>:<><dl className="scent-details">{fields.filter(([key])=>profile[key]).map(([key,label])=><div key={key}><dt>{label}</dt><dd>{profile[key]}</dd></div>)}</dl>
    {!!profile.tags.length&&<div className="scent-tags" aria-label="사용자 태그">{profile.tags.map(tag=><span key={tag}>#{tag}</span>)}</div>}
    {normalizeCoverUrl(profile.source)&&<p><a href={normalizeCoverUrl(profile.source)} target="_blank" rel="noreferrer">상품 정보 출처</a></p>}
    <button type="button" disabled={!!storageError} onClick={begin}>이미지·설명 수정</button></>}
  </article>
  <p role="status">{message}</p>
  {!draft&&!isPerfume&&Object.keys(records[item.id]?.days||{}).sort().reverse().map(day=><button key={day} onClick={()=>window.dispatchEvent(new CustomEvent('library-open-day',{detail:day}))}>{day} 독서 기록 보기</button>)}<p className="help-text">사진은 누르면 크게 볼 수 있습니다. 개인 기록은 현재 브라우저에 저장되며, 계정 로그인 시 기존 기록 동기화를 사용합니다.</p>
 </section>
}
