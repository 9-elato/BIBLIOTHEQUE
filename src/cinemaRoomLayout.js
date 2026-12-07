// Coordinates inside CafeCinema's existing z-compressed annex group.
export const CINEMA_ROOM={back:15,front:34.5,screen:34.2,halfWidth:9,centerX:-25}
export const CINEMA_SPEAKERS=[
 ...[-1,1].flatMap(side=>[24.5,30.9].map((z,i)=>({id:`cinema-speaker-${side}-${i}`,p:[-25+side*8.63,3.65,z],turn:side<0?Math.PI/2:-Math.PI/2}))),
 ...[-28,-18].map((x,i)=>({id:'cinema-screen-speaker-'+i,p:[x,3.65,CINEMA_ROOM.front-.37],turn:Math.PI})),
]
