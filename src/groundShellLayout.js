import {ENTRANCE_RETURN_SOLIDS} from './entranceShell.js'
import {SCENT_FRONT_SEGMENTS} from './scentRoomLayout.js'
import {STUDY_EXIT} from './eastMeadowLayout.js'
const solid=(id,x,z,w,d)=>({id,floor:0,rect:[x-w/2,x+w/2,z-d/2,z+d/2]})
// Lower architectural faces, including trim. Navigation adds the body radius;
// lintels and ceilings are deliberately not floor obstacles.
export const GROUND_SHELL_SOLIDS=[
 ...ENTRANCE_RETURN_SOLIDS,
 ...[-1,1].flatMap(a=>[
  solid('hall-north-'+a,a*4.79,-6.8,5.44,.28),
  solid('hall-south-'+a,a*4.79,7.2,5.44,.24),
  solid('hall-side-north-'+a,a*7.5,-4.48,.25,4.78),
  solid('hall-side-south-'+a,a*7.5,4.65,.25,5.1),
  solid('corridor-side-'+a,a*2.24,-10,.22,6.48),
  solid('corridor-return-'+a,a*3.5,-13.08,2.62,.22),
  solid('corridor-end-'+a,a*4.74,-14.01,.22,1.95),
  solid('corridor-back-'+a,a*3.12,-14.96,3.46,.22),
  solid('study-passage-trim-'+a,a*1.4,-17,.3,3.8),
  ...[-28.9,-19.6].map(z=>solid('study-pilaster-'+a+'-'+z,a*6.95,z,.18,.18)),
  ...(a<0?[[-29.5,-19.1]]:[[-29.5,STUDY_EXIT.z-1],[STUDY_EXIT.z+1,-19.1]])
   .map(([b,f])=>solid('study-wainscot-'+a+'-'+b,a*7.1,(b+f)/2,.29,f-b)),
 ]),
 ...[...SCENT_FRONT_SEGMENTS,[1.55,7.1]].map(([l,r])=>({id:'study-front-'+l,floor:0,rect:[l,r,-19.2,-18.885]})),
]
