import {VESTIBULE_CEILING} from './fixtureMounts.js'
// The interior owns its opaque returns even while the distant estate is culled.
const top=VESTIBULE_CEILING.y+VESTIBULE_CEILING.thickness/2
export const ENTRANCE_SHELL=[
 ...[-1,1].map(side=>({id:'entrance-return-'+side,p:[side*2.1125,top/2,11.66],s:[1.575,top,.28]})),
 {id:'entrance-lintel-infill',p:[0,(5.55+top)/2,11.66],s:[2.65,top-5.55,.28]},
]
export const ENTRANCE_RETURN_SOLIDS=ENTRANCE_SHELL.filter(p=>p.id.startsWith('entrance-return')).map(({id,p,s})=>({id,floor:0,rect:[p[0]-s[0]/2,p[0]+s[0]/2,p[2]-s[2]/2,p[2]+s[2]/2]}))
