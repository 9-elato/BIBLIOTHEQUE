import {useEffect,useRef,useState} from 'react'
import {recordAccount,draftStorage,inVault} from './recordStorage.js'
import {draftKey,readEditorDraft,writeEditorDraft} from './editorDrafts.js'
export default function useEditorDraft(id,initial,{persist=true}={}){
 const [key]=useState(()=>draftKey(recordAccount(),id)),[loaded]=useState(()=>{const fallback=typeof initial==='function'?initial():initial;if(!persist)return {value:fallback,error:''};try{return {...readEditorDraft(draftStorage(),key,fallback),error:''}}catch(e){return {value:fallback,error:e.message}}})
 const [value,setValue]=useState(loaded.value),[status,setStatus]=useState(loaded.error|| (!persist?'이 창에서 편집 중 · 서버 저장 전에는 다른 기기에 보이지 않습니다.':loaded.restored?'이 기기의 임시 기록을 복원했습니다.':inVault()?'작성 중인 내용은 개인 도서관에 임시 저장됩니다.':'작성 중인 내용은 이 기기에 임시 저장됩니다.'))
 const latest=useRef(value),timer=useRef(),dirty=useRef(false),mounted=useRef(true)
 const flush=()=>{clearTimeout(timer.current);if(!dirty.current||loaded.error)return;if(!persist){if(mounted.current)setStatus('편집 중 · 서버에 저장해야 다른 기기에서도 볼 수 있습니다.');return}try{writeEditorDraft(draftStorage(),key,latest.current);dirty.current=false;if(mounted.current)setStatus(inVault()?'개인 도서관에 임시 저장됨 · 저장 버튼으로 기록을 완료하세요.':'이 기기에 임시 저장됨 · 정식 저장 버튼으로 기록을 완료하세요.')}catch{if(mounted.current)setStatus('임시 저장 실패 · 창을 닫기 전에 정식 저장하거나 내용을 복사해 주세요.')}}
 const set=next=>{latest.current=typeof next==='function'?next(latest.current):next;setValue(latest.current);dirty.current=true;setStatus(loaded.error||(persist?'임시 저장 중…':'편집 중 · 아직 서버에 저장하지 않았습니다.'));clearTimeout(timer.current);timer.current=setTimeout(flush,300)}
 const clear=()=>{clearTimeout(timer.current);if(persist)draftStorage().removeItem(key);dirty.current=false;setStatus('정식 기록에 저장했습니다.')}
 const reset=next=>{clear();latest.current=typeof next==='function'?next():next;setValue(latest.current)}
 useEffect(()=>{mounted.current=true;const hide=()=>{if(document.hidden)flush()};window.addEventListener('pagehide',flush);document.addEventListener('visibilitychange',hide);return()=>{mounted.current=false;flush();window.removeEventListener('pagehide',flush);document.removeEventListener('visibilitychange',hide)}},[key])
 return {value,set,status,clear,reset,blocked:Boolean(loaded.error)}
}
