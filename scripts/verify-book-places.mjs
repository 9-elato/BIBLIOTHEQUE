import assert from 'node:assert/strict'
import {createServer} from 'vite'
import {REQUESTED_BOOKS} from '../src/requestedBooks.js'
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright')
const server=await createServer({envFile:false,base:'/',define:{'import.meta.env.VITE_SUPABASE_URL':'""','import.meta.env.VITE_SUPABASE_ANON_KEY':'""','import.meta.env.VITE_BOOK_ANALYSIS':'""'},server:{host:'127.0.0.1',port:5283,strictPort:true,watch:{ignored:['**/outputs/**']}}})
const records=REQUESTED_BOOKS.slice(0,6).map((b,i)=>({...b,pages:[246,386,615,320,162,218][i],status:i===1?'읽고 싶음':'완독',completed:i===1?'':'2026-02-0'+(i+1)}))
const shots=process.env.MOBILE_SHOTS
await server.listen()
const browser=await chromium.launch({channel:'msedge',headless:true})
let page
try{
 for(const width of [390,1366,320]){
  page=await browser.newPage({viewport:{width,height:844},hasTouch:width<600,isMobile:width<600,reducedMotion:'reduce'})
  const errors=[]
  page.setDefaultTimeout(10000)
  page.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
  await page.route('https://**',route=>route.abort())
  await page.addInitScript(books=>{
   if(localStorage.getItem('virtual-library-v1'))return
   localStorage.setItem('virtual-library-v1',JSON.stringify(books))
   localStorage.setItem('mll-content-imports',JSON.stringify({books20261126:true}))
  },records)
  const button=name=>page.getByRole('button',{name,exact:true}).first()
  const click=name=>button(name).click()
  const shot=async (name,locator)=>{
   if(shots)await locator.screenshot({path:shots+'/'+name+'-'+width+'.png',animations:'disabled'})
   assert.ok(await locator.evaluate(e=>e.scrollWidth<=e.clientWidth+2),name+' overflow')
  }
  const enter=async()=>{
   await page.goto('http://127.0.0.1:5283/')
   await click('서가·기록 바로 열기')
   await button('전체 책장').waitFor({timeout:45000})
   await click('전체 책장')
  }
  const map=page.locator('.literary-map')
  const showMap=async()=>{
   await page.locator('.literary-index>summary').click()
   await click('세계 지도')
   await map.waitFor()
  }
  await enter()
  const art=page.locator('.shelf-spine .bound-spine img').first()
  await art.scrollIntoViewIfNeeded()
  await art.evaluate(img=>img.decode())
  const row=page.locator('.shelf-row').filter({has:page.locator('.bound-spine img')}).first()
  const boxes=await row.locator('.shelf-spine').evaluateAll(els=>els.map(e=>e.getBoundingClientRect()))
  assert.ok(boxes.length>1)
  for(let i=1;i<boxes.length;i++)assert.ok(Math.abs(boxes[i].left-boxes[i-1].right)<2)
  await shot('shelf',row.locator('..'))
  const clipped=await row.locator('.bound-spine:not(.has-art) .spine-title').evaluateAll(els=>
   els.filter(e=>e.scrollHeight>e.clientHeight+1).map(e=>[e.textContent,e.scrollHeight,e.clientHeight,getComputedStyle(e).fontSize]))
  assert.deepEqual(clipped,[])
  await showMap()
  await map.getByLabel('장소를 기록할 책').selectOption(records[1].id)
  await click('장소 기록하기')
  const editor=page.locator('.place-editor')
  await editor.locator('summary').first().waitFor()
  assert.equal(await page.getByLabel('스포일러 범위').inputValue(),'none')
  await click('장소 추가')
  await editor.getByRole('combobox',{name:'종류',exact:true}).selectOption('작가 활동지')
  await editor.getByLabel('장소',{exact:true}).fill('테스트 도시')
  await click('지도에서 위치 지정')
  await click('지도 확대')
  const chart=editor.locator('svg')
  const rect=await chart.boundingBox()
  const point={x:rect.width*.65,y:rect.height*.37}
  if(width<600)await chart.tap({position:point})
  else await chart.click({position:point})
  await editor.getByLabel('위치 확인 완료').waitFor()
  await shot('map-editor',editor)
  await click('문학 기록 저장')
  await page.getByText('문학 기록을 저장했습니다.').first().waitFor()
  await enter()
  await showMap()
  await map.locator('svg [aria-label="테스트 도시"]').waitFor()
  await map.locator('.map-register button').first().click()
  await map.locator('output').filter({hasText:'5배'}).waitFor()
  await shot('map-saved',map)
  if(width<600){
   const cdp=await page.context().newCDPSession(page)
   const svg=map.locator('svg')
   await svg.evaluate(el=>el.scrollIntoView({block:'center'}))
   const {x,y,width:w,height:h}=await svg.boundingBox()
   const touch=(type,r)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:r?[-1,1].map((d,i)=>({id:i+1,x:x+w/2+d*r,y:y+h/2})):[]})
   await touch('touchStart',26)
   for(let i=1;i<=6;i++)await touch('touchMove',26+i*5)
   await touch('touchEnd')
   await page.waitForTimeout(150)
   assert.ok(parseFloat(await map.locator('output').textContent())>7)
   await cdp.detach()
  }
  await click('기록 닫기')
  await click('개인 기록')
  await click('책 탑')
  await click('2026년')
  const tower=page.locator('.stack-columns')
  const spine=tower.locator('img').first()
  await spine.evaluate(img=>img.decode())
  assert.ok((await spine.boundingBox()).width>(await spine.boundingBox()).height)
  await shot('bound-tower',tower)
  await click('문학 연구실')
  await page.locator('.memory-list button').filter({hasText:records[1].title}).first().click()
  assert.equal(await page.getByLabel('스포일러 범위').inputValue(),'none')
  assert.deepEqual(errors,[])
  console.log('PASS',width,'shelf, uploaded spine on tower, unfinished book, map pin and reload')
  await page.close()
 }
}catch(error){
 if(shots&&!page.isClosed())await page.screenshot({path:shots+'/places-error.png'})
 throw error
}finally{await browser.close();await server.close()}
