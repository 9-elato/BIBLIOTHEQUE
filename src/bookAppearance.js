export function bookDimensions(pages){
 const n=Number(pages),count=Number.isFinite(n)&&n>0?n:300
 return {thickness:Math.min(.29,Math.max(.075,.055+count*.00029)),height:.54,depth:.37}
}
// Same thickness curve and 300-page fallback as the physical book.
export const bookSpinePixels=pages=>Math.round(24+(bookDimensions(pages).thickness-.075)/.215*38)
export function fitImage(width,height,box){
 const ratio=Math.min(box[0]/width,box[1]/height)
 return [width*ratio,height*ratio]
}
// Dominant opaque colour rather than an average muddied by white lettering.
export function coverColor(pixels,fallback='#795440'){
 const bins=new Map()
 for(let i=0;i<pixels.length;i+=4){const [r,g,b,a]=pixels.slice(i,i+4);if(a<128)continue
  const key=[r,g,b].map(v=>Math.floor(v/32)).join(',');const bin=bins.get(key)||[0,0,0,0];bin[0]+=r;bin[1]+=g;bin[2]+=b;bin[3]++;bins.set(key,bin)
 }
 const best=[...bins.values()].sort((a,b)=>b[3]-a[3])[0]
 return best?'#'+best.slice(0,3).map(v=>Math.round(v/best[3]).toString(16).padStart(2,'0')).join(''):fallback
}

// Slightly different trim sizes remain stable when a book changes shelves.
export function bookHeight(book){
 const name=String(book.title||book.id||'')
 let seed=0
 for(const ch of name)seed=(seed*31+ch.codePointAt(0))%113
 // A 0.65 shelf pitch with 0.11 boards leaves 0.54 for the binding and paper.
 return .47+seed*.00058
}

// Real and decorative volumes share a single row layout, including the gap of a book in hand.
export function shelfRow(books,row){
 let edge=-1.18
 return Array.from({length:6},(_,col)=>{
  const index=row*6+col,book=books[index]
  const thickness=book?bookDimensions(book.pages).thickness:.23
  const x=edge+thickness/2
  edge+=thickness+.006
  return {book,x,thickness,index}
 })
}
