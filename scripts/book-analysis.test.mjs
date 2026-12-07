import test from 'node:test'
import assert from 'node:assert/strict'
import {validateAnalysisInput,analysisRequest,readAnalysisResponse} from '../supabase/functions/book-analysis/analysisCore.mjs'
import {createAnalysisHandler} from '../supabase/functions/book-analysis/handler.mjs'
import {applyAnalysisDraft,emptyAnalysisSections,requestBookAnalysis} from '../src/bookAnalysis.js'
const input={title:'Book',author:'Author',sections:['overview','events'],spoilers:'none'}
test('analysis allowlist excludes private text, limits lengths and removes plot events before reading',()=>{
 const parsed=validateAnalysisInput({...input,title:'a'.repeat(500),notes:'SECRET',sections:['overview','events','bad','overview']})
 assert.equal(parsed.title.length,200);assert.deepEqual(parsed.sections,['overview']);assert.equal(parsed.notes,undefined)
 assert.throws(()=>validateAnalysisInput({...input,author:''}));assert.throws(()=>validateAnalysisInput({...input,spoilers:'partial'}))
 const request=analysisRequest(parsed);assert.equal(request.store,false);assert.equal(request.max_tool_calls,2);assert.ok(!JSON.stringify(request).includes('SECRET'));assert.equal(request.text.format.strict,true)
})
const completed={status:'completed',output:[{type:'web_search_call',action:{sources:[{url:'https://publisher.example/book'}]}},{type:'message',content:[{type:'output_text',text:JSON.stringify({warning:'Check',sections:[{key:'overview',text:'Summary',sources:[{title:'Publisher',url:'https://publisher.example/book'},{title:'Fake',url:'https://fake.example/'}]},{key:'events',text:'Spoiler',sources:[{title:'x',url:'https://publisher.example/book'}]}]})}]}]}
test('only retrieved sources and requested sections survive, incomplete/refused output cannot be saved',()=>{
 const parsed=readAnalysisResponse(completed,validateAnalysisInput(input));assert.equal(parsed.sections.length,1);assert.equal(parsed.sections[0].sources.length,1)
 assert.throws(()=>readAnalysisResponse({...completed,status:'incomplete'},input));assert.throws(()=>readAnalysisResponse({status:'completed',output:[{type:'message',content:[{type:'refusal'}]}]},input))
 assert.throws(()=>readAnalysisResponse({...completed,output:completed.output.slice(1)},input))
})
test('applying AI drafts preserves personal notes, histories, existing and in-flight edits',()=>{
 const entry={sections:{overview:{personal:'private',sources:'my source'},period:{ai:'my edit'}},history:[{id:'h'}],characters:[{id:'c'}]}
 const result={generatedAt:'today',sections:[{key:'overview',text:'summary',sources:[{title:'p',url:'https://example.com'}]},{key:'period',text:'replace',sources:[]},{key:'themes',text:'not selected',sources:[]}]}
 const next=applyAnalysisDraft(entry,result,['overview','period']);assert.equal(next.sections.overview.personal,'private');assert.equal(next.sections.period.ai,'my edit');assert.equal(next.sections.themes,undefined);assert.equal(next.history,entry.history);assert.ok(!entry.sections.overview.ai);assert.ok(!emptyAnalysisSections(next).includes('events'))
})
const env=name=>({SUPABASE_URL:'https://db.example',SUPABASE_SERVICE_ROLE_KEY:'server-only',OPENAI_API_KEY:'openai-test-key'})[name]
const makeRequest=(body={},origin='https://9-elato.github.io')=>new Request('https://function.example',{method:'POST',headers:{origin,'Content-Type':'application/json',Authorization:'Bearer user-session'},body:JSON.stringify({...input,...body})})
test('function rejects other origins, malformed input and invalid sessions before billable API calls',async()=>{
 let calls=[];const handler=createAnalysisHandler({env,fetcher:async(url)=>{calls.push(url);return new Response('{}',{status:401})}})
 assert.equal((await handler(makeRequest({},'https://evil.example'))).status,403);assert.equal(calls.length,0)
 assert.equal((await handler(makeRequest({author:''}))).status,400);assert.equal(calls.length,0)
 assert.equal((await handler(makeRequest())).status,401);assert.equal(calls.length,1)
 assert.equal((await handler(makeRequest({sharedCode:'0042',sharedToken:'invalid'}))).status,401);assert.equal(calls.length,1)
 assert.equal((await handler(makeRequest({title:'x'.repeat(10000)}))).status,413)
})
test('quota is reserved using verified identity, forged user id and private notes never reach OpenAI',async()=>{
 const calls=[];const handler=createAnalysisHandler({env,fetcher:async(url,options)=>{
  calls.push({url,options});return Response.json(url.endsWith('/user')?{id:'verified-user'}:url.includes('/rpc/')?{ok:true}:completed)
 }})
 const response=await handler(makeRequest({userId:'attacker',notes:'SECRET',sections:['overview']}));assert.equal(response.status,200)
 assert.equal(JSON.parse(calls[1].options.body).p_user_id,'verified-user');assert.ok(!calls[2].options.body.includes('SECRET'));assert.equal((await response.json()).sections.length,1)
})
test('valid-shape share token must pass server verification; quota denial makes zero OpenAI calls',async()=>{
 const calls=[];const handler=createAnalysisHandler({env,fetcher:async(url,options)=>{calls.push({url,options});return Response.json({ok:false,reason:'unauthorized'})}})
 assert.equal((await handler(makeRequest({sharedCode:'0042',sharedToken:'a'.repeat(64)}))).status,401);assert.equal(calls.length,1);assert.ok(calls[0].url.includes('/rpc/'));assert.equal(JSON.parse(calls[0].options.body).p_user_id,null)
 const limited=createAnalysisHandler({env,fetcher:async()=>Response.json({ok:false,reason:'daily_limit'})});assert.equal((await limited(makeRequest({sharedCode:'0042',sharedToken:'a'.repeat(64)}))).status,429)
})
test('quota exhaustion is reported without leaking provider secrets or retrying',async()=>{
 let count=0;const handler=createAnalysisHandler({env,fetcher:async url=>{count++;return url.includes('/rpc/')?Response.json({ok:true}):Response.json({error:{code:'credit_balance_exhausted',message:'secret upstream message'}},{status:429})}})
 const r=await handler(makeRequest({sharedCode:'0042',sharedToken:'b'.repeat(64)})),text=await r.text();assert.equal(r.status,503);assert.match(text,/잔액/);assert.ok(!text.includes('secret'));assert.equal(count,2)
})
test('browser sends only minimal book fields and ephemeral share token to own server',async()=>{
 let sent;const db={functions:{invoke:async(_,args)=>{sent=args.body;return {data:{sections:[{key:'overview'}]}}}}}
 await requestBookAnalysis(db,{title:'Book',author:'Author',notes:'private'},['overview'],'none',{sharedCode:'0042',getSharedToken:()=> 'session'})
 assert.deepEqual(Object.keys(sent).sort(),['title','author','sections','spoilers','sharedCode','sharedToken'].sort());assert.equal(sent.notes,undefined)
})
