import {propGeometry} from './propGeometry.js'
export function paddedCloth(width,length,thickness=.16,chair=false){const g=propGeometry(chair?'attic_drape':'attic_quilt');if(!chair)g.scale(width/2.35,thickness/.19,length/1.7);return g}
export function pillowGeometry(){return propGeometry('attic_pillow')}
