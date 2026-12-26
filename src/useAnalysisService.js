import {useRef,useState} from 'react'
import {recordAccount} from './recordStorage.js'
import {saveVolume} from './workGroups.js'
import {automaticPayload,analysisPayload,generatedEntry} from './analysisFlow.js'

// Requests originate in successful completion writes or an explicit user action.
// Mounting the library, opening a book and syncing a session never generate text.
export default function useAnalysisService(db,session,archive,books){
 const latest=useRef(books),pending=useRef(new Set()),[messages,setMessages]=useState({})
 latest.current=books
 const owner=recordAccount()
 const enabled=Boolean(import.meta.env.VITE_BOOK_ANALYSIS==='true'&&db&&(session?.manor?.analyze||session?.user?.id))
 async function request(payload,book){
  const id=book?.id||'usage'
  if(!enabled||!payload||pending.current.has(id))return
  pending.current.add(id)
  const report=(message,busy=false)=>setMessages(prev=>({...prev,[id]:{message,busy}}))
  report(book?'분석 중입니다. 다른 책을 열어도 됩니다.':'사용량을 확인합니다.',true)
  try{
   const {data,error}=await (session.manor?session.manor.analyze(payload):db.functions.invoke('book-analysis',{body:payload}))
   if(recordAccount()!==owner)return
   let result=data
   if(error){try{result=await error.context.json()}catch{}}
   if(result?.usage)archive.update(a=>({...a,analysisUsage:result.usage}))
   if(error||result?.error)throw Error(result?.error||'서버에 연결되지 않았습니다. 직접 가져오기를 이용하세요.')
   if(!book){report('');return}
   if(!result?.sections?.length)throw Error('출처를 확인한 분석을 얻지 못했습니다.')
   const current=latest.current.find(b=>b.id===id)
   if(!current||current.title!==book.title||current.author!==book.author)return report('책 정보가 바뀌어 결과를 적용하지 않았습니다.')
   let applied=false
   const saved=archive.update(a=>{
    const entry=a.books[id]||{meta:{status:current.status}}
    applied=true
    return saveVolume(a,id,generatedEntry(entry,{...result,scope:payload.spoilers,page:payload.page},payload.feature==='regenerate'),entry.volume)
   })
   report(!saved?'분석을 저장하지 못했습니다.':applied?'분석 초안을 저장했습니다. 출처와 해석을 확인하세요.':'')
  }catch(e){report(e.message)}finally{pending.current.delete(id)}
 }
 function complete(previous,book,entry){
  if(!enabled)return
  const payload=automaticPayload(previous,book,entry)
  if(!payload)return
  if(archive.update(a=>({...a,books:{...a.books,[book.id]:{...a.books[book.id],attemptedAnalysis:new Date().toISOString()}}})))request(payload,book)
 }
 return {enabled,complete,messages,usage:archive.data.analysisUsage,
  refresh:()=>request({feature:'usage'}),
  run:(book,entry,again,scope,page)=>request(analysisPayload(book,entry,again,scope,page),book)}
}
