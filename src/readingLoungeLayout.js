import furniture from './bookBarFurniture.json' with {type:'json'}
export const BOOK_BAR={rect:[8.2,14.2,-4.9,-3.95],point:{x:10.3,z:-3.35},level:7.2}
export const BOOK_TABLE={x:furniture.tableX,z:0,width:furniture.tableWidth,depth:furniture.tableDepth}
export const READING_SOFA=[
 {id:'upper-0',rect:[9.4,12.2,-furniture.sofaZ-.55,-furniture.sofaZ+.55]},
 {id:'upper-1',rect:[9.4,12.2,furniture.sofaZ-.55,furniture.sofaZ+.55]},
 {id:'reading-sofa-back',rect:[furniture.eastSofaX-.525,furniture.eastSofaX+.525,-2.5,2.5]},
]
export const READING_LOUNGE_SOLIDS=[...READING_SOFA,
 {id:'reading-north-upholstery',rect:[9.3,12.6,-furniture.sofaBackZ-.26,-furniture.sofaBackZ+.26]},
 {id:'reading-south-upholstery',rect:[9.3,12.6,furniture.sofaBackZ-.26,furniture.sofaBackZ+.26]},
 {id:'reading-east-upholstery',rect:[furniture.eastBackX-.26,furniture.eastBackX+.26,-2.53,2.53]},
 {id:'reading-table',rect:[BOOK_TABLE.x-BOOK_TABLE.width/2,BOOK_TABLE.x+BOOK_TABLE.width/2,-BOOK_TABLE.depth/2,BOOK_TABLE.depth/2]},
 {id:'reading-shelves',rect:[14.25,14.95,-4.65,4.65]},
 {id:'book-bar',rect:BOOK_BAR.rect},
 ...[1].map(a=>({id:'reading-wall-shelf-'+a,rect:[8.15,14.25,a<0?-4.9:4.3,a<0?-4.3:4.9]})),
]
export const READING_SOFA_SEATS=[
 {id:'upper-0',label:'북바 쿠션 소파 · 북쪽',x:10.5,z:-furniture.sofaZ,turn:0},
 {id:'upper-1',label:'북바 쿠션 소파 · 남쪽',x:10.5,z:furniture.sofaZ,turn:Math.PI},
 {id:'reading-sofa-east',label:'북바 쿠션 소파 · 안쪽',x:furniture.eastSofaX,z:.95,turn:-Math.PI/2},
]
