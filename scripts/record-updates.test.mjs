import test from 'node:test'
import assert from 'node:assert/strict'
import {completionError,completionLabel} from '../src/completionDate.js'
import {changeReading,saveReadingEntry,readingSessionRows,ledgerEntries,yearSummary,readingAlbum} from '../src/readingArchive.js'
import {catalogSnapshot} from '../src/shareCatalog.js'
import {publicBook} from '../src/privateBookNotes.js'
import {filmographies,matchesFilm,movieTickets,orderedScenes,sceneSeconds} from '../src/movieDetails.js'
import {parseFreeAnalysis,applyAnalysisDraft} from '../src/bookAnalysis.js'
import {mapEntries,settingRoute,setMapPin,splitCoastline} from '../src/literaryPlaces.js'
import {located,realPlace} from '../src/literaryData.js'

const book={id:'b1',title:'여름의 바다',author:'연',status:'완독'}
test('unknown and year-only finishes survive edits without an invented day or current-year count',()=>{
 assert.equal(completionLabel(''),'미정')
 assert.equal(completionLabel('2014'),'2014년')
 assert.equal(completionError('2014','2014-12-31'),'')
 assert.ok(completionError('2013','2014-01-01'))
 assert.ok(completionError('201'))
 assert.equal(changeReading({completed:''},'완독','2026-02-02').completed,'')
 for(const completed of ['','2014','2014-12-31']){
  const row={...book,completed}
  const first=saveReadingEntry({},null,row,{updatedAt:'2026-12-20'})
  const updated=saveReadingEntry(first,row,row,{updatedAt:'2026-12-21'})
  const sessions=readingSessionRows(row,updated)
  assert.equal(sessions.length,1)
  assert.equal(sessions[0].end,completed)
  assert.equal(yearSummary(sessions,'2026').completed.length,0)
  assert.equal(yearSummary(sessions,completed.slice(0,4)).tower.length,1)
  assert.equal(readingAlbum(sessions,'2014').rows.length,completed?1:0)
  assert.equal(ledgerEntries(sessions).get(completed.slice(0,4)).get(completed.slice(5,7)).length,1)
  assert.equal(publicBook(row).completed,completed.length===10?completed:null)
  assert.equal(catalogSnapshot([row],{}).privateData.books[0].completed,completed)
 }
})

test('tickets, scene times and both credit notes are private and linked to one movie',()=>{
 const film={id:'a',title:'강',director:'윤 / 서',releaseYear:'2010',date:'2025-09-02',status:'관람',seat:'F7',companion:'희',venue:'시네마',
  screenings:[{date:'2026-03-02',seat:'C3',venue:'별관'},{}],sceneNotes:[{text:'나중'},{time:'1:01:00',text:'두 번째'},{time:'5:10',text:'첫 번째'}],
  creditsNow:'바람',creditsLater:'기억'}
 const wish={id:'b',title:'산',director:'서',status:'보고 싶음',releaseYear:'2008'}
 const data=catalogSnapshot([],{a:film,b:wish})
 const details=data.privateData.films.find(r=>r.id==='a')
 for(const key of ['venue','companion','seat','sceneNotes','screenings','creditsNow','creditsLater']){
  assert.equal(Object.hasOwn(data.publicData.films[0],key),false)
  assert.ok(details[key])
 }
 assert.equal(sceneSeconds('01:60:04'),null)
 assert.equal(sceneSeconds('62:10'),3730)
 assert.deepEqual(orderedScenes(details).map(r=>r.text),['첫 번째','두 번째','나중'])
 assert.equal(matchesFilm(details,'별관'),true)
 const rows=[{...film,...details},wish]
 assert.deepEqual(movieTickets(rows).map(t=>t.no),[2,1])
 assert.deepEqual(filmographies(rows).find(g=>g.name==='서').films.map(f=>f.id),['b','a'])
})

test('the antimeridian divides coastal paths at the map edges',()=>{
 const parts=splitCoastline([[-180,-16],[-179,-16],[-180,-17],[179,-17],[180,-16],[-180,-16]])
 assert.equal(parts.length,2)
 for(const part of parts){
  const lons=part.map(([x])=>x)
  assert.ok(Math.max(...lons)-Math.min(...lons)<=1)
  assert.equal(lons[0],lons.at(-1))
 }
})

test('one fenced answer fills gaps, keeps notes and never authorizes unconfirmed map pins',()=>{
 const json={bookTitle:book.title,bookAuthor:book.author,meta:{country:'대체',language:'한국어'},
  sections:[{key:'period',text:'시간'},{key:'setting',text:'대체'},{key:'events',text:'결말'}],
  places:[{name:'마을',type:'배경',reality:'fictional',lat:12,lon:34},{name:'서울',type:'배경',reality:'real',lat:37,lon:127,verified:true}]}
 const result=parseFreeAnalysis('초안\n'+'\x60\x60\x60json\n'+JSON.stringify(json)+'\n\x60\x60\x60',book)
 const old={meta:{country:'기존',birthplace:'전주'},sections:{period:{personal:'내 기록'},setting:{ai:'기존'}}}
 const data=applyAnalysisDraft(old,result,['extras','period','setting','events'])
 assert.equal(data.sections.period.personal,'내 기록')
 assert.equal(data.sections.period.ai,'시간')
 assert.equal(data.sections.setting.ai,'기존')
 assert.equal(data.sections.events,undefined)
 assert.equal(data.meta.country,'기존')
 assert.equal(data.meta.language,'한국어')
 const a={books:{[book.id]:data}}
 const [imagined,seoul,seed]=mapEntries([book],a)
 assert.equal(realPlace(seoul),false)
 assert.equal(located(seoul),false)
 assert.equal(setMapPin(a,imagined,{lat:12,lon:34}),a)
 assert.equal(setMapPin(a,seoul,{lat:99,lon:156}),a)
 const saved=setMapPin(setMapPin(a,seoul,{lat:37,lon:127}),seed,{lat:36,lon:127})
 const shown=mapEntries([book],saved)
 assert.equal(shown.length,3)
 assert.equal(shown.filter(located).length,2)
 assert.equal(settingRoute(shown,book.id).length,1)
 assert.equal(mapEntries([book],setMapPin(saved,shown[1],null)).filter(located).length,1)
 assert.equal(mapEntries([book],a).filter(located).length,0)
})
