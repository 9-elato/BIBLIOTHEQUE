import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {sheetRatio,surfacePointers,zoomScroll,zoomView} from '../src/mobile/gestures.js'
import {entryMethod,loginEmail,setLoginEmail,maskedEmail} from '../src/mobile/rememberLogin.js'

const touch=(pointerId,clientX,clientY)=>({pointerId,clientX,clientY,button:0,isPrimary:pointerId===1})
test('pinching takes over an edit, a third touch is ignored and lifting cannot commit the abandoned drag',()=>{
 const fingers=surfacePointers()
 assert.equal(fingers.down(touch(1,30,70)),'single')
 assert.equal(fingers.move(touch(1,33,70)),undefined)
 assert.equal(fingers.move(touch(1,60,70)).pinching,false)
 assert.equal(fingers.down(touch(2,140,70)),'pinch')
 assert.equal(fingers.down(touch(3,120,60)),undefined)
 assert.equal(fingers.end(touch(3)),undefined)
 const gesture=fingers.move(touch(2,220,70))
 assert.equal(gesture.factor,2)
 assert.equal(gesture.start.x,100)
 assert.equal(gesture.end.x,140)
 assert.equal(fingers.end(touch(1)),'resume')
 assert.equal(fingers.move(touch(2,232,70)).pinching,true)
 assert.equal(fingers.end(touch(2)),'pinch')
 fingers.down(touch(1,40,60))
 assert.equal(fingers.end(touch(1)),'tap')
 fingers.down(touch(1,40,60));fingers.reset()
 assert.equal(fingers.end(touch(1)),undefined)
})
test('an off-centre graph feature stays under the moving pinch midpoint at every zoom limit',()=>{
 const view={x:5,y:-16,cx:150,cy:130,zoom:1,unit:2}
 for(const [factor,expected] of [[2,2],[.05,.4],[100,20]]){
  const g={start:{x:120,y:110},end:{x:160,y:80},factor}
  const p=zoomView(view,g,.4,20)
  assert.equal(p.zoom,expected)
  assert.equal(p.x+(160-150)*2/expected,5+(120-150)*2)
  assert.equal(p.y+(80-130)*2/expected,-16+(110-130)*2)
 }
})
test('a scrolled floor plan zooms around its touch position inside a sheet',()=>{
 const view={left:40,top:80,x:30,y:150,zoom:1.5}
 const g={start:{x:120,y:190},end:{x:130,y:170},factor:2.3}
 assert.deepEqual(zoomScroll(view,g),{zoom:3,left:160,top:220})
 assert.equal(zoomScroll(view,{...g,factor:.1}).zoom,1)
})
test('sheet resize clamps while keeping arbitrary intermediate finger heights',()=>{
 assert.equal(sheetRatio(500,800),.625)
 assert.equal(sheetRatio(12,390),.36)
 assert.equal(sheetRatio(900,390),1)
})
test('registered PIN login has priority and the optional account hint survives only until forgotten',()=>{
 assert.equal(entryMethod('ready',1,'reader@example.test'),'login')
 assert.equal(entryMethod('checking',1,''),'login')
 assert.equal(entryMethod('missing',0,'reader@example.test'),'email')
 assert.equal(entryMethod('ready',0,''),'access')
 assert.equal(entryMethod('ready',0,'reader@example.test'),'link')
 assert.equal(entryMethod('offline',1,'reader@example.test'),'login')
 assert.equal(loginEmail(),'')
 const memory=new Map()
 globalThis.localStorage={getItem:k=>memory.get(k),setItem:(k,v)=>memory.set(k,v),removeItem:k=>memory.delete(k)}
 assert.equal(setLoginEmail(' reader@example.test '),true)
 assert.equal(loginEmail(),'reader@example.test')
 assert.equal(maskedEmail(loginEmail()),'r•••@example.test')
 setLoginEmail('')
 assert.equal(memory.size,0)
 delete globalThis.localStorage
})
test('home screen assets work from the repository path and allow both orientations',async()=>{
 const manifest=JSON.parse(readFileSync('public/library.webmanifest','utf8'))
 for(const k of ['id','scope','start_url'])assert.equal(manifest[k],'./')
 const {SITE_TITLE}=await import('../src/siteIdentity.js')
 assert.equal(SITE_TITLE,'MA PETITE BIBLIOTHÈQUE')
 assert.equal(manifest.name,SITE_TITLE)
 const html=readFileSync('index.html','utf8')
 assert.ok(html.includes('<title>'+SITE_TITLE+'</title>'))
 assert.ok(html.includes('/src/preloadManor.js'))
 const {entranceArt}=await import('../src/homeSeason.js')
 for(const [month,season] of [[2,'spring'],[6,'summer'],[9,'autumn'],[11,'winter']]){
  const art=entranceArt(null,new Date(2026,month,1))
  assert.equal(art.season,season)
  assert.deepEqual(entranceArt({getItem:()=>season}),art)
  for(const orientation of ['portrait','landscape']){
   assert.ok(art[orientation].endsWith('-'+orientation+'.webp'))
   assert.equal(readFileSync('public/'+art[orientation]).toString('ascii',8,12),'WEBP')
  }
 }
 assert.equal(manifest.orientation,'any')
 assert.equal(manifest.display,'standalone')
 for(const icon of manifest.icons){
  const png=readFileSync('public/'+icon.src)
  assert.equal(png.readUInt32BE(16)+'x'+png.readUInt32BE(20),icon.sizes)
 }
})
