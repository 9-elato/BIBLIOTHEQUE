// The two open stairwells and the four gallery edges are shared by the
// walking surface, the architectural meshes and the visitor plan.
export const hotelFloors=[0,5.16,9.96]
export const stairRun=8,stairX=12.3,stairWidth=2.58
export const railX=8.68,railZ=10.74
export const stairHeight=(i,z)=>hotelFloors[i]+(hotelFloors[i+1]-hotelFloors[i])*(stairRun-z)/(2*stairRun)
export function hotelFloor(x,z,previous){
 const side=Math.abs(x),end=Math.abs(z)
 if(side>13.12||z< -12.02)return null
 if(side>stairX-stairWidth/2-.29&&end<stairRun){
  if(side<stairX-stairWidth/2+.29)return null
  for(let i=0;i<hotelFloors.length-1;i++){
   const y=stairHeight(i,z)
   if(Math.abs(previous-y)<.18)return y
  }
  return null
 }
 const level=hotelFloors.find(h=>Math.abs(h-previous)<.18)
 if(level===undefined)return null
 if(level>0){
  if(side<railX+.29&&end<railZ+.29)return null
  // A guard closes the void at the head of the third-floor stair.
  if(level===hotelFloors.at(-1)&&side>10.73&&z>=stairRun&&z<stairRun+.32)return null
  return level
 }
 if(Math.abs(side-4.65)<1.6&&Math.abs(z-2)<3.15||Math.hypot(x,z+4.65)<2.81||z< -11.26)return null
 if(Math.hypot(side-6.07,z+8.73)<1.09||Math.abs(side-7.59)<.93&&[-8,0,8].some(p=>Math.abs(z-p)<.93))return null
 return 0
}
