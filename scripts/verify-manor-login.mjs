// Local UI and encrypted backup checks. No external connection and no real credentials.
import assert from 'node:assert/strict'
import {createServer} from 'vite'
import path from 'node:path'
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright')
const id=path.resolve('__test-gate.jsx').replaceAll('\\','/')
const fixture=`
import React from 'react'
import {createRoot} from 'react-dom/client'
import ManorDoor from '/src/ManorDoor.jsx'
import ManorSettings from '/src/ManorSettings.jsx'
import {recordStorage} from '/src/recordStorage.js'
import {randomKey} from '/src/manorAccess.js'
import '/src/gameLaunch.css'
import '/src/invitation.css'
const db={rpc:(_,body)=>({abortSignal:async()=>{
 const {op,args}=body
 const save=(v)=>sessionStorage.setItem('mock',JSON.stringify(v))
 let r=JSON.parse(sessionStorage.getItem('mock'))
 if(op==='create'){
  r={device:args.device,proof:args.proof,id:crypto.randomUUID(),name:args.name,deviceId:crypto.randomUUID(),ticket:randomKey(),vaultKey:randomKey(),payload:{},revision:0}
  save(r)
 }
 if(op==='login'&&(args.device!==r.device||args.proof!==r.proof))return {data:{error:'invalid'}}
 if(op==='save'){r.payload=args.payload;r.revision++;save(r)}
 if(op==='logout')return {data:{ok:true}}
 return {data:r}
}})}
function Fixture(){
 const [s,enter]=React.useState()
 if(!s)return <ManorDoor db={db} enter={enter}/>
 return <><ManorSettings manor={s.manor}/><button onClick={()=>recordStorage.setItem('mll-world-note','테스트 전용 메모')}>테스트 기록</button><p>{recordStorage.getItem('mll-world-note')}</p></>
}
createRoot(document.getElementById('root')).render(<Fixture/>)`
const server=await createServer({plugins:[{name:'test-gate',enforce:'pre',resolveId:x=>x==='/__test-gate.jsx'?id:null,load:x=>x===id?fixture:null,configureServer(s){s.middlewares.use(async(req,res,next)=>{
 if(req.url!=='/__gate')return next()
 res.setHeader('Content-Type','text/html')
 res.end(await s.transformIndexHtml(req.url,'<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"></head><body><div id="root"></div><script type="module" src="/__test-gate.jsx"></script></body></html>'))
})}}],server:{host:'127.0.0.1',port:5242,strictPort:true,watch:{ignored:['**/outputs/**']}}})
await server.listen()
const browser=await chromium.launch({channel:'msedge',headless:true})
try{
 for(const width of [360,1280]){
  const page=await browser.newPage({viewport:{width,height:800},isMobile:width<500,hasTouch:width<500})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.setDefaultTimeout(14000)
  await page.route('https://**',r=>r.abort())
  await page.goto('http://127.0.0.1:5242/__gate')
  const click=name=>page.getByRole('button',{name,exact:true}).click()
  const tap=async pin=>{for(const k of pin)await click(k)}
  await click('새 도서관 만들기')
  await page.getByLabel('도서관 이름').fill('별이 내리는 밤')
  await tap('01720173')
  await click('새 도서관 만들기')
  await page.getByText(/일치하지/).waitFor()
  await tap('01720172')
  assert.ok(await page.locator('.game-launch').evaluate(el=>el.scrollWidth<=el.clientWidth+1))
  await click('새 도서관 만들기')
  const key=await page.locator('.key-card code').innerText()
  assert.equal(key.replaceAll('-','').length,64)
  await click('안전한 곳에 보관했습니다')
  await click('테스트 기록')
  await click('지금 동기화')
  await page.getByText(/서버 저장 확인/).waitFor()
  const persistent=await page.evaluate(()=>JSON.stringify(localStorage))
  for(const privateValue of [key.replaceAll('-',''),'테스트 전용 메모','"0172"','vaultKey','proof','ticket'])assert.ok(!persistent.includes(privateValue))
  await click('로그아웃')
  await click('저택에 입장하기')
  await tap('9999');await click('확인')
  await page.getByText(/접속 정보가 맞지/).waitFor()
  await tap('0172');await click('확인')
  await page.getByText('테스트 전용 메모',{exact:true}).waitFor()
  assert.deepEqual(errors,[])
  console.log('PASS login, keypad, save, logout and re-entry',width)
  await page.close()
 }
}finally{await browser.close();await server.close()}

