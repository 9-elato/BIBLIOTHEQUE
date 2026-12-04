import {miniatureMaterial} from './miniatureMaterials.js'
import {upholstery} from './cafeUpholstery.js'

// Cached GLTF materials remain untouched. Only explicitly named surfaces change.
export function miniatureModel(source,{goods=false}={}){
 const copy=source.clone(true)
 copy.traverse(object=>{
  if(!object.isMesh)return
  object.castShadow=true;object.receiveShadow=true
  function finish(material){
   const name=material.name||'',color=material.color?.getHexString()||'eee3cf'
   if(material.map||material.transparent)return material
   if(/Burgundy plush/i.test(name))return upholstery('#642b3b','plush')
   if(/Burgundy quilt/i.test(name))return upholstery('#642b3b','knit')
   if(/Burgundy velvet/i.test(name))return upholstery('#642b3b','velvet')
   if(/Sewn piping/i.test(name))return upholstery(/book.?bar/i.test(object.name)?'#7a4050':'#b6a58d')
   if(/Warm cream fabric/i.test(name)){
    if(goods&&/ReadingGhost/i.test(source.name))return miniatureMaterial('#f0e5d1','ceramic')
    if(goods&&/MeltedMagnet/i.test(source.name))return miniatureMaterial('#f0e5d1','resin')
    return upholstery('#eee3cf','plush')
   }
   if(/Olive knit/i.test(name))return upholstery('#687247','knit')
   if(/woven upholstery/i.test(name))return upholstery('#'+color,'linen')
   if(/Forest velvet/i.test(name))return upholstery('#'+color,'velvet')
   if(/leather/i.test(name))return miniatureMaterial('#'+color,'leather')
   if(/ceramic/i.test(name))return miniatureMaterial('#'+color,'ceramic')
   if(/^Paper$/i.test(name))return miniatureMaterial('#'+color,'paper')
   if(/linen/i.test(name))return upholstery(/cream/i.test(name)?'#e8dfcf':'#c6b395')
   if(/walnut/i.test(name))return miniatureMaterial('#'+color,'wood')
   if(/Cream stone/i.test(name))return miniatureMaterial('#'+color,'stone')
   return material
  }
  object.material=Array.isArray(object.material)?object.material.map(finish):finish(object.material)
 })
 return copy
}
