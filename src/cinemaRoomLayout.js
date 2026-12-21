// Local to CafeCinema, before the annex depth scale and the cafe transform.
export const CINEMA_ROOM={back:15,front:39.6,screen:39.2,screenWidth:8.5,halfWidth:9,centerX:-25}
export const CINEMA_SPEAKERS=[
 ...[-1,1].flatMap(side=>[24.3,29.45,35.35].map((z,i)=>({
  id:'cinema-speaker-'+side+'-'+i,p:[-25+side*8.63,3.65,z],turn:side<0?Math.PI/2:-Math.PI/2
 }))),
 ...[-1,1].flatMap(side=>[
  {id:'cinema-screen-speaker-'+side,p:[-23+side*5.51,3.95,CINEMA_ROOM.front-.38],turn:Math.PI},
  {id:'cinema-rear-speaker-'+side,p:[-23+side*4.75,3.83,22.35],turn:0}
 ])
]
