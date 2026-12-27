// Opt-in Edge check. All records live only in a fresh local browser context.
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {createServer} from 'vite'
import {REQUESTED_BOOKS} from '../src/requestedBooks.js'
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright')
const server=await createServer({envFile:false,base:'/',define:{'import.meta.env.VITE_SUPABASE_URL':'""','import.meta.env.VITE_SUPABASE_ANON_KEY':'""','import.meta.env.VITE_BOOK_ANALYSIS':'""'},server:{host:'127.0.0.1',port:5284,strictPort:true,watch:{ignored:['**/outputs/**']}}})
const samples=[
 ['겨울의 끝','정이담','독일',244],['산책의 시간','하서진','스위스',310],['밤의 기차','유하','대한민국',420],
 ['오래된 정원에서','강이안','프랑스',184],['두 번째 여름','한서윤','영국',168],['눈이 멎은 오후','민태경','일본',352]
]
const books=samples.map(([title,author,country,pages],i)=>({...REQUESTED_BOOKS[i],title,author,country,pages,spine:'',status:i===2?'읽는 중':'완독',completed:i===2?'':'2026-0'+(i+1)+'-17'}))
const archive={books:Object.fromEntries(books.map((book,i)=>[book.id,{
 journal:{before:i===0?'나를 알아가는 일은 언제 시작될까.':'',after:i===0?'처음엔 두 사람의 이야기로 읽었다. 다시 펼쳐 보니 혼자서 마음의 경계를 넘어가는 이야기였다.':'',progress:i===2?'128':'',quote:['겨울의 끝에서 새 계절을 보았다.','잠시 걸음을 멈추고 길을 돌아보았다.','기차가 강을 따라 천천히 달렸다.'][i]||''},
 meta:{country:book.country},sessionId:'r1',history:[{id:'r1',start:'2026-0'+(i+1)+'-02',end:book.completed,status:book.status}],
 places:i===2?[['서울',37.57,126.98],['대전',36.35,127.38],['부산',35.18,129.08],['수원',37.27,127.02,'작가 출생지']].map(([name,lat,lon,type='배경'],j)=>({id:'p'+j,name,lat,lon,type,verified:true,scope:'none'})):[]
}]))}
const shots=process.env.MOBILE_SHOTS||'outputs/journal'
await mkdir(shots,{recursive:true})
await server.listen()
const browser=await chromium.launch({channel:'msedge',headless:true})
let page
try{
 for(const width of [1366,390,320]){
  const mobile=width<600
  page=await browser.newPage({viewport:{width,height:mobile?844:900},hasTouch:mobile,isMobile:mobile,reducedMotion:'reduce'})
  const errors=[]
  page.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
  page.setDefaultTimeout(6500)
  await page.route('https://**',route=>route.abort())
  await page.addInitScript(({books,archive})=>{
   if(localStorage.getItem('virtual-library-v1'))return
   localStorage.setItem('virtual-library-v1',JSON.stringify(books))
   localStorage.setItem('mll-content-imports',JSON.stringify({books20261126:true}))
   localStorage.setItem('mll-library-archive-v1',JSON.stringify(archive))
  },{books,archive})
  const button=name=>page.getByRole('button',{name,exact:true}).first()
  const click=name=>button(name).click()
  const expand=async()=>{if(!mobile&&await button('공책 최대화').isVisible())await click('공책 최대화')}
  const shot=async(name,selector)=>{
   const el=page.locator(selector).first()
   await el.waitFor()
   if(!mobile)await page.mouse.move(1,1)
   const target=mobile&&name==='passport'?page.locator('.map-journey'):el
   await target.evaluate((e,top)=>e.scrollIntoView({block:top?'start':'center',behavior:'instant'}),mobile&&name==='album')
   await page.evaluate(()=>document.fonts.ready)
   await page.waitForTimeout(250)
   const size=await el.evaluate(e=>[e.scrollWidth,e.clientWidth])
   assert.ok(size[0]<=size[1]+2,name+' overflow '+size)
   await page.screenshot({path:shots+'/'+name+'-'+width+'.png',animations:'disabled'})
  }
  const enter=async()=>{
   await page.goto('http://127.0.0.1:5284/')
   await click('서가·기록 바로 열기')
   await button('전체 책장').waitFor({timeout:45000})
  }
  await enter()
  await click('개인 기록')
  await click('독서 앨범')
  await expand()
  await page.getByLabel('올해의 책 선택').selectOption(books[0].id)
  await shot('album','.album-pages')
  assert.match(await page.locator('.album-book').innerText(),/두 사람/)
  await click('기록 서랍')
  await shot('writers','.author-file')
  if(await page.locator('.author-select').isVisible())await page.locator('.author-select').selectOption({label:'정이담'})
  else await click('정이담')
  assert.equal(await page.locator('.memory-cards button').count(),1)
  await click('독서 기록')
  await page.locator('.activity-ledger button').filter({hasText:'겨울의 끝'}).first().click()
  assert.equal(await button('독서 이력').count(),0)
  await click('기록 읽기 · 이전 회차')
  await expand()
  await shot('card','.loan-card')
  const notes=page.locator('.loan-notes')
  if(!await notes.isVisible())await click('2쪽 · 읽기 전과 후')
  assert.match(await notes.innerText(),/나를 알아가는 일/)
  assert.ok(await notes.locator('p').first().evaluate(async e=>{
   const family=getComputedStyle(e).fontFamily
   return family.includes('Nanum Myeongjo')&&(await document.fonts.load('400 16px "Nanum Myeongjo"','한글')).length>0
  }))
  await notes.getByRole('button',{name:'읽기 전후의 생각 쓰기'}).click()
  const input=page.locator('.reading-record').getByLabel('읽기 전의 생각',{exact:true})
  await input.fill('새로운 첫인상')
  await input.blur()
  await page.waitForFunction(id=>{
   const a=JSON.parse(localStorage.getItem('mll-library-archive-v1'))
   return a.books[id]?.journal?.before==='새로운 첫인상'&&a.annualBooks?.['2026']===id
  },books[0].id)
  await enter()
  await click('전체 책장')
  if(!mobile&&await button('원래 크기로 돌아가기').isVisible())await click('원래 크기로 돌아가기')
  await shot('bookmarks','.shelf-bay')
  await expand()
  assert.equal(await page.locator('.shelf-ribbon').count(),1)
  assert.equal(await page.locator('.shelf-index.is-quote').count(),3)
  await page.locator('.literary-index>summary').click()
  await click('세계 지도')
  await page.getByLabel('작품별 여행 경로').selectOption(books[2].id)
  await page.locator('.setting-route').waitFor()
  await shot('passport','.literary-map')
  assert.equal(await page.locator('.map-register button').count(),4)
  await page.locator('.map-filters [data-place="작가 출생지"]').click()
  assert.equal(await page.locator('.map-register button').count(),1)
  assert.equal(await page.locator('.setting-route').count(),0)
  assert.deepEqual(errors,[])
  console.log('Journal design and autosave OK',width)
  await page.close()
 }
}catch(err){
 if(page&&!page.isClosed())await page.screenshot({path:shots+'/journal-error.png'})
 throw err
}finally{await browser.close();await server.close()}
