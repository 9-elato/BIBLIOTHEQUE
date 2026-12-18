import {entranceArt} from './homeSeason.js'
let storage
try{storage=window.localStorage}catch{}
const art=entranceArt(storage)
const base=import.meta.env.BASE_URL
export const manorArt={...art,portrait:base+art.portrait,landscape:base+art.landscape}
for(const orientation of ['portrait','landscape']){
 const preload=document.createElement('link')
 preload.rel='preload'
 preload.as='image'
 preload.media='(orientation: '+orientation+')'
 preload.href=manorArt[orientation]
 document.head.appendChild(preload)
 document.documentElement.style.setProperty('--manor-'+orientation,'url("'+preload.href+'")')
}
