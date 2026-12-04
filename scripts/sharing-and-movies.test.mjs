import test from 'node:test'
import assert from 'node:assert/strict'
import {catalogSnapshot,validPrivatePin,validShareCode} from '../src/shareCatalog.js'
import {aladinLink,aladinSearch} from '../src/bookLinks.js'
import {saveMovie,deleteMovie,readMovieJournal,movieRows,MOVIE_JOURNAL_KEY} from '../src/movieJournal.js'
import {setRecordAccount,recordStorage,recordSnapshot} from '../src/recordStorage.js'
import {mergeRecords} from '../src/recordMerge.js'

test('public sharing projection excludes private book/movie notes and deleted movies',()=>{
 const snapshot=catalogSnapshot([{id:'b',title:'1984',author:'George Orwell',notes:'private book',quote:'private quote',secret:'not public'}],{a:{id:'a',title:'Film',notes:'private film',rating:4},b:{id:'b',title:'Deleted',deleted:true}})
 assert.ok(!JSON.stringify(snapshot.publicData).includes('private'))
 assert.equal(snapshot.publicData.films.length,1)
 assert.equal(snapshot.privateData.books[0].notes,'private book')
 assert.equal(snapshot.privateData.films[0].notes,'private film')
 assert.equal(snapshot.publicData.books[0].secret,undefined)
})
test('Aladin links accept official HTTPS destinations and reject spoofed hosts',()=>{
 for(const link of ['https://aladin.kr/p/9qnSh','https://www.aladin.co.kr/shop/wproduct.aspx?ItemId=1'])assert.equal(aladinLink(link),link)
 for(const link of ['javascript:alert(1)','https://aladin.kr.evil.example/x','https://aladin.kr@evil.example/','http://aladin.kr/','https://user:pass@aladin.kr/'])assert.equal(aladinLink(link),'')
 assert.equal(new URL(aladinSearch({title:'A & B',author:'Author'})).searchParams.get('SearchWord'),'A & B Author')
})

test('shared book image fields survive snapshot creation without exposing private records',()=>{
 const book={id:'image-book',title:'Book',cover:'https://example.com/book.jpg',spine:'data:image/jpeg;base64,AAAA',notes:'private'}
 const snapshot=catalogSnapshot([book],{})
 assert.equal(snapshot.privateData.books[0].cover,book.cover)
 assert.equal(snapshot.privateData.books[0].spine,book.spine)
 assert.equal(snapshot.publicData.books[0].notes,undefined)
})
test('sharing codes retain leading zeros and reject non-digit/weak PINs',()=>{
 assert.ok(validShareCode('0042'));assert.ok(!validShareCode('12345'));assert.ok(!validShareCode('abcd'))
 assert.ok(validPrivatePin('028479'))
 for(const pin of ['123456','654321','111111','1234','abcdef'])assert.ok(!validPrivatePin(pin))
})
test('movie records support account isolation, backup, editing, deletion and concurrent devices',()=>{
 const map=new Map();globalThis.localStorage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};globalThis.window={dispatchEvent(){}}
 setRecordAccount('a');const movie=saveMovie({title:' Movie ',rating:4,notes:'private'});assert.equal(movie.title,'Movie')
 const base=recordSnapshot();saveMovie({...movie,notes:'edited'});const local=recordSnapshot()
 assert.ok(base[MOVIE_JOURNAL_KEY]);setRecordAccount('b');assert.deepEqual(readMovieJournal(),{});setRecordAccount('a')
 const remote={...base,[MOVIE_JOURNAL_KEY]:JSON.stringify({...JSON.parse(base[MOVIE_JOURNAL_KEY]),another:{id:'another',title:'Another',rating:3}})}
 const merged=mergeRecords(base,local,remote);assert.equal(movieRows(JSON.parse(merged[MOVIE_JOURNAL_KEY])).length,2)
 assert.equal(JSON.parse(merged[MOVIE_JOURNAL_KEY])[movie.id].notes,'edited')
 deleteMovie(movie.id);const deleted=mergeRecords(base,recordSnapshot(),remote);assert.ok(!movieRows(JSON.parse(deleted[MOVIE_JOURNAL_KEY])).some(m=>m.id===movie.id))
 recordStorage.setItem(MOVIE_JOURNAL_KEY,'broken');assert.throws(()=>saveMovie({title:'New',rating:2}));assert.equal(recordStorage.getItem(MOVIE_JOURNAL_KEY),'broken');setRecordAccount('')
})
