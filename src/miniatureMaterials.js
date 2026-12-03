import * as THREE from 'three'
// Shared low-resolution relief: surface variation without extra geometry/downloads.
const maps=new Map(),materials=new Map()
function relief(kind){
 if(maps.has(kind))return maps.get(kind)
 const size=128,data=new Uint8Array(size*size*4)
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const grain=Math.sin(x*.49+Math.sin(y*.049)*1.6)+.35*Math.sin(x*1.37+y*.098)
  const mineral=Math.sin(x*.39+y*.23)*Math.sin(x*.17-y*.51)
  const v=Math.round(128+(kind==='wood'?grain*14:mineral*8))
  data.set([v,v,v,255],(y*size+x)*4)
 }
 const texture=new THREE.DataTexture(data,size,size);texture.wrapS=texture.wrapT=THREE.RepeatWrapping;texture.needsUpdate=true
 maps.set(kind,texture);return texture
}
export function miniatureMaterial(color,kind='wood'){
 const key=kind+color
 if(!materials.has(key))materials.set(key,new THREE.MeshStandardMaterial({color,roughness:kind==='wood'?.64:.77,bumpMap:relief(kind),bumpScale:kind==='wood'?.003:.0015,metalness:0}))
 return materials.get(key)
}
