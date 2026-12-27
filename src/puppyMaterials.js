import {MeshPhysicalMaterial} from 'three'

// The catchlight lives in the iris mesh. Limit room reflections so the
// black stays legible without adding a second, moving window highlight.
export function puppyDetail(source){
 const eye=source.name.endsWith('iris')
 const material=new MeshPhysicalMaterial({
  name:source.name,color:source.color,vertexColors:eye,
  roughness:source.roughness,specularIntensity:eye?.04:.08
 })
 material.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
   outgoingLight=mix(diffuseColor.rgb*.82,outgoingLight,${eye?'.22':'.42'});
   #include <opaque_fragment>
  `)
 }
 material.customProgramCacheKey=()=>eye?'puppy-ink':'puppy-felt'
 return material
}

// A broad fill softens cheek shadows without changing any of the room lights.
export const softCoat=`
 float velvet=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
 outgoingLight=.76*outgoingLight+diffuseColor.rgb*(.23+.046*velvet);
`
