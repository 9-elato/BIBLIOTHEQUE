import {openAt,isDark,filmZone,streetZone} from './places.js'
import {soundAt} from './records.js'

const scores={
 street:[62,69,74,73,69,66,64,57],
 akari:[62,65,69,72,69,65,67,62],
 mendls:[76,79,83,78,74,71,72,76,81,74,69,72],
 vesper:[55,62,65,58,53,60,63,57],
 sirocco:[38,45,39,43,38,51]
}
export function soundtrack(zone,inside,time,mix,global,candy){
 const id=filmZone(zone)?.id||(streetZone(zone)?'street':null)
 if(!id)return null
 const place=id==='bonbon'&&!inside?'street':id
 const open=openAt(place,time),volume=soundAt(mix,place)
 const factory=place==='bonbon'
 return {place,open,music:global.musicVolume*volume.music*(factory&&!candy.music?0:1)*(open?1:.34),
  effects:global.effectsVolume*volume.effects*(factory&&!candy.sound?0:1)*(open?1:.48)}
}
// A beat is 420 ms. Long rests and short replies leave space for footsteps.
export function playPlace(place,beat,time,weather,open,notes,fx){
 const {tone,rustle}=fx
 const desert=place==='sirocco',night=place==='vesper'
 const step=desert?13:night?7:place==='street'?6:place==='akari'?4:2
 const phrase=scores[place]
 if(beat%step===0){
  const midi=phrase[(beat/step)%phrase.length],freq=440*2**((midi-69)/12)
  notes.tone(freq,desert?5:night?3.7:1.4,desert?.022:.027)
  if(place==='mendls'){
   notes.tone(freq*2,.65,.008,'sine',.012)
   if(beat%6===0)notes.tone(freq/4,1.9,.025,'triangle')
  }else if(beat%(step*2)===0)notes.tone(freq*(desert?1.013:1.5),desert?4:2,.011,'sine',.24)
 }
 if(place==='akari'){
  rustle(970+180*Math.sin(beat*.87),1.8,.055)
  if(beat%4===0){tone(790,.18,.018);tone(1210,.17,.008,'sine',.08)}
  if(open&&beat%11===3){tone(240,.19,.021,'triangle');tone(173,.21,.022,'triangle',.19)}
  if(open&&beat%13<5)rustle(290+beat%5*19,.77,.061)
 }else if(place==='mendls'){
  rustle(330,1.2,.009)
  if(beat%(open?12:32)===7){tone(1730,.39,.009);tone(2460,.27,.007,'sine',.13);rustle(2780,.55,.012)}
 }else if(night){
  rustle(440+120*Math.sin(beat*.16),2.1,.035)
  if(beat%13<3){tone(3450,.12,.005);tone(3590,.12,.004,'sine',.15)}
 }else if(desert){
  rustle(138+58*Math.sin(beat*.17),2.8,.052+.017*Math.cos(beat*.34))
  if(beat%18<5)rustle(1750,1.65,.015)
 }else{
  rustle(weather==='rain'?2400:630,1.2,weather==='rain'?.045:.019)
  if(beat%9===0)tone(isDark(time)?1130:1800,.46,.008)
 }
}
