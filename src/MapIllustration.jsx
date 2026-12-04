import React from 'react'

// Compact plan symbols keep the room boundary and its name easy to read.
export default function MapIllustration({room,unit=1}){
 const [l,r,t,b]=room.space,w=r-l,h=b-t,[x,y]=room.label
 const icon=room.kind==='covered'||room.name==='작은 지붕 쉼터'?'roof':room.kind==='water'||room.id==='bathroom'?'water':room.id==='lounge'||room.id==='basement'?'fire':room.id==='cafe'?'cup':room.id==='terrace'?'star':room.id==='greenhouse'?'plant':room.id==='attic'?'moon':room.id==='stacks'||room.id==='reading'?'books':room.name==='개인 작업실'?'desk':room.id==='estate'?'path':room.id==='meadow'?'hill':room.kind==='outdoor'?'tree':null
 if(!icon)return null
 const size=Math.min(unit*.85,w/12,h/8),margin=unit*1.1
 const labelBottom=y+(room.name==='작은 지붕 쉼터'?.65:0)
 const below=labelBottom+unit*1.4+size*3,above=y-unit*2-size*2
 const fitsBelow=below+size*2<=b-margin,fitsAbove=above-size*3>=t+margin
 const cx=fitsBelow||fitsAbove?x:l+w*.16
 const cy=fitsBelow?below:fitsAbove?above:t+h/2+size*.5
 return <g className="map-art" transform={`translate(${cx} ${cy}) scale(${size})`} fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
  {icon==='fire'&&<><path d="M-3 2V-1a3 3 0 016 0v3ZM-2 2V-1a2 2 0 014 0v3M-3.7 2h7.4"/><path className="map-symbol-fill" d="M0 1.5C-2 .6-1.3-.6 0-2C-.3-.6 2 .1 0 1.5Z"/></>}
  {icon==='books'&&<><path d="M-4 2h8M-3.2 1.5v-4h1.5v4ZM-.8 1.5V-3H.8v4.5ZM2 1.5l-.6-3.9 1.4-.2.6 3.9Z"/><path d="M-3.2-1.5h1.5M-.8-2h1.6"/></>}
  {icon==='water'&&[-2,0,2].map(d=><path key={d} d={`M-3.5 ${d}q.9 .8 1.8 0t1.8 0t1.8 0t1.8 0`}/>)}
  {icon==='cup'&&<><path className="map-symbol-fill" d="M-2.2-1h3.7V.5a1.5 1.5 0 01-1.5 1.5h-.7A1.5 1.5 0 01-2.2.5Z"/><path d="M1.5-.7h.8a1 1 0 010 2h-.8M-3 2.6h6M-.4-2q-1-1 0-2"/></>}
  {icon==='desk'&&<><path className="map-symbol-fill" d="M-3.5 0h7v1h-7Z"/><path d="M-2.8 1v1.5M2.8 1v1.5M-2 0v-2h2V0M2 0v-2M.8-2h2.4l-.6-1H1.4Z"/></>}
  {icon==='plant'&&<><path d="M-1.3 0h2.6L.9 2H-.9ZM0 0v-3"/><path className="map-symbol-fill" d="M0-1C-3-1-3-3.5-1-3Q0-2.8 0-1ZM0-2C0-4 3-4 2.5-2.5Q2-1 0-2Z"/></>}
  {icon==='moon'&&<path className="map-symbol-fill" d="M1.5-3C-3.5-4-3.5 3 1.5 2C-1 1-1-2 1.5-3Z"/>}
  {icon==='star'&&<path className="map-symbol-fill" d="M0-3l.9 1.8 2 .3-1.5 1.4.4 2L0 1.5l-1.8 1 .4-2-1.5-1.4 2-.3Z"/>}
  {icon==='roof'&&<><path d="M-3.5-.5 0-3 3.5-.5M-2.5-1v3h5v-3M-3.5 2h7"/><path d="M-1.5-.5h3M-1.5.5h3"/></>}
  {icon==='tree'&&<><circle className="map-symbol-fill" cy="-1" r="2.4"/><path d="M0-2v4M0-.5l-1-1M0 .4l1.2-1M-3 2h6"/></>}
  {icon==='path'&&<><path d="M-1 2C-4 0 3-1 1-3M1 2C-2 0 5-1 3-3"/><circle className="map-symbol-fill" cx="-3" cy="-2" r="1.1"/><circle className="map-symbol-fill" cx="3.5" cy="1" r="1"/></>}
  {icon==='hill'&&<><path className="map-symbol-fill" d="M-4 2Q-1-3 1 0Q3-2 4 2Z"/><path d="M-1.5 1.5q.5-1 1-1.4"/></>}
 </g>
}
