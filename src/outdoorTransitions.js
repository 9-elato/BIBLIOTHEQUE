// Raised, planted rock banks describe the actual drop to the sunken forest.
// The upper garden's central loop and the lower deck remain outside these bounds.
export const FOREST_BANKS=[
 {id:'forest-bank-west-north',rect:[12.85,13.85,6.7,8.6]},
 {id:'forest-bank-west-south',rect:[12.85,13.85,11.6,20.15]},
 {id:'forest-bank-west-return',rect:[8.95,13.85,19.85,20.2]},
 {id:'forest-bank-garden',rect:[8.95,9.85,20.2,27.1]},
 {id:'forest-bank-south',rect:[8.95,31.5,27.1,30]},
 {id:'forest-bank-east',rect:[28.15,31.5,6.7,27.1]},
]
// The terrace continues beneath the upper garden's south bank.
export const LOWER_BANKS=FOREST_BANKS.map(bank=>{
 if(bank.id==='forest-bank-south')return {...bank,rect:[4.5,31.5,45,47]}
 // The return sits behind the inner sauna wall to avoid coincident faces.
 if(bank.id==='forest-bank-west-return')return {...bank,rect:[8.95,13.85,19.94,20.2]}
 return bank
})
export const COURT_PASSAGE_LINTEL={rect:[12.85,13.85,8.6,11.6],bottom:-2.3,top:.2}
export const RAIN_GARDEN={rect:[19.9,25.7,-12.8,-8.3],tree:[23.8,0,-9.7],basin:[21.7,.18,-11.15]}
export const OUTDOOR_TRANSITION_SOLIDS=[
 ...FOREST_BANKS.map(bank=>({...bank,floor:0})),
 {id:'forest-court-bridge-upper',rect:COURT_PASSAGE_LINTEL.rect,floor:0},
 ...LOWER_BANKS.map(bank=>({...bank,id:bank.id+'-lower',floor:-5.2})),
 {id:'rain-view-garden',floor:0,rect:RAIN_GARDEN.rect},
]
export function inRainGarden(x,z){const [l,r,b,f]=RAIN_GARDEN.rect;return x>=l&&x<=r&&z>=b&&z<=f}
export function onSunkenGardenVoid(x,z){return x>9.85&&x<28.15&&z>20.2&&z<27.1}
