import {MathUtils,MeshPhysicalMaterial,Vector3} from 'three'
import {companionMotion} from './companionMotion.js'
import {prepareDogGarments} from './dogGarments.js'

const {sin,cos,PI}=Math
const {clamp,damp,smoothstep}=MathUtils
const TAU=2*PI

// White fleece needs a softer roll-off than the gold coat in the sun.
// Use the existing lamps plus a broad rim and a small reflected window.
function finish(source){
 const {name}=source
 const eye=name.endsWith('iris'),nose=name.endsWith('leather')
 const fur=name.endsWith('undercoat')||name.endsWith('soft down')
 const m=eye||nose?new MeshPhysicalMaterial({name,color:source.color,vertexColors:true,
  roughness:source.roughness,normalMap:source.normalMap,normalScale:source.normalScale,
  specularIntensity:eye?.83:.48,clearcoat:0}):source.clone()
 const effect=eye||nose?`
  vec3 ray=reflect(-normalize(vViewPosition),normal);
  vec3 windowLight=normalize(vec3(-.33,.51,.74)+mat3(viewMatrix)*vec3(-.16,.2,.08));
  float gleam=max(0.,dot(ray,windowLight));
  float fill=max(0.,dot(ray,normalize(vec3(.14,-.78,.64))));
  outgoingLight+=vec3(.97,.985,1.)*(${eye?'0.77*pow(gleam,134.)+.087*pow(gleam,12.)+.041*pow(fill,21.)':'.043*pow(gleam,16.)+.012*pow(fill,5.)'});
 `:fur?`
  float velvet=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
  outgoingLight*=vec3(.932,.946,.97);
  outgoingLight+=diffuseColor.rgb*vec3(.063,.071,.085)*(1.+1.14*velvet);
 `:'outgoingLight+=diffuseColor.rgb*.036;'
 m.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',effect+'\n#include <opaque_fragment>')
  if(source.normalMap&&!nose)shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_maps>',`
   #include <normal_fragment_maps>
   #ifdef USE_NORMALMAP
    diffuseColor.rgb*=1.+${fur?'.45':'.32'}*(texture2D(normalMap,vNormalMapUv).r-.5);
   #endif`)
 }
 m.customProgramCacheKey=()=>eye?'siru-eye':nose?'siru-nose':fur?'siru-pile':'siru-cotton'
 return m
}

export function prepareSiru(scene){
 const copy=scene.clone(true),find=name=>copy.getObjectByName(name)
 const scale=1.7/find('CHARACTER_ROOT').userData.avatarReferenceHeight
 const parts={},eyes=[],ownedGeometries=new Set(),ownedMaterials=new Set(),materials=new Map(),tufts=[]
 copy.scale.setScalar(scale)
 copy.position.y=.004*scale
 copy.traverse(node=>{
  if(!node.isMesh)return
  node.castShadow=!node.name.startsWith('Down_')
  if(!node.castShadow)tufts.push(node)
  if(!materials.has(node.material)){
   const m=finish(node.material)
   materials.set(node.material,m);ownedMaterials.add(m)
  }
  node.material=materials.get(node.material)
 })
 for(const key of ['ArmL','ArmR','LegL','LegR','Tail']){
  const node=find('Labrador'+key)
  parts[key]={node,position:node.position.clone(),rotation:node.rotation.clone(),hip:find(key+'_material_0')}
 }
 for(const s of ['L','R']){
  const node=find('LabradorEye'+s)
  eyes.push({node,scale:node.scale.clone(),position:node.position.clone(),
   top:find('Upper_eyelid_'+s),bottom:find('Lower_eyelid_'+s),
   ear:find('Siru_folded_ear_'+s),fluff:find('Down_Siru_folded_ear_'+s)})
 }
 const siru={head:find('Siru_neck_pivot'),body:find('LabradorBody'),curl:find('Jindo_curled_tail'),neck:find('Siru_scruff'),
  plume:find('Down_Jindo_curled_tail'),tufts,world:new Vector3(),
  idle:0,phase:0,x:null,z:null,yaw:0,tilt:0,lag:0,turn:0}
 const model={copy,style:companionMotion('jindo'),scale,parts,eyes,read:0,walk:0,materials,ownedMaterials,ownedGeometries,siru}
 model.garments=prepareDogGarments(model)
 return model
}

function blink(t){
 const u=t%22.27
 for(const beat of [3.58,9.76,13.4,18.93]){
  const d=u-beat
  if(d>-.086&&d<.137)return 1-smoothstep(Math.abs(d),0,d<0?.086:.137)
 }
 return 0
}

// A glance precedes each neck turn. The second look is shorter and deeper.
function look(t){
 const u=t%17
 return smoothstep(u,2.05,2.47)*(1-smoothstep(u,3.59,4.12))*.28
       -smoothstep(u,11.3,11.71)*(1-smoothstep(u,12.65,13.26))*.372
}

