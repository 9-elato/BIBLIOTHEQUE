// Finish elevations stay independent of seat anchors and navigation footprints.
export const SPRING_FINISH={deckTop:.002,copingTop:.20,copingThickness:.12,waterTop:.13}
export const TERRACE_GUARD={height:1.20,capThickness:.045,postWidth:.045,posts:17,glassOpacity:.055}
export const ATTIC_SILL={position:[0,-.03,6.685],size:[7.6,.06,.19]}
export const BOOKBAR_LIGHTS=[
 {position:[10.75,.91,0],intensity:1.3,distance:4.5},
 {position:[14.03,1.7,-1.9],intensity:1.5,distance:4.5},
 {position:[11.2,1.85,-4.48],intensity:3.5,distance:5.5},
]
export function stacksFinishes(end){return [
 ...[-1,1].flatMap(side=>[
  {p:[end+5.5,.12,side*15.85],s:[13,.24,.07]},
  {p:[end-.85,.12,side*10.9],s:[.07,.24,10.2]},
  {p:[end+11.85,.12,side*9.2],s:[.07,.24,13.6]},
  ...[-.85,11.85].map(x=>({p:[end+x,5.1,side*15.84],s:[.09,10.2,.09]})),
 ]),
]}
