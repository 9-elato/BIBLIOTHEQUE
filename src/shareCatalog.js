import {aladinLink,aladinSearch} from './bookLinks.js'
import {movieRows} from './movieJournal.js'
import {movieDetails} from './movieDetails.js'
import {bookImages} from './bookMetadata.js'
export function catalogSnapshot(books,movies,links={}){
 const films=movieRows(movies)
 return {
  publicData:{books:books.map(b=>({id:b.id,title:b.title,author:b.author||'',url:aladinLink(links[b.id])||aladinSearch(b)})),films:films.map(({id,title,director,date,status,rating})=>({id,title,director,date,status,rating}))},
  privateData:{books:books.map(b=>({id:b.id,notes:b.notes||'',quote:b.quote||'',...bookImages(b)})),films:films.map(f=>({id:f.id,notes:f.notes||'',...movieDetails(f)}))},
 }
}
export const validShareCode=value=>/^\d{4}$/.test(value)
export const validPrivatePin=value=>/^\d{6}$/.test(value)&&!/^([0-9])\1{5}$/.test(value)&&!['123456','654321'].includes(value)
