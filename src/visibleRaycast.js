// Three's recursive raycaster visits hidden original meshes left by batching.
// Prune them before intersecting, while retaining visible glass and interactive
// signs so floor taps cannot pass through furniture or trigger two actions.
export function visibleRaycastMeshes(root,target=[]){
 target.length=0
 function visit(node,decor=false,interactive=false){
  if(!node.visible||node.userData?.player)return
  decor ||= Boolean(node.userData?.noCameraCollision)
  interactive ||= Boolean(node.__r3f?.handlers?.onClick||node.__r3f?.handlers?.onPointerDown)
  if(node.isMesh&&(!decor||interactive))target.push(node)
  for(const child of node.children)visit(child,decor,interactive)
 }
 visit(root);return target
}
