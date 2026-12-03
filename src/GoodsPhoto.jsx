import React from 'react'
import {goodsAsset} from './goodsReferences.js'
export const GOODS_SHEET_SIZES={plush:[1280,1170],bookmarks:[1280,1280],charms:[1280,1280],'snow-series':[1280,853],'snow-objects':[1280,853],'ghost-slippers':[1280,853]}
// Nested SVG isolates an atlas cell from global img/max-height rules and keeps
// each product's real proportions inside a padded, fully visible frame.
export default function GoodsPhoto({name,reference}){
 const [sheet,x,y,cols=2,rows=2]=reference,[w,h]=GOODS_SHEET_SIZES[sheet],cw=w/cols,ch=h/rows,fit=Math.min(368/cw,348/ch),dw=cw*fit,dh=ch*fit
 return <svg className="goods-product-art" viewBox="0 0 400 380" role="img" aria-label={name+' 제품 디자인'}>
  <rect width="400" height="380" rx="12" fill="#f6efe3"/>
  <svg x={(400-dw)/2} y={(380-dh)/2} width={dw} height={dh} viewBox={`${x*cw} ${y*ch} ${cw} ${ch}`} preserveAspectRatio="xMidYMid meet" overflow="hidden">
   <image href={goodsAsset(sheet)} width={w} height={h}/>
  </svg>
 </svg>
}
