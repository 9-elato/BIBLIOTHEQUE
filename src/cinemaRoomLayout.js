// Local to CafeCinema, before the annex depth scale and the cafe transform.
export const CINEMA_ROOM={back:15,front:51.4,screen:51,screenY:3.33,screenWidth:10.4,halfWidth:9,centerX:-25}
// Rendering and collision sample the same two aisle ramps. Keep legacy seat IDs.
export const CINEMA_RISER=[[22.22,0],[25.75,1.05],[30.35,1.05],[33.7,0]]
export function cinemaHeight(z){
 for(let i=1;i<CINEMA_RISER.length;i++){
  const [a,y]=CINEMA_RISER[i-1],[b,h]=CINEMA_RISER[i]
  if(z>=a&&z<=b)return y+(h-y)*(z-a)/(b-a)
 }
 return 0
}
export const CINEMA_SEATS=[['A1',-27.2,35.5],['A2',-22.8,35.5],['B1',-29.4,27.5],['B2',-25,27.5],['B3',-20.6,27.5]]
// A level optical axis preserves the 16:9 frame. On narrow phones move the
// viewing point back over the same row instead of stretching the lens.
export function screenView(aspect,seatX,seatZ,level,screenX,screenZ,width,backZ){
 const halfW=width*.5,halfH=CINEMA_ROOM.screenWidth*9/32
 const dx=(seatX-screenX)*Math.min(1,aspect/1.6),y=level+2.12
 const tangent=Math.max((halfW+Math.abs(dx))/(aspect*.89),(halfH+Math.abs(y-CINEMA_ROOM.screenY))/.66)
 const natural=seatZ+.45,z=Math.max(backZ,Math.min(natural,screenZ-tangent/Math.tan(.68)))
 return {x:screenX+dx,y:z<natural?Math.max(y,3.3):y,z,fov:Math.atan(tangent/(screenZ-z))*360/Math.PI}
}
export const CINEMA_SPEAKERS=[
 ...[-1,1].flatMap(side=>[26,36,45].map((z,i)=>({
  id:'cinema-speaker-'+side+'-'+i,p:[-25+side*8.63,3.65,z],turn:side<0?Math.PI/2:-Math.PI/2
 }))),
 ...[-1,1].flatMap(side=>[
  {id:'cinema-screen-speaker-'+side,p:[-25+side*6.45,3.95,CINEMA_ROOM.front-.38],turn:Math.PI},
  {id:'cinema-rear-speaker-'+side,p:[-25+side*5.4,3.83,22.35],turn:0}
 ])
]
