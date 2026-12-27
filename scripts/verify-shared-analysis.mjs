import assert from 'node:assert/strict'
import path from 'node:path'
import {createServer} from 'vite'
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright')
const fixtureId=path.resolve('__records-fixture.jsx').replaceAll('\\','/')
const fixture=`import React,{useRef,useState} from 'react';import{createRoot}from'react-dom/client';import SharedRecordEditor from '/src/SharedRecordEditor.jsx';import '/src/style.css';import '/src/recordActions.css';import '/src/inkPaper.css';import '/src/notebook.css';
const base={catalog:{books:[{id:'b',title:'Book',author:'Author'}],films:[]},notes:{books:[{id:'b',notes:'original',literature:{sections:{themes:{personal:'original theme'}},history:[]}}],films:[]}};
const mockDb={functions:{invoke:async()=>({data:{generatedAt:'today',warning:'Review',sections:[{key:'overview',text:'AI summary',sources:[{title:'Publisher',url:'https://example.com'}]}]}})}};
function Fixture(){const cache=useRef(null),attempt=useRef(0),[locked,setLocked]=useState(false),[saved,setSaved]=useState(null);return <main style={{maxWidth:800,margin:'auto',padding:16}}><button onClick={()=>setLocked(v=>!v)}>{locked?'Unlock':'Lock'}</button>{!locked&&<SharedRecordEditor catalog={base.catalog} notes={base.notes} draftCache={cache} aiAccess={{db:mockDb,sharedCode:'0042',getSharedToken:()=> 'a'.repeat(64)}} onSave={async next=>{if(attempt.current++===0){const server=structuredClone(base);server.notes.books[0].notes='other device';server.catalog.books[0].title='Updated title';const e=Error('Compare changes');e.conflict={base,mine:next,server,revision:2};throw e}setSaved(next)}}/>}<output id='saved'>{saved?JSON.stringify(saved):''}</output></main>};createRoot(document.getElementById('root')).render(<Fixture/>);`
const server=await createServer({plugins:[{name:'records-verification',enforce:'pre',resolveId:id=>id==='/__records-fixture.jsx'?fixtureId:null,load:id=>id===fixtureId?fixture:null,configureServer(s){s.middlewares.use(async(req,res,next)=>{if(req.url!=='/__records-test')return next();res.setHeader('Content-Type','text/html');res.end(await s.transformIndexHtml(req.url,'<!doctype html><html><body><div id="root"></div><script type="module" src="/__records-fixture.jsx"></script></body></html>'))})}}],server:{host:'127.0.0.1',port:5195,strictPort:true,watch:{ignored:['**/outputs/**']}}})
await server.listen();const browser=await chromium.launch({channel:'msedge',headless:true})
try{
 for(const viewport of [{width:320,height:720},{width:390,height:844},{width:1366,height:900}]){const page=await browser.newPage({viewport}),errors=[];page.on('pageerror',e=>{errors.push(e.message);console.error('BROWSER ERROR',e.message)});page.setDefaultTimeout(15000)
 await page.goto('http://127.0.0.1:5195/__records-test');await page.getByRole('button',{name:'수정',exact:true}).click();await page.getByRole('textbox',{name:/비공개 감상/}).fill('MY PRIVATE DRAFT')
 await page.getByText('주제·상징 · 기록 있음',{exact:true}).click();await page.locator('details.literary-section[open]').getByRole('textbox',{name:/내가 쓴 기록/}).fill('PRIVATE THEME')
 await page.getByRole('button',{name:'Lock',exact:true}).click();assert.equal(await page.getByRole('textbox',{name:/비공개 감상/}).count(),0)
 assert.ok(!await page.evaluate(()=>Object.values(localStorage).join('').includes('PRIVATE')))
 await page.getByRole('button',{name:'Unlock',exact:true}).click();assert.equal(await page.getByRole('textbox',{name:/비공개 감상/}).inputValue(),'MY PRIVATE DRAFT')
 await page.getByText('주제·상징 · 기록 있음',{exact:true}).click();assert.equal(await page.locator('details.literary-section[open]').getByRole('textbox',{name:/내가 쓴 기록/}).inputValue(),'PRIVATE THEME')
 await page.getByRole('region',{name:'문학 분석 도우미'}).waitFor();await page.getByRole('textbox',{name:'분석 결과 붙여넣기'}).fill(JSON.stringify({bookTitle:'Book',bookAuthor:'Author',sections:[{key:'overview',text:'AI summary',sources:[{title:'Publisher',url:'https://example.com'}]}]}));await page.getByRole('button',{name:'방금 가져온 내용 취소',exact:true}).waitFor()
 const assistant=page.locator('.analysis-assistant');assert.equal(await assistant.getByRole('link',{name:'문학 분석 시작',exact:true}).count(),1);assert.equal(await page.locator('.literary-archive a[href^="https://chatgpt.com"]').count(),1);assert.ok(!(await page.locator('body').innerText()).includes('ChatGPT'));
 const boxes=await assistant.evaluate(el=>Array.from(el.children).filter(e=>e.getBoundingClientRect().height).map(e=>{const r=e.getBoundingClientRect();return {top:r.top,bottom:r.bottom,left:r.left,right:r.right}}));for(let i=1;i<boxes.length;i++)assert.ok(boxes[i].top>=boxes[i-1].bottom-1,'analysis controls overlap');assert.ok(boxes.every(b=>b.left>=0&&b.right<=viewport.width),'analysis controls overflow');
 assert.equal(await page.getByRole('textbox',{name:'분석 결과 붙여넣기'}).inputValue(),'');assert.equal(await page.locator('#saved').textContent(),'')
 await page.getByRole('button',{name:'서버에 저장',exact:true}).click();await page.getByRole('region',{name:'다른 기기와 기록 비교'}).waitFor()
 assert.equal(await page.getByRole('button',{name:'선택한 내용으로 서버에 저장'}).isEnabled(),false)
 await page.getByRole('radio',{name:/내 수정본/}).check();await page.getByRole('button',{name:'선택한 내용으로 서버에 저장'}).click()
 const saved=JSON.parse(await page.locator('#saved').textContent());assert.equal(saved.catalog.books[0].title,'Updated title');assert.equal(saved.notes.books[0].notes,'MY PRIVATE DRAFT');assert.equal(saved.notes.books[0].literature.sections.themes.personal,'PRIVATE THEME');assert.equal(saved.notes.books[0].literature.sections.overview.ai,'AI summary')
 assert.deepEqual(errors,[]);console.log('PASS '+viewport.width+'px shared draft memory, lock/unlock, free import and two-device conflict resolution');await page.close()}
}finally{await browser.close();await server.close()}
