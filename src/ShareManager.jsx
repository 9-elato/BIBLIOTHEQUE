import React,{useEffect,useState} from 'react'
import {catalogSnapshot,validShareCode} from './shareCatalog.js'
import {cleanKey,validKey} from './manorAccess.js'
import {readMovieJournal} from './movieJournal.js'
import {recordStorage} from './recordStorage.js'
import {readArchive} from './libraryArchive.js'

export function ShareLink({code}){
 const [copied,setCopied]=useState(false)
 const link=new URL(location.pathname,location.origin)
 link.searchParams.set('share',code)
 return <div className="share-link">
  <a href={link.href} target="_blank" rel="noopener noreferrer">공유 서가 {code} ↗</a>
  <button type="button" onClick={async()=>{
   try{await navigator.clipboard.writeText(link.href);setCopied(true)}
   catch{setCopied(false);window.prompt('아래 링크를 복사하세요.',link.href)}
  }}>{copied?'복사 완료':'공유 링크 복사'}</button>
 </div>
}

export function SharePin({label='개인 기록 PIN 4자리',value,onChange}){
 return <label>{label}<input type="password" inputMode="numeric" pattern="[0-9]{4}" required autoComplete="off"
  placeholder="····" maxLength={4} value={value} onChange={e=>onChange(e.target.value.replace(/\D/g,''))}/></label>
}

export default function ShareManager({manor,books,open,close,busy}){
 const [info,setInfo]=useState(null),[pin,setPin]=useState(''),[again,setAgain]=useState(''),[key,setKey]=useState('')
 const [pending,wait]=useState(false),[message,tell]=useState(''),[change,setChange]=useState(false)
 const disabled=busy||pending
 useEffect(()=>{
  let active=true
  manor.share('mine').then(value=>{if(active)setInfo(value)}).catch(e=>{if(active)tell(e.message)})
  return()=>{active=false}
 },[manor])
 async function manage(op){
  if(disabled)return
  wait(true);tell('')
  try{
   if(op==='mine'){setInfo(await manor.share('mine'));return}
   const args={code:info.code,revision:info.revision}
   if(op==='publish'||op==='rotate'){
    if(!validShareCode(pin)||pin!==again)throw Error('PIN 4자리를 두 번 똑같이 입력해 주세요.')
    if(pin===info.code)throw Error('공유 번호와 다른 PIN을 정해 주세요.')
    args.pin=pin
    if(info.configured){
     args.recovery=cleanKey(key)
     if(!validKey(args.recovery))throw Error('도서관 복구 키를 입력해 주세요.')
    }
   }
   if(op==='publish'||op==='refresh'){
    if(!await manor.sync())throw Error('먼저 서버 저장 상태를 확인하세요.')
    const snapshot=catalogSnapshot(books,readMovieJournal(),JSON.parse(recordStorage.getItem('mll-book-links-v1')||'{}'),readArchive(recordStorage))
    args.catalog=snapshot.publicData;args.notes=snapshot.privateData
   }
   const result=await manor.share(op,args)
   if(info.code)close(info.code)
   setChange(false)
   if(op==='revoke'){setInfo({code:null});tell('공유를 해제했습니다. 내 서가의 원본은 그대로입니다.')}
   else if(op==='refresh'){setInfo({...info,revision:result.revision});tell('지금 서가의 기록을 공유했습니다.')}
   else{setInfo(result);tell('공유 링크와 PIN은 따로 전달해 주세요.')}
  }catch(e){tell(e.message)}
  finally{setPin('');setAgain('');setKey('');wait(false)}
 }
 return <section className="share-manager">
  <h3>내 기록 공유</h3>
  {!info&&<button type="button" disabled={disabled} onClick={()=>manage('mine')}>내 공유 번호 확인</button>}
  {info?.code&&<>
   <ShareLink key={info.code} code={info.code}/>
   {info.configured&&<>
    <button type="button" disabled={disabled} onClick={()=>open(info.code)}>내 공유 서가 열기</button>
    <p>공유한 뒤에 쓴 기록은 직접 갱신할 때 반영됩니다.</p>
    <details><summary>공유 관리</summary>
     <button type="button" disabled={disabled} onClick={()=>{setChange(!change);setPin('');setAgain('');setKey('')}}>{change?'변경 취소':'공유 PIN 변경'}</button>
     <button type="button" disabled={disabled} onClick={async()=>{
      if(confirm('공유 서가에서만 편집한 내용이 현재 내 서가의 책·영화 기록으로 교체됩니다. 갱신할까요?'))await manage('refresh')
     }}>현재 기록으로 갱신</button>
     <button type="button" disabled={disabled} onClick={()=>manage('mine')}>공유 상태 다시 확인</button>
    </details>
   </>}
   <button type="button" disabled={disabled} onClick={()=>{
    if(confirm('공유 번호와 공유 서가에서만 작성한 기록을 삭제할까요? 내 개인 서가는 유지됩니다.'))manage('revoke')
   }}>공유 해제</button>
  </>}
  {info&&(!info.configured||change)&&<form onSubmit={e=>{e.preventDefault();manage(info.code?'rotate':'publish')}}>
   <p>{info.code?'기존 공유 번호와 기록은 그대로 유지됩니다.':'현재 서가의 책과 영화 목록을 공개합니다.'} 링크와 PIN을 모두 아는 사람은 감상, 인용문, 문학 분석과 관람 정보까지 읽을 수 있습니다.</p>
   {change&&<label>도서관 복구 키<input type="password" autoComplete="off" required value={key} onChange={e=>setKey(e.target.value)}/></label>}
   <SharePin value={pin} onChange={setPin}/>
   <SharePin label="PIN 확인" value={again} onChange={setAgain}/>
   <button disabled={disabled||!validShareCode(pin)||!validShareCode(again)}>{info.code?'공유 PIN 저장':'PIN 설정하고 공유하기'}</button>
  </form>}
  {message&&<p role="status">{message}</p>}
 </section>
}
