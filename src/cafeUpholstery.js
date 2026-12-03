import * as THREE from 'three'
// Small shared weave maps: no per-cushion canvas, downloads or animation work.
function weaveTexture(type){
 const size=64,pixels=new Uint8Array(size*size*4)
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const warp=Math.sin(x*Math.PI/2),weft=Math.cos(y*Math.PI/2)
  const value=Math.round(type==='velvet'?128+7*warp+3*weft:type==='plush'?128+14*Math.sin(x*2.7+y*1.9)*Math.cos(y*2.3-x*.7):type==='knit'?128+22*Math.sin(x*.8+Math.sin(y*.9))*Math.cos(y*.9):128+14*warp+11*weft+5*warp*weft)
  pixels.set([value,value,value,255],(y*size+x)*4)
 }
 const map=new THREE.DataTexture(pixels,size,size);map.wrapS=map.wrapT=THREE.RepeatWrapping;map.repeat.set(type==='knit'?4:7,type==='knit'?4:7);map.generateMipmaps=true;map.minFilter=THREE.LinearMipmapLinearFilter;map.magFilter=THREE.LinearFilter;map.needsUpdate=true;return map
}
const maps=new Map(),materials=new Map()
export function upholstery(color,type='linen'){
 const key=type+color
 if(!maps.has(type))maps.set(type,weaveTexture(type))
 if(!materials.has(key)){
  const material=new THREE.MeshPhysicalMaterial({color,roughness:type==='velvet'?.88:.96,sheen:type==='plush'?1:.7,sheenColor:new THREE.Color(color).lerp(new THREE.Color('#ece2cf'),.18),sheenRoughness:.9,bumpMap:maps.get(type),bumpScale:type==='velvet'?.002:type==='knit'?.004:type==='plush'?.003:.0025})
  material.name=`miniature-${type}`;material.userData.miniatureKind=type;materials.set(key,material)
 }
 return materials.get(key)
}
