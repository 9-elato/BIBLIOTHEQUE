import React,{useEffect,useRef,useState} from 'react'

// Only plain text from the EPUB spine enters the DOM. No embedded script, style or remote media.
export async function epubChapters(file){
 const {unzipSync,strFromU8}=await import('three/addons/libs/fflate.module.js')
 let bytes=0
 const files=unzipSync(new Uint8Array(await file.arrayBuffer()),{filter:({name,originalSize})=>{
  if(!/\.(xml|opf|x?html?)$/i.test(name))return false
  bytes+=originalSize
  if(bytes>32000000)throw Error('본문이 너무 큽니다.')
  return true
 }})
 const read=path=>{
  if(!files[path])throw Error('EPUB 목차를 읽을 수 없습니다.')
  const doc=new DOMParser().parseFromString(strFromU8(files[path]),'application/xml')
  if(doc.querySelector('parsererror'))throw Error('EPUB 문서 형식을 확인하세요.')
  return doc
 }
 const path=read('META-INF/container.xml').querySelector('rootfile')?.getAttribute('full-path')
 const pkg=read(path),manifest=new Map([...pkg.querySelectorAll('item')].map(n=>[n.getAttribute('id'),n.getAttribute('href')]))
 const chapters=[]
 for(const part of pkg.querySelectorAll('itemref')){
  const href=manifest.get(part.getAttribute('idref'))
  if(!href)continue
  const local=decodeURIComponent(new URL(href,'https://book.invalid/'+path).pathname.slice(1))
  if(!files[local])continue
  const doc=read(local)
  doc.querySelectorAll('script,style,noscript').forEach(node=>node.remove())
  doc.querySelectorAll('p,br,li,h1,h2,h3,div').forEach(node=>node.append('\n'))
  const text=doc.querySelector('body')?.textContent.trim()
  if(text)chapters.push({title:doc.querySelector('h1,h2,title')?.textContent.trim()||'본문',text})
 }
 if(!chapters.length)throw Error('읽을 수 있는 본문이 없습니다.')
 return chapters
}
export default function LocalReader(){
 const [doc,set]=useState(null),[error,tell]=useState(''),[chapter,go]=useState(0)
 const seq=useRef(0)
 useEffect(()=>()=>{if(doc?.url)URL.revokeObjectURL(doc.url)},[doc])
 async function open(file){
  if(!file)return
  const job=++seq.current
  tell('');set(null);go(0)
  try{
   if(/\.pdf$/i.test(file.name)){
    if(!(await file.slice(0,5).text()).startsWith('%PDF-'))throw Error('PDF 형식을 확인하세요.')
    if(seq.current===job)set({url:URL.createObjectURL(new Blob([file],{type:'application/pdf'}))})
   }
   else if(/\.epub$/i.test(file.name)&&file.size<=64000000){
    const parts=await epubChapters(file)
    if(seq.current===job)set({parts})
   }else tell('PDF 또는 64MB 이하 EPUB을 선택하세요.')
  }catch(e){if(seq.current===job)tell('열 수 없는 파일입니다. '+e.message)}
 }
 return <details className="local-reader"><summary>내 전자책 파일 열기</summary>
  <p>PDF는 기기의 뷰어로, EPUB은 본문만 표시합니다. 파일은 전송하거나 백업하지 않습니다.</p>
  <input aria-label="PDF 또는 EPUB" type="file" accept=".pdf,.epub" onChange={e=>{open(e.target.files[0]);e.target.value=''}}/>
  {error&&<p role="alert">{error}</p>}
  {doc?.url&&<><iframe title="PDF 원문" src={doc.url}/><a href={doc.url} target="_blank" rel="noopener noreferrer">PDF 새 창에서 보기</a></>}
  {doc?.parts&&<><select aria-label="목차" value={chapter} onChange={e=>go(+e.target.value)}>{doc.parts.map((p,i)=><option key={i} value={i}>{i+1}. {p.title}</option>)}</select>
   <pre key={chapter}>{doc.parts[chapter].text}</pre>
   <button disabled={!chapter} onClick={()=>go(chapter-1)}>이전 장</button>
   <button disabled={chapter===doc.parts.length-1} onClick={()=>go(chapter+1)}>다음 장</button></>}
  {doc&&<button onClick={()=>set(null)}>원문 닫기</button>}
 </details>
}