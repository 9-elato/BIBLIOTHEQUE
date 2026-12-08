import React,{useEffect,useState} from 'react'
import {TextureLoader,SRGBColorSpace} from 'three'
import {BookCoverMesh} from './BookCover.jsx'
import {collectionImage} from './goodsCollectionImages.js'
import {REFERENCE_GOODS,goodsAsset} from './goodsReferences.js'
import {posterSource} from './cafePoster.js'
import {fitImage} from './bookAppearance.js'
export default function CafeGoodsThumbnail({item,position=[0,0,0],size=[1,1]}){
 const name=item.artName||item.name,photo=collectionImage(name),ref=REFERENCE_GOODS[name],url=photo|| (ref?goodsAsset(ref[0]):''),[loaded,setLoaded]=useState(null)
 useEffect(()=>{
  if(item.image||!url)return
  let live=true,texture
  new TextureLoader().load(url,t=>{texture=t;if(!live){t.dispose();return}t.colorSpace=SRGBColorSpace;const columns=photo?1:ref[3]||2,rows=photo?1:ref[4]||2;if(!photo){t.repeat.set(1/columns,1/rows);t.offset.set(ref[1]/columns,1-(ref[2]+1)/rows)}setLoaded({url,texture:t,width:t.image.width/columns,height:t.image.height/rows})},undefined,()=>{})
  return()=>{live=false;texture?.dispose()}
 },[item.image,url,photo,ref])
 if(posterSource(item.image))return <BookCoverMesh url={posterSource(item.image)} position={position} size={size}/>
 if(loaded?.url===url&&url)return <mesh position={position}><planeGeometry args={fitImage(loaded.width,loaded.height,size)}/><meshBasicMaterial map={loaded.texture} toneMapped={false}/></mesh>
 return <group position={position}><mesh><boxGeometry args={[size[0]*.5,size[1]*.65,.025]}/><meshStandardMaterial color="#718372"/></mesh><mesh position={[-size[0]*.19,0,.017]}><boxGeometry args={[.02,size[1]*.6,.012]}/><meshStandardMaterial color="#c1b691"/></mesh></group>
}
