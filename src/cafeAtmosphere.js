// A small, fixed light budget. Fixtures never add realtime shadow maps.
export const CAFE_LIGHTS = [
 {id:'window',position:[-33,4.2,22.5],distance:15,kind:'daylight'},
 {id:'goods',position:[-22.75,3.65,16.2],distance:7,kind:'display'},
 {id:'entry',position:[-16.25,4.55,23.8],distance:10,kind:'wall',rotation:-Math.PI/2},
 {id:'rear',position:[-22.5,3.1,30.58],distance:10,kind:'wall',rotation:Math.PI},
 {id:'table-west',position:[-23.9,1.16,26.31],distance:5,kind:'table'},
 {id:'table-east',position:[-19.9,1.16,26.31],distance:5,kind:'table'},
]
export function cafeLightProfile(time='afternoon',weather='sunny'){
 const evening=['evening','night'].includes(time),overcast=['rain','snow'].includes(weather)
 return {daylight:evening?1.2:overcast?5:8,display:evening?4.5:4,
  wall:evening?7:overcast?4:2.2,table:evening?3:overcast?2:1,
  practicalGlow:evening?.85:.3,windowColor:evening?'#b9c9e0':overcast?'#e0e9eb':'#fff0d9'}
}
