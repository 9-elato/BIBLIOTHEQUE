import test from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera,Vector3,Raycaster} from 'three'
import {clearSceneRect,frameInRect,drivingView} from '../src/sceneFraming.js'
const intersects=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top
test('driving view is higher and further away than walking',()=>{
 const a=drivingView(false),b=drivingView(true)
 assert.ok(b.distance>=a.distance*1.6);assert.ok(b.elevation>=Math.PI/4-.01)
 assert.ok(b.distance*Math.sin(b.elevation)>7)
})
for(const [width,height,panels] of [
 [1440,900,[{left:810,top:50,right:1432,bottom:850}]],
 [390,844,[{left:8,top:450,right:382,bottom:836},{left:8,top:8,right:382,bottom:90}]],
 [844,390,[{left:470,top:8,right:836,bottom:382},{left:12,top:250,right:160,bottom:378}]],
 [1024,768,[{left:350,top:190,right:800,bottom:600},{left:10,top:10,right:260,bottom:130},{left:820,top:80,right:1010,bottom:500}]],
 [390,844,[{left:8,top:300,right:382,bottom:570},{left:0,top:580,right:390,bottom:844}]],
])test(`${width}×${height}: moved/multiple panels preserve perspective and valid floor picking`,()=>{
 const area=clearSceneRect(width,height,panels)
 assert.ok(area);assert.ok(area.right>area.left&&area.bottom>area.top)
 for(const panel of panels)assert.equal(intersects(area,panel),false)
 const camera=new PerspectiveCamera(73,width/height,.065,190);camera.position.set(0,3,5);camera.lookAt(0,1,0);camera.updateMatrixWorld(true)
 const points=[];for(const x of [-.82,.82])for(const y of [-.25,2.05])for(const z of [-.82,.82])points.push(new Vector3(x,y,z))
 const project=p=>{const n=p.clone().project(camera);return {x:(n.x+1)*width/2,y:(1-n.y)*height/2}}
 const before=points.map(project),bounds={left:Math.min(...before.map(p=>p.x)),right:Math.max(...before.map(p=>p.x)),top:Math.min(...before.map(p=>p.y)),bottom:Math.max(...before.map(p=>p.y))}
 const fit=frameInRect(bounds,area,width,height);camera.zoom=fit.zoom;camera.setViewOffset(width,height,fit.offsetX,fit.offsetY,width,height)
 assert.equal(fit.zoom,1,'panels never widen the lens');assert.ok(Math.abs(fit.offsetX)<=width*.18);assert.ok(Math.abs(fit.offsetY)<=height*.18)
 for(const point of points){const p=project(point);assert.ok(Number.isFinite(p.x)&&Number.isFinite(p.y))}
 // A floor tap must still point at the selected world point after reframing.
 const floor=new Vector3(1,0,0),ndc=floor.clone().project(camera),ray=new Raycaster();ray.setFromCamera(ndc,camera)
 assert.ok(ray.ray.distanceToPoint(floor)<1e-8)
 camera.clearViewOffset();camera.zoom=1;camera.updateProjectionMatrix()
 assert.deepEqual(points.map(project),before)
})
test('empty areas and fully covered viewports are handled without invalid projections',()=>{
 assert.deepEqual(clearSceneRect(400,800,[]),{left:12,top:12,right:388,bottom:788})
 assert.equal(clearSceneRect(400,800,[{left:0,top:0,right:400,bottom:800}]),null)
})

 test('near-plane spikes, tiny gaps and invalid projected bounds never distort the world',()=>{
  const none={zoom:1,offsetX:0,offsetY:0}
  for(const bounds of [{left:-1e9,right:1e9,top:-1e9,bottom:1e9},{left:NaN,right:200,top:20,bottom:300},{left:0,right:300,top:0,bottom:800}])assert.deepEqual(frameInRect(bounds,{left:10,right:380,top:310,bottom:420},390,844),none)
  assert.deepEqual(frameInRect({left:100,right:180,top:100,bottom:220},null,390,844),none)
 })
