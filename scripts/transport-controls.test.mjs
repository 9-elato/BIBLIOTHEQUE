import test,{after} from 'node:test'
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {mkdtemp,rm} from 'node:fs/promises'
import {pathToFileURL} from 'node:url'
import path from 'node:path'

const dir=await mkdtemp(path.resolve('outputs/transport-ui-')),file=path.join(dir,'controls.mjs')
after(()=>rm(dir,{recursive:true,force:true}))
await build({stdin:{contents:`import React from 'react';import {renderToStaticMarkup} from 'react-dom/server';import {TransportControls} from './src/LibraryTransport.jsx';import {publishTransport} from './src/transportState.js';export function render(state,hidden=false){publishTransport({available:false,riding:false,kind:'motorcycle',speed:0,message:'',blocked:false,...state});return renderToStaticMarkup(React.createElement(TransportControls,{hidden}))}`,resolveDir:process.cwd()},outfile:file,bundle:true,platform:'node',format:'esm',packages:'external',loader:{'.css':'empty'},define:{'import.meta.env.BASE_URL':'"/"'},logLevel:'silent'})
const {render}=await import(pathToFileURL(file).href)

test('contextual boarding controls distinguish flight from ground vehicles',()=>{
 assert.equal(render({}), '')
 assert.equal(render({message:'작은 정거장 앞의 빈 공간에서 탑승해주세요.'}), '')
 for(const [kind,label] of [['motorcycle','레트로 바이크'],['skateboard','스케이트보드'],['bicycle','빈티지 자전거'],['hover','공중 부유 시작']]){
  const html=render({available:true,kind})
  assert.ok(html.includes(kind==='hover'?label:label+' 타기'),kind+' offers boarding')
  assert.ok(html.includes('aria-label="교통수단 창 이동"'))
  assert.ok(html.includes('aria-label="교통수단 창 위치 초기화"'))
 }
})
test('braking and returning a ride remain usable outside the station',()=>{
 const html=render({riding:true,available:false,kind:'motorcycle',speed:8})
 assert.ok(html.includes('제동'))
 assert.ok(html.includes('멈추고 여기에 주차'))
 assert.ok(html.includes('8 km/h'))
 assert.equal(html.includes('작은 오토바이 타기'),false)
 assert.equal(render({available:true},true),'')
 assert.equal(render({riding:true},true),'')
})
