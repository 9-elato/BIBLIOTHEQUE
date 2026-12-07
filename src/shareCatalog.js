import {aladinLink,aladinSearch} from './bookLinks.js'
import {movieRows} from './movieJournal.js'
import {movieDetails} from './movieDetails.js'
import {bookImages} from './bookMetadata.js'
export function privateBookDetails(book={}){
 return Object.fromEntries(['category','status','rating','pages','publisher','translator','year','publicationYear','country','language','movement','keywords','completed'].filter(k=>book[k]!=null).map(k=>[k,book[k]]))
}
export function catalogSnapshot(books,movies,links={},archive={}){
 const films=movieRows(movies)
 return {
  publicData:{books:books.map(b=>({id:b.id,title:b.title,author:b.author||'',url:aladinLink(links[b.id])||aladinSearch(b)})),films:films.map(({id,title,director,date,status,rating})=>({id,title,director,date,status,rating}))},
  privateData:{books:books.map(b=>({id:b.id,notes:b.notes||'',quote:b.quote||'',...privateBookDetails(b),...bookImages(b),...(archive.books?.[b.id]?{literature:structuredClone(archive.books[b.id])}:{})})),films:films.map(f=>({id:f.id,notes:f.notes||'',...movieDetails(f)}))},
 }
}
export const validShareCode=value=>/^\d{4}$/.test(value)
export function supplementSharedLiterature(catalog,notes,archive){
 const rows=new Map((notes.books||[]).map(row=>[row.id,row]));let count=0
 for(const book of catalog.books||[]){const row=rows.get(book.id)||{id:book.id};if(archive.books?.[book.id]&&!row.literature){rows.set(book.id,{...row,literature:structuredClone(archive.books[book.id])});count++}}
 return {count,data:{catalog,notes:{...notes,books:[...rows.values()]}}}
}
export const validPrivatePin=value=>/^\d{6}$/.test(value)&&!/^([0-9])\1{5}$/.test(value)&&!['123456','654321'].includes(value)
