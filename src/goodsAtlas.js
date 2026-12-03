export const GOODS_SHEET_SIZES={plush:[1280,1170],bookmarks:[1280,1280],charms:[1280,1280],'snow-series':[1280,853],'snow-objects':[1280,853],'ghost-slippers':[1280,853]}
// The source photos use unequal row heights. Equal thirds cut off key rings
// and include the next product above/below the intended magnet.
const ROW_EDGES={'snow-series':[0,283,535,853],'snow-objects':[0,269,526,853]}
export function goodsPhotoRegion(reference){
 const [sheet,x,y,cols=2,rows=2]=reference,[w,h]=GOODS_SHEET_SIZES[sheet],edges=ROW_EDGES[sheet]
 const left=x*w/cols,top=edges?edges[y]:y*h/rows,width=w/cols,height=edges?edges[y+1]-top:h/rows
 return {sheet,w,h,left,top,width,height}
}
