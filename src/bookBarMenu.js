import designs from './bookCocktailDesigns.json' with {type:'json'}
export const BOOK_COCKTAILS=designs.map(item=>({...item,image:item.id+'.png',model:'models/cocktails/'+item.id+'.glb'}))
export const cocktailDesign=drink=>BOOK_COCKTAILS.find(item=>item.id===drink?.cocktailId)
export function bookCocktail(item,zeroProof=false){return {name:item.name,description:item.description,color:item.color,cocktailId:item.id,vessel:'glass',temperature:'iced',coldOnly:true,straw:false,zeroProof}}
