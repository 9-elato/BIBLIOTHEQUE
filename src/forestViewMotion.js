// Bounded offsets keep every layer inside the texture's overscan at grazing angles.
// Looking right/up reveals the opposite side of scenery behind a fixed window.
export function forestViewShift(local,width,height){
 const distance=Math.max(.5,Math.abs(local.z))
 return [
  -.11*Math.tanh(local.x/(distance+width*.5)),
  -.07*Math.tanh(local.y/(distance+height*.5)),
 ]
}
