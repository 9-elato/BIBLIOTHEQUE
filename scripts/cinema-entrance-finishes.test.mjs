import test from 'node:test'
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {mkdtemp,rm} from 'node:fs/promises'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
import {THREE,mountBookcase,visibleMeshes} from './bookcase-harness.mjs'
import {CINEMA_ROOM,CINEMA_SPEAKERS,screenView} from '../src/cinemaRoomLayout.js'
import {cafeX,cafeZ,cinemaZ,CINEMA_CHAIRS,cinemaCurtain,CAFE_SCALE,cinemaGround} from '../src/cafeExpansion.js'
import {walkHeight,movePlayer} from '../src/navigation.js'
import {ENTRANCE_SHELL} from '../src/entranceShell.js'
import {findClickPath} from '../src/clickNavigation.js'
const world={end:45,gateReady:true,entranceOpen:true}

test('all coded seats have a flat approach and frame the entire projection at phone and desktop aspects',()=>{
 const {screen,centerX,screenWidth,screenY}=CINEMA_ROOM
 const screenZ=cafeZ(cinemaZ(screen+17)),screenX=cafeX(centerX),width=screenWidth*CAFE_SCALE
 assert.deepEqual(CINEMA_CHAIRS.map(s=>s.code),['A1','A2','B1','B2','B3'])
 for(const seat of CINEMA_CHAIRS){
  for(const z of [-1,0,1.7])assert.equal(cinemaGround(seat.x,seat.z+z),seat.level)
  for(const aspect of [320/844,390/740,1,16/9,21/9]){
   const v=screenView(aspect,seat.x,seat.z,seat.level,screenX,screenZ,width,cafeZ(cinemaZ(40)))
   const camera=new THREE.PerspectiveCamera(v.fov,aspect,.065,190)
   camera.position.set(v.x,v.y,v.z)
   camera.lookAt(v.x,v.y,screenZ);camera.updateMatrixWorld()
   for(const h of [-1,1])for(const side of [-1,1]){
    const p=new THREE.Vector3(screenX+side*width/2,screenY+h*screenWidth*9/32,screenZ).project(camera)
    assert.ok(Math.abs(p.x)<.91&&Math.abs(p.y)<.69&&p.z<1,seat.code+' at '+aspect)
   }
  }
 }
})

test('actual interior entrance returns block scenery rays without relying on culled facade',async()=>{
 const dir=await mkdtemp(path.resolve('outputs/entrance-finish-test-')),file=path.join(dir,'fixture.mjs')
 let mounted
 try{
  await build({stdin:{contents:"export {Vestibule} from './src/ManorEntrance.jsx';export {CinemaRoomShell} from './src/CafeCinema.jsx';export {default as CinemaSpeakers} from './src/CinemaSpeakers.jsx'",resolveDir:process.cwd()},bundle:true,platform:'node',format:'esm',packages:'external',outfile:file,logLevel:'silent',define:{'import.meta.env.BASE_URL':'"/"'}})
  const {Vestibule,CinemaRoomShell,CinemaSpeakers}=await import(pathToFileURL(file).href)
  mounted=await mountBookcase(Vestibule,{evening:false})
  const hits=(origin,direction,max)=>new THREE.Raycaster(new THREE.Vector3(...origin),new THREE.Vector3(...direction),0,max).intersectObjects(visibleMeshes(mounted.scene),false)
  for(const x of [-2.65,-2.3,-1.8,1.8,2.3,2.65])for(const y of [.3,1.4,3,5.5,6])assert.ok(hits([x,y,10.9],[0,0,1],1).length,`front return gap ${x},${y}`)
  for(const x of [-1,0,1])assert.ok(hits([x,5.9,10.9],[0,0,1],1).length,'lintel must close upper gap')
  assert.equal(hits([0,1.5,10.9],[0,0,1],1).length,0,'the working door opening stays clear')
  await mounted.dispose();mounted=await mountBookcase(CinemaRoomShell,{})
  const rug=mounted.scene.getObjectByName('cinema-black-rug')
  assert.equal(rug.children.length,2)
  for(const part of rug.children){
   assert.equal(part.material.color.getHexString(),'1b1b1d')
   assert.equal(part.material.roughness,1)
   assert.equal(part.material.bumpMap,rug.children[0].material.map)
  }
  for(const z of [22.5,28,31,33.9,CINEMA_ROOM.front-.6])for(const side of [-1,1])assert.ok(hits([-25,3,z],[side,0,0],9.2).length,'side wall extends to new screen')
  for(const x of [-32,-25,-18]){assert.ok(hits([x,3,CINEMA_ROOM.front-1],[0,0,1],1.6).length,'new end wall');assert.ok(hits([x,3,CINEMA_ROOM.front-1],[0,1,0],4).length,'ceiling meets new end');assert.ok(hits([x,1,CINEMA_ROOM.front-1],[0,-1,0],1.2).length,'floor reaches new end')}
  await mounted.dispose();mounted=await mountBookcase(CinemaSpeakers,{})
  assert.equal(CINEMA_SPEAKERS.length,10)
  for(const spec of CINEMA_SPEAKERS){const node=mounted.scene.getObjectByName(spec.id);assert.ok(node);const box=new THREE.Box3().setFromObject(node);assert.ok(box.min.y>3&&box.max.y<6.3);assert.ok(box.min.x>=-34.1&&box.max.x<=-15.9&&box.max.z<=CINEMA_ROOM.front+.05,'speaker stays inside shell')}
 }finally{await mounted?.dispose();await rm(dir,{recursive:true,force:true})}
})

test('expanded screen aisle is reachable, shell blocks walking and front row has generous reclined clearance',()=>{
 const screenZ=cafeZ(cinemaZ(CINEMA_ROOM.screen+17))
 for(const seat of CINEMA_CHAIRS.slice(0,2))assert.ok(screenZ-seat.z-1.32>6.2,'at least 6.2m from extended footrest to screen')
 cinemaCurtain.clear=true
 try{
  const start={x:cafeX(-23),z:cafeZ(cinemaZ(37.5)),level:0},target={x:cafeX(-23),z:screenZ-.8,level:0}
  assert.ok(findClickPath(start,target,world),'front aisle connects to cinema lobby')
  const next=movePlayer(target,0,2,world);assert.ok(next.z<cafeZ(cinemaZ(CINEMA_ROOM.front+17))-.2,'new end wall blocks walking')
 }finally{cinemaCurtain.clear=false}
 for(const side of [-1,1])assert.equal(walkHeight(side*1.8,11.66,0,world),null,'opaque entrance returns also block movement')
 assert.ok(ENTRANCE_SHELL.every(s=>s.s.every(v=>v>0)))
})
