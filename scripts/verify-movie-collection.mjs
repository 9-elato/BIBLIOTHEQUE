import assert from 'node:assert/strict'
import path from 'node:path'
import {createServer} from 'vite'
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright')
const id=path.resolve('__movie-fixture.jsx').replaceAll('\\','/')
const fixture=`import React from 'react';import{createRoot}from'react-dom/client';import MovieJournal from '/src/MovieJournal.jsx';import PanelMover from '/src/PanelMover.jsx';import '/src/style.css';import '/src/miniatureUi.css';import '/src/responsiveInterface.css';import '/src/viewportSafety.css';import '/src/inkPaper.css';import '/src/notebook.css';import '/src/controls.css';import '@fontsource/nanum-myeongjo/korean-400.css';import '@fontsource/nanum-myeongjo/korean-700.css';import '/src/journal.css';
createRoot(document.getElementById('root')).render(<div className="app"><div className="experience-backdrop"><div className="experience-dialog"><PanelMover name="영화 감상 수첩"/><MovieJournal/></div></div></div>);`
const server=await createServer({plugins:[{name:'movie-verification',enforce:'pre',resolveId:x=>x==='/__movie-fixture.jsx'?id:null,load:x=>x===id?fixture:null,configureServer(s){s.middlewares.use(async(req,res,next)=>{if(req.url!=='/__movie-test')return next();res.setHeader('Content-Type','text/html');res.end(await s.transformIndexHtml(req.url,'<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"></head><body><div id="root"></div><script type="module" src="/__movie-fixture.jsx"></script></body></html>'))})}}],server:{host:'127.0.0.1',port:5196,strictPort:true,watch:{ignored:['**/outputs/**']}}})
await server.listen();const browser=await chromium.launch({channel:'msedge',headless:true})
try{
 for(const width of [320,390,768,1366]){
  const page=await browser.newPage({viewport:{width,height:900}}),errors=[];page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(15000)
  await page.addInitScript(()=>{if(localStorage.getItem('seeded'))return;localStorage.setItem('seeded','1');localStorage.setItem('mll-movie-journal-v1',JSON.stringify(Object.fromEntries(Array.from({length:8},(_,i)=>['film'+i,{id:'film'+i,title:'영화 '+i+' 아주 긴 제목의 아름다운 이야기',director:i%2?'감독 둘':'감독 하나',status:i%2?'보고 싶음':'관람',rating:3.5,date:'2026-12-01',notes:'소중한 감상 '+i,poster:i<4?'http://127.0.0.1:5196/posters/'+['call-me-by-your-name-2026.jpg','amelie.jpg','joker.jpg','the-dreamers.jpg'][i]:''}]))))})
  await page.goto('http://127.0.0.1:5196/__movie-test');await page.locator('.movie-case').first().waitFor();assert.equal(await page.locator('.movie-case').count(),8)
  const columns=await page.locator('.movie-cabinet').evaluate(e=>getComputedStyle(e).gridTemplateColumns.split(' ').length);assert.equal(columns,width===1366?5:3);if(width===390||width===1366){await page.locator('.movie-case img').first().evaluate(e=>e.decode());await page.screenshot({path:path.join(process.env.MANOR_SCREENSHOTS||'outputs','movie-posters-'+width+'.png')})}
  assert.equal(await page.getByRole('textbox',{name:'영화 제목',exact:true}).count(),0)
  await page.getByRole('searchbox',{name:'영화 찾기'}).fill('감독 하나');assert.equal(await page.locator('.movie-case').count(),4);await page.getByRole('searchbox').fill('')
  const press=name=>page.getByRole('button',{name,exact:true}).click()
  const personal=page.getByRole('textbox',{name:'개인 감상',exact:true})
  await press('새 영화 기록')
  if(width<768){
   const panel=page.locator('.experience-dialog')
   await panel.evaluate(el=>{el.classList.add('drawer');el.dataset.notebook='true'})
   await press('2쪽 · 감상과 장면')
   await press('기록 저장')
   await page.getByRole('textbox',{name:'영화 제목',exact:true}).waitFor()
   await panel.evaluate(el=>{el.classList.remove('drawer');delete el.dataset.notebook})
  }
  await page.getByRole('textbox',{name:'영화 제목',exact:true}).fill('나중에 볼 영화')
  await page.getByRole('combobox',{name:'상태',exact:true}).selectOption('보고 싶음')
  assert.equal(await page.getByLabel('관람일',{exact:true}).count(),0)
  await press('← 영화 컬렉션')
  await page.locator('.movie-case').nth(1).click();await press('기록 수정');await personal.fill('둘째 영화의 초안')
  await press('← 영화 컬렉션');await press('← 영화 목록으로')
  await page.locator('.movie-case').nth(2).click();await press('기록 수정')
  assert.equal(await personal.inputValue(),'소중한 감상 2')
  await press('← 영화 컬렉션');await press('작성 중인 기록')
  assert.equal(await page.getByRole('textbox',{name:'영화 제목',exact:true}).inputValue(),'나중에 볼 영화')
  await press('← 영화 컬렉션')
  await page.locator('.movie-case').nth(1).click();await press('이어서 쓰기')
  assert.equal(await personal.inputValue(),'둘째 영화의 초안')
  await press('← 영화 컬렉션');await press('← 영화 목록으로')
  await page.getByRole('button',{name:'DVD 책등 진열',exact:true}).click();await page.locator('.movie-cabinet--spines').waitFor();assert.ok(await page.locator('.movie-cabinet').evaluate(e=>e.scrollWidth>e.clientWidth||e.clientWidth>600))
  await page.locator('.movie-case').first().click();await page.getByRole('button',{name:'기록 수정',exact:true}).click();assert.equal(await page.getByRole('textbox',{name:'개인 감상',exact:true}).inputValue(),'소중한 감상 0');assert.equal(await page.locator('input[type=url]').count(),0);assert.equal(await page.locator('.reading-preferences').count(),0)
  await page.getByRole('textbox',{name:'개인 감상',exact:true}).fill('이어 쓴 감상')
  const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aS1cAAAAASUVORK5CYII=','base64')
  await page.locator('input[type=file]').setInputFiles({name:'poster.png',mimeType:'image/png',buffer:png});await page.getByText('포스터를 추가했습니다. 기록을 저장해주세요.',{exact:true}).waitFor();await page.getByRole('button',{name:'수정 저장',exact:true}).click();await page.reload();await page.locator('.movie-case').first().click();assert.equal(await page.locator('.movie-record-detail .read-text').textContent(),'이어 쓴 감상');assert.equal(await page.locator('.movie-case img').count(),4)
  for(const scale of [1,1.3]){
   await page.locator('.app').evaluate((e,scale)=>e.style.setProperty('--font-scale',scale),scale)
   const metrics=await page.locator('.experience-dialog').evaluate(e=>{const r=e.getBoundingClientRect();return {left:r.left,right:r.right,overflow:e.scrollWidth-e.clientWidth,font:getComputedStyle(e).fontFamily,position:getComputedStyle(e).position,leftcss:getComputedStyle(e).left,translate:getComputedStyle(e).translate,margin:getComputedStyle(e).margin,width:getComputedStyle(e).width}});assert.ok(metrics.left>=0&&metrics.right<=width+1,JSON.stringify(metrics));assert.ok(metrics.overflow<=2,JSON.stringify(metrics));assert.ok(metrics.font.includes('Noto Sans KR'),metrics.font)
   const prose=await page.locator('.movie-record-detail .read-text').evaluate(e=>getComputedStyle(e).fontFamily)
   assert.ok(prose.includes('Nanum Myeongjo'),prose)
   const heights=await page.locator('.movie-view-tabs button,.movie-journal-tabs button').evaluateAll(es=>es.map(e=>e.getBoundingClientRect().height));assert.ok(heights.every(h=>h>=44))
  }
  assert.deepEqual(errors,[]);console.log('PASS '+width+'px: collection columns, DVD view, search, edit/upload persistence, popup bounds and font scaling');await page.close()
 }
}finally{await browser.close();await server.close()}

