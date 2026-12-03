// The quilt is above the mattress. Support the seated pelvis, then lift along
// the recline arc so the back does not cut through the quilt midway down.
import support from './generated/daybedSupport.json' with {type:'json'}
export const DAYBED_QUILT_TOP=1.20
export const DAYBED_SUPPORT=support
export function daybedHeight(recline=0,character='labrador'){
 const points=support[character]||support.labrador,a=Math.max(0,Math.min(Math.PI/2,recline))
 return DAYBED_QUILT_TOP+.015-Math.min(...points.map(([y,z])=>y*Math.cos(a)+z*Math.sin(a)))
}
