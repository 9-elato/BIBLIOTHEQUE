import {characterProfile} from './avatarCharacters.js'

// Front garden, beyond the flower beds and away from the entrance axis.
export const STATION={x:-6,z:30.5,boarding:{x:-6,z:27.7,level:0},rect:[-9.4,-2.6,29,32]}
export const VEHICLES={
 bicycle:{label:'자전거',speed:4.5,width:.92,length:2.05,lift:.22,seat:.7,color:'#536c61'},
 motorcycle:{label:'작은 오토바이',speed:5.8,width:1.04,length:2.15,lift:.26,seat:.75,color:'#a66a50'},
 skateboard:{label:'보드',speed:4,width:.94,length:1.2,lift:.14,seat:0,color:'#b49161'},
 hover:{label:'둥실 비행',speed:4.2,width:1.15,length:1.2,lift:.35,seat:0,color:'#c7d9ca'},
}
export const transportFor=character=>({fox:'bicycle',rabbit:'motorcycle',dog:'skateboard',ghost:'hover'}[characterProfile(character).family])
export const PARKED=[{kind:'bicycle',x:-8,z:30.5},{kind:'motorcycle',x:-6,z:30.5},{kind:'skateboard',x:-4,z:30.5}]
export const STATION_SOLIDS=[
 {id:'station-back-rail',floor:0,rect:[-9.25,-2.75,31.65,31.85]},
 ...PARKED.map(p=>({id:'parked-'+p.kind,floor:0,rect:[p.x-.58,p.x+.58,p.z-1.08,p.z+1.08]})),
 ...[-9.15,-2.85].map(x=>({id:'station-post-'+x,floor:0,rect:[x-.10,x+.10,31.65,31.85]})),
]
export const nearStation=s=>Math.abs(s.level)<.15&&Math.hypot(s.x-STATION.boarding.x,s.z-STATION.boarding.z)<2
