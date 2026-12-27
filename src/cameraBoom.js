import {Vector3,Raycaster,Sphere} from 'three'

// A small camera footprint prevents the near plane slipping around wall edges.
// The scratch objects are owned by a director, never allocated per frame.
export function createCameraBoom(){
 const ray=new Raycaster(),direction=new Vector3(),right=new Vector3(),up=new Vector3(),origin=new Vector3(),sphere=new Sphere(),hits=[],nearby=[]
 const worldUp=new Vector3(0,1,0)
 const footprint=[[0,0],[-.18,0],[.18,0],[0,-.18],[0,.18]]
 return function clip(eye,position,obstacles,ignore=()=>false){
  direction.copy(position).sub(eye)
  const length=direction.length();if(length<.01)return length
  direction.divideScalar(length);right.crossVectors(direction,worldUp)
  if(right.lengthSq()<.001)right.set(1,0,0);else right.normalize()
  up.crossVectors(right,direction).normalize()
  // Reject distant meshes once, before the five footprint rays. This keeps
  // dense shelves and outdoor foliage from multiplying per-frame raycast work.
  nearby.length=0;ray.set(eye,direction)
  for(const object of obstacles){
   const geometry=object.geometry
   // A room or seasonal batch may be disposed before the obstacle cache refreshes.
   if(!geometry)continue
   if(object.isInstancedMesh||object.isSkinnedMesh){nearby.push(object);continue}
   if(!geometry.boundingSphere)geometry.computeBoundingSphere()
   if(!geometry.boundingSphere){nearby.push(object);continue}
   sphere.copy(geometry.boundingSphere).applyMatrix4(object.matrixWorld);sphere.radius+=.26
   if(sphere.center.distanceToSquared(eye)<=(length+.3+sphere.radius)**2&&ray.ray.intersectsSphere(sphere))nearby.push(object)
  }
  let safe=length
  for(const [x,y] of footprint){
   origin.copy(eye).addScaledVector(right,x).addScaledVector(up,y)
   // The outer sweep starts beyond the avatar's eye envelope, so a book held
   // at the eye does not trap inspection mode. The center ray starts at once.
   ray.set(origin,direction);ray.near=x||y?.35:.025;ray.far=length+.3;hits.length=0
   ray.intersectObjects(nearby,false,hits)
   const hit=hits.find(h=>!ignore(h))
   if(hit)safe=Math.min(safe,Math.max(.08,hit.distance-.3))
  }
  position.copy(eye).addScaledVector(direction,safe)
  return safe
 }
}

export const thirdPersonElevation=pitch=>Math.max(.12,Math.min(1.25,.57+pitch))

// Once a wall has shortened the boom, recover framing vertically instead of
// steering the view sideways. Recheck the higher ray for roofs and awnings.
export function liftRideCamera(eye,goal,candidate,clip,minimum){
 const clearance=eye.distanceTo(goal)
 if(clearance>=minimum||goal.y<eye.y)return
 candidate.copy(goal).sub(eye)
 const horizontal=Math.hypot(candidate.x,candidate.z)
 if(horizontal<.01)return
 const reach=horizontal-Math.min(.15,(minimum-clearance)*.2,horizontal*.15)
 candidate.multiplyScalar(reach/horizontal)
 candidate.y=Math.min(Math.sqrt(minimum*minimum-reach*reach),reach*Math.tan(1.35))
 candidate.add(eye)
 if(clip(candidate)>clearance+.02)goal.copy(candidate)
}
