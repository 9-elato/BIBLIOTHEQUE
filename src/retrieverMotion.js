import {DoubleSide,MathUtils,MeshPhysicalMaterial} from 'three'
import {companionMotion} from './companionMotion.js'
import {prepareDogGarments} from './dogGarments.js'

const {sin,cos,PI}=Math
const {clamp,damp,smoothstep}=MathUtils
const TAU=2*PI

// Keep the photographically small reflection legible even in rooms that
// only have ambient and hemisphere lights. The highlight uses the corneal
// reflection vector, so it stays in the light as the head or viewer moves.
function finish(source){
 const name=source.name
 const iris=name.endsWith('iris'),lens=name.endsWith('glass'),nose=name.endsWith('leather')
 const coat=name.endsWith('undercoat'),gold=name.endsWith('gold')
 const result=iris||lens||nose?new MeshPhysicalMaterial({name,color:source.color,vertexColors:!lens,roughness:source.roughness,metalness:0,
  specularIntensity:iris?.84:.58,clearcoat:lens?.26:0,clearcoatRoughness:.23}):source.clone()
 if(lens){result.transparent=true;result.opacity=.94;result.side=DoubleSide}
 const down=name.endsWith('soft down'),knit=source.normalMap&&!coat
 if(iris||nose||lens||gold||coat||down||knit){
  const effect=coat||down?`
   float velvet=pow(1.0-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
   outgoingLight+=diffuseColor.rgb*(0.057+0.10*velvet);
  `:knit?`
   outgoingLight+=diffuseColor.rgb*.042;
  `:gold?`
   outgoingLight+=diffuseColor.rgb*.34;
  `:`
   vec3 ray=reflect(-normalize(vViewPosition),normal);
   vec3 softbox=normalize(vec3(-.34,.44,.67)+mat3(viewMatrix)*vec3(-.15,.2,.065));
   float glint=max(0.,dot(ray,softbox));
   float sky=clamp(dot(ray,mat3(viewMatrix)*vec3(0.,1.,0.)),0.,1.);
   outgoingLight+=vec3(1.,.97,.93)*(${iris?'0.62*pow(glint,110.)+0.095*pow(glint,9.)+.046*sky*sky':lens?'0.10*pow(glint,8.)+.052*sky':'.05*pow(glint,14.)+.019*sky'});
  `
  result.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',effect+'\n#include <opaque_fragment>')
   if(coat||knit)shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_maps>',`
    #include <normal_fragment_maps>
    #ifdef USE_NORMALMAP
     diffuseColor.rgb*=1.+${coat?'.42':'.33'}*(texture2D(normalMap,vNormalMapUv).r-.5);
    #endif`)
  }
  result.customProgramCacheKey=()=>name
 }
 return result
}

export function prepareRetriever(scene){
 const copy=scene.clone(true),find=n=>copy.getObjectByName(n)
 const scale=1.7/find('CHARACTER_ROOT').userData.avatarReferenceHeight
 const parts={},eyes=[],ownedGeometries=new Set(),ownedMaterials=new Set(),materials=new Map()
 copy.scale.setScalar(scale)
 copy.position.y=.004*scale
 copy.traverse(o=>{
  if(!o.isMesh)return
  o.castShadow=true
  const source=o.material
  if(!materials.has(source)){
   const m=finish(source);materials.set(source,m);ownedMaterials.add(m)
  }
  o.material=materials.get(source)
 })
 for(const key of ['ArmL','ArmR','LegL','LegR','Tail']){
  const node=find('Labrador'+key)
  parts[key]={node,position:node.position.clone(),rotation:node.rotation.clone()}
 }
 for(const side of ['L','R']){
  const node=find('LabradorEye'+side)
  eyes.push({node,scale:node.scale.clone(),lid:find('Upper_eyelid_'+side),ear:find('Rado_floppy_ear_'+side),tufts:find('Down_Rado_floppy_ear_'+side)})
 }
 const retriever={head:find('Rado_neck_pivot'),body:find('LabradorBody'),brush:find('Rado_feathered_tail'),floor:0,
  tufts:find('Down_Rado_feathered_tail'),distance:0,x:null,z:null,tilt:0,ear:0,speed:0}
 const model={copy,style:companionMotion('labrador'),scale,parts,eyes,read:0,walk:0,materials,ownedMaterials,ownedGeometries,retriever}
 model.garments=prepareDogGarments(model)
 return model
}

