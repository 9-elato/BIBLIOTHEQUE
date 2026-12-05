import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Mesh,MeshBasicMaterial,BoxGeometry,InstancedMesh,Matrix4,Scene,PerspectiveCamera,Color,Fog} from 'three'
import {createInspectionStage} from '../src/inspectionStage.js'
import {createCameraGestures} from '../src/cameraGestures.js'
import {CAMERA_DEFAULTS,normalizeCameraSettings,cameraOrbitDelta,joystickVector,contextualCameraDistance,cameraSettings,updateCameraSettings} from '../src/cameraPreferences.js'
import {inspectionTarget,inspectionMeshes} from '../src/cameraInspection.js'
import {SHORTCUTS,shortcutAction} from '../src/shortcuts.js'

function gestures({mode='third',prefs={},locked=false}={}){
 const turns=[],zooms=[],taps=[],capture=new Set();let enabled=true,time=1000
 const canvas={clientHeight:844,getBoundingClientRect:()=>({left:0,top:0,right:390,bottom:844,width:390,height:844}),setPointerCapture:id=>capture.add(id),hasPointerCapture:id=>capture.has(id),releasePointerCapture:id=>capture.delete(id)}
 const input=createCameraGestures({canvas,enabled:()=>enabled,mode:()=>mode,settings:()=>({...CAMERA_DEFAULTS,...prefs}),orbit:d=>turns.push(d),zoom:v=>zooms.push(v),tap:e=>taps.push(e),now:()=>time,locked:()=>locked})
 return {input,turns,zooms,taps,capture,block:()=>enabled=false,tick:()=>time+=1000}
}
const pointer=(id,x,y,type='touch',event='pointerdown')=>({pointerId:id,clientX:x,clientY:y,pointerType:type,button:0,type:event,preventDefault(){}})
test('analog movement has a stable center, gradual speed and normalized diagonals',()=>{
 assert.deepEqual(joystickVector(2,3,50),{x:0,y:0})
 const slow=joystickVector(0,-25,50),full=joystickVector(100,-100,50)
 assert.ok(slow.y>0&&slow.y<1);assert.equal(slow.x,0)
 assert.ok(Math.abs(Math.hypot(full.x,full.y)-1)<1e-12);assert.equal(full.x,full.y)
})
test('moving finger release cannot cancel the independent look finger',()=>{
 const g=gestures();g.input.down(pointer(2,300,300));g.input.move(pointer(2,330,310));assert.equal(g.turns.length,1)
 g.input.up(pointer(1,50,700,'touch','pointerup'));g.input.move(pointer(2,350,310));assert.equal(g.turns.length,2)
 assert.ok(g.input.dragging());g.input.up(pointer(2,350,310,'touch','pointerup'));assert.equal(g.input.dragging(),false);assert.equal(g.taps.length,0)
})
test('left touch movement stays out of walking camera rotation; observers use the whole canvas',()=>{
 for(const [mode,count] of [['third',0],['first',0],['free',1],['inspect',1]]){const g=gestures({mode});g.input.down(pointer(1,60,300));g.input.move(pointer(1,90,300));assert.equal(g.turns.length,count)}
})
test('pinching expands the view without rotating, walking or tapping on release',()=>{
 const g=gestures();g.input.down(pointer(1,100,400));g.input.down(pointer(2,300,400));g.input.move(pointer(2,350,400));assert.equal(g.zooms[0],1.25);assert.equal(g.turns.length,0)
 g.input.up(pointer(2,350,400,'touch','pointerup'));g.input.move(pointer(1,150,400));g.input.up(pointer(1,150,400,'touch','pointerup'));assert.equal(g.taps.length,0);assert.equal(g.turns.length,0)
 g.tick();g.input.down(pointer(3,200,400));g.input.up(pointer(3,200,400,'touch','pointerup'));assert.equal(g.taps.length,1)
})
test('drag, cancellation, lost capture, blocked UI and blur never become floor taps',()=>{
 for(const end of ['pointercancel','lostpointercapture']){const g=gestures();g.input.down(pointer(1,200,300));g.input.up(pointer(1,200,300,'touch',end));assert.equal(g.taps.length,0);assert.equal(g.input.dragging(),false)}
 const g=gestures();g.input.down(pointer(1,200,300));g.input.move(pointer(1,250,300));g.input.up(pointer(1,250,300,'touch','pointerup'));assert.equal(g.taps.length,0);assert.ok(g.input.suppressClick())
 g.input.down(pointer(2,200,300));g.input.reset();g.input.up(pointer(2,200,300,'touch','pointerup'));assert.equal(g.taps.length,0);assert.equal(g.capture.size,0)
 g.input.down(pointer(3,200,300));g.block();g.input.up(pointer(3,200,300,'touch','pointerup'));assert.equal(g.taps.length,0)
})
test('ordinary wheel and trackpad zoom both work without taking over browser scrolling when blocked',()=>{
 const g=gestures();let prevented=0
 for(const ctrlKey of [false,true])g.input.wheel({deltaY:-40,deltaMode:0,ctrlKey,preventDefault:()=>prevented++})
 assert.equal(prevented,2);assert.ok(g.zooms.every(v=>v>1&&v<1.6));g.block();g.input.wheel({deltaY:100,preventDefault:()=>prevented++});assert.equal(prevented,2)
})
test('right button drag and pointer lock rotate without accidentally triggering object clicks',()=>{
 const g=gestures(),e={...pointer(1,180,300,'mouse'),button:2};g.input.down(e);g.input.move({...e,clientX:220});g.input.up({...e,type:'pointerup'});assert.equal(g.turns.length,1);assert.equal(g.taps.length,0)
 const locked=gestures({locked:true});locked.input.move({...e,movementX:5,movementY:3});assert.ok(locked.turns[0].yaw<0);assert.ok(locked.turns[0].pitch>0)
})
test('mouse and touch sensitivity, inversion, and corrupt settings remain independent and bounded',()=>{
 const p=normalizeCameraSettings({mouseSensitivity:2,touchSensitivity:.5,invertX:true,fov:500,distance:0,zoomSpeed:NaN,showHands:'false'})
 assert.equal(p.fov,90);assert.equal(p.distance,2.5);assert.equal(p.zoomSpeed,1);assert.equal(p.showHands,true)
 const mouse=cameraOrbitDelta(10,10,'mouse',p),touch=cameraOrbitDelta(10,10,'touch',p);assert.equal(mouse.yaw,touch.yaw*4);assert.ok(mouse.yaw>0)
 assert.deepEqual(normalizeCameraSettings(null),CAMERA_DEFAULTS)
 const before=cameraSettings(),old=globalThis.localStorage;globalThis.localStorage={setItem(){throw Error('quota')}}
 try{assert.throws(()=>updateCameraSettings({fov:80}),/저장/);assert.equal(cameraSettings(),before)}finally{globalThis.localStorage=old}
})
test('camera shortcuts do not collide with drinks or typing, and narrow rooms use shorter distances',()=>{
 assert.equal(SHORTCUTS.KeyC,'camera');assert.equal(SHORTCUTS.KeyV,'freeCamera');assert.equal(SHORTCUTS.KeyG,'cola');assert.equal(SHORTCUTS.KeyH,'sky')
 assert.equal(shortcutAction({code:'KeyC',target:{closest:()=>true}}),null)
 assert.ok(contextualCameraDistance(6,'북쪽 복도')<contextualCameraDistance(6,'저택 정원'));assert.equal(contextualCameraDistance(6,'서가',false),6)
})
test('inspection resolves complete books and transformed instances, excluding architecture and hidden avatars',()=>{
 const mat=new MeshBasicMaterial(),root=new Group(),book=new Group();book.userData.inspect={label:'Test book',bookId:'test'};const cover=new Mesh(new BoxGeometry(.4,.02,.6),mat);book.position.set(2,1,0);book.add(cover);root.add(book);root.updateMatrixWorld(true)
 const target=inspectionTarget({object:cover,distance:3});assert.equal(target.object,book);assert.equal(target.bookId,'test');assert.equal(target.center.x,2)
 const instances=new InstancedMesh(new BoxGeometry(.5,1,.5),mat,2);instances.setMatrixAt(1,new Matrix4().makeTranslation(4,1,2));instances.position.x=10;instances.updateMatrixWorld(true)
 const item=inspectionTarget({object:instances,instanceId:1,distance:2});assert.equal(item.center.x,14);assert.equal(item.instanceId,1)
 const wall=new Mesh(new BoxGeometry(8,4,.2),mat),floor=new Mesh(new BoxGeometry(8,.15,8),mat);for(const object of [wall,floor])assert.equal(inspectionTarget({object,distance:2}),null)
 book.userData.player=true;assert.equal(inspectionTarget({object:cover,distance:3}),null);assert.deepEqual(inspectionMeshes(root),[]);delete book.userData.player;book.visible=false;assert.deepEqual(inspectionMeshes(root),[])
 for(const mesh of [cover,instances,wall,floor])mesh.geometry.dispose();mat.dispose()
})
test('inspection isolates a copy while preserving original transforms, textures and world rendering on exit',()=>{
 const scene=new Scene(),camera=new PerspectiveCamera(),book=new Mesh(new BoxGeometry(.4,.6,.15),new MeshBasicMaterial());book.position.set(3,1,2);scene.add(book);scene.background=new Color('#123456');scene.fog=new Fog('#123456',10,50);scene.updateMatrixWorld(true)
 const before={background:scene.background,fog:scene.fog,mask:camera.layers.mask,matrix:book.matrixWorld.clone()},target=inspectionTarget({object:book,distance:4}),stage=createInspectionStage(scene,camera,target)
 assert.equal(camera.layers.test(book.layers),false);assert.equal(camera.layers.test(stage.root.children[0].layers),true);assert.equal(stage.root.children[0].material,book.material)
 assert.deepEqual(stage.root.children[0].matrixWorld.elements,before.matrix.elements);assert.equal(scene.fog,null)
 stage.release();stage.release();assert.equal(camera.layers.mask,before.mask);assert.equal(scene.background,before.background);assert.equal(scene.fog,before.fog);assert.equal(scene.children.includes(stage.root),false);assert.deepEqual(book.matrixWorld.elements,before.matrix.elements)
 book.geometry.dispose();book.material.dispose()
})
