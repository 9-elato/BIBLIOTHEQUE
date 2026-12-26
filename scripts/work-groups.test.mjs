import test from 'node:test'
import assert from 'node:assert/strict'
import {saveVolume,groupView,compareBooks,validateLink} from '../src/workGroups.js'
import {freeAnalysisPrompt,parseFreeAnalysis,applyAnalysisDraft} from '../src/bookAnalysis.js'

const link=(no,type='split')=>({id:'g',no,type,name:'해변의 카프카'})
const book=(no,status='완독')=>({id:String(no),title:'해변의 카프카 '+no,author:'무라카미 하루키',status})
const entry=(n,status='완독')=>({meta:{status,motifs:'바다'},characters:[{name:'카프카',id:'a'+n},{name:'나카타',id:'b'+n}],relations:[{from:'a'+n,to:'b'+n,id:'r'+n,label:'변화'+n}],sections:{events:{ai:'사건'+n},period:{ai:'현대'}}})
for(const type of ['split','series'])test(type+' · reverse registration, identity, attribution, rollback',()=>{
 const two=saveVolume({books:{}},'2',entry(2),link(2,type))
 assert.equal(two.groups.g.members.length,1)
 assert.deepEqual(two.groups.g.analysis.symbols[0].volumes,[2])
 const both=saveVolume(two,'1',entry(1),link(1,type))
 assert.equal(both.books['1'].volume.workId===both.books['2'].volume.workId,type==='split')
 assert.equal(both.books['1'].characters[0].id,both.books['2'].characters[0].id)
 assert.deepEqual(both.groups.g.analysis.sections.period[0].volumes,[1,2])
 assert.equal(both.groups.g.analysis.relations.length,2)
 assert.equal(both.books['1'].sections.events.ai,'사건1')
 assert.equal(both.books['2'].sections.events.ai,'사건2')
 assert.match(validateLink(link(2,type),'3',both),/이미/)
 const one=saveVolume(both,'2',entry(2,'읽는 중'),link(2,type))
 assert.doesNotMatch(JSON.stringify(one.groups.g.analysis),/사건2|변화2/)
 const view=groupView(both,[book(1),book(2,'읽고 싶음')],'1')
 assert.doesNotMatch(JSON.stringify(view.analysis),/사건2|변화2/)
 assert.deepEqual(saveVolume(both,'1',null,null).groups.g.analysis.symbols[0].volumes,[2])
})
test('separate interpretation requires exact completed sources, not private journal text',()=>{
 const b={...book(2),volumeContext:{...link(2),prior:[{...book(1),no:1,notes:'PRIVATE'}]}}
 const prompt=freeAnalysisPrompt(b,['setting'],'full')
 assert.match(prompt,/synthesis/);assert.doesNotMatch(prompt,/PRIVATE/)
 assert.doesNotMatch(freeAnalysisPrompt(b,['setting'],'reading',10),/synthesis/)
 const json=volumes=>JSON.stringify({bookTitle:b.title,bookAuthor:b.author,synthesis:{volumes,text:'통합'},meta:{country:'일본'}})
 assert.ok(!parseFreeAnalysis(json([1,2,3]),b,[],'full').newSynthesis)
 const v=applyAnalysisDraft(entry(2),parseFreeAnalysis(json([1,2]),b,[],'full'),['extras','synthesis'])
 const all=saveVolume(saveVolume({books:{}},'1',entry(1),link(1)),'2',v,link(2))
 assert.equal(all.groups.g.summaries['2'].text,'통합')
 assert.equal(all.books['2'].newSynthesis,undefined)
 assert.deepEqual(groupView(all,[book(1),book(2,'읽는 중')],'1').summaries,[])
 assert.deepEqual(saveVolume(all,'1',null,null).groups.g.summaries,{})
})
test('bibliographic clues are advisory',()=>{
 const c=compareBooks({...book(2),isbn:'987',publisher:'A',originalTitle:'K'},{...book(1),isbn:'123',publisher:'A',originalTitle:'K'})
 assert.deepEqual(c.matches,['기본 제목','저자','원제','출판사'])
 assert.deepEqual(c.different,['ISBN','권차'])
})

test('an explicit full analysis only includes the current unfinished volume',()=>{
 const library=[book(1),book(2,'읽는 중'),book(3,'읽고 싶음')]
 const data=library.reduce((a,b,i)=>saveVolume(a,b.id,entry(i+1,b.status),link(i+1)),{books:{}})
 assert.deepEqual(groupView(data,library,'2').done.map(m=>m.no),[1])
 assert.deepEqual(groupView(data,library,'2',Infinity,true).done.map(m=>m.no),[1,2])
 assert.deepEqual(groupView(data,library,'1').done.map(m=>m.no),[1])
})
