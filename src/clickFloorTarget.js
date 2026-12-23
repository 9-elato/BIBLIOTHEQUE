import {trailTap} from './filmAlley/places.js'
import {Matrix3,Matrix4} from 'three'
import {walkHeight} from './navigation.js'
import {WORLD_HEIGHT_SCALE} from './worldScale.js'
// Resolve the foremost visible surface. Never click through furniture or glazing,
// and let signs/props handle their own click without starting a walk behind them.
export function clickFloorTarget(hits,world,player){
 for(const hit of hits){
  let hidden=false,decor=false,interactive=false
  for(let o=hit.object;o;o=o.parent){
   hidden ||= !o.visible||Boolean(o.userData.player)
   decor ||= Boolean(o.userData.noCameraCollision)
   interactive ||= Boolean(o.__r3f?.handlers?.onClick||o.__r3f?.handlers?.onPointerDown)
  }
  if(hidden)continue
  if(interactive)return null
  if(decor||hit.object.isPoints||hit.object.isLine)continue
  if(!hit.face)return null
  const matrix=hit.object.matrixWorld.clone()
  if(hit.object.isInstancedMesh&&hit.instanceId!=null){const instance=new Matrix4();hit.object.getMatrixAt(hit.instanceId,instance);matrix.multiply(instance)}
  const normal=hit.face.normal.clone().applyNormalMatrix(new Matrix3().getNormalMatrix(matrix))
  if(normal.y<.7)return null
  if(Math.abs(hit.point.y)<.19){
   const crossing=trailTap(player,hit.point.x,hit.point.z)
   if(crossing)return crossing
  }
  const level=walkHeight(hit.point.x,hit.point.z,hit.point.y/WORLD_HEIGHT_SCALE,world)
  if(level===null||Math.abs(hit.point.y/WORLD_HEIGHT_SCALE-level)>.18)return null
  return {x:hit.point.x,z:hit.point.z,level}
 }
 return null
}
