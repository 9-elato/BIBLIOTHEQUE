// Contact points match CafeDrinkModel. Glasses with straws remain upright;
// open cups tilt gently around the lip rather than entering the face.
export function drinkSipContact(drink){
 if(drink.vessel==='glass'&&drink.straw!==false){
  return {point:[.055+Math.sin(.13)*.38*.35,.38*.85+Math.cos(.13)*.38*.35,0],tilt:0}
 }
 return {point:[0,drink.vessel==='glass'?.38:.23,-(drink.vessel==='glass'?.095:.12)],tilt:.22}
}
