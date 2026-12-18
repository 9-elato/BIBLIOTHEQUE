import {BookImagesView} from './BookImageFields.jsx'
import {MovieDetailsView} from './MovieRecordFields.jsx'
import {movieRatingLabel} from './movieDetails.js'
import SharedRecordEditor from './SharedRecordEditor.jsx'
import React,{useEffect,useRef,useState} from 'react'
import {catalogSnapshot,validShareCode} from './shareCatalog.js'
import {readMovieJournal} from './movieJournal.js'
import {recordStorage} from './recordStorage.js'
import {aladinLink} from './bookLinks.js'
import {readArchive} from './libraryArchive.js'
import BookLiteraryArchive from './BookLiteraryArchive.jsx'
export default function ShareAccess({db,session,books=[],draftRef}){
 const [code,setCode]=useState(()=>new URLSearchParams(window.location.search).get('share')||''),[catalog,setCatalog]=useState(null),[privateData,setPrivateData]=useState(null),[message,setMessage]=useState(''),[busy,setBusy]=useState(false),[ownCode,setOwnCode]=useState(''),timer=useRef(),request=useRef(0),access=useRef(null),ownDraft=useRef(null),draftCache=draftRef||ownDraft
 useEffect(()=>()=>{access.current=null;clearTimeout(timer.current);request.current++},[])
 useEffect(()=>{draftCache.current=null;request.current++;clearTimeout(timer.current);setBusy(false);access.current=null;setPrivateData(null);setCatalog(null);setOwnCode('')},[session?.user?.id])
 const rpc=async(name,args)=>{if(!db)throw Error('서버 연결이 필요합니다.');const {data,error}=await db.rpc(name,args);if(error)throw Error(error.code==='PGRST202'?'공유 서버 설정이 아직 없습니다. Supabase에서 short-code-sharing.sql을 실행해 주세요.':error.message);return data}
 async function run(action){if(busy)return;const ticket=++request.current;setBusy(true);setMessage('');try{await action(()=>request.current===ticket)}catch(e){if(request.current===ticket)setMessage(e.message)}finally{if(request.current===ticket)setBusy(false)}}
 const owner=!!session?.user&&(!session.manor||session.manor.linked)
 const ownerRpc=(method,args={})=>session.manor?session.manor.share(method,args):rpc(method,{...args,p_ticket:null})
 const lock=()=>{access.current=null;setPrivateData(null);clearTimeout(timer.current)}
 const openNotes=()=>run(async live=>{
  const data=await ownerRpc('open_owner_notes',{p_code:code})
  if(!live())return
  if(!data?.ok)throw Error('이 서가를 만든 계정에서만 기록을 열 수 있습니다.')
  access.current={token:data.token,revision:data.revision}
  setCatalog(data.catalog);setPrivateData(data.notes);clearTimeout(timer.current)
  timer.current=setTimeout(()=>{lock();setMessage('10분이 지나 닫았습니다. 다시 열면 이 창에서 이어 쓸 수 있습니다.')},600000)
 })
 return <section className="share-access"><h3>{catalog?'공유 서가':'공유 서가 열기'}</h3><p>공유 번호로 공개된 책·영화 목록만 볼 수 있습니다. 개인 비밀번호를 공유하지 마세요.</p>
 {!catalog&&<form onSubmit={e=>{e.preventDefault();if(!validShareCode(code))return setMessage('4자리 숫자를 입력하세요.');access.current=null;setPrivateData(null);setCatalog(null);run(async live=>{const data=await rpc('read_shared_catalog',{p_code:code});if(!live())return;if(!data)throw Error('번호가 없거나 공유 기간이 끝났습니다.');setCatalog(data);setMessage('공개 목록을 열었습니다.')})}}>
 <label>4자리 공유 번호<input type="password" autoComplete="off" inputMode="numeric" pattern="[0-9]{4}" maxLength={4} value={code} onChange={e=>{draftCache.current=null;clearTimeout(timer.current);setCode(e.target.value);setMessage('');setCatalog(null);access.current=null;setPrivateData(null);request.current++;setBusy(false)}} required/></label><button disabled={busy||!db}>공유 서가 열기</button></form>}
 {catalog&&<><p>공개된 책·영화 목록입니다.</p><div className="journal-actions"><button disabled={busy} onClick={()=>{if(draftCache.current&&!confirm('작성 중인 내용이 있습니다. 복사해 두셨나요? 최신 목록을 다시 불러옵니다.'))return;run(async live=>{const data=await rpc('read_shared_catalog',{p_code:code});if(!live())return;if(!data)throw Error('공유가 해제되었습니다.');clearTimeout(timer.current);access.current=null;draftCache.current=null;setPrivateData(null);setCatalog(data);setMessage('최신 목록을 불러왔습니다.')})}}>최신 목록 불러오기</button><button onClick={async()=>{const u=new URL(window.location.href);u.searchParams.set('share',code);try{await navigator.clipboard.writeText(u.href);setMessage('공유 링크를 복사했습니다.')}catch{setMessage('아래 공유 링크를 길게 누르거나 마우스 오른쪽 버튼으로 복사하세요.')}}}>공유 링크 복사</button><button disabled={busy} onClick={()=>{if(draftCache.current&&!confirm('저장하지 않은 내용을 닫을까요?'))return;request.current++;clearTimeout(timer.current);access.current=null;draftCache.current=null;setPrivateData(null);setCatalog(null);setCode('');setMessage('공유 서가를 닫았습니다.')}}>공유 서가 닫기</button></div><p><a href={(()=>{const u=new URL(window.location.href);u.searchParams.set('share',code);return u.href})()}>공유 화면 링크</a></p>
 {owner&&(privateData?<button onClick={lock}>내 기록 닫기</button>:<button disabled={busy} onClick={openNotes}>소유자 기록 열기</button>)}
 {privateData&&<SharedRecordEditor accountArchive={session?.user?()=>readArchive(recordStorage):null} draftCache={draftCache} catalog={catalog} notes={privateData} busy={busy} aiAccess={{db,sharedCode:code,getSharedToken:()=>access.current?.token}} onSave={async(next,revision,base)=>{
 if(busy)throw Error('저장 중입니다.');const credential=access.current;if(!credential?.token)throw Error('소유자 기록을 다시 열어 주세요.');
 const ticket=request.current;setBusy(true);try{const result=await rpc('save_shared_records',{p_code:code,p_token:credential.token,p_revision:revision??credential.revision,p_public:next.catalog,p_private:next.notes});
 if(ticket!==request.current||access.current!==credential)throw Error('잠금 상태가 변경되었습니다. 다시 열어 확인하세요.');
 if(!result?.ok){const error=Error(result?.reason==='conflict'?'다른 기기의 수정과 비교해 주세요. 비교 화면이 없다면 공유 설정 SQL을 최신 버전으로 실행해 주세요.':'편집 시간이 끝났습니다. 이 창의 수정본은 유지됩니다. 소유자 기록을 다시 열어 주세요.');if(result?.reason==='conflict'&&result.catalog&&result.notes)error.conflict={base:base||{catalog,notes:privateData},mine:next,server:{catalog:result.catalog,notes:result.notes},revision:result.revision};throw error}
 access.current={...credential,revision:result.revision};setCatalog(next.catalog);setPrivateData(next.notes);setMessage('서버에 저장했습니다. 다른 기기에서 다시 열면 수정한 내용이 표시됩니다.');
 }finally{if(ticket===request.current)setBusy(false)}
 }}/>}<h3>공유한 책</h3>{(catalog.books||[]).map(b=><article key={b.id}><strong>{b.title}</strong><p>{b.author}</p>{aladinLink(b.url)&&<a href={aladinLink(b.url)} target="_blank" rel="noopener noreferrer">알라딘 도서 정보 ↗</a>}{privateData?.books?.filter(n=>n.id===b.id).map(n=><div key={n.id}><BookImagesView book={{...b,...n}}/><p className="read-text">{n.notes}</p>{n.quote&&<blockquote>{n.quote}</blockquote>}{n.literature&&<details><summary>문학 기록·관계도·독서 이력 보기</summary><BookLiteraryArchive key={b.id+access.current?.revision} book={b} entry={n.literature} privateSession editable={false}/></details>}</div>)}</article>)}
 <h3>공유한 영화</h3>{(catalog.films||[]).map(f=><article key={f.id}><strong>{f.title}</strong><p>{f.director} · {f.status} · {f.date} · {movieRatingLabel(f.rating)}</p>{privateData?.films?.filter(n=>n.id===f.id).map(n=><div key={n.id}><MovieDetailsView record={{...f,...n}}/><p className="read-text">{n.notes}</p></div>)}</article>)}</>}
 {owner&&<details><summary>내 목록 공유</summary>
  <p>처음 발급할 때 현재 서가를 복사합니다. 이미 공유한 서가는 편집한 내용을 유지합니다. 비공개 기록은 소유자만 열 수 있습니다.</p>
  <button disabled={busy||!db} onClick={()=>run(async live=>{
   const snapshot=catalogSnapshot(books,readMovieJournal(),JSON.parse(recordStorage.getItem('mll-book-links-v1')||'{}'),readArchive(recordStorage))
   const value=await ownerRpc('publish_shared_catalog',{p_public:snapshot.publicData,p_private:snapshot.privateData})
   if(live())setOwnCode(value)
  })}>내 공유 번호 확인·발급</button>
  {ownCode&&<p>공유 번호 <strong>{ownCode}</strong> · <a href={'?share='+ownCode}>공유 화면 링크</a></p>}
  <button disabled={busy||!db} onClick={()=>{
   if(!confirm('공유 서가와 이곳에서만 작성한 기록을 삭제할까요?'))return
   run(async live=>{
    await ownerRpc('revoke_shared_catalog')
    if(live()){lock();draftCache.current=null;setOwnCode('');setCatalog(null);setMessage('공유를 해제했습니다.')}
   })
  }}>공유 해제</button>
 </details>}
 <p role="status">{message}</p></section>
}
