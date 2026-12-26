import test from 'node:test'
import assert from 'node:assert/strict'
import {analysisPayload,automaticPayload,generatedEntry,analysisEdits} from '../src/analysisFlow.js'
import {saveReadingEntry,readingSessionRows,buildArchive,bookView,yearSummary,ledgerEntries,changeReading} from '../src/readingArchive.js'
import {suggestions,unseen} from '../src/bookSuggestions.js'
import {createAnalysisHandler} from '../supabase/functions/book-analysis/handler.mjs'
import {publicBook} from '../src/privateBookNotes.js'
import {interactionAt} from '../src/interactions.js'

test('the two desks open three different reading collections from the stacks aisle',()=>{
 for(const [x,section] of [[9.1,'cabinet'],[9.95,'ledger'],[12,'tower']]){
  const action=interactionAt({x,z:-1.8,level:0},{world:{}})
  assert.equal(action.type,'notes')
  assert.equal(action.section,section)
 }
})
test('a dated note references its round, appears in its own month and is removed with the original',()=>{
 const book={id:'a',title:'기억',status:'읽는 중'}
 const entry={journal:{entries:[{id:'n',kind:'question',day:'2024-08-08',text:'어디로 가는가?'}]}}
 const collections=buildArchive([book],{books:{a:entry}})
 const row=ledgerEntries(collections.sessions).get('2024').get('08')[0]
 assert.equal(row.noteId,'n')
 assert.equal(row.id,collections.drawers.question[0].row.id)
 assert.equal(buildArchive([book],{books:{}}).drawers.question.length,0)
})

