import {TERRACE_MODEL_SOLIDS} from './terraceFurnitureBounds.js'
import renovation from './atticRenovation.json' with {type:'json'}
// Before atticX expansion; matches the terrace props at ATTIC_ORIGIN.x=-15.6.
export const TERRACE_FURNITURE=[
 ...[-19.67,-11.53].map(x=>({id:'terrace-portal-post-'+x,rect:[x-.34,x+.34,6.39,6.81]})),
 ...[-23.5,-7.7].map(x=>({id:'terrace-side-rail-'+x,rect:[x-.05,x+.05,6.7,renovation.deckFront]})),
 {id:'terrace-front-rail',rect:[-23.55,-7.65,renovation.deckFront-.10,renovation.deckFront]},
 ...[[-23.5,-19.5],[-11.7,-7.7]].map(([l,r])=>({id:'terrace-rear-rail-'+l,rect:[l,r,6.6,6.7]})),
 ...TERRACE_MODEL_SOLIDS,
 ...[-20.1,-12.1].map(x=>({id:'terrace-floor-light-'+x,rect:[x-.11,x+.11,renovation.deckFront-.66,renovation.deckFront-.44]})),
 {id:'terrace-planter',rect:[-22.95,-22.45,13.25,13.75]},
 ...[-1,1].flatMap(side=>[renovation.tentStart,renovation.tentEnd].map((z,i)=>({id:`tent-curtain-${side}-${i}`,rect:[-15.6+(side<0?-3.77:3.13),-15.6+(side<0?-3.13:3.77),z-.15,z+.15]}))),
 ...[-1,1].map(side=>({id:'tent-side-'+side,rect:[-15.6+side*renovation.tentHalfWidth-.07,-15.6+side*renovation.tentHalfWidth+.07,renovation.tentStart,renovation.tentEnd]})),
]
