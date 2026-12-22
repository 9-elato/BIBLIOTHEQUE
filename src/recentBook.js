import {recordAccount,recordStorage} from './recordStorage.js'
export const RECENT_BOOK='mll-recent-book-v1'
const lastKey=()=>'mll-open-book:'+recordAccount()

export function rememberBook(id){
 const value=String(id)
 try{sessionStorage.setItem(lastKey(),value)}catch{}
 try{
  if(JSON.parse(recordStorage.getItem(RECENT_BOOK))?.id!==value){
   recordStorage.setItem(RECENT_BOOK,JSON.stringify({id:value,at:new Date().toISOString()}))
  }
 }catch{/* A full device may still allow the current tab to remember the book. */}
}
export function recentBook(){
 try{return sessionStorage.getItem(lastKey())||JSON.parse(recordStorage.getItem(RECENT_BOOK))?.id}catch{return null}
}
