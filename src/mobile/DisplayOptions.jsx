import React,{useEffect,useRef,useState} from 'react'
import {Maximize,Minimize,House,X} from 'lucide-react'
import {SheetHandle} from './SheetHandle.jsx'

const active=()=>!!(document.fullscreenElement||document.webkitFullscreenElement)
export default function DisplayOptions({compact=false}){
 const [full,setFull]=useState(active),[message,setMessage]=useState('')
 const guide=useRef()
 const installed=navigator.standalone||window.matchMedia?.('(display-mode: standalone)').matches
 const canFull=document.fullscreenEnabled||document.webkitFullscreenEnabled
 const url=new URL(import.meta.env.BASE_URL,location.origin).href
 useEffect(()=>{
  const change=()=>setFull(active())
  document.addEventListener('fullscreenchange',change)
  document.addEventListener('webkitfullscreenchange',change)
  return ()=>{document.removeEventListener('fullscreenchange',change);document.removeEventListener('webkitfullscreenchange',change)}
 },[])
 const help=(text='')=>{setMessage(text);guide.current.showModal()}
 async function toggle(){
  const el=document.documentElement
  try{
   if(active())await (document.exitFullscreen||document.webkitExitFullscreen).call(document)
   else if(el.requestFullscreen)await el.requestFullscreen({navigationUI:'hide'})
   else await el.webkitRequestFullscreen()
  }catch{help('이 화면에서는 전체 화면으로 전환할 수 없어요.')}
 }
 async function copy(){
  try{await navigator.clipboard.writeText(url);setMessage('도서관 주소를 복사했어요.')}
  catch{setMessage('아래 주소를 길게 눌러 복사해 주세요.')}
 }
 return <div className={'display-options'+(compact?' display-compact':'')}>
  {canFull&&<button type="button" onClick={toggle} aria-label={full?'전체 화면 종료':'전체 화면'}>{full?<Minimize size={18}/>:<Maximize size={18}/>}<span>{full?'전체 화면 종료':'전체 화면'}</span></button>}
  {!installed&&<button type="button" onClick={()=>help()} aria-label="홈 화면 추가"><House size={18}/><span>홈 화면 추가</span></button>}
  <dialog ref={guide} className="display-guide" aria-label="홈 화면에 추가" onCancel={e=>e.stopPropagation()} onKeyDown={e=>e.stopPropagation()}>
   <SheetHandle initial={.68}/>
   <header><strong>홈 화면에서 바로 열기</strong><button type="button" aria-label="안내 닫기" onClick={()=>guide.current.close()}><X size={19}/></button></header>
   <p>카카오톡에서 열었다면 아래 주소를 복사해 Safari 또는 Chrome에서 여세요.</p>
   <h3>iPhone · iPad</h3><p>Safari의 공유 메뉴에서 ‘홈 화면에 추가’를 선택하고 ‘웹 앱으로 열기’를 켜세요.</p>
   <h3>Android</h3><p>Chrome의 ⋮ 메뉴에서 ‘홈 화면에 추가’를 누르고 설치를 선택하세요.</p>
   <p>홈 화면 아이콘으로 실행하세요. 브라우저마다 저장 공간이 달라 기존 계정으로 다시 연결해야 할 수 있습니다.</p>
   <code>{url}</code>
   <button type="button" onClick={copy}>도서관 주소 복사</button>
   {message&&<p role="status">{message}</p>}
  </dialog>
 </div>
}
