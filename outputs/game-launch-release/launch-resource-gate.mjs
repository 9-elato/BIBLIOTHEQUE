import {chromium} from 'file:///C:/output/library-launch-test/node_modules/playwright/index.mjs'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const context=await browser.newContext();await context.addInitScript(()=>localStorage.setItem('mll-character','jindo'));const page=await context.newPage();page.setDefaultTimeout(60000)
let release;const held=new Promise(resolve=>release=resolve)
await page.route('**/jindo_ufc.glb*',async route=>{await held;await route.continue()})
try{
 await page.goto('http://127.0.0.1:5181');await page.waitForFunction(()=>document.querySelector('[role=progressbar]')?.getAttribute('aria-valuenow')==='80',{timeout:60000})
 await page.waitForTimeout(1100);assert.equal(await page.getByRole('progressbar').getAttribute('aria-valuenow'),'80');assert.equal(await page.getByRole('button',{name:/NEW JOURNEY/}).count(),0);console.log('PASS: saved avatar genuinely blocks title and progress remains at 80% while its resource is held')
 release();await page.getByRole('button',{name:/CONTINUE/}).waitFor();assert.match(await page.getByRole('button',{name:/CONTINUE/}).innerText(),/진도/);console.log('PASS: releasing the saved avatar resource unlocks the title')
 await page.unroute('**/jindo_ufc.glb*');await page.route('**/jindo_ufc.glb*',route=>route.abort());await page.reload();await page.getByRole('alert').waitFor();assert.equal(await page.getByRole('button',{name:/NEW JOURNEY/}).count(),0);await page.unroute('**/jindo_ufc.glb*');await page.getByRole('button',{name:'다시 시도',exact:true}).click();await page.getByRole('button',{name:/CONTINUE/}).waitFor();console.log('PASS: failed avatar shows retry and recovers without losing selection')
}catch(e){console.error(e);process.exitCode=1}finally{release();await browser.close()}
