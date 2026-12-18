import {resolvedSeason,SEASON_PROFILES} from './seasonPalette.js'

// Only the last explicit season is public before sign-in. Reading records stay private.
const preference='mll-home-season'
export function entranceArt(storage,date=new Date()){
 let selected
 try{selected=storage?.getItem(preference)}catch{}
 const season=Object.hasOwn(SEASON_PROFILES,selected)?selected:resolvedSeason('auto',date)
 const prefix='images/manoir-'+(season==='summer'?'matin':season)+'-'
 return {season,portrait:prefix+'portrait.webp',landscape:prefix+'landscape.webp'}
}
export function rememberHomeSeason(season){
 try{if(Object.hasOwn(SEASON_PROFILES,season))localStorage.setItem(preference,season)}catch{}
}
