import assert from 'node:assert/strict'
import {createServer} from 'vite'
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright')
const server=await createServer({server:{host:'127.0.0.1',port:5193,strictPort:true,watch:{ignored:['**/outputs/**']}}});await server.listen()
const browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-gpu-sandbox']})
try{
 const context=await browser.newContext({viewport:{width:1366,height:900},deviceScaleFactor:1}),page=await context.newPage(),errors=[];page.setDefaultTimeout(45000);page.on('pageerror',e=>errors.push(e.message))
 await context.addInitScript(()=>localStorage.setItem('mll-quality','mobile'));await page.goto('http://127.0.0.1:5193');await page.getByRole('button',{name:/NEW JOURNEY/}).click({timeout:90000});await page.locator('.launch-cast-grid button').nth(2).click();await page.getByRole('button',{name:/이 캐릭터로 입장하기/}).click();await page.locator('.journey-world-live').waitFor({timeout:120000})
 const open=async()=>{await page.getByRole('button',{name:'기록 메뉴',exact:true}).click();await page.locator('.record-popover').getByRole('button',{name:'서가',exact:true}).click()}
 console.log('WORLD READY');await open();await page.locator('.shelf-spine').first().waitFor();assert.ok(await page.locator('.shelf-spine').count()>5)
 console.log('SHELF OPEN');const catalogBefore=await page.evaluate(()=>JSON.parse(localStorage.getItem('virtual-library-v1')))
 const shelf=page.locator('.library-shelf');await shelf.getByLabel('보기 순서').selectOption('title')
 const layoutBefore=await page.evaluate(()=>localStorage.getItem('mll-book-placements-v1:local'));await shelf.getByLabel('보기 순서').selectOption('author');assert.equal(await page.evaluate(()=>localStorage.getItem('mll-book-placements-v1:local')),layoutBefore)
 await shelf.getByLabel('보기 순서').selectOption('manual');const first=page.locator('.shelf-spine').first(),title=await first.getAttribute('aria-label');await first.click()
 await page.getByRole('link',{name:'독서 토론',exact:true}).waitFor();const link=new URL(await page.getByRole('link',{name:'독서 토론',exact:true}).getAttribute('href'));assert.equal(link.hostname,'chatgpt.com');assert.match(link.searchParams.get('q'),/스포일러/)
 assert.equal(await page.getByRole('button',{name:/AI 토론 질문 복사/}).count(),0)
 assert.equal(await page.locator('.mobile-shelf-shortcut').count(),0)
 assert.equal(await page.getByText('도서 페이지 링크',{exact:true}).count(),0)
 for(const width of [320,390,768,1366]){
  await page.setViewportSize({width,height:900});await page.waitForTimeout(300)
  const buttons=await page.locator('.drawer .editor-buttons').last().locator(':scope > button, :scope > a').evaluateAll(els=>els.map(el=>{const b=el.getBoundingClientRect();return {text:el.textContent,width:b.width,height:b.height,font:parseFloat(getComputedStyle(el).fontSize),scroll:el.scrollWidth,client:el.clientWidth}}))
  assert.ok(buttons.length>=4)
  for(const b of buttons){assert.ok(b.width>=100&&b.height<100,JSON.stringify(b));assert.ok(b.font<=14.1);assert.ok(b.scroll<=b.client+1,JSON.stringify(b))}
  console.log('PASS book detail action rows',width)
 }
 await page.setViewportSize({width:1366,height:900})
 await page.getByRole('button',{name:'문학 분석',exact:true}).click();const archive=page.locator('.literary-archive');await archive.getByLabel('국가',{exact:true}).fill('France');await archive.getByLabel('출판 연도',{exact:true}).fill('1810')
 await archive.locator('summary').filter({hasText:'주제·상징'}).click();const themes=archive.locator('details').filter({has:page.locator('summary').filter({hasText:'주제·상징'})});await themes.getByLabel('내가 쓴 기록',{exact:true}).fill('비공개 상징 기록');await themes.getByLabel('가져온 AI 분석 · 검토 필요').fill('검토할 분석')
 await archive.getByRole('button',{name:'문학 기록 저장',exact:true}).click();await page.getByText('문학 기록을 저장했습니다.',{exact:true}).waitFor()
 console.log('ARCHIVE SAVED');await page.getByRole('button',{name:'서가로 돌아가기',exact:true}).click();await shelf.getByRole('button',{name:'여러 권 선택·이동'}).click();await page.locator('.shelf-spine').first().click();await shelf.getByLabel('새 컬렉션 이름').fill('테스트 컬렉션');await shelf.getByRole('button',{name:'컬렉션 만들기'}).click()
 console.log('COLLECTION CREATED');assert.ok(await page.getByLabel('컬렉션',{exact:true}).inputValue());assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('virtual-library-v1')).length),catalogBefore.length)
 await shelf.getByLabel('옮길 서가').selectOption('science');await shelf.getByRole('button',{name:'선택한 자리로 이동',exact:true}).click()
 const saved=await page.evaluate(()=>({archive:JSON.parse(localStorage.getItem('mll-library-archive-v1')),placements:JSON.parse(localStorage.getItem('mll-book-placements-v1:local')).placements}))
 const id=Object.values(saved.archive.collections)[0].ids[0];assert.equal(saved.placements[id].genre,'science');assert.equal(saved.archive.books[id].sections.themes.personal,'비공개 상징 기록')
 await shelf.getByLabel('컬렉션',{exact:true}).selectOption('');await shelf.getByRole('button',{name:'선택 마치기'}).click()
 for(const size of [{width:390,height:844},{width:768,height:1024},{width:1366,height:900}]){await page.setViewportSize(size);await page.waitForTimeout(400);const box=await page.locator('.drawer').boundingBox();assert.ok(box.x>=-1&&box.x+box.width<=size.width+1);const dimensions=await page.locator('.shelf-carousel').evaluate(el=>({width:el.clientWidth,scroll:el.scrollWidth}));assert.ok(dimensions.scroll>dimensions.width);await shelf.getByRole('button',{name:'다음 책장',exact:true}).click();await page.waitForTimeout(500);assert.ok(await page.locator('.shelf-carousel').evaluate(el=>el.scrollLeft)>0);console.log('PASS viewport',size.width,size.height)}
 await shelf.getByLabel('서가',{exact:true}).selectOption('science');await shelf.getByRole('button',{name:'여러 권 선택·이동'}).click()
 const source=page.locator('[data-genre="science"][data-shelf-slot="0"] .shelf-spine'),target=page.locator('[data-genre="science"][data-shelf-slot="5"]')
 await source.dragTo(target);assert.equal(await page.evaluate(id=>JSON.parse(localStorage.getItem('mll-book-placements-v1:local')).placements[id].slot,id),5);console.log('PASS desktop drag-and-drop')
 await shelf.getByRole('button',{name:'선택 마치기'}).click();await page.setViewportSize({width:390,height:844});const mobileSource=page.locator('[data-genre="science"][data-shelf-slot="5"] .shelf-spine');await mobileSource.scrollIntoViewIfNeeded()
 const a=await mobileSource.boundingBox(),b=await page.locator('[data-genre="science"][data-shelf-slot="4"]').boundingBox(),cdp=await context.newCDPSession(page)
 await cdp.send('Emulation.setTouchEmulationEnabled',{enabled:true});await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:a.x+a.width/2,y:a.y+a.height/2}]});await page.waitForTimeout(550)
 // Long press can reveal the organizer; use the live destination after layout settles.
 const dest=await page.locator('[data-genre="science"][data-shelf-slot="4"]').boundingBox();await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:dest.x+dest.width/2,y:Math.min(800,dest.y+dest.height/2)}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await page.waitForTimeout(300)
 assert.equal(await page.evaluate(id=>JSON.parse(localStorage.getItem('mll-book-placements-v1:local')).placements[id].slot,id),4);console.log('PASS mobile long-press drag')
 await page.getByRole('button',{name:'기록 닫기',exact:true}).click();assert.equal(await page.locator('.button-pad').count(),1)
 assert.deepEqual(errors,[]);console.log('ALL LIBRARY SHELF CHECKS PASSED',title)
}finally{await browser.close();await server.close()}
