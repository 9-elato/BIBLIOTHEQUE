import {THIRD_PERSON_ELEVATION} from './upperArchitecture.js'
export function verandaRestView(character,amount){
 const a=Math.max(0,Math.min(1,amount)),height=character==='fox'?.98:character==='ghost'?.96:1.05
 return {eye:1.65+(height-1.65)*a,elevation:Math.tan(THIRD_PERSON_ELEVATION)*(1-a)+.10*a}
}
