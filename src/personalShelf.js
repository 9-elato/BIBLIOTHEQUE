import {recordStorage} from './recordStorage.js'
const key='mll-personal-books-v1'
const read=()=>JSON.parse(recordStorage.getItem(key)||'{}')

// Public source rows keep their IDs. Only explicitly edited fields belong to this reader.
export function shelfWithEdits(source){
 const edits=read(),byId=new Map(source.map(b=>[b.id,b]))
 for(const [id,change] of Object.entries(edits)){
  if(change===null)byId.delete(id)
  else if(change.title||byId.has(id))byId.set(id,{...byId.get(id),...change,id})
 }
 return [...byId.values()]
}
export function writeShelfEdit(source,id,book){
 const changes=read(),original=source.find(b=>b.id===id)
 if(book)changes[id]=original?Object.fromEntries(Object.entries(book).filter(([k,v])=>original[k]!==v)):book
 else if(original)changes[id]=null
 else delete changes[id]
 recordStorage.setItem(key,JSON.stringify(changes))
 return shelfWithEdits(source)
}
