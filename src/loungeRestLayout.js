export const LOUNGE_TRAY={front:1.65,width:.58,depth:.36,top:.57}
export function loungeTraySolids(sofas){return sofas.flatMap((s,index)=>Array.from({length:s.seats},(_,i)=>{
 const side=(i-(s.seats-1)/2)*.72,x=s.x+Math.cos(s.turn)*side+Math.sin(s.turn)*LOUNGE_TRAY.front,z=s.z-Math.sin(s.turn)*side+Math.cos(s.turn)*LOUNGE_TRAY.front
 const along=Math.abs(Math.sin(s.turn))>.9,w=along?LOUNGE_TRAY.depth:LOUNGE_TRAY.width,d=along?LOUNGE_TRAY.width:LOUNGE_TRAY.depth
 return {id:`lounge-tray-${index}-${i}`,floor:0,rect:[x-w/2,x+w/2,z-d/2,z+d/2]}
}))}
