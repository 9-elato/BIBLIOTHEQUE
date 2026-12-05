import {chromium} from 'file:///C:/output/library-launch-test/node_modules/playwright/index.mjs'
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-gpu-sandbox']})
const page=await browser.newPage({viewport:{width:1366,height:900}})
page.on('pageerror',e=>console.log('PAGE_ERROR',e.message))
page.on('console',m=>{if(m.type()==='error')console.log('CONSOLE_ERROR',m.text().slice(0,250))})
await page.goto('http://127.0.0.1:5177',{waitUntil:'domcontentloaded'})
try{await page.getByRole('button',{name:/NEW JOURNEY/}).waitFor({timeout:90000});console.log('TITLE_READY');console.log('CONTINUE_DISABLED',await page.getByRole('button',{name:/CONTINUE/}).isDisabled());await page.getByRole('button',{name:/NEW JOURNEY/}).click();await page.getByRole('button',{name:'라도 베이지 래브라도',exact:true}).click();await page.getByRole('button',{name:/이 캐릭터로 입장하기/}).waitFor();await page.waitForFunction(()=>!document.querySelector('.launch-confirm button')?.disabled,{timeout:90000});console.log('PREVIEW_READY',await page.locator('.launch-cast-grid button').count());await page.getByRole('button',{name:/이 캐릭터로 입장하기/}).click();await page.locator('.journey-world-live').waitFor({timeout:120000});console.log('WORLD_READY',await page.evaluate(()=>localStorage.getItem('mll-character')))}catch(e){console.log('FAILED',e.message);console.log((await page.locator('body').innerText()).slice(0,4000));process.exitCode=1}finally{await browser.close()}

