import assert from 'node:assert/strict'
import {createServer} from 'vite'
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright')
const server=await createServer({server:{host:'127.0.0.1',port:5192,strictPort:true,watch:{ignored:['**/outputs/**']}}});await server.listen()
const browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-gpu-sandbox']})
try{
 const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,deviceScaleFactor:1})
 await context.addInitScript(()=>localStorage.setItem('mll-camera-v1',JSON.stringify({autoFollow:true,autoDistance:true,autoLifestyle:true,mouseSensitivity:1.3})))
 const page=await context.newPage(),errors=[];page.setDefaultTimeout(45000);page.on('pageerror',e=>errors.push(e.message))
 await page.goto('http://127.0.0.1:5192');await page.getByRole('button',{name:/NOUVEAU VOYAGE/}).click({timeout:90000})
 await page.locator('.launch-cast-grid button').nth(2).click();await page.getByRole('button',{name:/이 캐릭터로 입장하기/}).click();await page.locator('.journey-world-live').waitFor({timeout:120000})
 assert.equal(await page.locator('.pad-thumb').count(),0)
 const forward=page.getByRole('button',{name:'앞으로',exact:true}),box=await forward.boundingBox();assert.ok(box.width>=44&&box.height>=44)
 await page.mouse.move(box.x+box.width/2,box.y+box.height/2);await page.mouse.down();await page.mouse.move(300,700)
 assert.equal(await forward.getAttribute('aria-pressed'),'true','drag cannot change a direction button into a joystick')
 assert.equal(await page.getByRole('button',{name:'오른쪽',exact:true}).getAttribute('aria-pressed'),'false');await page.mouse.up();assert.equal(await forward.getAttribute('aria-pressed'),'false')
 await page.waitForFunction(()=>!document.querySelector('.welcome'),{timeout:18000})
 console.log('PASS: basic direction buttons, pointer release, 12-second welcome dismissal')
 const prefs=await page.evaluate(async()=>{const m=await import('/src/cameraPreferences.js');return m.cameraSettings()})
 assert.equal(prefs.mouseSensitivity,1.3);for(const key of ['autoFollow','autoDistance','autoLifestyle'])assert.equal(prefs[key],false)
 await page.evaluate(async()=>{const m=await import('/src/walkFeedback.js');m.setWalkFeedback('moving',100)})
 await page.getByRole('button',{name:'자동 이동 취소',exact:true}).waitFor();assert.ok(!await page.locator('.navigation-controls').innerText().then(t=>/목적지|100|도착/.test(t)))
 await page.evaluate(async()=>{const m=await import('/src/walkFeedback.js');m.setWalkFeedback('arrived')});await page.waitForFunction(()=>!document.querySelector('.navigation-controls'))
 console.log('PASS: existing preferences migrate, routine movement notices stay hidden')
 for(const [width,height] of [[390,844],[1366,900]]){
  await page.setViewportSize({width,height});await page.getByRole('button',{name:'지도 열기',exact:true}).click();await page.getByRole('tab',{name:'골목',exact:true}).click();await page.locator('.map-directory summary').click();await page.locator('.plan-destinations').getByRole('button',{name:'Bonbon & Co.',exact:true}).click()
  const guide=page.locator('.factory-guide-trigger');await guide.waitFor();const r=await guide.boundingBox();assert.ok(r.x>=0&&r.y>=0&&r.x+r.width<=width&&r.y+r.height<=height)
  assert.equal(await page.locator('.interaction-hint').filter({hasText:'과자 공장 안내'}).count(),0)
  await guide.click();await page.locator('.candy-factory-panel').waitFor();await page.getByRole('button',{name:'과자 공장 창 닫기',exact:true}).click()
  console.log(`PASS ${width}x${height}: top factory guide opens and closes without E`)
 }
 const count=await page.evaluate(async()=>{
  const url=performance.getEntriesByType('resource').map(r=>r.name).find(u=>u.includes('/.vite/deps/@react-three_fiber.js'));const {_roots}=await import(url);const {scene}= [..._roots.values()].find(r=>r.store.getState().gl.domElement.isConnected).store.getState();let total=0;scene.traverse(n=>{if(n.isMesh)total++});const {visibleRaycastMeshes}=await import('/src/visibleRaycast.js');return {total,clickCandidates:visibleRaycastMeshes(scene).length}
 });console.log('RAYCAST CANDIDATES',JSON.stringify(count));assert.ok(count.clickCandidates<count.total)
 assert.deepEqual(errors,[]);console.log('ALL QUIET CONTROL CHECKS PASSED')
}finally{await browser.close();await server.close()}
