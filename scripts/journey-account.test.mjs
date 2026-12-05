import test from 'node:test'
import assert from 'node:assert/strict'
import React,{act} from 'react'
import {build} from 'esbuild'
import {mkdtemp,rm} from 'node:fs/promises'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
import {mountBookcase} from './bookcase-harness.mjs'

test('startup retries failed auth and uses only the signed-in account cache when sync fails',async()=>{
 const dir=await mkdtemp(path.resolve('outputs','launch-account-')),file=path.join(dir,'account.mjs')
 const previousWindow=globalThis.window,previousStorage=globalThis.localStorage
 let mounted
 try{
  await build({stdin:{contents:"export {default as AccountSync} from './src/AccountSync.jsx';export {recordAccount,recordStorage} from './src/recordStorage.js'",resolveDir:process.cwd(),loader:'jsx'},bundle:true,platform:'node',format:'esm',packages:'external',loader:{'.css':'empty'},outfile:file,logLevel:'silent'})
  const {AccountSync,recordAccount,recordStorage}=await import(pathToFileURL(file).href)
  const values=new Map([['mll-character','fox'],['library-account:reader:mll-character','jindo']])
  globalThis.localStorage={getItem:key=>values.get(key)??null,setItem:(key,v)=>values.set(key,v)}
  globalThis.window=Object.assign(new EventTarget(),{matchMedia:()=>({matches:false,addEventListener(){},removeEventListener(){}})})
  let result,failAuth=true,unsubscribed=0
  const db={auth:{getSession:async()=>{if(failAuth)throw Error('auth offline');return {data:{session:null}}},onAuthStateChange:()=>({data:{subscription:{unsubscribe(){unsubscribed++}}}})},from:()=>({select:()=>({eq:()=>({maybeSingle:async()=>({error:Error('sync offline')})})})})}
  function Probe(){return React.createElement(AccountSync,{db,renderPending:true},(session,startup)=>{result={session,...startup};return null})}
  mounted=await mountBookcase(Probe,{},{browser:true})
  assert.equal(result.ready,false);assert.match(result.error,/auth offline/)
  failAuth=false
  await act(async()=>result.retry())
  assert.equal(result.ready,true);assert.equal(result.error,'');assert.equal(result.session,null)
  assert.ok(unsubscribed>=1)
  await mounted.dispose();mounted=null
  db.auth.getSession=async()=>({data:{session:{user:{id:'reader'}}}})
  mounted=await mountBookcase(Probe,{},{browser:true})
  assert.equal(result.ready,true);assert.match(result.warning,/sync offline/)
  assert.equal(recordAccount(),'reader');assert.equal(recordStorage.getItem('mll-character'),'jindo');assert.equal(values.get('mll-character'),'fox')
 }finally{
  if(mounted)await mounted.dispose()
  globalThis.window=previousWindow;globalThis.localStorage=previousStorage
  await rm(dir,{recursive:true,force:true})
 }
})
