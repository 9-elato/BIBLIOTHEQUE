// Optional headless acceptance test. Supply PLAYWRIGHT_MODULE as a file URL if installed outside this repository.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright')
import assert from 'node:assert/strict'
const browser=await chromium.launch({...(process.env.BROWSER_EXECUTABLE?{executablePath:process.env.BROWSER_EXECUTABLE}:process.platform==='win32'?{channel:'msedge'}:{}),headless:true,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-gpu-sandbox']})
const base=process.env.LAUNCH_TEST_URL||'http://127.0.0.1:5177'
const errors=[]
async function pageFor(options={}){const context=await browser.newContext(options);const page=await context.newPage();page.setDefaultTimeout(45000);page.on('pageerror',e=>errors.push(e.message));return {page,context}}
async function invite(page){
 const guest=page.getByRole('button',{name:'로그인 없이 둘러보기'})
 await page.getByRole('button',{name:'저택에 입장하기'}).waitFor()
 if(await guest.count())await guest.click()
 else await page.getByRole('button',{name:'저택에 입장하기'}).click()
}
async function title(page){await page.getByRole('button',{name:/NOUVEAU VOYAGE/}).waitFor({timeout:90000})}
try{
 const {page,context}=await pageFor({viewport:{width:1366,height:900}})
 await page.goto(base);await invite(page);await page.locator('.launch-cast-grid').waitFor();await page.locator('.launch-cast-heading .launch-back').click();await title(page)
 await page.getByRole('button',{name:/RÉGLAGES/}).click();await page.getByRole('checkbox',{name:'화면 움직임 줄이기'}).check();await page.getByRole('button',{name:'← 타이틀',exact:true}).click()
 await page.getByRole('button',{name:/NOUVEAU VOYAGE/}).click()
 const count=await page.locator('.launch-cast-grid button').count();assert.equal(count,8)
 for(let i=0;i<count;i++){await page.locator('.launch-cast-grid button').nth(i).click();await page.waitForFunction(()=>!document.querySelector('.launch-confirm button').disabled,{timeout:45000});assert.equal(await page.locator('.launch-cast-grid button[aria-pressed=true]').count(),1)}
 console.log('PASS: all eight 3D previews, reduced-motion, settings')
 await page.evaluate(()=>localStorage.setItem('mll-world-note','preserve-me'))
 await page.getByRole('button',{name:/이 캐릭터로 입장하기/}).click();await page.locator('.journey-world-live').waitFor({timeout:120000})
 assert.equal(await page.evaluate(()=>localStorage.getItem('mll-character')),'oat')
 assert.equal(await page.evaluate(()=>localStorage.getItem('mll-world-note')),'preserve-me')
 await page.getByRole('button',{name:'환경 설정 열기',exact:true}).click();await page.getByRole('tab',{name:'조작·캐릭터',exact:true}).click();await page.getByRole('button',{name:'타이틀 화면으로 돌아가기',exact:true}).click();await title(page);console.log('PASS: in-game settings return to title');
 assert.equal(await page.getByRole('button',{name:/REPRENDRE/}).isDisabled(),false)
 await page.getByRole('button',{name:/REPRENDRE/}).click();await page.locator('.journey-world-live').waitFor({timeout:120000});assert.equal(await page.locator('.welcome:not(.welcome-collapsed)').count(),0)
 console.log('PASS: world entry, saved avatar, records preserved, continue and nonrepeating guide')
 await context.close()
 const mobile=await pageFor({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1})
 await mobile.page.goto(base);await invite(mobile.page);await mobile.page.locator('.launch-cast-grid').waitFor();await mobile.page.locator('.launch-cast-heading .launch-back').click();await title(mobile.page)
 for(const b of await mobile.page.locator('.launch-menu button').all()){const r=await b.boundingBox();assert.ok(r.width>=44&&r.height>=44&&r.x>=0&&r.x+r.width<=391)}
 await mobile.page.getByRole('button',{name:/NOUVEAU VOYAGE/}).tap();await mobile.page.locator('.launch-cast-grid button').nth(2).tap();await mobile.page.waitForFunction(()=>!document.querySelector('.launch-confirm button').disabled)
 assert.ok(await mobile.page.locator('.game-launch').evaluate(el=>el.scrollWidth<=el.clientWidth+1))
 await mobile.page.getByRole('button',{name:/이 캐릭터로 입장하기/}).tap();await mobile.page.locator('.journey-world-live').waitFor({timeout:120000})
 assert.equal(await mobile.page.evaluate(()=>localStorage.getItem('mll-character')),'fox')
 console.log('PASS: mobile touch selection and world entry, no horizontal overflow, touch target sizes')
 await mobile.context.close()
 const failure=await pageFor();await failure.page.route('**/images/manoir-*.webp',route=>route.abort());await failure.page.goto(base);await invite(failure.page);await failure.page.getByRole('alert').waitFor();assert.match(await failure.page.getByRole('alert').innerText(),/배경 이미지/);await failure.page.unroute('**/images/manoir-*.webp');await failure.page.getByRole('button',{name:'다시 시도',exact:true}).click();await invite(failure.page);await failure.page.locator('.launch-cast-grid').waitFor();console.log('PASS: failed background reports error and retry recovers');await failure.context.close()
 assert.deepEqual(errors,[]);console.log('ALL LAUNCH CHECKS PASSED')
}catch(e){console.error(e);process.exitCode=1}finally{await browser.close()}
