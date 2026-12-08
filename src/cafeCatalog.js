import {menuItems} from './cafeMenu.js'
import {goodsNames,CAFE_GOODS_DETAILS,goodsCategory} from './cafeGoods.js'
import {posterSource} from './cafePoster.js'

export const cafeMenu = config => config.menuCatalog ?? config.menu
export const cafeGoods = config => config.goodsCatalog ?? config.goods
export function catalogItems(value,kind='goods'){
 if(Array.isArray(value))return value.map(item=>({...item}))
 return (kind==='menu'?menuItems(value):goodsNames(value).map(name=>({name,description:CAFE_GOODS_DETAILS[name]||'',category:goodsCategory(name)})))
  .map((item,i)=>({...item,id:`${kind}-${i}`,artName:item.name,image:'',...(kind==='menu'?{kind:'auto'}:{})}))
}
export function validateCatalog(items,kind){
 const ids=new Set()
 return items.map(item=>{
  const name=String(item.name||'').trim()
  if(!name)throw new Error('각 항목의 이름을 입력해주세요.')
  if(!item.id||ids.has(item.id))throw new Error('항목 번호가 중복되었습니다. 편집 화면을 다시 열어주세요.')
  ids.add(item.id)
  if(item.image&&!posterSource(item.image))throw new Error(`${name}: 이미지 주소를 확인해주세요.`)
  return {...item,name,image:item.image||'',description:String(item.description||''),...(kind==='menu'?{price:String(item.price||'')}:{} )}
 })
}
export function saveCatalog(config,kind,items){
 if(!['menu','goods'].includes(kind))throw new Error('목록 종류를 확인해주세요.')
 return {...config,[kind+'Catalog']:validateCatalog(items,kind)}
}
