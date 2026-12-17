// Headless layout acceptance; uses an isolated profile and the real application.
import assert from 'node:assert/strict'
import {createServer} from 'vite'
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright')
const server=await createServer({server:{host:'127.0.0.1',port:5186,strictPort:true,watch:{ignored:['**/outputs/**']}}})
await server.listen()
const browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-gpu-sandbox']})
const errors=[]
try{
 const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,deviceScaleFactor:1})
 const page=await context.newPage();page.setDefaultTimeout(45000);page.on('pageerror',e=>errors.push(e.message))
 await page.goto('http://127.0.0.1:5186');await page.getByRole('button',{name:/NOUVEAU VOYAGE/}).click({timeout:90000})
 await page.locator('.launch-cast-grid button').nth(2).click();await page.getByRole('button',{name:/이 캐릭터로 입장하기/}).click()
 await page.locator('.journey-world-live').waitFor({timeout:120000})
 const inside=async selector=>{
  const box=await page.locator(selector).boundingBox(),v=page.viewportSize()
  assert.ok(box&&box.x>=-1&&box.y>=-1&&box.x+box.width<=v.width+1&&box.y+box.height<=v.height+1,`${selector} within ${JSON.stringify(v)}: ${JSON.stringify(box)}`)
 }
 for(const [width,height] of (process.env.SCENES_ONLY?[]:[[390,844],[844,390],[768,1024],[1366,900],[320,568]])){
  await page.setViewportSize({width,height});await page.getByRole('button',{name:'지도 열기',exact:true}).click()
  for(const name of ['1층','2층','3층','지하','골목']){
   await page.getByRole('tab',{name,exact:true}).click();await page.waitForTimeout(180)
   await inside('.world-map');await inside('[aria-label="지도 닫기"]')
   const measure=await page.locator('.map-canvas').evaluate(el=>{const r=el.getBoundingClientRect(),s=el.querySelector('svg').getBoundingClientRect();return {height:r.height,width:r.width,svgHeight:s.height,svgWidth:s.width,scrollHeight:el.scrollHeight,clientHeight:el.clientHeight}})
   assert.ok(measure.height>=100,`usable map viewport ${name} ${width}x${height}: ${JSON.stringify(measure)}`)
   assert.ok(measure.svgHeight<=measure.height+1&&measure.svgWidth<=measure.width+1,`whole map at 100%: ${JSON.stringify(measure)}`)
   assert.ok(measure.scrollHeight<=measure.clientHeight+2,'100% map has no clipped bottom')
  }
  await page.getByRole('button',{name:'지도 확대',exact:true}).click();await page.getByRole('button',{name:'전체 보기',exact:true}).click()
  assert.equal(await page.locator('.map-zoom-tools output').innerText(),'100%')
  await page.getByRole('button',{name:'지도 닫기',exact:true}).click()
  await page.getByRole('button',{name:'카메라 메뉴 열기',exact:true}).click();await inside('.camera-menu');await inside('[aria-label="카메라 메뉴 닫기"]')
  await page.getByRole('button',{name:'카메라 메뉴 닫기',exact:true}).click()
  await page.getByRole('button',{name:'환경 설정 열기',exact:true}).click();await inside('.drawer')
  assert.ok(await page.locator('.drawer').evaluate(el=>el.scrollWidth<=el.clientWidth+1),'settings do not overflow horizontally')
  await page.keyboard.press('Escape')
  console.log(`PASS ${width}x${height}: five maps, fit/zoom, camera menu, settings`)
 }
 // Read the existing R3F store in this isolated test only; no production debug hook.
 await page.evaluate(async()=>{
  const url=performance.getEntriesByType('resource').map(r=>r.name).find(u=>u.includes('/.vite/deps/@react-three_fiber.js'))
  if(!url)throw new Error('R3F module URL not found')
  const {_roots}=await import(url)
  const root=[..._roots.values()].find(r=>r.store.getState().gl.domElement.isConnected)
  if(!root)throw new Error('World renderer not found')
  window.__viewportTestStore=root.store
 })
 for(const [width,height] of [[390,844],[1366,900]]){
  await page.setViewportSize({width,height})
  for(const [floor,name] of [['1층','중앙 홀'],['1층','서가'],['1층','벽난로 라운지'],['1층','바다 마루'],['1층','지붕 있는 회랑'],['1층','작은 정거장'],['2층','북바'],['2층','실내 온실'],['3층','다락방'],['지하','지하 숲 라운지'],['지하','숲 온천'],['골목','북카페'],['골목','Bonbon & Co.']]){
   await page.getByRole('button',{name:'지도 열기',exact:true}).click()
   await page.getByRole('tab',{name:floor,exact:true}).click()
   await page.locator('.map-directory summary').click()
   await page.locator('.plan-destinations').getByRole('button',{name,exact:true}).click()
   for(const mode of ['third','first']){
    if(mode==='first')await page.getByRole('button',{name:'시점 전환',exact:true}).click()
    await page.waitForTimeout(500)
    const state=await page.evaluate(()=>{const {camera,size}=window.__viewportTestStore.getState();return {zoom:camera.zoom,fov:camera.fov,aspect:camera.aspect,size,position:camera.position.toArray(),quaternion:camera.quaternion.toArray(),matrix:camera.projectionMatrix.elements}})
    assert.equal(state.zoom,1,`${name} ${mode} normal lens`)
    assert.ok(state.fov>=40&&state.fov<=100,`${name} field of view`)
    assert.ok(Math.abs(state.aspect-width/height)<.01,`${name} viewport aspect`)
    assert.ok([...state.position,...state.quaternion,...state.matrix].every(Number.isFinite),`${name} valid projection`)
   }
   console.log(`PASS ${width}x${height}: ${name}, first/third camera`)
  }
 }
 assert.deepEqual(errors,[]);console.log('ALL VIEWPORT CHECKS PASSED')
}finally{await browser.close();await server.close()}