function blink(t){
 const cycle=t%18.7
 let shut=0
 for(const beat of [2.79,7.66,8.04,11.96,17.4]){
  const d=cycle-beat
  if(d>-.086&&d<.135)shut=1-smoothstep(Math.abs(d),0,d<0?.086:.135)
 }
 return shut
}

export function animateRetriever(model,t,dt,moving,reading,sit,relax,bathFeet,arts,player,pose){
 const rig=model.retriever
 const a=clamp(sit||0,0,1),step=Math.min(.1,Math.max(0,dt))
 const allowed=moving&&!arts&&!pose?.transport&&!pose?.climbing
 const delta=player&&rig.x!==null?Math.hypot(player.x-rig.x,player.z-rig.z):moving?3.6*step:0
 if(player){rig.x=player.x;rig.z=player.z}
 const travel=allowed&&delta<.64?delta:0
 rig.distance+=travel
 rig.speed=damp(rig.speed,travel/Math.max(step,.001),10,step)
 const phase=rig.distance*TAU/1.28
 model.walk=travel>0?1-a:damp(model.walk,0,18,step)
 if(model.walk<.0001)model.walk=0
 const walk=model.walk,idle=(1-walk)*(1-a)*(reading||arts?0:1)
 model.read=damp(model.read,reading?1:0,7,step)
 model.copy.scale.y=damp(model.copy.scale.y,model.scale*(1-.16*a),8,step)
 rig.floor=.02*a
 const breath=.006*(sin(2.5*t)+.28*sin(3.53*t))*idle
 const curiosity=(sin(t*.78)*smoothstep(sin(.88*t-1.35),-.45,.8))*.145*idle
 rig.tilt=damp(rig.tilt,curiosity,5,step)
 rig.ear=damp(rig.ear,rig.tilt,7,step)
 rig.head.rotation.set(-.096*idle+.014*walk*sin(2*phase),.24*rig.tilt,rig.tilt,'YXZ')
 const shut=1-(1-blink(t))*(1-.85*relax)
 for(const [i,eye] of model.eyes.entries()){
  eye.node.scale.y=eye.scale.y*(1-.96*shut)
  eye.lid.morphTargetInfluences[0]=shut
  eye.tufts.morphTargetInfluences[0]=eye.ear.morphTargetInfluences[0]=(.085*sin(t*2.8+i)+3*(rig.ear-rig.tilt)*(i?1:-1))*idle+.46*walk*sin(2*phase-.82+i*.26)
 }
 rig.body.position.set(.034*walk*sin(phase),.066*walk*sin(phase)**2,0)
 rig.body.rotation.y=.065*walk*sin(phase)
 rig.body.scale.set(1+breath*.48,1+breath*.56,1+breath)
 for(const [name,{node,position,rotation}] of Object.entries(model.parts)){
  node.position.copy(position);node.rotation.copy(rotation)
  const sign=name.endsWith('L')?1:-1
  if(name.startsWith('Arm')){
   node.rotation.x+=.27*cos(phase)*walk*sign-.43*model.read
   node.rotation.z-=sign*.044*walk
  }
  if(name.startsWith('Leg')){
   const stepArt=sign*(arts?.step||0)
   node.position.z+=stepArt*.09+.20*a*(1-bathFeet)
   node.position.y+=Math.max(0,stepArt)*.11-.10*bathFeet
   node.rotation.x-=stepArt*.34+.65*a*(1-bathFeet)
   if(walk){
    const u=(rig.distance/1.28+(sign===1?0:.50))%1
    const swing=clamp((u-.26)/.74,0,1)
    const reach=u<=.26?.13-u:-.13*cos(PI*swing)-.26*.74/TAU*sin(TAU*swing)
    node.position.z+=reach*1.28/model.scale*walk
    node.rotation.x+=.61*sin(TAU*swing)*sin(PI*swing)*walk
    node.position.y+=.315*sin(PI*swing)**2*walk
   }
  }
  if(name==='Tail'){
   const wag=t*3.19+.25*sin(1.92*t)
   node.rotation.y=(.084*sin(wag)+.154*walk*sin(phase))*(1-.8*a)
   node.rotation.x+=.10*a
   rig.tufts.morphTargetInfluences[0]=rig.brush.morphTargetInfluences[0]=-(.41*sin(wag-.53)+.54*walk*sin(phase-.65))*(1-.8*a)
   rig.tufts.morphTargetInfluences[1]=rig.brush.morphTargetInfluences[1]=-(.42*sin(wag-1.02)+.52*walk*sin(phase-1.12))*(1-.8*a)
  }
 }
}

