import React from 'react'
import {goodsAsset} from './goodsReferences.js'
import {goodsPhotoRegion} from './goodsAtlas.js'
export {GOODS_SHEET_SIZES} from './goodsAtlas.js'
// Nested SVG isolates an atlas cell from global img/max-height rules and keeps
// each product's real proportions inside a padded, fully visible frame.
export default function GoodsPhoto({name,reference}){
 const {sheet,w,h,left,top,width:cw,height:ch}=goodsPhotoRegion(reference),fit=Math.min(368/cw,348/ch),dw=cw*fit,dh=ch*fit
 return <svg className="goods-product-art" viewBox="0 0 400 380" role="img" aria-label={name+' 제품 디자인'}>
  <rect width="400" height="380" rx="12" fill="#f6efe3"/>
  <svg x={(400-dw)/2} y={(380-dh)/2} width={dw} height={dh} viewBox={`${left} ${top} ${cw} ${ch}`} preserveAspectRatio="xMidYMid meet" overflow="hidden">
   <image href={goodsAsset(sheet)} width={w} height={h}/>
  </svg>
 </svg>
}
