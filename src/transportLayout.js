import specs from './transportSpecs.json' with {type:'json'}
import {characterProfile} from './avatarCharacters.js'
import plan from './transportStation.json' with {type:'json'}

// Front garden, beyond the flower beds and away from the entrance axis.
export const STATION={...plan,boarding:{x:plan.x,z:plan.z+plan.boardingZ,level:0},rect:[plan.x-plan.width/2,plan.x+plan.width/2,plan.z-plan.depth/2,plan.z+plan.depth/2]}
export const BOARDING_RECT=[plan.x-plan.boardingWidth/2,plan.x+plan.boardingWidth/2,STATION.boarding.z-plan.boardingDepth/2,STATION.boarding.z+plan.boardingDepth/2]
export function onStationGround(x,z,margin=0){const [l,r,b,f]=STATION.rect;return x>=l-margin&&x<=r+margin&&z>=b-margin&&z<=f+margin}
export function stationTerrainWeight(x,z){const [l,r,b,f]=STATION.rect,d=Math.max(l-x,x-r,b-z,z-f,0),t=Math.max(0,Math.min(1,(d-1)/2));return t*t*(3-2*t)}
export const VEHICLES=Object.fromEntries(Object.entries(specs).map(([kind,spec])=>[kind,{...spec,label:({bicycle:'빈티지 자전거',motorcycle:'레트로 바이크',skateboard:'스케이트보드',hover:'자유 비행'})[kind]}]))
export const transportFor=character=>({fox:'bicycle',rabbit:'motorcycle',dog:'skateboard',ghost:'hover'}[characterProfile(character).family])
export const PARKED=['bicycle','motorcycle','skateboard'].map((kind,i)=>({kind,x:plan.x+plan.bayOffsets[i],z:plan.z+plan.parkingZ}))
const railZ=plan.z+plan.parkingZ+1.8
export const STATION_SOLIDS=[
 {id:'station-back-rail',floor:0,rect:[plan.x-3.25,plan.x+3.25,railZ-.1,railZ+.1]},
 ...PARKED.map(p=>({id:'parked-'+p.kind,floor:0,rect:[p.x-.58,p.x+.58,p.z-1.08,p.z+1.08]})),
 ...[-3.15,3.15].map(dx=>({id:'station-post-'+dx,floor:0,rect:[plan.x+dx-.1,plan.x+dx+.1,railZ-.1,railZ+.1]})),
]
export const nearStation=s=>Math.abs(s.level)<.15&&s.x>=BOARDING_RECT[0]&&s.x<=BOARDING_RECT[1]&&s.z>=BOARDING_RECT[2]&&s.z<=BOARDING_RECT[3]
