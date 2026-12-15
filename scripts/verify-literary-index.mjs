import assert from 'node:assert/strict'
import path from 'node:path'
import {createServer} from 'vite'
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright')
const id=path.resolve('__literary-fixture.jsx').replaceAll('\\','/')
const fixture=`import React from 'react';import{createRoot}from'react-dom/client';import Archive from '/src/BookLiteraryArchive.jsx';import Index from '/src/LiteraryIndex.jsx';import '/src/libraryShelf.css';import PanelMover from '/src/PanelMover.jsx';import '/src/style.css';import '/src/miniatureUi.css';import '/src/responsiveInterface.css';import '/src/viewportSafety.css';
function Fixture(){const [entry,set]=React.useState(()=>JSON.parse(localStorage.getItem('sample')||'{}')),book={id:'1',title:'책',author:'작가',...entry.meta};return <><Index books={[book,{id:'2',title:'책 둘',author:'작가',topics:'기억'}]} archive={{books:{1:entry}}} owner onSelect={()=>{}}/><Archive book={book} entry={entry} editable view="analysis" onSave={v=>{localStorage.setItem('sample',JSON.stringify(v));set(v)}}/></>}
createRoot(document.getElementById('root')).render(<div className="app"><div className="experience-backdrop"><div className="experience-dialog"><PanelMover name="문학 분석"/><Fixture/></div></div></div>);`
const server=await createServer({plugins:[{name:'literary-verification',enforce:'pre',resolveId:x=>x==='/__literary-fixture.jsx'?id:null,load:x=>x===id?fixture:null,configureServer(s){s.middlewares.use(async(req,res,next)=>{if(req.url!=='/__literary-test')return next();res.setHeader('Content-Type','text/html');res.end(await s.transformIndexHtml(req.url,'<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"></head><body><div id="root"></div><script type="module" src="/__literary-fixture.jsx"></script></body></html>'))})}}],server:{host:'127.0.0.1',port:5198,strictPort:true,watch:{ignored:['**/outputs/**']}}})
await server.listen();const browser=await chromium.launch({channel:'msedge',headless:true})
try{
 for(const width of [320,390,768,1366]){

 const p=await browser.newPage({viewport:{width,height:844}}),errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});p.setDefaultTimeout(12000);await p.route("https://**",route=>route.abort())
 await p.goto('http://127.0.0.1:5198/__literary-test')
 const click=name=>p.getByText(name,{exact:true}).first().click()
 await click('문학 분석 도우미')
 const result={bookTitle:'책',bookAuthor:'작가',meta:{country:'일본',language:'일본어',topics:'기억',firstYear:2002},characters:Array.from({length:12},(_,i)=>({name:'인물'+i})),relations:[{from:'인물0',to:'인물1',kind:'가족',label:'자매'}],sections:[{key:'period',text:'현대'}]}
 await p.getByLabel('분석 결과 붙여넣기').evaluate((el,v)=>{const data=new DataTransfer();data.setData('text/plain',JSON.stringify(v));el.dispatchEvent(new ClipboardEvent('paste',{clipboardData:data,bubbles:true,cancelable:true}))},result)

 assert.equal(await p.locator('.literary-meta input').first().inputValue(),'일본')
 await click('등장인물·관계도 · 12명')
 assert.equal(await p.locator('.cast-canvas g').count(),12)
 await p.locator('.cast-canvas g').first().click()
 await p.locator('.person-record').waitFor()
 const node=p.locator('.cast-canvas g').first();await node.scrollIntoViewIfNeeded()
 const box=await node.boundingBox(),x=box.x+box.width/2,y=box.y+box.height/2
 await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+38,y+26,{steps:5});await p.mouse.up()
 await click('문학 기록 저장');assert.ok(await p.evaluate(()=>JSON.parse(localStorage.sample).characters[0].position.x>0));await p.reload();await click('문학 아카이브 · 작가와 작품 탐색')
 await click('연대표');await p.getByText('2002',{exact:true}).waitFor();await click('세계 지도');await p.locator('.lit-scroll path').waitFor();await click('문학의 우주');assert.equal(await p.locator('.lit-scroll g[role=button]').count(),2)
 const overflow=await p.locator('.experience-dialog').evaluate(el=>el.scrollWidth-el.clientWidth);assert.ok(overflow<3,'overflow '+overflow);assert.deepEqual(errors,[]);console.log('PASS',width);await p.close()
 }
}finally{await browser.close();await server.close()}