function stepPaw(part,sign,model,move,walk,a,bathFeet,art){
 const {node,position,hip}=part
 const u=(model.siru.phase+(sign<0?.5:0))%1
 const support=.32/move.stride
 const t=clamp((u-support)/(1-support),0,1)
 const raised=sin(PI*t)**2*walk
 const pitch=.53*sin(TAU*t)*raised
 const z=u<=support?.16-u*move.stride:-.16*cos(PI*t)-.049*sin(TAU*t)
 const planted=walk===1&&u<=support&&move.distance>0
 node.position.z+=z/model.scale*walk+.39*sin(pitch)
 node.rotation.x+=pitch
 node.position.y+=.31*raised
 // Reproject a planted paw from the last world position into this frame's
 // local coordinates. Release on a pivot too large for the haunch to follow.
 if(planted&&part.planted&&Math.abs(move.turn)<.45){
  const dx=part.px*cos(move.turn)+part.pz*sin(move.turn)-move.x
  const dz=part.pz*cos(move.turn)-part.px*sin(move.turn)-move.z
  if(Math.abs(dx-position.x)<.09&&Math.abs(dz)<.475){
   node.position.x=dx;node.position.z=dz
   node.rotation.y=clamp(part.angle+move.turn,-.35,.35)
  }
 }
 part.px=node.position.x;part.pz=node.position.z;part.angle=node.rotation.y;part.planted=planted
 hip.morphTargetInfluences[0]=clamp((node.position.z-position.z)/.465,-1,1)
 hip.morphTargetInfluences[1]=.96*raised
 node.position.z+=art*.09+.20*a*(1-bathFeet)
 node.position.y+=Math.max(0,art)*.11-.10*bathFeet
 node.rotation.x-=art*.34+.65*a*(1-bathFeet)
}

export function animateSiru(model,t,dt,moving,reading,sit,relax,bathFeet,arts,player,pose){
 const rig=model.siru,a=clamp(sit||0,0,1),step=clamp(dt,0,.1)
 const yaw=(player?.bodyYaw||0)+PI
 const measured=player&&rig.x!==null
 const dx=measured?player.x-rig.x:0,dz=measured?player.z-rig.z:0
 const turn=measured?Math.atan2(sin(rig.yaw-yaw),cos(rig.yaw-yaw)):0
 if(player){rig.x=player.x;rig.z=player.z;rig.yaw=yaw}
 const dist=measured?Math.hypot(dx,dz):player?0:3.6*step
 const movingOnFoot=moving&&!arts&&!pose?.transport&&!pose?.climbing&&dist<.65
 const distance=movingOnFoot?dist:0
 const stride=distance>4.85*step?1.88:1.28
 const move={distance,stride,x:(cos(yaw)*dx-sin(yaw)*dz)/model.scale,z:(sin(yaw)*dx+cos(yaw)*dz)/model.scale,turn}
 rig.phase=(rig.phase+distance/stride)%1
 rig.turn=damp(rig.turn,clamp(turn/Math.max(.01,step),-5,5),9,step)
 const phase=rig.phase*TAU
 model.walk=distance>.00001?1-a:damp(model.walk,0,20,step)
 if(model.walk<.0001||pose?.transport||arts)model.walk=0
 const walk=model.walk,idle=(1-walk)*(1-a)*(reading||arts||pose?.transport||pose?.climbing?0:1)
 rig.idle=idle>.92?rig.idle+step:0
 model.read=damp(model.read,reading?1:0,7,step)
 model.copy.scale.y=damp(model.copy.scale.y,model.scale*(1-.16*a),8,step)
 const breath=.006*(sin(2.49*t)+.27*sin(3.39*t))*idle
 const glance=look(rig.idle+.18)*idle
 rig.tilt=damp(rig.tilt,look(rig.idle)*idle,23,step)
 rig.lag=damp(rig.lag,rig.tilt,8.5,step)
 rig.head.rotation.set(-.115*idle+.019*walk*sin(2*phase-.62),.31*glance,rig.tilt,'YXZ')
 // Lift fractionally at deep tilts so the cheek rests above the collar.
 rig.head.position.y=1.972+.115*Math.abs(rig.tilt)
 rig.neck.morphTargetInfluences[0]=rig.tilt/.38
 const shut=1-(1-blink(t))*(1-.89*relax)
 for(let i=0;i<2;i++){
  const eye=model.eyes[i],s=i?1:-1
  eye.node.scale.y=eye.scale.y*(1-.966*shut)
  eye.node.position.copy(eye.position)
  eye.node.position.x+=.026*glance
  eye.node.position.y-=.019*shut
  eye.top.morphTargetInfluences[0]=eye.bottom.morphTargetInfluences[0]=shut
  const twitch=sin(12*t+i)*smoothstep(sin(t*1.45+3*i),.87,1)*.179
  const fold=s*(rig.lag-rig.tilt)*3.4+idle*twitch+.361*walk*sin(2*phase-.89+.19*i)+.047*rig.turn*s
  eye.fluff.morphTargetInfluences[0]=eye.ear.morphTargetInfluences[0]=clamp(fold,-.9,.9)
 }
 rig.body.position.set(.039*walk*sin(phase)+.014*idle*sin(t*1.48),.066*walk*sin(phase)**2,0)
 rig.body.rotation.y=.064*walk*sin(phase)
 rig.body.scale.set(1+breath*.48,1+breath*.56,1+breath)
 for(const [name,part] of Object.entries(model.parts)){
  const {node,position,rotation}=part
  node.position.copy(position);node.rotation.copy(rotation)
  const sign=name.endsWith('L')?1:-1
  if(name.startsWith('Arm')){
   node.rotation.x+=.292*cos(phase+.235*PI)*walk*sign-.425*model.read
   node.rotation.z-=sign*.032*walk
  }
  if(name.startsWith('Leg'))stepPaw(part,sign,model,move,walk,a,bathFeet,sign*(arts?.step||0))
  if(name==='Tail'){
   const wag=t*2.84+.22*sin(1.64*t),d=1-.85*a
   node.rotation.y=(.119*sin(wag)+.148*walk*sin(phase)-.032*rig.turn)*d
   node.rotation.x+=.10*a
   rig.plume.morphTargetInfluences[0]=rig.curl.morphTargetInfluences[0]=-(.367*sin(wag-.52)+.54*walk*sin(phase-.62))*d
   rig.plume.morphTargetInfluences[1]=rig.curl.morphTargetInfluences[1]=-(.39*sin(wag-1)+.54*walk*sin(phase-1.12))*d
  }
 }
}
