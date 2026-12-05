import {Raycaster,Vector3} from 'three'
export function createFlightCollision(scene){const ray=new Raycaster(),from=new Vector3(),to=new Vector3(),delta=new Vector3(),meshes=[];let age=1
 return {refresh(dt){age+=dt;if(age<.2)return;age=0;scene.updateMatrixWorld(true);meshes.length=0;scene.traverseVisible(o=>{if(!o.isMesh||o.material?.opacity<.15)return;for(let n=o;n;n=n.parent)if(n.userData?.player||n.userData?.noCameraCollision)return;meshes.push(o)})},clear(a,b){delta.set(b.x-a.x,b.level-a.level,b.z-a.z);const length=delta.length();if(length<1e-6)return true;delta.normalize();const vertical=Math.abs(delta.y)>.99;ray.near=0;ray.far=length+(vertical?.025:.34)
  const heights=vertical?(delta.y<0?[.04]:[1.62]):[.18,.8,1.55]
  for(const height of heights)for(const [x,z] of [[0,0],[-.28,0],[.28,0],[0,-.28],[0,.28]]){from.set(a.x+x,a.level+height,a.z+z);ray.set(from,delta);if(ray.intersectObjects(meshes,false).length)return false}return true}}
}
