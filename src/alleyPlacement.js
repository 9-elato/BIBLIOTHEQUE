import station from './transportStation.json' with {type:'json'}
// Triple the station-centre to public-house entrance distance; pocket interiors stay put.
export const ALLEY_ORIGINAL_ENTRY={x:-9,z:60}
export const ALLEY_ORIGINAL_DISTANCE=Math.hypot(ALLEY_ORIGINAL_ENTRY.x-station.x,ALLEY_ORIGINAL_ENTRY.z-station.z)
const dx=ALLEY_ORIGINAL_ENTRY.x-station.x
export const ALLEY_SHIFT=Math.sqrt((ALLEY_ORIGINAL_DISTANCE*3)**2-dx*dx)-(ALLEY_ORIGINAL_ENTRY.z-station.z)
export const alleyZ=z=>z+ALLEY_SHIFT
