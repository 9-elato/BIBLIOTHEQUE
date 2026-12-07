import test from 'node:test'
import assert from 'node:assert/strict'
import {useScenePanels} from '../src/useScenePanels.js'
import {mountBookcase} from './bookcase-harness.mjs'

test('popup framing observes opening, dragging, hiding, keyboard resize and cleanup without frame polling',async()=>{
 const names=['window','ResizeObserver','MutationObserver','requestAnimationFrame','cancelAnimationFrame','getComputedStyle'],saved=new Map(names.map(n=>[n,Object.getOwnPropertyDescriptor(globalThis,n)]))
 let callback,resizeCallback,frame=0,invalidations=0,disconnected=0,area,mounted
 const queue=new Map(),visualViewport=Object.assign(new EventTarget(),{offsetTop:0,height:844})
 globalThis.window=Object.assign(new EventTarget(),{visualViewport})
 globalThis.ResizeObserver=class{constructor(cb){resizeCallback=cb}observe(){}unobserve(){}disconnect(){disconnected++}}
 globalThis.MutationObserver=class{constructor(cb){callback=cb}observe(){}disconnect(){disconnected++}}
 globalThis.requestAnimationFrame=fn=>{queue.set(++frame,fn);return frame}
 globalThis.cancelAnimationFrame=id=>queue.delete(id)
 globalThis.getComputedStyle=()=>({visibility:'visible'})
 let rect={left:8,right:382,top:460,bottom:836},open=true
 const panel={hidden:false,getClientRects:()=>open?[rect]:[],getBoundingClientRect:()=>rect,contains:()=>false,matches:()=>false}
 const app={querySelectorAll:selector=>selector.includes('.movable-panel')?[panel]:[]}
 const canvas={closest:()=>app,getBoundingClientRect:()=>({left:0,top:0,right:390,bottom:844,width:390,height:844})}
 const invalidate=()=>invalidations++
 function Capture(){area=useScenePanels(canvas,invalidate);return null}
 const flush=()=>{const callbacks=[...queue.values()];queue.clear();callbacks.forEach(fn=>fn())}
 try{
  mounted=await mountBookcase(Capture,{})
  flush();assert.ok(area.current.bottom<460);assert.equal(invalidations,1);assert.equal(queue.size,0)
  callback();callback();assert.equal(queue.size,1);flush();assert.equal(invalidations,1,'unchanged layout does not render')
  rect={left:8,right:382,top:8,bottom:380};callback();flush();assert.ok(area.current.top>380)
  rect={left:8,right:382,top:280,bottom:550};visualViewport.height=570;visualViewport.dispatchEvent(new Event('resize'));flush();assert.ok(area.current.bottom<280)
  open=false;callback();flush();assert.equal(area.current,null,'closing restores normal projection')
  open=true;panel.hidden=true;resizeCallback();flush();assert.equal(area.current,null,'hidden menus do not reserve space')
  panel.hidden=false;callback();flush();assert.ok(area.current)
  for(const kind of ['.movable-hud','.panel-folded','.transport-controls','.welcome']){
   panel.matches=selector=>selector.split(',').includes(kind);callback();flush()
   assert.equal(area.current,null,`${kind} must not reframe the world`)
  }
 }finally{
  if(mounted)await mounted.dispose()
  assert.equal(disconnected,2);assert.equal(queue.size,0);assert.equal(area.current,null)
  for(const [name,descriptor] of saved)if(descriptor)Object.defineProperty(globalThis,name,descriptor);else delete globalThis[name]
 }
})
