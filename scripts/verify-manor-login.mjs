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
import AccountSettings from '/src/AccountSettings.jsx'
import AccountSync,{SyncStatus} from '/src/AccountSync.jsx'
import {recordStorage} from '/src/recordStorage.js'
import {randomKey} from '/src/manorAccess.js'
import '/src/gameLaunch.css'
import '/src/invitation.css'
import '/src/mobile/sheets.css'
import '/src/mobile/entry.css'
const user={id:'existing'}
const legacy=()=>JSON.parse(sessionStorage.getItem('legacy'))||{revision:1,payload:{'mll-world-note':'이전 계정 메모','future-key':'untouched'}}
const db={
 auth:{
  signInWithPassword:async({email})=>email==='reader@example.test'?{data:{user}}:{error:true},
  signOut:async()=>({}),getSession:async()=>({data:{session:{user}}}),
  onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}})
 },
 from:()=>({select:()=>({eq:(_,id)=>({maybeSingle:async()=>({data:id===user.id?legacy():null})})})}),
 rpc:(name,body)=>{
  if(name==='save_account_records'){
   const prev=legacy()
   if(prev.revision!==body.expected_revision)return {data:false}
   sessionStorage.setItem('legacy',JSON.stringify({revision:prev.revision+1,payload:body.new_payload}))
   return {data:true}
  }
  if(body.p_code==='9876')return {data:{books:[{id:'demo',title:'공유한 소설'}],films:[]}}
  return {abortSignal:async()=>{
 const {op,args}=body
 if(op==='status')return location.search==='?legacy'?{error:{code:'PGRST202'}}:{data:{version:1}}
 const save=(v)=>sessionStorage.setItem('mock',JSON.stringify(v))
 let r=JSON.parse(sessionStorage.getItem('mock'))
 if(op==='create'||op==='link'){
  r={device:args.device,proof:args.proof,id:crypto.randomUUID(),name:args.name,deviceId:crypto.randomUUID(),ticket:randomKey(),vaultKey:randomKey(),payload:{},revision:0}
  if(op==='link')r={...r,...legacy(),id:user.id,linked:true,catalog:true}
  save(r)
 }
 if(op==='login'&&(args.device!==r.device||args.proof!==r.proof))return {data:{error:'invalid'}}
 if(op==='save'){
  r.payload=args.payload;r.revision++;save(r)
  if(r.linked)sessionStorage.setItem('legacy',JSON.stringify({revision:r.revision,payload:r.payload}))
 }
 if(op==='logout')return {data:{ok:true}}
 return {data:r}
}}}}
function Fixture(){
 const [s,enter]=React.useState()
 if(s===null)return <AccountSync db={db}>{()=> <><p>{recordStorage.getItem('mll-world-note')}</p><button onClick={()=>recordStorage.setItem('mll-world-note','이메일에서 수정')}>이메일 수정</button><SyncStatus/><AccountSettings session={{user}} db={db}/></>}</AccountSync>
 if(!s)return <ManorDoor db={db} enter={enter}/>
 return <><ManorSettings manor={s.manor}/><button onClick={()=>recordStorage.setItem('mll-world-note','테스트 전용 메모')}>테스트 기록</button><p>{recordStorage.getItem('mll-world-note')}</p></>
}
createRoot(document.getElementById('root')).render(<Fixture/>)`
const server=await createServer({plugins:[{name:'test-gate',enforce:'pre',resolveId:x=>x==='/__test-gate.jsx'?id:null,load:x=>x===id?fixture:null,configureServer(s){s.middlewares.use(async(req,res,next)=>{
 if(req.url.split('?')[0]!=='/__gate')return next()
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
  await page.goto('http://127.0.0.1:5242/__gate?legacy')
  if(process.env.MANOR_SCREENSHOTS)await page.screenshot({animations:'disabled',path:process.env.MANOR_SCREENSHOTS+'/legacy-'+width+'.png'})
  await click('이전 기록 이어가기')
  await page.getByText(/서버에 4자리 입장 설정/).waitFor()
  if(process.env.MANOR_SCREENSHOTS)await page.screenshot({animations:'disabled',path:process.env.MANOR_SCREENSHOTS+'/door-'+width+'.png'})
  assert.equal(await page.getByText('새 도서관 만들기').count(),0)
  await page.getByRole('button',{name:/기존 이메일로 입장/}).click()
  await page.getByLabel('기존 이메일').fill('reader@example.test')
  await page.getByLabel('기존 비밀번호').fill('local-only')
  await page.getByRole('checkbox',{name:/이 기기에 이메일 저장/}).check()
  await click('기존 이메일로 입장')
  await page.getByText('이전 계정 메모').waitFor()
  await page.reload()
  await click('저택에 입장하기')
  assert.equal(await page.locator('input[type=email]').count(),0)
  if(process.env.MANOR_SCREENSHOTS)await page.screenshot({animations:'disabled',path:process.env.MANOR_SCREENSHOTS+'/password-'+width+'.png'})
  await page.getByLabel('비밀번호',{exact:true}).fill('local-only')
  await click('입장하기')
  await page.getByText('이전 계정 메모').waitFor()
  assert.ok(!await page.evaluate(()=>JSON.stringify(localStorage).includes('local-only')))
  await click('이메일 수정')
  await click('지금 동기화')
  await page.waitForFunction(()=>JSON.parse(sessionStorage.legacy||'{}').payload?.['mll-world-note']==='이메일에서 수정')
  await page.reload()
  await click('저택에 입장하기')
  await click('이 기기에서 잊기')
  await page.getByLabel('기존 이메일').waitFor()
  assert.ok(!await page.evaluate(()=>JSON.stringify(localStorage).includes('reader@example.test')))
  await page.goto('http://127.0.0.1:5242/__gate?share=9876')
  assert.equal(await page.getByLabel('4자리 공유 번호').inputValue(),'9876')
  await click('공유 서가 열기')
  await page.getByText('공유한 소설').waitFor()
  assert.ok(await page.locator('.shared-entrance .drawer').evaluate(el=>el.scrollWidth<=el.clientWidth+1))
  await click('← 입장 방법 선택')
  assert.ok(!page.url().includes('share'))
  await click('← 처음으로')
  await page.getByRole('button',{name:'새 도서관 만들기',exact:true}).waitFor()
  assert.ok(await page.locator('.invitation-actions').evaluate(el=>el.scrollWidth<=el.clientWidth+1&&el.getBoundingClientRect().right<=innerWidth))
  if(process.env.MANOR_SCREENSHOTS)await page.screenshot({animations:'disabled',path:process.env.MANOR_SCREENSHOTS+'/home-'+width+'.png'})
  await click('4자리 비밀번호 설정')
  await page.getByLabel('기존 이메일').waitFor()
  await click('← 입장 방법 선택')
  await click('← 처음으로')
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
  await page.getByRole('button',{name:'새 도서관 만들기'}).waitFor()
  await click('저택에 입장하기')
  if(process.env.MANOR_SCREENSHOTS)await page.screenshot({animations:'disabled',path:process.env.MANOR_SCREENSHOTS+'/pin-'+width+'.png'})
  await tap('9999')
  await page.getByText(/접속 정보가 맞지/).waitFor()
  await tap('0172')
  await page.getByText('테스트 전용 메모',{exact:true}).waitFor()
  await page.evaluate(()=>localStorage.setItem('mll-movie-journal-v1',JSON.stringify({guest:{id:'guest',title:'브라우저 영화'}})))
  page.once('dialog',d=>d.accept())
  await click('이 브라우저의 기존 기록 합치기')
  await page.getByText(/합치기 완료/).waitFor()
  assert.equal(await page.evaluate(()=>JSON.parse(JSON.parse(sessionStorage.mock).payload['mll-movie-journal-v1']).guest.title),'브라우저 영화')
  await page.evaluate(()=>{
   const mock=JSON.parse(sessionStorage.mock)
   mock.payload['mll-world-note']='다른 기기의 문장'
   mock.revision++;sessionStorage.mock=JSON.stringify(mock)
  })
  await page.evaluate(async()=>{
   const {recordStorage}=await import('/src/recordStorage.js')
   recordStorage.setItem('mll-world-note','내 기기의 문장')
  })
  await click('지금 동기화')
  await page.getByText('두 기기의 수정본 비교').waitFor()
  await page.getByRole('radio',{name:/서버/}).check()
  await click('선택한 기록으로 동기화')
  await page.getByText('두 기기의 수정본 비교').waitFor({state:'hidden'})
  assert.equal(await page.evaluate(async()=>(await import('/src/recordStorage.js')).recordStorage.getItem('mll-world-note')),'다른 기기의 문장')
  await click('로그아웃')
  await click('이전 기록 이어가기')
  await page.getByRole('button',{name:/기존 도서관 연결/}).click()
  await page.getByLabel('도서관 이름').fill('예전 서가')
  await page.getByLabel('기존 이메일').fill('reader@example.test')
  await page.getByLabel('기존 비밀번호').fill('local-only')
  await tap('46824682')
  const backup=page.waitForEvent('download')
  await click('기존 도서관 연결')
  assert.match((await backup).suggestedFilename(),/my-library-.+json/)
  await click('안전한 곳에 보관했습니다')
  await page.getByText('이메일에서 수정',{exact:true}).waitFor()
  await click('테스트 기록')
  await click('지금 동기화')
  await page.getByText(/서버 저장 확인/).waitFor()
  assert.equal(await page.evaluate(()=>JSON.parse(sessionStorage.legacy).payload['future-key']),'untouched')
  await click('로그아웃')
  await click('이전 기록 이어가기')
  await page.getByRole('button',{name:/기존 이메일로 입장/}).click()
  await page.getByLabel('기존 이메일').fill('reader@example.test')
  await page.getByLabel('기존 비밀번호').fill('local-only')
  await click('기존 이메일로 입장')
  await page.getByText('테스트 전용 메모',{exact:true}).waitFor()
  // Exercise the settings path with a fresh mock device and the same email records.
  await page.evaluate(()=>{localStorage.removeItem('manor-devices-v1');sessionStorage.removeItem('mock')})
  await page.reload()
  await click('이전 기록 이어가기')
  await page.getByRole('button',{name:/기존 이메일로 입장/}).click()
  await page.getByLabel('기존 이메일').fill('reader@example.test')
  await page.getByLabel('기존 비밀번호').fill('local-only')
  await click('기존 이메일로 입장')
  await page.getByText('4자리 비밀번호 설정',{exact:true}).click()
  await tap('08630863')
  await click('비밀번호 저장')
  await click('안전한 곳에 보관했습니다')
  await page.reload()
  await click('서가·기록 바로 열기')
  await tap('0863')
  await page.getByText('테스트 전용 메모',{exact:true}).waitFor()
  assert.deepEqual(errors,[])
  console.log('PASS email/PIN continuity, shared link, keypad, import, backup, logout and re-entry',width)
  await page.close()
 }
}finally{await browser.close();await server.close()}

