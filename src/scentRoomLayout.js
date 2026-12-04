// South-west annex to the private study. The shared opening has no raised sill.
export const SCENT_ROOM={rect:[-7.25,-1.6,-18.975,-15.2],door:[-4.05,-2.15],wallZ:-19,height:5.6}
export const SCENT_FRONT_SEGMENTS=[[-7.1,SCENT_ROOM.door[0]],[SCENT_ROOM.door[1],-1.5]]
export const SCENT_FIXTURES=[
 {id:'scent-cabinet',rect:[-6.95,-5.95,-18.35,-15.7],kind:'perfume',approach:{x:-5.25,z:-17.1}},
 {id:'tea-cabinet',rect:[-4.9,-2,-16.2,-15.5],kind:'tea',approach:{x:-3.45,z:-17.05}},
]
export const SCENT_SOLIDS=[...SCENT_FIXTURES.map(f=>({...f,floor:0})),{id:'scent-strip-table',floor:0,rect:[-4.925,-4.275,-18.32,-17.88]}]
export function inScentRoom(x,z){const [l,r,b,f]=SCENT_ROOM.rect;return x>l&&x<r&&z>b&&z<f}
export function scentRoomWalk(x,z,gateReady){
 const [l,r,,f]=SCENT_ROOM.rect
 if(x<l-.1||x>r+.1||z< -19.3||z>f+.1)return null
 if(!gateReady)return false
 if(z< -18.7)return x>SCENT_ROOM.door[0]+.26&&x<SCENT_ROOM.door[1]-.26
 return x>l+.34&&x<r-.34&&z<f-.34
}
export function scentRoomAction(s){
 if(Math.abs(s.level)>.15||!inScentRoom(s.x,s.z))return null
 const f=SCENT_FIXTURES.find(f=>Math.hypot(s.x-f.approach.x,s.z-f.approach.z)<.9)
 return f?{type:'scentRoom',kind:f.kind,label:f.kind==='perfume'?'향수 진열장 살펴보기':'찻잎과 다구 살펴보기'}:null
}
