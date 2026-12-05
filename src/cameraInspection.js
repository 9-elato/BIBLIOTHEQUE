import {Box3,Matrix4,Vector3} from 'three'
export function inspectionMeshes(scene){const result=[];function visit(node){if(!node.visible||node.userData?.player)return;if(node.isMesh&&node.material?.opacity!==0)result.push(node);for(const child of node.children)visit(child)}visit(scene);return result}
export function inspectionTarget(hit){
 if(!hit?.object||hit.distance>22)return null
 let object=hit.object,tag=null
 for(let p=object;p;p=p.parent){if(!p.visible||p.userData?.player)return null;if(p.userData?.inspect){object=p;tag=p.userData.inspect;break}}
 const box=new Box3()
 if(object.isInstancedMesh&&Number.isInteger(hit.instanceId)){object.geometry.computeBoundingBox();const matrix=new Matrix4();object.getMatrixAt(hit.instanceId,matrix);matrix.premultiply(object.matrixWorld);box.copy(object.geometry.boundingBox).applyMatrix4(matrix)}else box.setFromObject(object)
 const size=box.getSize(new Vector3()),center=box.getCenter(new Vector3())
 if(![...size,...center].every(Number.isFinite)||size.length()>16||size.length()<.025)return null
 if(!tag&&(size.y<.06||size.y<.2&&Math.max(size.x,size.z)>3||size.y>2&&Math.min(size.x,size.z)<.35&&Math.max(size.x,size.z)>2))return null
 return {object,instanceId:object===hit.object?hit.instanceId:undefined,center,radius:Math.max(.18,size.length()*.55),label:tag?.label||'선택한 사물',bookId:tag?.bookId||null}
}
export function belongsTo(object,parent){for(let p=object;p;p=p.parent)if(p===parent)return true;return false}
