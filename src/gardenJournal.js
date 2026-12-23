import {randomKey,seal,unseal,validKey} from './manorAccess.js'
import {groveStations} from './whisperGarden.js'

// Never put plaintext, drafts, titles or even counts into the library snapshot,
// sync queue, passport or public book data. Each local envelope is independent.
export const gardenKey=owner=>'whisper-garden-v1:'+owner
export async function phraseBox(phrase,salt){
 if(!phrase.trim()||!validKey(salt))throw Error('잠금 문구와 저장 상태를 확인해 주세요.')
 const enc=new TextEncoder()
 const material=await crypto.subtle.importKey('raw',enc.encode(phrase),'PBKDF2',false,['deriveBits'])
 const bits=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:enc.encode(salt),iterations:600000},material,256)
 const key=Array.from(new Uint8Array(bits),v=>v.toString(16).padStart(2,'0')).join('')
 return {seal:v=>seal(key,v),open:raw=>unseal(key,raw)}
}
const changed='다른 창에서 정원 기록이 바뀌었습니다. 닫고 다시 열어 주세요.'
export async function openGarden(owner,accountBox,phrase,storage=localStorage){
 const slot=gardenKey(owner)
 let raw=storage.getItem(slot)
 const envelope=raw===null?{salt:randomKey()}:JSON.parse(raw)
 if(!validKey(envelope?.salt)||raw!==null&&typeof envelope.data!=='string')throw Error('기존 기록의 형식을 확인해 주세요.')
 const box=accountBox||await phraseBox(phrase,envelope.salt)
 const opened=raw===null?{owner,rows:[]}:await box.open(envelope.data)
 if(opened?.owner!==owner||!Array.isArray(opened.rows)||opened.rows.some(r=>!r?.id||typeof r.text!=='string'||!groveStations.some(t=>t.id===r.station)))
  throw Error('정원 기록을 확인할 수 없습니다.')
 let rows=opened.rows
 async function write(next){
  const expected=raw,data=await box.seal({owner,rows:next})
  const value=JSON.stringify({salt:envelope.salt,data})
  const commit=()=>{
   if(storage.getItem(slot)!==expected)throw Error(changed)
   storage.setItem(slot,value)
   raw=value
   rows=next
  }
  if(globalThis.navigator?.locks)await navigator.locks.request(slot,commit)
  else commit()
 }
 if(raw===null)await write([])
 return {
  list(station){return rows.filter(row=>row.station===station)},
  async add(station,text){
   if(!groveStations.some(t=>t.id===station)||!text.trim()||text.length>8000)throw Error('내용을 확인해 주세요.')
   await write([{station,text:text.trim(),id:randomKey(),saved:new Date().toISOString()},...rows])
  },
  async remove(id){
   if(!rows.some(row=>row.id===id))throw Error(changed)
   await write(rows.filter(row=>row.id!==id))
  }
 }
}
