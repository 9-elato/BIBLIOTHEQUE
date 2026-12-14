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
 const texture=new THREE.DataTexture(data,size,size);texture.wrapS=texture.wrapT=THREE.RepeatWrapping;texture.generateMipmaps=true;texture.minFilter=THREE.LinearMipmapLinearFilter;texture.magFilter=THREE.LinearFilter;texture.needsUpdate=true
 maps.set(kind,texture);return texture
}
export const MATERIAL_FINISHES={
 wood:{roughness:.62,clearcoat:.12,clearcoatRoughness:.65,bumpScale:.0025},
 stone:{roughness:.8,clearcoat:0,clearcoatRoughness:1,bumpScale:.0015},
 plaster:{roughness:.97,clearcoat:0,clearcoatRoughness:1,bumpScale:.0028},
 ceramic:{roughness:.29,clearcoat:.48,clearcoatRoughness:.25,bumpScale:.00045,side:THREE.DoubleSide},
 resin:{roughness:.23,clearcoat:.62,clearcoatRoughness:.2,bumpScale:.0002},
 paper:{roughness:.95,clearcoat:0,clearcoatRoughness:1,bumpScale:.0007},
 leather:{roughness:.72,clearcoat:.08,clearcoatRoughness:.7,bumpScale:.0009},
}
export function miniatureMaterial(color,kind='wood'){
 const key=kind+color
 if(!materials.has(key)){
  const material=new THREE.MeshPhysicalMaterial({color,...(MATERIAL_FINISHES[kind]||MATERIAL_FINISHES.wood),bumpMap:relief(kind),metalness:0})
  material.name=`miniature-${kind}`;material.userData.miniatureKind=kind;materials.set(key,material)
 }
 return materials.get(key)
}
