import assert from 'node:assert/strict'
import {preview} from 'vite'
import {mkdir} from 'node:fs/promises'
const shots=process.env.MANOR_SCREENSHOTS||'outputs'
await mkdir(shots,{recursive:true})
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright')
const server=await preview({preview:{port:5213,host:'127.0.0.1',strictPort:true}})
const browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-gpu-sandbox']})
const errors=[]
let page
try{
 for(const width of (process.env.TEST_WIDTH?[Number(process.env.TEST_WIDTH)]:[390,1366])){
  const mobile=width<600
  page=await browser.newPage({viewport:{width,height:mobile?844:850},isMobile:mobile,hasTouch:mobile})
  page.on('pageerror',e=>{errors.push(e.message);console.log('error',e.message)})
  page.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,120))})
  await page.route('https://**',r=>r.abort())
  page.setDefaultTimeout(95000)
  const button=name=>page.getByRole('button',{name,exact:typeof name==='string'}).first()
  const press=async name=>{const b=button(name);await (mobile?b.tap():b.click())}
  await page.goto('http://127.0.0.1:5213/')
  await button('저택에 입장하기').waitFor()
  await page.waitForTimeout(900)
  await page.screenshot({path:shots+'/manor-'+width+'.jpg'})
  await press('저택에 입장하기')
  await page.locator('.launch-cast-grid button').first().waitFor()
  assert.equal(await page.locator('.launch-cast-grid button').count(),8)
  console.log('preparation',width)
  await page.locator('.launch-cast-grid button').nth(2).click()
  await press(/이 캐릭터로 입장하기/)
  await page.locator('.skip-arrival').waitFor({timeout:160000})
  await page.waitForTimeout(800)
  assert.equal(await page.locator('.launch-entering').evaluate(el=>getComputedStyle(el).opacity), '0')
  await page.locator('.journey-world-live').waitFor({timeout:100000})
  console.log('hall',width)
  await page.screenshot({path:shots+'/hall-'+width+'.jpg'})
  await press('기록 메뉴');await press('서가')
  await page.getByPlaceholder('제목·저자·키워드').fill('입장 테스트')
  await press(/책 등록/)
  await page.getByLabel('책 제목',{exact:true}).fill('입장 테스트')
  await page.getByLabel('저자',{exact:true}).fill('도서관')
  await press('기록 저장')
  await button(/책·기록 수정/).waitFor()
  await press('문학 분석')
  await page.getByText('문학 분석 시작',{exact:false}).first().waitFor()
  await button('복사한 답변으로 빈칸 채우기').waitFor()
  assert.equal(await page.getByRole('button',{name:'복사한 답변으로 빈칸 채우기'}).count(),1)
  const buttonRect=await button('복사한 답변으로 빈칸 채우기').boundingBox()
  assert.ok(buttonRect.y>=0&&buttonRect.y+buttonRect.height<=page.viewportSize().height)
  await page.waitForTimeout(350)
  await page.screenshot({path:shots+'/analysis-'+width+'.jpg'})
  await page.getByRole('textbox',{name:'분석 결과 붙여넣기'}).first().evaluate(el=>{
   const data=new DataTransfer();data.setData('text/plain',JSON.stringify({bookTitle:'입장 테스트',bookAuthor:'도서관',meta:{country:'한국'}}))
   el.dispatchEvent(new ClipboardEvent('paste',{clipboardData:data,bubbles:true,cancelable:true}))
  })
  await button('검토한 기록 저장').waitFor({timeout:12000});await press('검토한 기록 저장')
  await page.getByText('문학 기록을 저장했습니다.',{exact:true}).first().waitFor()
  await press('책·기록 수정')
  await page.getByLabel('책 제목',{exact:true}).fill('수정한 입장 테스트')
  await press('기록 저장')
  await page.getByRole('heading',{name:'수정한 입장 테스트'}).first().waitFor()
  await press(/서가로 돌아가기/)
  await button(/책 등록/).waitFor()
  assert.equal(await page.getByPlaceholder('제목·저자·키워드').inputValue(),'입장 테스트')
  assert.equal(await page.evaluate(()=>localStorage.getItem('mll-character')),'fox')
  console.log('shelf',width)
  if(mobile){
   await page.reload();await press('저택에 입장하기')
   await page.locator('.journey-world-live').waitFor({timeout:140000})
   assert.equal(await page.locator('.welcome').count(),0)
   console.log('resumed')
  }
  await page.close()
 }
 assert.deepEqual(errors,[])
} catch(e){console.error(e.message);if(page&&!page.isClosed()){console.log((await page.locator('body').innerText()).slice(0,550));await page.screenshot({path:shots+'/manor-error.jpg'})}process.exitCode=1}
finally{await browser.close();await server.httpServer.close()}

