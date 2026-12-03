import {bookcaseComponents,mountBookcase,THREE} from '../scripts/bookcase-harness.mjs'
import {collectCameraObstacles} from '../src/cameraOcclusion.js'
import {GENRES} from '../src/layout.js'
const c=await bookcaseComponents(),m=await mountBookcase(c.after,{item:{x:15.1,z:-4.9,number:1,books:Array.from({length:24},(_,i)=>({id:'b'+i,title:'Book',pages:240}))},genre:GENRES[0],onPick(){},onGenre(){}})
const objects=[];(function visit(n){if(!n.visible||n.userData?.player||n.userData?.noCameraCollision)return;if(n.isMesh&&!n.material?.transparent)objects.push(n);for(const child of n.children)visit(child)})(m.scene);const rays=[]
for(let x=12;x<=18;x+=.15)for(let y=.4;y<=5;y+=.3)rays.push(new THREE.Raycaster(new THREE.Vector3(x,y,0),new THREE.Vector3(.1,.3,-1).normalize(),.12,6.15))
let triangles=0;const original=THREE.Ray.prototype.intersectTriangle
THREE.Ray.prototype.intersectTriangle=function(...args){triangles++;return original.apply(this,args)}
const run=()=>{triangles=0;const start=performance.now();const hits=rays.map(r=>r.intersectObjects(objects,false)[0]?.distance??null);return {ms:performance.now()-start,triangles,hits}}
run();const before=run();let added=0
added=objects.filter(o=>!o.geometry.boundingBox).length;collectCameraObstacles(m.scene)
run();const after=run()
console.log(JSON.stringify({objects:objects.length,rays:rays.length,added,before:{ms:before.ms,triangles:before.triangles},after:{ms:after.ms,triangles:after.triangles},same:JSON.stringify(before.hits)===JSON.stringify(after.hits)}))
THREE.Ray.prototype.intersectTriangle=original;await m.dispose();await c.dispose()
