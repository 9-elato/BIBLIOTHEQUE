import {characterProfile} from './avatarCharacters.js'
import plan from './transportStation.json' with {type:'json'}

// Front garden, beyond the flower beds and away from the entrance axis.
export const STATION={...plan,boarding:{x:plan.x,z:plan.z+plan.boardingZ,level:0},rect:[plan.x-plan.width/2,plan.x+plan.width/2,plan.z-plan.depth/2,plan.z+plan.depth/2]}
export const BOARDING_RECT=[plan.x-plan.boardingWidth/2,plan.x+plan.boardingWidth/2,STATION.boarding.z-plan.boardingDepth/2,STATION.boarding.z+plan.boardingDepth/2]
export function onStationGround(x,z,margin=0){const [l,r,b,f]=STATION.rect;return x>=l-margin&&x<=r+margin&&z>=b-margin&&z<=f+margin}
export function stationTerrainWeight(x,z){const [l,r,b,f]=STATION.rect,d=Math.max(l-x,x-r,b-z,z-f,0),t=Math.max(0,Math.min(1,(d-1)/2));return t*t*(3-2*t)}
export const VEHICLES={
 bicycle:{label:'자전거',speed:4.5,width:.92,length:2.05,lift:.22,seat:.7,color:'#536c61'},
 motorcycle:{label:'작은 오토바이',speed:5.8,width:1.04,length:2.15,lift:.26,seat:.75,color:'#a66a50'},
 skateboard:{label:'보드',speed:4,width:.94,length:1.2,lift:.14,seat:0,color:'#b49161'},
 hover:{label:'둥실 비행',speed:4.2,width:1.15,length:1.2,lift:.35,seat:0,color:'#c7d9ca'},
}
export const transportFor=character=>({fox:'bicycle',rabbit:'motorcycle',dog:'skateboard',ghost:'hover'}[characterProfile(character).family])
export const PARKED=['bicycle','motorcycle','skateboard'].map((kind,i)=>({kind,x:plan.x+plan.bayOffsets[i],z:plan.z+plan.parkingZ}))
const railZ=plan.z+plan.parkingZ+1.25
export const STATION_SOLIDS=[
 {id:'station-back-rail',floor:0,rect:[plan.x-3.25,plan.x+3.25,railZ-.1,railZ+.1]},
 ...PARKED.map(p=>({id:'parked-'+p.kind,floor:0,rect:[p.x-.58,p.x+.58,p.z-1.08,p.z+1.08]})),
 ...[-3.15,3.15].map(dx=>({id:'station-post-'+dx,floor:0,rect:[plan.x+dx-.1,plan.x+dx+.1,railZ-.1,railZ+.1]})),
]
export const nearStation=s=>Math.abs(s.level)<.15&&s.x>=BOARDING_RECT[0]&&s.x<=BOARDING_RECT[1]&&s.z>=BOARDING_RECT[2]&&s.z<=BOARDING_RECT[3]
