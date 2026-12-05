import {Group,Mesh,Matrix4,AmbientLight,DirectionalLight,Color} from 'three'
export function inspectionFitDistance(radius,camera){const half=Math.atan(Math.tan(camera.fov*Math.PI/360)*Math.max(.05,Math.min(1,camera.aspect)));return Math.max(.7,radius/Math.sin(half)*1.2)}

// Inspect a copy in its own render layer. Adjacent books, shelf backs and walls
// must not hide the selected object when the viewer rotates behind it.
export function createInspectionStage(scene,camera,target){
 const previous={mask:camera.layers.mask,background:scene.background,fog:scene.fog},root=new Group()
 root.name='inspection-preview';root.userData={player:true,noBatch:true,noCameraCollision:true}
 let object,ownedMaterials=[]
 if(target.object.isInstancedMesh&&target.instanceId!==undefined){
  object=new Mesh(target.object.geometry,target.object.material)
  const matrix=new Matrix4();target.object.getMatrixAt(target.instanceId,matrix);object.matrix.copy(target.object.matrixWorld).multiply(matrix)
  if(target.object.instanceColor){const color=new Color();target.object.getColorAt(target.instanceId,color);const tint=material=>{const copy=material.clone();copy.color?.multiply(color);ownedMaterials.push(copy);return copy};object.material=Array.isArray(object.material)?object.material.map(tint):tint(object.material)}
 }else{object=target.object.clone(true);object.matrix.copy(target.object.matrixWorld)}
 object.matrixAutoUpdate=false;root.add(object)
 const ambient=new AmbientLight('#fff5e8',1.6),key=new DirectionalLight('#fff6e7',2.5),fill=new DirectionalLight('#d9eaff',1.4)
 key.position.copy(target.center).add({x:4,y:6,z:5});fill.position.copy(target.center).add({x:-4,y:2,z:-3})
 key.target.position.copy(target.center);fill.target.position.copy(target.center)
 root.add(ambient,key,key.target,fill,fill.target)
 root.traverse(node=>node.layers.set(2));scene.add(root);root.updateMatrixWorld(true)
 const backdrop=new Color('#eadcc5');camera.layers.set(2);scene.background=backdrop;scene.fog=null
 let released=false
 return {root,release(){if(released)return;released=true;scene.remove(root);camera.layers.mask=previous.mask;if(scene.background===backdrop&&backdrop.getHex()===0xeadcc5)scene.background=previous.background;if(scene.fog===null)scene.fog=previous.fog;for(const material of ownedMaterials)material.dispose();key.dispose();fill.dispose()}}
}
