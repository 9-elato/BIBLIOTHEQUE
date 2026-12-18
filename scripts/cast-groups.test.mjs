import test from 'node:test'
import assert from 'node:assert/strict'
import {assignGroup,collectGroups,groupedLayout,placeGroup} from '../src/castGroups.js'
import {portraitById,portraits,sheets} from '../src/castPortraits.js'
import {visible} from '../src/literaryData.js'
import {saveVolume,groupView} from '../src/workGroups.js'
import {readFileSync} from 'node:fs'

test('the 212 portraits have stable IDs and stay inside their original image sheets',()=>{
 assert.equal(portraits.length,212)
 assert.equal(portraitById.size,212)
 for(const [key,[width,height]] of Object.entries(sheets)){
  const clay=key.startsWith('karamazov')
  const image=readFileSync(new URL('../public/cast/'+key+(clay?'.webp':'.png'),import.meta.url))
  if(clay){
   assert.equal(image.toString('ascii',8,16),'WEBPVP8X')
   assert.equal(image.readUIntLE(24,3)+1,width)
   assert.equal(image.readUIntLE(27,3)+1,height)
   assert.ok(image[20]&16,'transparency preserved')
   const faces=portraits.filter(p=>p.sheet===key)
   assert.equal(faces.length,10)
   faces.forEach((p,i)=>{assert.equal(p.id,key+'-'+(i+1));assert.equal(p.page,Number(key.slice(-2))-1);assert.equal(p.format,'webp')})
  }else{
   assert.equal(image.readUInt32BE(16),width)
   assert.equal(image.readUInt32BE(20),height)
  }
  for(const {sheet,x,y,w,h,label} of portraits){
   if(sheet===key)assert.ok(label&&x>=0&&y>=0&&w>0&&h>0&&x+w<=width&&y+h<=height)
  }
 }
})
test('groups keep positions and portraits while respecting the spoiler range',()=>{
 const people=[{id:'a',group:'모임',portrait:'friends-28',position:{x:23,y:49}},{id:'b'},{id:'c',group:'비밀',scope:'full'}]
 const edited=assignGroup(people,['b'],' 모임 ')
 const groups=collectGroups(edited.filter(c=>visible(c,'none')))
 assert.equal(groups.length,1)
 assert.equal(groups[0].people.length,2)
 assert.equal(edited[2],people[2])
 const layout=groupedLayout(groups)
 assert.equal(layout.points.has('c'),false)
 assert.deepEqual(edited[0].position,{x:23,y:49})
 assert.equal(edited[0].portrait,'friends-28')
 assert.equal(assignGroup(edited,['a'],'')[0].group,'')
})
test('grouped faces fit inside their frames without overlapping',()=>{
 for(const n of [1,2,3,12,35]){
  const people=Array.from({length:n},(_,i)=>({id:String(i),group:'모임'+i%3}))
  const {frames,points,size}=groupedLayout(collectGroups(people))
  assert.equal(points.size,n)
  for(const [id,p] of points){
   const frame=frames.find(f=>f.label===people[+id].group)
   assert.ok(Math.abs(p.x)+66<=size/2&&Math.abs(p.y)+43<=size/2)
   assert.ok(p.x-66>=frame.x&&p.x+66<=frame.x+frame.w&&p.y-43>=frame.y+34&&p.y+43<=frame.y+frame.h)
   for(const [other,q] of points)if(id!==other)assert.ok(Math.abs(p.x-q.x)>=132||Math.abs(p.y-q.y)>=86)
  }
 }
})
test('a later volume can inherit a face without exposing its new information before completion',()=>{
 const entry=(id,person)=>({meta:{status:'완독'},characters:[{id,name:'카프카',...person}]})
 const link={id:'work',type:'split',name:'해변의 카프카'}
 const a=saveVolume({books:{}},'1',entry('a',{portrait:'readers-1',group:'도서관'}),{...link,no:1})
 const b=saveVolume(a,'2',entry('b',{group:'새 모임'}),{...link,no:2})
 const books=[{id:'1',status:'완독'},{id:'2',status:'완독'}]
 const merged=groupView(b,books,'2').analysis.characters
 assert.equal(merged.length,1)
 assert.equal(merged[0].portrait,'readers-1')
 assert.equal(merged[0].group,'새 모임')
 assert.equal(groupView(b,books,'1',1).analysis.characters[0].group,'도서관')
})

test('sets can be moved together without disturbing other groups or individual positions',()=>{
 const people=[{id:'a',group:'공원',position:{x:31,y:27}},{id:'b',group:'공원'},{id:'c',group:'도서관'}]
 const sets=collectGroups(people)
 const {frames,points}=groupedLayout(sets)
 const [a,b]=frames
 assert.ok(a.x+a.w<b.x)
 const target={x:a.x+a.w/2-70,y:a.y+a.h/2+60}
 const saved=placeGroup(frames,a.id,target)
 assert.deepEqual(saved,target)
 const moved=groupedLayout(sets,{[a.id]:saved})
 assert.deepEqual(moved.frames[1],b)
 for(const id of ['a','b']){
  const p=points.get(id)
  assert.deepEqual(moved.points.get(id),{x:p.x-70,y:p.y+60})
 }
 assert.deepEqual(people[0].position,{x:31,y:27})
 const drop=placeGroup(frames,a.id,{x:b.x+b.w/2,y:b.y+b.h/2})
 assert.ok(Math.abs(drop.x-(b.x+b.w/2))>=(a.w+b.w)/2||Math.abs(drop.y-(b.y+b.h/2))>=(a.h+b.h)/2)
 const book={meta:{status:'읽는 중'},characters:people,groupPositions:{[a.id]:saved}}
 const next=saveVolume({books:{}},'id',book)
 assert.deepEqual(groupedLayout(sets,next.books.id.groupPositions).frames,moved.frames)
 assert.deepEqual(groupedLayout(sets,{}).frames,frames)
})
