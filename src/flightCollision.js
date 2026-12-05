import {Box3,Raycaster,Vector3} from 'three'
export function createFlightCollision(scene){const ray=new Raycaster(),from=new Vector3(),to=new Vector3(),delta=new Vector3(),volume=new Box3(),entries=[],meshes=[];let age=1
 return {refresh(dt){age+=dt;if(age<.2)return;age=0;scene.updateMatrixWorld(true);entries.length=0;scene.traverseVisible(o=>{if(!o.isMesh||o.material?.opacity<.15)return;for(let n=o;n;n=n.parent)if(n.userData?.player||n.userData?.flightPassThrough)return;if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();const box=o.isInstancedMesh?new Box3().setFromObject(o):o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld);entries.push({mesh:o,box})})},clear(a,b){
  volume.min.set(Math.min(a.x,b.x)-.65,Math.min(a.level,b.level),Math.min(a.z,b.z)-.65);volume.max.set(Math.max(a.x,b.x)+.65,Math.max(a.level,b.level)+1.7,Math.max(a.z,b.z)+.65);meshes.length=0
  for(const entry of entries)if(entry.box.intersectsBox(volume))meshes.push(entry.mesh)
  // Probe the occupied column too: a lamp may already lie below the head.
  ray.near=0;ray.far=1.58;to.set(0,1,0)
  for(const [x,z] of [[0,0],[-.28,0],[.28,0],[0,-.28],[0,.28]]){from.set(b.x+x,b.level+.04,b.z+z);ray.set(from,to);if(ray.intersectObjects(meshes,false).length)return false}
  delta.set(b.x-a.x,b.level-a.level,b.z-a.z);const length=delta.length();if(length<1e-6)return true;delta.normalize();const vertical=Math.abs(delta.y)>.99;ray.near=0;ray.far=length+(vertical?.025:.34)
  const heights=vertical?(delta.y<0?[.04]:[1.62]):[.18,.8,1.55]
  for(const height of heights)for(const [x,z] of [[0,0],[-.28,0],[.28,0],[0,-.28],[0,.28]]){from.set(a.x+x,a.level+height,a.z+z);ray.set(from,delta);if(ray.intersectObjects(meshes,false).length)return false}return true}}
}
