import test from 'node:test'
import assert from 'node:assert/strict'
import {parseFreeAnalysis,applyAnalysisDraft,freeAnalysisPrompt,emptyAnalysisSections} from '../src/bookAnalysis.js'
import {visible,located,seriesData} from '../src/literaryData.js'
const book={title:'해변의 카프카 2',author:'무라카미 하루키',notes:'비밀',edition:'개정판'}
const input={bookTitle:book.title,bookAuthor:book.author,meta:{country:'일본',movement:['A','B'],firstYear:2002,publicationYear:2024,notes:'침범'},sections:[{key:'setting',text:'다카마쓰'},{key:'events',text:'결말'}],characters:[{name:'A'},{name:'B'},{name:' B '}],relations:[{from:'A',to:'B',label:'동료'}]}
const apply=(v,i=input)=>applyAnalysisDraft(v,parseFreeAnalysis(JSON.stringify(i),book,emptyAnalysisSections(v)),['extras','setting','events'])
test('one paste fills missing classification and cast, preserves edited notes, filters plot, and separates years',()=>{
 const result=apply({meta:{country:'직접 분류'},sections:{setting:{personal:'기록'}}})
 assert.deepEqual(result.meta,{country:'직접 분류',movement:'A, B',firstYear:'2002',publicationYear:'2024'})
 assert.equal(result.sections.events,undefined);assert.equal(result.sections.setting.personal,'기록');assert.equal(result.sections.setting.ai,'다카마쓰')
 assert.equal(result.characters.length,2);assert.equal(result.relations.length,1)
 result.characters[0].position={x:10,y:20}
 const again=apply(result);assert.deepEqual(again.characters,result.characters);assert.equal(again.relations.length,1)
 const changed=apply(again,{...input,relations:[{from:'A',to:'B',label:'대립'}]})
 assert.equal(changed.pending.length,1);assert.equal(changed.relations[0].label,'동료')
 const series=seriesData([result,again]);assert.equal(series.characters.length,2);assert.equal(series.relations.length,1)
})
test('scope, edition, privacy and coordinate safeguards',()=>{
 const p=freeAnalysisPrompt(book,[],'reading','72');assert.match(p,/72쪽/);assert.match(p,/개정판/);assert.ok(!p.includes('비밀'))
 assert.ok(!visible({scope:'reading',page:73},'reading',72));assert.ok(visible({scope:'reading',page:72},'reading',72))
 assert.ok(!located({lat:'',lon:0,verified:true}));assert.ok(!located({lat:91,lon:30,verified:true}));assert.ok(!located({lat:30,lon:0,verified:false}));assert.ok(located({lat:0,lon:0,verified:true}))
})
