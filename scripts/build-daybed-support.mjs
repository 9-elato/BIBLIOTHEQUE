import {readFileSync,writeFileSync} from 'node:fs'
import {Texture,Box3,Vector3,MathUtils} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {prepareLabrador,animateLabrador} from '../src/labradorMotion.js'
import {prepareFoxAvatar,animateFoxAvatar} from '../src/foxAvatarMotion.js'
import {isFoxFamily,isDogFamily,isGhostFamily,isRabbitFamily,CHARACTER_PROFILES} from '../src/avatarCharacters.js'
const loader=new GLTFLoader().register(()=>({name:'geometry-only',loadTexture:()=>Promise.resolve(new Texture())})),result={}
for(const {id:character,model} of CHARACTER_PROFILES){
 const nodeName=isFoxFamily(character)?'Pear_body':isDogFamily(character)?'Body_material_6':'GHOST_OnePiece_Sheet'
 const b=readFileSync(`public/${model}`);let {scene}=await loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')
 if(isDogFamily(character)){const m=prepareLabrador(scene,character);for(let i=0;i<240;i++)animateLabrador(m,0,1/60,false,false,1);scene=m.copy}
 else if(isFoxFamily(character)){const m=prepareFoxAvatar(scene,character);for(let i=0;i<240;i++)animateFoxAvatar(m,0,1/60,false,{amount:1});scene=m.copy}
 else {const box=new Box3().setFromObject(scene),s=(isGhostFamily(character)?1.45:1.7)/(box.max.y-box.min.y);scene.scale.set(s,s*(character==='fox'?.82:1),s*(character==='fox'?1.25:1));scene.position.y=-box.min.y*s}
 const node=scene.getObjectByName(nodeName),attr=node.geometry.attributes.position,points=[],v=new Vector3()
 node.geometry.computeBoundingBox();const minY=node.geometry.boundingBox.min.y
 scene.updateMatrixWorld(true)
 for(let i=0;i<attr.count;i++){
  v.fromBufferAttribute(attr,i)
  if(isGhostFamily(character)){const h=v.y-minY,lower=1-MathUtils.smoothstep(h,0,1),theta=Math.atan2(v.z,v.x),folds=1+lower**3*(.026*Math.sin(theta*9+.8)+.014*Math.sin(theta*15-h*4));v.z*=folds*(1+.1*lower*lower);v.y-=.34*MathUtils.smoothstep(h,0,.85)}
  v.applyMatrix4(node.matrixWorld);v.y+=isFoxFamily(character)?.025:isDogFamily(character)?.02:.015;points.push([v.y,v.z])
 }
 // The rabbit's real mesh fibres also need to clear the quilt when reclining.
 if(isRabbitFamily(character))node.traverse(mesh=>{
  if(!mesh.isMesh||!mesh.userData.rabbitFur)return
  const positions=mesh.geometry.attributes.position
  for(let i=0;i<positions.count;i++){v.fromBufferAttribute(positions,i).applyMatrix4(mesh.matrixWorld);points.push([v.y+.025,v.z])}
 })
 // Retain support vertices across every recline angle, not a single radius.
 const selected=new Set()
 for(let i=0;i<=720;i++){const a=i/720*Math.PI/2,c=Math.cos(a),s=Math.sin(a);let best=0;for(let j=1;j<points.length;j++)if(points[j][0]*c+points[j][1]*s<points[best][0]*c+points[best][1]*s)best=j;selected.add(best)}
 result[character]=[...selected].map(i=>points[i])
}
writeFileSync('src/generated/daybedSupport.json',JSON.stringify(result,null,2)+'\n')
