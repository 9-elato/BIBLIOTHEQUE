import {cafeLocal,cafeX,cafeZ,cinemaInside} from './cafeExpansion.js'
import {ATTIC_DOOR_Z,ATTIC_MID_LANDING,ROOF_REST} from './atticAccess.js'
import {BASEMENT_HEIGHT} from './basementLayout.js'
import {BATH_GARDEN} from './spaGardenPlan.js'
import {spiralRoute} from './conservatory/plan.js'
import {coastalTurns} from './seaWalk.js'
import {ATTIC_HEIGHT,movePlayer,walkHeight} from './navigation.js'
function* clearSegmentSteps(a,b,world){
 const length=Math.hypot(b.x-a.x,b.z-a.z),steps=Math.max(1,Math.ceil(length/.12));let p={...a}
 for(let i=1;i<=steps;i++){if(i%32===0)yield;const x=a.x+(b.x-a.x)*i/steps,z=a.z+(b.z-a.z)*i/steps;const next=movePlayer(p,x-p.x,z-p.z,world);if(Math.hypot(next.x-x,next.z-z)>.015)return false;p=next}
 return Math.abs(p.level-b.level)<.15
}
export function clearClickSegment(...args){const job=clearSegmentSteps(...args);let result;do{result=job.next()}while(!result.done);return result.value}
// Bounded weighted A*: a modest goal bias keeps the enlarged cafe responsive.
// Every edge still checks collisions; the route need not be the shortest one.
function* clickPathSteps(start,goal,world,maxNodes=Math.abs(start.level-goal.level)>.2?12000:5000,usePortal=true){
 // Automatic cafe doors open on approach; actual movement still checks the live leaves.
 world={...world,thermalDoors:null,cafeDoor:world.cafeDoor?{open:true,amount:1}:undefined,gardenDoor:world.gardenDoor&&world.gateReady?{open:true,amount:1}:world.gardenDoor}
 if(Math.hypot(goal.x-start.x,goal.z-start.z)>220||walkHeight(goal.x,goal.z,goal.level,world)===null)return null
 if(yield* clearSegmentSteps(start,goal,world))return [goal]
 // The narrow deck gate splits long paths between the spa and the lower garden.
 // Resolve each section on its own grid while still checking live obstacles.
 const garden=usePortal&&start.level===BASEMENT_HEIGHT&&goal.level===BASEMENT_HEIGHT&&
  (start.z<BATH_GARDEN[2])!==(goal.z<BATH_GARDEN[2])
 if(garden){
  const gate={x:19,z:BATH_GARDEN[2],level:BASEMENT_HEIGHT}
  const first=yield* clickPathSteps(start,gate,world,maxNodes,false)
  const last=first&&(yield* clickPathSteps(gate,goal,world,maxNodes,false))
  if(last)return [...first,...last]
 }
 // Start a new grid on each landing so neither a pier entry nor a
 // narrow stair tread falls between nodes of a long-distance search.
 const turns=usePortal&&!world.realm?(spiralRoute(start,goal)||coastalTurns(start,goal)):[]
 const down=start.level===ATTIC_HEIGHT&&goal.level===ROOF_REST.level
 if(usePortal&&(down||start.level===ROOF_REST.level&&goal.level===ATTIC_HEIGHT)){
  turns.push({x:-12.18,z:ATTIC_DOOR_Z,level:ATTIC_HEIGHT},{x:-9,z:ATTIC_DOOR_Z,level:ATTIC_MID_LANDING.level},{x:-9,z:.15,level:ROOF_REST.level})
  if(!down)turns.reverse()
 }
 if(turns.length){
  const route=[]
  let point=start
  for(const endpoint of [...turns,goal]){
   const segment=yield* clickPathSteps(point,endpoint,world,maxNodes,false)
   if(!segment)return null
   route.push(...segment)
   point=endpoint
  }
  return route
 }
 // Restart the search grid at the actual dogleg passage when crossing into
 // the cinema. A grid anchored in the cafe can miss the narrow seat aisles.
 // Both legs still use live wall, furniture and curtain collision checks.
 if(usePortal&&Math.abs(start.level)<1.2&&Math.abs(goal.level)<1.2&&cinemaInside(start.x,start.z)!==cinemaInside(goal.x,goal.z)){
  const passage={x:cafeX(-30),z:cafeZ(32.5),level:0}
  const first=yield* clickPathSteps(start,passage,world,maxNodes,false)
  if(first){const last=yield* clickPathSteps(passage,goal,world,maxNodes,false);if(last)return [...first,...last]}
 }
 const size=.45,heuristic=p=>Math.hypot(goal.x-p.x,goal.z-p.z),nodes=[{...start,g:0,f:heuristic(start),parent:-1,gx:0,gz:0}],open=[0],best=new Map([['0,0',0]])
 for(let count=0;open.length&&count<maxNodes;count++){
  if(count%4===3)yield
  let pick=0;for(let i=1;i<open.length;i++)if(nodes[open[i]].f<nodes[open[pick]].f)pick=i
  const index=open.splice(pick,1)[0],p=nodes[index]
  if(heuristic(p)<.7&&clearClickSegment(p,goal,world)){const path=[goal];let j=index;while(j>0){path.push(nodes[j]);j=nodes[j].parent}return path.reverse()}
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){
   const gx=p.gx+dx,gz=p.gz+dz,g=p.g+Math.hypot(dx,dz)*size,key=gx+','+gz+','+Math.round(p.level*4)
   if(g>300||(best.has(key)&&best.get(key)<=g))continue
   const q={x:start.x+gx*size,z:start.z+gz*size,level:p.level,g,gx,gz,parent:index};const next=movePlayer(p,q.x-p.x,q.z-p.z,world);if(Math.hypot(next.x-q.x,next.z-q.z)>.015)continue;q.level=next.level;if(!clearClickSegment(p,q,world))continue
   q.f=g+1.2*heuristic(q);best.set(key,g);open.push(nodes.length);nodes.push(q)
  }
 }
 return null
}
export function findClickPath(...args){const job=clickPathSteps(...args);let result;do{result=job.next()}while(!result.done);return result.value}
export async function findClickPathAsync(start,goal,world,active=()=>true){const job=clickPathSteps(start,goal,world);while(active()){const result=job.next();if(result.done)return result.value;await new Promise(resolve=>setTimeout(resolve,0))}return null}
export function enteringCafe(a,b){return a.x>=cafeX(-16)&&b.x<cafeX(-16)&&cafeLocal(b.x,b.z)[1]>21&&cafeLocal(b.x,b.z)[1]<23.5&&Math.abs(b.level)<.15}
