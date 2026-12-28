// Optional offline end-to-end test. Supply Playwright, Edge and @electric-sql/pglite.
// Only the Supabase transport and former user IDs are simulated. Both migrations run in PostgreSQL.
import assert from 'node:assert/strict'
import {createServer} from 'vite'
import path from 'node:path'
import {readFileSync} from 'node:fs'
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright')
const pg=process.env.PGLITE_ROOT
const {PGlite}=await import(pg?pg+'index.js':'@electric-sql/pglite')
const {pgcrypto}=await import(pg?pg+'contrib/pgcrypto.js':'@electric-sql/pglite/contrib/pgcrypto')
const sql=new PGlite({extensions:{pgcrypto}})
const load=file=>sql.exec(readFileSync(file,'utf8'))
await sql.exec(`
 create role anon;create role authenticated;create schema auth;
 create table auth.users(id uuid primary key);
 create function auth.uid() returns uuid language sql as 'select nullif(current_setting(''request.jwt.claim.sub'',true),'''')::uuid';
 create function auth.jwt() returns jsonb language sql as 'select nullif(current_setting(''request.jwt.claims'',true),'''')::jsonb';
 create schema extensions;create extension pgcrypto with schema extensions;
`)
await load('supabase/schema.sql')
await load('supabase/account-records-migration.sql')
for(let i=0;i<2;i++){
 await load('supabase/manor-access.sql')
 await load('supabase/short-code-sharing.sql')
}
await load('scripts/test-manor-access.sql')
console.log('Database tests passed')
const id=path.resolve('__test-gate.jsx').replaceAll('\\','/')
const fixture=`import React from 'react'
import {createRoot} from 'react-dom/client'
import ManorDoor from '/src/ManorDoor.jsx'
import ManorSettings from '/src/ManorSettings.jsx'
import ShareAccess from '/src/ShareAccess.jsx'
import {recordStorage} from '/src/recordStorage.js'
import '/src/gameLaunch.css'
import '/src/invitation.css'
import '/src/mobile/sheets.css'
import '/src/mobile/entry.css'
const db={
 rpc:(method,args)=>({abortSignal:()=>window.queryTestDb(method,args)}),
}
function Fixture(){
 const [s,enter]=React.useState()
 if(!s)return <ManorDoor db={db} enter={enter}/>
 return <div style={{maxHeight:'100dvh',overflowY:'auto'}}>
  <ManorSettings db={db} manor={s.manor}/>
  <button onClick={()=>recordStorage.setItem('mll-world-note','테스트 메모')}>기록 쓰기</button>
  <p>{recordStorage.getItem('mll-world-note')}</p>
  <ShareAccess db={db} session={s} books={[{id:'one',title:'test title',notes:'테스트 감상'}]}/>
 </div>
}
createRoot(document.getElementById('root')).render(<Fixture/>)`
const server=await createServer({plugins:[{name:'test-gate',enforce:'pre',resolveId:x=>x==='/__test-gate.jsx'?id:null,load:x=>x===id?fixture:null,configureServer(s){s.middlewares.use(async(req,res,next)=>{
 if(req.url.split('?')[0]!=='/__gate')return next()
 res.setHeader('Content-Type','text/html')
 res.end(await s.transformIndexHtml(req.url,'<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"></head><body><div id="root"></div><script type="module" src="/__test-gate.jsx"></script></body></html>'))
})}}],server:{host:'127.0.0.1',port:5242,strictPort:true,watch:{ignored:['**/outputs/**']}}})
await server.listen()
const browser=await chromium.launch({channel:process.env.PLAYWRIGHT_CHANNEL||'msedge',headless:true})
const url='http://127.0.0.1:5242/__gate'
const errors=[]
async function view(width){
 const page=await browser.newPage({viewport:{width,height:width<500?690:850},isMobile:width<500,hasTouch:width<500})
 page.on('pageerror',e=>errors.push(e.message))
 page.setDefaultTimeout(10000)
 await page.route('https://**',r=>r.abort())
 await page.exposeFunction('queryTestDb',async(name,args)=>{
  assert.ok(['manor_access','reader_share','read_shared_catalog'].includes(name))
  const data=await sql.transaction(async tx=>{
   await tx.exec('set local role anon')
   const {rows}=name==='read_shared_catalog'
    ?await tx.query('select public.read_shared_catalog($1) as data',[args.p_code])
    :await tx.query('select public.'+name+'($1,$2) as data',[args.op,args.args])
   return rows[0].data
  })
  return {data}
 })
 const click=async name=>{
  const button=page.getByRole('button',{name,exact:true})
  if(width<500)await button.tap()
  else await button.click()
 }
 const tap=async value=>{for(const digit of value)await click(digit)}
 const check=async label=>{
  const overflow=await page.evaluate(()=>[...document.querySelectorAll('.manor-card,.shared-entrance .drawer')].some(el=>el.scrollWidth>el.clientWidth+1))
  assert.equal(overflow,false,'overflow '+label)
  if(process.env.MANOR_SCREENSHOTS)await page.screenshot({path:process.env.MANOR_SCREENSHOTS+'/'+label+width+'.png',animations:'disabled'})
 }
 return {page,click,tap,check}
}
try{
 for(const width of [360,1280]){
  const {page,click,tap,check}=await view(width)
  const id='독자'+width
  await page.goto(url)
  await click('새 아이디')
  await page.getByLabel('새 아이디').fill(id)
  await check('create')
  await tap('019873019873')
  await click('새 아이디 만들기')
  await click('안전한 곳에 보관했습니다')
  await click('기록 쓰기')
  await click('지금 동기화')
  await page.getByText(/서버 저장 확인 ·/).waitFor()
  await page.getByLabel('개인 기록 PIN 4자리').fill('0582')
  await page.getByLabel('PIN 확인').fill('0582')
  await click('PIN 설정하고 공유하기')
  const link=await page.getByRole('link',{name:/공유 서가/}).getAttribute('href')
  assert.match(link,/\?share=\d{4}$/)
  assert.ok(!link.includes('0582'))
  await click('내 공유 서가 열기')
  await page.getByLabel('개인 기록 PIN 4자리').fill('0582')
  await click('개인 기록 열기')
  await page.getByText('소유자 기록 편집',{exact:true}).waitFor()
  const guest=await view(width)
  await guest.page.goto(link)
  await guest.page.getByText('test title',{exact:true}).waitFor()
  assert.equal(await guest.page.getByText('테스트 감상',{exact:true}).count(),0)
  await guest.check('preview')
  await guest.page.getByLabel('개인 기록 PIN 4자리').fill('0042')
  await guest.click('개인 기록 열기')
  await guest.page.getByText(/PIN 4자리를 다시/).waitFor()
  await guest.page.getByLabel('개인 기록 PIN 4자리').fill('0582')
  await guest.click('개인 기록 열기')
  await guest.page.getByText('테스트 감상',{exact:true}).waitFor()
  assert.equal(await guest.page.getByText('소유자 기록 편집',{exact:true}).count(),0)
  await guest.click('개인 기록 잠그기')
  assert.equal(await guest.page.getByText('테스트 감상',{exact:true}).count(),0)
  await guest.page.goto(url)
  await guest.click('저택에 입장하기')
  await guest.page.locator('select').selectOption(id)
  await guest.tap('019873')
  await guest.page.getByText('테스트 메모',{exact:true}).waitFor()
  await click('로그아웃')
  await guest.click('지금 동기화')
  await guest.page.getByText(/서버 저장 확인 ·/).waitFor()
  await click('서가·기록 바로 열기')
  await page.getByLabel('비밀번호 6자리').waitFor()
  assert.equal(await page.locator('select').inputValue(),id)
  await check('login')
  await tap('001234')
  await page.getByRole('alert').waitFor()
  await tap('019873')
  await page.getByText('테스트 메모',{exact:true}).waitFor()
  const stored=await page.evaluate(()=>JSON.stringify([localStorage,sessionStorage]))
  assert.doesNotMatch(stored,/테스트 메모|테스트 감상|"019873"|"0582"/)
  await click('로그아웃')
  await page.getByRole('button',{name:'첫 비밀번호 설정'}).waitFor()
  const legacy=crypto.randomUUID(),key=Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString('hex')
  await sql.query('insert into auth.users values ($1)',[legacy])
  await sql.query('insert into public.account_records(user_id,payload) values($1,$2)',[legacy,{'mll-world-note':'이전 계정 메모'}])
  await sql.query("select library_access.bind_reader($1,$2,encode(extensions.digest($3,'sha256'),'hex'),false)",[legacy,'기존.'+width,key])
  if(width===360)await page.goto(url+'?setup')
  else await click('첫 비밀번호 설정')
  await page.getByRole('heading',{name:'첫 비밀번호 설정'}).waitFor({timeout:3500}).catch(async error=>{
   console.log(errors,page.url(),(await page.locator('body').innerText()).slice(0,180))
   throw error
  })
  await page.locator('select').selectOption('기존.'+width)
  await page.getByLabel('첫 입장 키 파일').setInputFiles({name:'key.txt',mimeType:'text/plain',buffer:Buffer.from(key)})
  await page.getByLabel('비밀번호 6자리').fill('092876')
  await page.getByLabel('비밀번호 확인').fill('092876')
  await check('setup')
  await click('첫 비밀번호 설정')
  await click('안전한 곳에 보관했습니다')
  await page.getByText('이전 계정 메모',{exact:true}).waitFor()
  assert.equal(await page.getByText('테스트 메모',{exact:true}).count(),0)
  await page.close();await guest.page.close()
  console.log('Entry, legacy link, isolation, concurrent logins, owner and visitor passed',width)
 }
 assert.deepEqual(errors,[])
}finally{await browser.close();await server.close();await sql.close()}
