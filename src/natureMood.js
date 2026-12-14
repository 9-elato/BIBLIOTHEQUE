import {resolvedSeason,SEASON_PROFILES,hasSnowCover} from './seasonPalette.js'
export const TIME_CHOICES=[['morning','아침 · 부드러운 빛'],['noon','낮 · 밝은 자연광'],['evening','저녁 · 따뜻한 실내등'],['night','밤 · 달빛과 조명']]
// All outdoor renderers use this world-space direction toward the sun.
export function solarProfile(time='afternoon'){
 const profiles={morning:{direction:[.85,.38,.3],color:'#ffe5c9',strength:.72,sky:'#72b6de',horizon:'#f1dfce'},noon:{direction:[.12,.96,.24],color:'#fff4dc',strength:1.25,sky:'#238cdd',horizon:'#b8dfea'},afternoon:{direction:[-.45,.65,.35],color:'#ffe4b4',strength:1,sky:'#4b9dd5',horizon:'#d8dfd0'},evening:{direction:[-.88,.23,.25],color:'#f6bf86',strength:.36,sky:'#354e77',horizon:'#c59c8c'}}
 const p=time==='night'?{direction:[.2,.6,-.5],color:'#c8d5eb',strength:.12,sky:'#142335',horizon:'#344a5b'}:profiles[time]||profiles.afternoon,l=Math.hypot(...p.direction)
 return {...p,direction:p.direction.map(v=>v/l)}
}
// Shared daylight, weather and depth palette for the manor and its views.
export function natureMood(time='afternoon',weather='sunny',season='none'){
 const solar=solarProfile(time),selected=resolvedSeason(season),profile=SEASON_PROFILES[selected]
 if(profile){const direction=[...solar.direction];direction[1]*=selected==='autumn'?.62:selected==='winter'?.5:1;const length=Math.hypot(...direction);solar.direction=direction.map(v=>v/length);if(time!=='evening'&&time!=='night')solar.color=profile.light;solar.strength*=selected==='spring'?.88:selected==='winter'?.8:1}
 const evening=time==='evening'||time==='night',wet=weather==='rain',snow=weather==='snow',overcast=wet||snow||weather==='cloudy'||weather==='fog'
 const climate={season:selected,snowCover:hasSnowCover(selected,weather),frost:selected==='winter'}
 return {...climate,evening,wet,snow,sunDirection:solar.direction,sunStrength:overcast?.25:solar.strength,sky:overcast?(evening?'#465766':'#a4b7bc'):solar.sky,horizon:overcast?(evening?'#7f8589':'#ccd5ce'):solar.horizon,fog:evening?'#647782':overcast?'#b8c7c4':'#b5cbc4',far:evening?'#60777a':overcast?'#97b0a6':'#93b4a3',mid:evening?'#354e49':snow?'#8d9e89':'#527c59',near:evening?'#1f3630':snow?'#657b63':'#2c5339',sea:evening?'#315b77':wet?'#4f7c8b':'#258db3',sun:overcast?'#dbe5e0':solar.color,wind:wet?.75:.28,fogNear:weather==='fog'?12:overcast?43:70,fogFar:weather==='fog'?68:overcast?145:185}
}
export function sceneLighting({time,weather,season='none',outside=false,greenhouse=false,cozy=false}){
 const m=natureMood(time,weather,season)
 const indoorFloor=outside?0:.46,indoorBounce=outside?0:.72
 return {...m,ambientColor:outside&&m.evening?'#b9c5d4':'#f4f0e2',bounceColor:outside?m.sky:'#e9e5dc',ambient:Math.max(indoorFloor,greenhouse?.25:m.evening?(outside?.23:.30):(cozy?.32:.44)),hemisphere:Math.max(indoorBounce,m.evening?(outside?.40:.48):(cozy?.62:.90)),direct:greenhouse?0:m.evening?(outside?.50:.38):(m.wet||m.snow?.65:outside?1.65*m.sunStrength:cozy?.65*m.sunStrength:1.10*m.sunStrength)}
}
