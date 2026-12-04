// Shared ceiling dimensions keep pendant supports attached when rooms change height.
export const CORRIDOR_CEILING = {y:6.55, thickness:.16}
export const PASSAGE_CEILING = {y:5.96, thickness:.18}
export const STUDY_CEILING = {y:7.68, thickness:.18}
export const VESTIBULE_CEILING = {y:6.17, thickness:.19}
export const VESTIBULE_LIGHT_Y = 5.48
export function underside(ceiling){return ceiling.y-ceiling.thickness/2}
export function suspension(lightY,mountY){
 if(!Number.isFinite(lightY)||!Number.isFinite(mountY)||mountY<=lightY)throw new RangeError('Pendant mount must be above the light')
 const length=mountY-lightY
 return {length,center:length/2,cap:length}
}

// The first shelf bay precedes its lower ceiling; keep its support under the slab.
export const stacksPendantX=start=>Math.max(start,18.9)
