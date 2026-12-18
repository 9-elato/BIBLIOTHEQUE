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
 await page.evaluate(()=>window.setSeason('winter'))
 await view('snow',[18.5,-3,28.65],[18.5,-4.52,33])
 await page.evaluate(()=>{window.setSeason('autumn');window.setTime('evening')})
 await view('maple',[11.65,-3.02,36.72],[12.05,-4.52,41.2])
 await page.evaluate(()=>{window.setSeason('spring');window.setTime('noon')})
 await view('spring',[18.35,-2.45,-.99],[22.45,-4.49,-3.84])
 await view('lounge',[16.43,-3.11,.17],[10.2,-4.13,2.2])
 await view('brook',[8.5,-3.4,29.64],[8.5,-4.41,34.4])
 await view('herb',[18.5,-3.15,28.56],[18.5,-4.69,32.62])
 await view('bloom',[20.77,-3.46,36.86],[20.42,-4.38,41])
 await view('milk',[12.01,-3.33,36.95],[11.65,-4.44,41.2])
 await view('dusk',[25.11,-3.23,29.9],[25.15,-4.42,34.32])
 await view('passage',[10.8,-3.36,8.2],[9.13,-3.87,14.54])
 await view('stream',[8.28,-3.21,15.3],[3.51,-4.2,13.17])
 await view('sauna',[8.58,-3.22,10.72],[3.57,-4.05,10.4])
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
