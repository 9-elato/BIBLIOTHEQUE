let account='',vault=null
export function openVault(id,records){
 account=id
 vault=new Map(Object.entries(records))
}
export function inVault(){return vault!==null}
export function draftStorage(){
 return vault?{
  getItem:key=>JSON.parse(recordStorage.getItem('mll-editor-drafts')||'{}')[key]??null,
  setItem(key,v){const rows=JSON.parse(recordStorage.getItem('mll-editor-drafts')||'{}');if(v===null)delete rows[key];else rows[key]=v;recordStorage.setItem('mll-editor-drafts',JSON.stringify(rows))},
  removeItem(key){this.setItem(key,null)}
 }:localStorage
}
export const RECORD_KEYS=['mll-camera-v2','mll-editor-drafts','mll-personal-books-v1','mll-environment-v2','mll-journey-introduced','mll-last-visit','mll-walk-mode','mll-interface-v1','mll-quality','mll-between-worlds-v1','mll-house-of-arts-v1','mll-dreaming-attic-v1','mll-forest-spa-v1','mll-library-archive-v1','mll-place-passport-v1','mll-scent-notes-v1','mll-book-links-v1','mll-movie-journal-v1','mll-writing-drafts-v1','mll-private-book-notes-v1','mll-cafe-reservations','mll-cinema-kit','mll-content-imports','mll-book-cafe','mll-library-attendance-v1','cafe-membership-v1','mll-future-letters-v1','mll-reading-seconds-v1','mll-world-note','mll-character','mll-study-lamp','mll-welcome-open','mll-book-placements','mll-candy-factory-v1','mll-alley-favourites','mll-alley-crafts-v1','mll-reading-reactions-v1','mll-recent-book-v1','mll-film-alley-v1']
const canonical=k=>k.startsWith('mll-book-placements-v1:')?'mll-book-placements':k
export const physical=k=>account?`library-account:${account}:${canonical(k)}`:k
export function setRecordAccount(id){vault=null;account=id||''}
export function recordAccount(){return account}
export function notifyRecords(){window.dispatchEvent(new Event('library-records-updated'))}
export const recordStorage={
 getItem(k){return vault?(vault.get(canonical(k))??null):localStorage.getItem(physical(k))},
 setItem(k,v){if(vault)vault.set(canonical(k),String(v));else localStorage.setItem(physical(k),v);window.dispatchEvent(new Event('library-records-dirty'))},
 removeItem(k){if(vault)vault.delete(canonical(k));else localStorage.removeItem(physical(k));window.dispatchEvent(new Event('library-records-dirty'))}
}
export function recordSnapshot(){if(vault)return Object.fromEntries(vault);return Object.fromEntries(RECORD_KEYS.map(k=>[k,recordStorage.getItem(k)]).filter(([,v])=>v!==null))}
export function applySnapshot(snapshot){
 if(vault){openVault(account,snapshot);notifyRecords();return}
 const previous=recordSnapshot(),written=[]
 function write(key,value){
  if(typeof value==='string')localStorage.setItem(physical(key),value)
  else localStorage.removeItem(physical(key))
 }
 try{
  for(const key of RECORD_KEYS){
   if(previous[key]===snapshot[key])continue
   write(key,snapshot[key]);written.push(key)
  }
 }catch(error){
  // Undo in reverse order if a large poster or archive exceeded browser storage.
  for(const key of written.reverse())write(key,previous[key])
  throw error
 }
 notifyRecords()
}
export function guestSnapshot(scope=import.meta.env?.VITE_SUPABASE_URL||'local'){
 const result={},keys=[]
 for(let i=0;i<localStorage.length;i++)keys.push(localStorage.key(i))
 const active='mll-book-placements-v1:'+scope
 // The active library wins for a book also found in a historical scope.
 keys.sort((a,b)=>Number(a===active)-Number(b===active)||a.localeCompare(b))
 for(const k of keys){
  if(!RECORD_KEYS.includes(k)&&!k.startsWith('mll-book-placements-v1:'))continue
  if(canonical(k)!=='mll-book-placements')result[k]=localStorage.getItem(k)
  else{
   const prev=JSON.parse(result['mll-book-placements']||'{}')
   const source=JSON.parse(localStorage.getItem(k)||'{}')
   if(source.version!==1||!source.placements)throw Error('저장된 책 배치 형식을 확인하세요.')
   result['mll-book-placements']=JSON.stringify({version:1,placements:k==='mll-book-placements'?{...source.placements,...prev.placements}:{...prev.placements,...source.placements}})
  }
 }
 return result
}
