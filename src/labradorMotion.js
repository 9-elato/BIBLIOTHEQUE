import {companionMotion} from './companionMotion.js'
import {Box3,MathUtils,Vector3,MeshPhysicalMaterial} from 'three'
import {avatarEyeMaterial,eyeOpenness} from './avatarEyes.js'
import {prepareDogGarments} from './dogGarments.js'
import {prepareRetriever,animateRetriever} from './retrieverMotion.js'
import {prepareSiru,animateSiru} from './siruMotion.js'
// Measured from fox_librarian.glb at its 1.7m display height and 1.25 depth scale.
export const FOX_MATCH={height:1.7,depth:2.2186747845*1.7/3.8635792658*1.25,eye:[.272*1.7/3.8635792658,.36*1.7/3.8635792658,.222*1.7/3.8635792658*1.25],eyeColor:[.006048833,.005605392,.005181517]}
export const DOG_EYE_SIZE=FOX_MATCH.eye.map((size,i)=>size*(i===2?.45:.765))
const palette={
 'Fur / warm cream':['#E7CFAD',.2995],
 'Fur / folded ear':['#DDC19E',.55126],
 'Uniform / red fabric':['#F21C33',.03684],
 'Uniform / white details':['#FFF0E9',.89104],
 'Scarf / red knit':['#ED1930',.04308],
 'Scarf / cream knit':['#FFF2E9',.74493],
 'Cap / red fabric':['#F22237',.02956],
}
function recolorMaterial(source,[color,bakedLuminance]){
 const material=source.clone()
 material.color.set(color)
 // The GLB stores the old colors in its textile maps. Retain their luminance
 // variation, while using the new palette as the base color.
 material.onBeforeCompile=shader=>{
  shader.uniforms.bakedLuminance={value:bakedLuminance}
  shader.fragmentShader=shader.fragmentShader
   .replace('#include <common>','#include <common>\nuniform float bakedLuminance;')
   .replace('#include <map_fragment>',`
    #ifdef USE_MAP
     vec4 texel=texture2D(map,vMapUv);
     float variation=dot(texel.rgb,vec3(0.2126,0.7152,0.0722))/bakedLuminance;
     diffuseColor*=vec4(vec3(clamp(variation,0.73,1.22)),texel.a);
    #endif`)
 }
 material.customProgramCacheKey=()=>'labrador-palette'
 return material
}
export function prepareLabrador(scene,character='labrador'){
 if(scene.getObjectByName('Siru_neck_pivot'))return prepareSiru(scene)
 if(scene.getObjectByName('Rado_neck_pivot'))return prepareRetriever(scene)
 const ownedGeometries=new Set(),ownedMaterials=new Set(),eyes=[]
 const copy=scene.clone(true),bounds=new Box3().setFromObject(copy),scale=1.7/(copy.getObjectByName('CHARACTER_ROOT')?.userData.avatarReferenceHeight||bounds.max.y-bounds.min.y)
 const depthScale=FOX_MATCH.depth/(copy.getObjectByName('CHARACTER_ROOT')?.userData.avatarReferenceDepth||bounds.max.z-bounds.min.z)
 copy.updateMatrixWorld(true)
 for(const name of ['LabradorEyeL','LabradorEyeR']){
  const eye=copy.getObjectByName(name)
  if(!eye?.isMesh)continue
  // Bake the eye's local transform temporarily so dimensions refer to world
  // axes even though Blender exports the mesh with a rotated coordinate frame.
  const g=eye.geometry.clone().applyMatrix4(eye.matrixWorld),box=new Box3().setFromBufferAttribute(g.attributes.position),center=box.getCenter(new Vector3()),size=box.getSize(new Vector3())
  g.translate(-center.x,-center.y,-center.z)
  const eyeHeight=DOG_EYE_SIZE[1]*(character==='jindo'?.8:1)
  g.scale(DOG_EYE_SIZE[0]/scale/size.x,eyeHeight/scale/size.y,DOG_EYE_SIZE[2]/depthScale/size.z)
  g.translate(center.x,center.y,center.z);g.applyMatrix4(eye.matrixWorld.clone().invert());g.computeBoundingBox();g.computeBoundingSphere()
  eye.geometry=g;ownedGeometries.add(g)
  eye.material=avatarEyeMaterial();eye.material.roughness=.28;eye.material.specularIntensity=.76;eye.material.envMapIntensity=.45;eye.material.clearcoat=0
  ownedMaterials.add(eye.material);eyes.push({node:eye,scale:eye.scale.clone()})
 }
 copy.scale.set(scale,scale,depthScale);copy.position.y=-bounds.min.y*scale
 const style=companionMotion(character),parts={}
 for(const name of ['LegL','LegR','ArmL','ArmR','Tail','Football']){
  const node=copy.getObjectByName('Labrador'+name)
  if(node&&name.startsWith('Arm')){node.scale.x*=style.width;node.scale.z*=style.width}
  if(node)parts[name]={node,position:node.position.clone(),rotation:node.rotation.clone()}
 }
 const materials=new Map()
 copy.traverse(o=>{
  if(!o.isMesh)return
  o.castShadow=true
  if(/^(Nose \/|Eyes \/)/.test(o.material?.name||'')){
   if(!materials.has(o.material))materials.set(o.material,new MeshPhysicalMaterial({name:'Dog satin '+o.material.name,color:o.material.color.clone(),roughness:.43,metalness:0,clearcoat:0,specularIntensity:.54,envMapIntensity:.35}))
   o.material=materials.get(o.material);ownedMaterials.add(o.material);return
  }
  const swatch=character==='jindo'?null:palette[o.material?.name]
  if(!swatch)return
  if(!materials.has(o.material))materials.set(o.material,recolorMaterial(o.material,swatch))
  o.material=materials.get(o.material);ownedMaterials.add(o.material)
 })
 const model={copy,style,scale,parts,eyes,read:0,materials,ownedGeometries,ownedMaterials}
 model.garments=prepareDogGarments(model)
 return model
}
// Geometry and textures from the loader cache are shared across avatar switches.
// Dispose only resources created by prepareLabrador, never traverse the clone.
export function disposeLabrador(model){
 for(const geometry of model.ownedGeometries)geometry.dispose()
 for(const material of model.ownedMaterials)material.dispose()
}
export function animateLabrador(model,t,dt,moving,reading,sit,relax=0,bathFeet=0,arts=null,player=null,pose=null){
 if(model.siru)return animateSiru(model,t,dt,moving,reading,sit,relax,bathFeet,arts,player,pose)
 if(model.retriever)return animateRetriever(model,t,dt,moving,reading,sit,relax,bathFeet,arts,player,pose)
 const {style}=model,phase=t*style.pace
 for(const eye of model.eyes){eye.node.scale.copy(eye.scale);eye.node.scale.y*=eyeOpenness(t,relax)}
 const a=MathUtils.clamp(sit||0,0,1),stride=MathUtils.damp(model.walk||0,moving&&!arts?1-a:0,12,Math.min(.1,dt))
 const walk=model.walk=stride<.0001?0:stride
 model.read=MathUtils.damp(model.read,reading?1:0,7,Math.min(dt,.1))
 model.copy.scale.y=MathUtils.damp(model.copy.scale.y,model.scale*(1-.16*a),8,Math.min(dt,.1))
 for(const [name,{node,position,rotation}] of Object.entries(model.parts)){
  node.position.copy(position);node.rotation.copy(rotation)
  const sign=name.endsWith('L')?1:-1
  if(name.startsWith('Leg')){
   const step=sign*(arts?.step||0)
   node.rotation.x-=step*.34
   node.position.y+=Math.max(0,step)*.11
   node.position.z+=step*.09
   if(walk||a)node.rotation.x+=Math.sin(phase)*.38*walk*sign-.65*a*(1-bathFeet)
   node.position.z+=.20*a*(1-bathFeet);node.position.y+=Math.max(0,-Math.cos(phase)*sign)*.07*walk-.10*bathFeet
  }
  if(name.startsWith('Arm')){
   node.rotation.x-=Math.sin(phase-.16)*style.swing*walk*sign+.42*model.read
   node.rotation.z+=sign*.04*walk*(1+Math.cos(phase*2))
  }
  if(name==='Tail'){node.rotation.y+=(Math.sin(t*2.6)*.14+walk*Math.sin(phase-.5)*.12)*(1-.7*a);node.rotation.x+=.15*a}
  if(name==='Football'){node.visible=!reading&&!arts;node.position.y+=Math.sin(phase)*.025*walk}
 }
}
