import assert from 'node:assert/strict'
import {createServer} from 'vite'
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright')
const server=await createServer({envFile:false,base:'/',plugins:[{
 name:'serve-spa-fixture',
 configureServer(vite){
  vite.middlewares.use('/spa.html',async (req,res)=>{
   const body=await vite.transformIndexHtml('/spa.html','<!doctype html><html lang="ko"><head><link rel="icon" href="data:,"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head><body><div id="root"></div><script type="module" src="/scripts/fixtures/forest-spa.jsx"></script></body></html>')
   res.setHeader('Content-Type','text/html');res.end(body)
  })
 }
}],server:{host:'127.0.0.1',port:5292,strictPort:true,watch:{ignored:['**/outputs/**']}}})
await server.listen()
const browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const page=await browser.newPage({viewport:{width:860,height:538},reducedMotion:'reduce',hasTouch:true})
 const errors=[]
 page.on('response',r=>{if(r.status()>=400)console.error('HTTP',r.status(),r.url())})
 page.on('pageerror',e=>{console.error(e.stack);errors.push(e.message)})
 page.on('console',m=>{if(m.type()==='error'){console.log(m.text().slice(0,540));errors.push(m.text().slice(0,120))}})


 const shot=async name=>{
  await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))))
  if(process.env.MOBILE_SHOTS)await page.screenshot({path:process.env.MOBILE_SHOTS+'/spa-'+name+'.png',timeout:45000})
  console.log(name)
 }
 const view=async(name,from,to)=>{await page.evaluate(([a,b])=>window.look(a,b),[from,to]);await shot(name)}
 const panel=async station=>{
  await page.evaluate(id=>window.showStation(id),station)
  const el=page.getByRole('dialog')
  await el.waitFor()
  assert.ok(await el.evaluate(e=>e.scrollWidth<=e.clientWidth+1))
 }
 const click=name=>page.getByRole('button',{name,exact:true}).first().click({timeout:30000})
 await page.goto('http://127.0.0.1:5292/spa.html')
 await page.waitForFunction(()=>window.spaSceneReady?.(),null,{timeout:80000})
 await shot('garden')
 await view('spring',[18.35,-2.45,-.99],[22.45,-4.49,-3.84])
 await view('lounge',[16.43,-3.11,.17],[10.2,-4.13,2.2])
 await view('brook',[12.02,-3.1,28.2],[11.9,-4.57,31.6])
 await view('sauna',[10.53,-3.18,11.45],[8.84,-4.05,9.4])
 await view('avatar',[14,-4.18,-4.76],[14,-4.3,-2.5])
 await panel('locker')
 await click('사물함 열기');await click('카메라 · 보관')
 assert.deepEqual(await page.evaluate(()=>window.kit().stored),['카메라'])
 await click('민트');await click('양머리')
 await shot('locker')
 await click('맡긴 착장으로 돌아가기');await click('카메라 · 다시 착용')
 assert.deepEqual(await page.evaluate(()=>window.kit().stored),[])
 await click('닫기 ×')
 for(const id of ['ghost','noa','fox','saha','labrador','jindo','rabbit','oat']){
  await page.evaluate(id=>window.showAvatar(id),id)
  await page.waitForFunction(()=>window.spaSceneReady?.(),null,{timeout:30000})
  await shot(id)
  const body=await page.evaluate(()=>window.measure())
  assert.equal(Object.keys(body).filter(n=>/^(GHOST_Eye_|LabradorEye|Eye_)[LR]$/.test(n)).length,2)
 }
 await page.evaluate(()=>window.testPack())
 await page.waitForTimeout(700)
 await shot('pack')
 await page.evaluate(()=>window.testMirror())
 await shot('mirror')
 await page.setViewportSize({width:375,height:812})
 await panel('fridge')
 await click('바나나 우유')
 assert.equal(await page.evaluate(()=>window.drink().vessel),'bottle')
 await shot('fridge');await click('닫기 ×')
 await panel('table');await click('테이블에 내려놓기');await click('다시 들기')
 assert.equal(await page.evaluate(()=>window.drink().name),'바나나 우유')
 await click('닫기 ×')
 await panel('dressing');await shot('change');await click('닫기 ×')
 await panel('pool')
 await page.evaluate(()=>window.addEventListener('forest-spa-action',e=>window.command=e.detail,{once:true}))
 await click('물에 뜨기');assert.equal(await page.evaluate(()=>window.command),'float')
 assert.deepEqual(errors,[])
 console.log('PASS forest spa views, locker recovery, towels, drinks and pool controls')
}finally{await browser.close();await server.close()}