const old={id:'book',title:'데미안',author:'헤르만 헤세',status:'완독',category:'소설',quote:'첫 문장',notes:'비공개',completed:'2025-01-17'}
const manuscript={id:'m',title:'기록',author:'나',status:'읽는 중'}
const reread={...old,...changeReading(old,'재독','2026-02-03')}
const now={...reread,quote:'두 번째 문장'}
const previous={journal:{question:'왜?',progress:'124',free:'산책'},volume:{no:1,workId:'work'}}
const entry=saveReadingEntry(previous,old,now,{started:'2026-02-03',progress:'8',updatedAt:'2026-02-03'})
const archive={books:{book:entry}}
test('rereading a legacy book freezes its previous text once, preserving work and edition ids',()=>{
 const rows=readingSessionRows(now,entry)
 assert.equal(rows.length,2)
 assert.equal(rows[0].reading.question,'왜?')
 assert.equal(rows[0].reading.notes,'비공개')
 assert.equal(rows[0].reading.progress,'124')
 assert.equal(rows[1].reading.progress,'8')
 assert.equal(rows[1].reading.question,undefined)
 assert.equal(rows[1].reading.notes,'')
 assert.equal(rows[1].start,'2026-02-03')
 assert.equal(rows[0].workId,'work')
 assert.equal(rows[0].book.id,'book')
 assert.equal(rows[0].current,false)
 assert.equal(rows[1].current,true)
 assert.equal(bookView(old,entry).quote,now.quote)
 assert.equal(previous.history,undefined)
 assert.equal(publicBook(now).quote,'')
 assert.equal(publicBook(now).status,'읽는 중')
})
test('drawers are live references to the matching round, support history search and follow deletions',()=>{
 const {drawers}=buildArchive([now],archive)
 assert.equal(drawers.quote.length,2)
 assert.equal(drawers.thought.length,2)
 assert.equal(drawers.question[0].row.id,entry.history[0].id)
 assert.equal(buildArchive([now],archive,'산책').drawers.thought[0].row.round,1)
 assert.equal(buildArchive([],archive).sessions.length,0)
 const edited={books:{book:{...entry,history:entry.history.slice(1)}}}
 assert.equal(buildArchive([now],edited).drawers.quote.length,1)
 assert.equal(buildArchive([now],edited).drawers.question.length,0)
 assert.equal(Object.hasOwn(archive,'drawers'),false)
})
test('calendar includes both months for a crossing, counts completed editions and reread sessions separately',()=>{
 const done={...now,status:'완독',completed:'2026-03-01'}
 const second=saveReadingEntry(entry,now,done)
 const again=saveReadingEntry(second,done,now,{started:'2026-04-02'})
 const third=saveReadingEntry(again,now,{...done,completed:'2026-05-05'})
 const records=readingSessionRows(done,third)
 const pages=ledgerEntries(records)
 assert.equal(pages.get('2026').get('02')[0].id,pages.get('2026').get('03')[0].id)
 const summary=yearSummary(records,'2026')
 assert.equal(summary.completed.length,2)
 assert.equal(summary.tower.length,1)
 assert.equal(summary.reread.length,2)
 assert.equal(yearSummary(records,'2025').tower.length,1)
})
test('pausing and resuming keeps one session, no tower and no spoiler references',()=>{
 const stopped={...manuscript,status:'중단'}
 const paused=saveReadingEntry({},manuscript,stopped,{started:'2025-11-12'},'2025-12-01')
 const {sessions,drawers}=buildArchive([stopped],{books:{m:{...paused,sections:{events:{ai:'결말'}}}}})
 assert.equal(drawers.source.length,0)
 assert.equal(yearSummary(sessions,'2025').stopped.length,1)
 assert.equal(yearSummary(sessions,'2025').tower.length,0)
 const resumed=saveReadingEntry(paused,stopped,manuscript)
 assert.equal(resumed.history.length,1)
 assert.equal(resumed.history[0].end,'')
})
test('recommendations exclude owned titles and saved duplicates and never store text from a note',()=>{
 const {similar,beyond}=suggestions([old],archive)
 assert.equal(similar[0].author,old.author)
 assert.equal(new Set([...similar,...beyond].map(b=>b.title)).size,6)
 assert.ok(!JSON.stringify(similar).includes(old.notes))
 assert.ok(beyond.every(b=>b.bridge&&b.anchor===old.id))
 assert.equal(unseen([{title:'수레바퀴아래서'}],similar).length,2)
})
test('manual analysis works at any progress, automation requires completion and preserves corrections',()=>{
 for(const status of ['읽고 싶음','읽는 중','중단','포기','재독']){
  const book={...now,status,pages:300}
  const safe=analysisPayload(book,entry)
  assert.equal(safe.spoilers,'none')
  assert.equal(safe.sections.includes('events'),false)
  assert.equal(analysisPayload(book,entry,false,'reading','120').page,120)
  assert.equal(analysisPayload(book,entry,false,'reading',301),null)
  assert.equal(analysisPayload(book,entry,false,'full').sections.includes('events'),true)
  assert.equal(automaticPayload(null,book,entry),null)
 }
 const payload=automaticPayload(now,old,{})
 assert.deepEqual(Object.keys(payload).sort(),['title','author','status','spoilers','feature','sections'].sort())
 assert.equal(automaticPayload(old,old,{}),null)
 assert.equal(automaticPayload(now,old,{attemptedAnalysis:'2026-01-05'}),null)
 const generated=text=>({generatedAt:'2026-02-01',sections:[{key:'period',text,sources:[]}]})
 const first=generatedEntry({},generated('첫 초안'))
 assert.equal(automaticPayload(now,old,first),null)
 assert.equal(analysisPayload(old,first,true).feature,'regenerate')
 const corrected={...first,sections:{period:{...first.sections.period,ai:'수정한 글',editedAt:'오늘'}}}
 assert.equal(analysisEdits(first.sections,corrected.sections)[0].before,'첫 초안')
 const updated=generatedEntry(corrected,generated('재생성 초안'),true)
 assert.equal(updated.generations.length,2)
 assert.equal(updated.sections.period.ai,'수정한 글')
 assert.equal(updated.generations[0].sections[0].text,'첫 초안')
})
const request=body=>new Request('https://example.test',{method:'POST',headers:{origin:'https://9-elato.github.io'},body:JSON.stringify({ticket:'x'.repeat(64),...body})})
const env=k=>({ENABLE_BOOK_ANALYSIS:'true',SUPABASE_URL:'https://db.test',SUPABASE_SERVICE_ROLE_KEY:'service-only',OPENAI_API_KEY:'test-only'})[k]
test('metered endpoint fails closed before generation and allows read-only usage when exhausted',async()=>{
 let calls=0
 const handler=createAnalysisHandler({env,metered:true,fetcher:async(url,options)=>{
  assert.match(url,/meter_library_analysis$/);calls++
  const {p_feature}=JSON.parse(options.body)
  return Response.json({ok:p_feature==='usage',reason:p_feature==='usage'?null:'monthly_limit',usage:{percent:100}})
 }})
 const body=analysisPayload(old,{})
 assert.equal((await handler(request({...body,spoilers:'reading',page:0}))).status,400)
 assert.equal(calls,0)
 assert.equal((await handler(request(analysisPayload({...now,status:'중단'},{})))).status,429)
 assert.equal((await handler(request(body))).status,429)
 assert.equal((await handler(request({feature:'usage'}))).status,200)
 assert.equal(calls,3)
})
test('metered requests reserve and settle once, with actual usage and no account key or journal sent for analysis',async()=>{
 const calls=[]
 const handler=createAnalysisHandler({env,metered:true,fetcher:async(url,options)=>{
  const data=JSON.parse(options.body)
  calls.push(data)
  if(url.includes('/rpc/'))return Response.json({ok:true,usage:{percent:12}})
  assert.ok(!options.body.includes('비공개')&&!options.body.includes('x'.repeat(64)))
  const source={title:'source',url:'https://example.test/book'}
  return Response.json({usage:{input_tokens:210,output_tokens:130},status:'completed',output:[
   {type:'web_search_call',action:{sources:[source]}},
   {type:'message',content:[{type:'output_text',text:JSON.stringify({sections:[{key:'period',text:'내용',sources:[source]}]})}]}
  ]})
 }})
 const result=await handler(request({...analysisPayload(old,{}),notes:old.notes}))
 assert.equal(result.status,200)
 assert.equal((await result.json()).usage.percent,12)
 assert.equal(calls[0].p_usage,null)
 assert.equal(calls[0].p_id,calls[2].p_id)
 assert.deepEqual(calls[2].p_usage,{input:210,output:130,searches:1})
})
