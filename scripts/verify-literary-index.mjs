import assert from 'node:assert/strict'
import path from 'node:path'
import {createServer} from 'vite'
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright')
const id=path.resolve('__literary-fixture.jsx').replaceAll('\\','/')
const fixture=`import React from 'react';import{createRoot}from'react-dom/client';import Editor from '/src/BookEditor.jsx';import {saveVolume} from '/src/workGroups.js';import Archive from '/src/BookLiteraryArchive.jsx';import Index from '/src/LiteraryIndex.jsx';import '/src/libraryShelf.css';import PanelMover from '/src/PanelMover.jsx';import '/src/style.css';import '/src/miniatureUi.css';import '/src/responsiveInterface.css';import '/src/viewportSafety.css';import '/src/recordExperience.css';import '/src/inkPaper.css';import '/src/notebook.css';
function Fixture(){
 const initial=saveVolume({books:{}},'1',{meta:{status:'완독'},characters:[{id:'one',name:'카프카'}],sections:{overview:{ai:'첫 권'}}},{id:'work',type:'split',no:1,name:'해변의 카프카'})
 const [archive,set]=React.useState(()=>JSON.parse(localStorage.getItem('sample')||'null')||saveVolume(initial,'2',{meta:{status:'완독'}},{id:'work',type:'split',no:2,name:'해변의 카프카'}))
 const entry=archive.books['2'],books=['1','2'].map(id=>({id,title:'해변의 카프카 '+id,author:'무라카미 하루키',...archive.books[id].meta}))
 const [adding,add]=React.useState(true)
 if(adding)return <Editor archive={archive} library={books} onSave={v=>{if(v.link?.id==='work'&&+v.link.no===3)add(false)}}/>
 return <><Index books={books} archive={archive} owner onSelect={()=>{}}/><Archive book={books[1]} library={books} archive={archive} entry={entry} editable view="analysis" onSave={v=>{const next=saveVolume(archive,'2',v,entry.volume);localStorage.setItem('sample',JSON.stringify(next));set(next)}}/></>}
createRoot(document.getElementById('root')).render(<div className="app"><div className="experience-backdrop"><div className="experience-dialog"><PanelMover name="문학 분석"/><Fixture/></div></div></div>);`
const server=await createServer({plugins:[{name:'literary-verification',enforce:'pre',resolveId:x=>x==='/__literary-fixture.jsx'?id:null,load:x=>x===id?fixture:null,configureServer(s){s.middlewares.use(async(req,res,next)=>{if(req.url!=='/__literary-test')return next();res.setHeader('Content-Type','text/html');res.end(await s.transformIndexHtml(req.url,'<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"></head><body><div id="root"></div><script type="module" src="/__literary-fixture.jsx"></script></body></html>'))})}}],server:{host:'127.0.0.1',port:5198,strictPort:true,watch:{ignored:['**/outputs/**']}}})
await server.listen();const browser=await chromium.launch({channel:'msedge',headless:true})
try{
 for(const width of [320,390,768,1366]){

 const p=await browser.newPage({viewport:{width,height:844}}),errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});p.setDefaultTimeout(12000);await p.route("https://**",route=>route.abort())
 await p.goto('http://127.0.0.1:5198/__literary-test')
 const click=name=>p.getByText(name,{exact:true}).first().click()
 const register=async()=>{
  await p.getByLabel('책 제목',{exact:true}).fill('해변의 카프카 3')
  await p.getByLabel('저자',{exact:true}).fill('무라카미 하루키')
  await click('이 작품군에 연결')
  await click('기록 저장')
 }
 await register()
 await p.getByText('복사한 답변으로 빈칸 채우기').waitFor()
 const result={bookTitle:'해변의 카프카 2',bookAuthor:'무라카미 하루키',synthesis:{volumes:[1,2],text:'통합 검증'},places:[{name:'도쿄',lat:35.68,lon:139.69,type:'배경'}],meta:{birthplace:'교토',country:'일본',language:'일본어',topics:'기억',firstYear:2002},characters:Array.from({length:12},(_,i)=>({name:i?'인물'+i:'카프카'})),relations:[{from:'카프카',to:'인물1',kind:'가족',label:'자매'}],sections:[{key:'period',text:'현대',sources:[{title:'검증용 자료',url:'https://example.org/literature'}]}]}
 const paste=p.getByRole('button',{name:'복사한 답변으로 빈칸 채우기'})
 assert.equal(await p.getByRole('link',{name:'문학 분석 시작'}).count(),1)
 if(width===320||width===768){
  await p.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:{readText:async()=>{throw new Error('permission denied')}}}))
  await paste.click()
  await p.getByText('클립보드를 열 수 없습니다.',{exact:false}).waitFor()
  assert.ok(await p.getByLabel('분석 결과 붙여넣기').evaluate(el=>el===document.activeElement))
  await p.getByLabel('분석 결과 붙여넣기').evaluate((el,v)=>{const data=new DataTransfer();data.setData('text/plain',JSON.stringify(v));el.dispatchEvent(new ClipboardEvent('paste',{clipboardData:data,bubbles:true,cancelable:true}))},result)
 }else{
  await p.context().grantPermissions(['clipboard-read','clipboard-write'])
  await p.evaluate(v=>navigator.clipboard.writeText(JSON.stringify(v)),result)
  await paste.click()
 }
 await p.getByRole('button',{name:'검토한 기록 저장'}).waitFor()
 assert.equal(await p.locator('.literary-meta input').first().inputValue(),'일본')
 const references=p.locator('.lit-sources').filter({hasText:'출처와 메모'}).filter({has:p.locator('a[href*="example.org"]')})
 assert.equal(await references.count(),1)
 assert.equal(await references.locator('a').isVisible(),false)
 await click('등장인물·관계도 · 12명')
 assert.equal(await p.locator('.cast-canvas g').count(),12)
 await p.locator('.cast-canvas g').first().click()
 await p.locator('.person-record').waitFor()
 const node=p.locator('.cast-canvas g').first();await node.scrollIntoViewIfNeeded()
 const box=await node.boundingBox(),x=box.x+box.width/2,y=box.y+box.height/2
 await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+38,y+26,{steps:5});await p.mouse.up()
 const map=p.locator('.cast-map').last()
 const action=async name=>map.getByRole('button',{name,exact:true}).click()
 await action('얼굴 고르기')
 let count=0
 for(const category of ['인물','시대극','동물','일상','고전','상상']){
  await map.locator('.cast-picker').getByRole('button',{name:category,exact:true}).click()
  count+=await map.locator('.cast-faces button').count()
  await map.locator('.cast-picker').scrollIntoViewIfNeeded()
  const fits=await map.locator('.cast-picker').evaluate(el=>el.scrollWidth<=el.clientWidth+1)
  assert.ok(fits,'portrait overflow '+width)
  if(width===390&&process.env.MANOR_SCREENSHOTS){
   await p.waitForTimeout(240)
   await p.screenshot({path:path.join(process.env.MANOR_SCREENSHOTS,'faces-'+category+'.png')})
  }
 }
 assert.equal(count,92)
 await action('유령')
 await map.locator('.cast-canvas .cast-face').waitFor()
 await action('얼굴 바꾸기')
 await map.locator('.cast-picker').getByRole('button',{name:'고전',exact:true}).click()
 await action('검정 모자와 수염')
 assert.ok((await map.locator('.cast-canvas .cast-face image').first().getAttribute('href')).endsWith('writers.png'))
 await action('그룹 묶기')
 await map.locator('.cast-members button').nth(1).click()
 await map.getByLabel('그룹 이름',{exact:true}).fill('도서관 친구들')
 await action('그룹 적용')
 await action('도서관 친구들 · 2')
 assert.equal(await map.locator('.cast-canvas g').count(),2)
 await map.locator('.cast-canvas').scrollIntoViewIfNeeded()
 await p.waitForTimeout(250)
 if(process.env.MANOR_SCREENSHOTS)await p.screenshot({path:path.join(process.env.MANOR_SCREENSHOTS,'cast-'+width+'.png')})
 await action('전체 · 12')
 assert.equal(await map.locator('.cast-canvas g').count(),12)
 const frame=map.locator('.cast-frame').first()
 await map.locator('.cast-canvas').scrollIntoViewIfNeeded()
 const before=await frame.boundingBox()
 await p.mouse.move(before.x+before.width/2,before.y+before.height*.12)
 await p.mouse.down()
 await p.mouse.move(before.x+before.width/2-14,before.y+before.height*.12+32,{steps:7})
 await p.mouse.up()
 await map.getByRole('button',{name:'그룹 자동 배치'}).waitFor()
 assert.ok(Math.abs((await frame.boundingBox()).y-before.y)>3,'frame moved')
 const draggedY=Number(await frame.getAttribute('y'))
 await frame.press('ArrowDown')
 assert.equal(Number(await frame.getAttribute('y')),draggedY+12)
 await action('자유 배치')
 await click('문학 기록 저장');assert.ok(await p.evaluate(()=>JSON.parse(localStorage.sample).books['2'].characters[0].position.x>0));const people=await p.evaluate(()=>JSON.parse(localStorage.sample).books['2'].characters)
 assert.ok(await p.evaluate(()=>Object.keys(JSON.parse(localStorage.sample).books['2'].groupPositions).length===1))
 assert.equal(people[0].portrait,'writers-6')
 assert.equal(people.filter(c=>c.group==='도서관 친구들').length,2)
 await p.reload();await register();await click('작품 통합 분석')
 await p.getByText('통합 검증',{exact:true}).waitFor()
 assert.equal(await p.locator('.volume-panel .cast-canvas g').count(),12)
 assert.equal(await p.locator('.volume-panel .cast-canvas .cast-face').count(),1)
 assert.equal(await p.locator('.volume-panel .cast-filters button').count(),3)
 await click('개별 권으로 돌아가기');await click('문학 아카이브 · 작가와 작품 탐색')
 await p.getByText(/교토/).first().waitFor();await click('연대표');await p.getByText('2002',{exact:true}).waitFor();await click('세계 지도');await p.locator('.lit-scroll path').waitFor();await p.locator('svg [aria-label=도쿄]').waitFor();await click('문학의 우주');assert.equal(await p.locator('.lit-scroll g[role=button]').count(),2)
 const overflow=await p.locator('.experience-dialog').evaluate(el=>el.scrollWidth-el.clientWidth);assert.ok(overflow<3,'overflow '+overflow);assert.deepEqual(errors,[]);console.log('PASS',width);await p.close()
 }
}finally{await browser.close();await server.close()}
