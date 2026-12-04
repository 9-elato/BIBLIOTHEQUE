import furniture from './bookBarFurniture.json' with {type:'json'}
export const BOOKBAR_ROOM=furniture.room
export const BOOKBAR_RUG=furniture.rug
// Keep logical floor IDs stable while feet follow the raised pile surface.
export function bookBarFloorLift(x,z,level,seatAmount=0){
 if(Math.abs(level-7.2)>.05)return 0
 const [l,r,b,f]=BOOKBAR_RUG.rect,d=Math.min(x-l,r-x,z-b,f-z)
 if(d<=0)return 0
 const t=Math.min(1,d/BOOKBAR_RUG.edge)
 return (.002+(BOOKBAR_RUG.height-.002)*t*t*(3-2*t))*(1-Math.max(0,Math.min(1,seatAmount)))
}
export const BOOK_BAR={rect:[8.2,17.2,-6.225,-5.275],point:{x:10.3,z:-4.55},level:7.2}
export const BOOK_TABLE={x:furniture.tableX,z:0,width:furniture.tableWidth,depth:furniture.tableDepth}
// Short arc bounds preserve the hollow centre and open west approach.
export const READING_SOFA=Array.from({length:furniture.segments},(_,i)=>{
 const a=(furniture.arcStart+(furniture.arcEnd-furniture.arcStart)*i/furniture.segments)*Math.PI/180
 const b=(furniture.arcStart+(furniture.arcEnd-furniture.arcStart)*(i+1)/furniture.segments)*Math.PI/180
 const p=[a,(a+b)/2,b].flatMap(t=>[furniture.radius-.56,furniture.radius+.66].map(r=>[furniture.centerX+Math.cos(t)*r,Math.sin(t)*r]))
 return {id:'reading-curve-'+i,rect:[Math.min(...p.map(v=>v[0])),Math.max(...p.map(v=>v[0])),Math.min(...p.map(v=>v[1])),Math.max(...p.map(v=>v[1]))]}
})
export const READING_LOUNGE_SOLIDS=[...READING_SOFA,
 {id:'reading-table',rect:[BOOK_TABLE.x-BOOK_TABLE.width/2,BOOK_TABLE.x+BOOK_TABLE.width/2,-BOOK_TABLE.depth/2,BOOK_TABLE.depth/2]},
 {id:'reading-shelves',rect:[17.65,18.35,-5.65,5.65]},
 {id:'book-bar',rect:BOOK_BAR.rect},
 {id:'reading-wall-shelf-1',rect:[8.15,17.25,5.6,6.25]},
 ...[-1,1].map(s=>({id:'bookbar-west-return-'+s,rect:[7.38,7.62,s<0?-6.4:4.91,s<0?-4.91:6.4]})),
]
export const READING_SOFA_SEATS=[
 {id:'upper-0',label:'북바 곡선 소파 · 북쪽',x:furniture.centerX,z:-furniture.radius,turn:0},
 {id:'upper-1',label:'북바 곡선 소파 · 남쪽',x:furniture.centerX,z:furniture.radius,turn:Math.PI},
 {id:'reading-sofa-east',label:'북바 곡선 소파 · 안쪽',x:furniture.centerX+furniture.radius,z:0,turn:-Math.PI/2},
]
