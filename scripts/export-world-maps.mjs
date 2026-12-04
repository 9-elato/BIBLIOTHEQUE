import React from 'react'
import {renderToStaticMarkup} from 'react-dom/server'
import {build} from 'esbuild'
import {readFile,writeFile,mkdtemp,mkdir,rm} from 'node:fs/promises'
import path from 'node:path'
import {pathToFileURL} from 'node:url'

const output=path.resolve('outputs'),names=['1층','2층','3층','지하','골목'],slugs=['1f','2f','3f','basement','alley']
await mkdir(output,{recursive:true})
const temp=await mkdtemp(path.join(output,'map-render-'))
try{
 const file=path.join(temp,'render.mjs')
 await build({stdin:{contents:"export {default as FloorPlan} from './src/FloorPlan.jsx';export {floors} from './src/worldMapLayout.js';export {makeStacks} from './src/layout.js'",resolveDir:process.cwd()},outfile:file,bundle:true,platform:'node',format:'esm',packages:'external',logLevel:'silent'})
 const {FloorPlan,floors,makeStacks}=await import(pathToFileURL(file).href),allCss=await readFile('src/style.css','utf8'),start=allCss.indexOf('/* Illustrated floor plans:')
 const css=allCss.slice(start,allCss.indexOf('.map-scale-note',start)),cards=[]
 for(const [floor,plan] of floors().entries()){
  const width=800,height=Math.round(width*(plan.bounds[3]-plan.bounds[2])/(plan.bounds[1]-plan.bounds[0]))
  let svg=renderToStaticMarkup(React.createElement(FloorPlan,{floor,plan,zone:'',stackLayout:makeStacks([])}),{identifierPrefix:`floor-${floor}-`})
  svg=svg.replace('<svg','<svg xmlns="http://www.w3.org/2000/svg" width="'+width+'" height="'+height+'"').replace(/style="[^"]*"/,'style="width:100%;height:auto"').replace(/(<svg[^>]*>)/,'$1<style>'+css.replaceAll('&','&amp;')+'</style>')
  await writeFile(path.join(output,'floor-plan-'+slugs[floor]+'.svg'),svg)
  cards.push(`<section><h2>${names[floor]} 공간 안내도</h2><a href="floor-plan-${slugs[floor]}.svg">SVG 원본 열기</a>${svg}</section>`)
 }
 await writeFile(path.join(output,'floor-plans.html'),`<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>공간 안내도 · 층별 미리보기</title><style>body{margin:0;padding:32px;background:#eee7d8;color:#413d2c;font-family:'Malgun Gothic',sans-serif}header{max-width:1200px;margin:0 auto 24px}h1{font-size:26px}p{line-height:1.7;color:#756f5d}main{max-width:1200px;margin:auto;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:24px}section{background:#fcf6eb;border:1px solid #d7ceb8;padding:18px;border-radius:12px;overflow:hidden}h2{margin:0 0 8px;font-size:18px}a{color:#7a7854;font-size:12px}svg{display:block;width:100%;height:auto;margin-top:16px}@media(max-width:750px){body{padding:16px}main{grid-template-columns:1fr}}</style><header><h1>공간 안내도</h1><p>벽과 창문, 출입구, 실제 가구 배치를 담은 층별 안내도입니다.</p></header><main>${cards.join('')}</main></html>`)
 console.log('Exported five floor plans and outputs/floor-plans.html')
}finally{
 if(path.dirname(temp)!==output||!path.basename(temp).startsWith('map-render-'))throw Error('Unexpected map export temporary path')
 await rm(temp,{recursive:true,force:true})
}
