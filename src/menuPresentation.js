import {menuItems} from './cafeMenu.js'
import {GHOST_MENU} from './ghostMenu.js'
const canonical=menuItems(GHOST_MENU).map(i=>i.name.replace(/\s/g,''))
export function isReferenceMenu(menu){if(Array.isArray(menu))return false;const names=menuItems(menu).map(i=>i.name.replace(/\s/g,''));return names.length===canonical.length&&names.every((name,i)=>name===canonical[i])}
export function menuSections(menu){
 const sections=['DRIP','COFFEE','ADE','TEA','NONCOFFEE','SIGNATURE','DESSERT','PAIRING SET','SPECIAL'].map(title=>({title,items:[]}))
 for(const item of menuItems(menu)){
  const name=item.name,desc=item.description||''
  const index=/유령의 영혼|눈사람의 최후|눈사람 샤워|눈사람이었던/.test(name)?5:/브라우니|푸딩|케이크/.test(desc)?6:item.set?7:/드립/.test(desc)?0:/에스프레소|커피/.test(desc)?1:/에이드/.test(name)?2:/얼그레이|화이트 스카이/.test(name)?3:/말차|밀크티|코코아|멜팅/.test(name)?4:8
  sections[index].items.push(item)
 }
 return sections.filter(s=>s.items.length)
}
