import BlenderPropGeometry from './BlenderPropGeometry.jsx'
import {createResourcePool} from './resourcePool'
import {fitImage,coverColor} from './bookAppearance'
import {useThree} from '@react-three/fiber'
import {spineSource} from './bookMetadata'
import React,{useEffect,useState,useMemo} from 'react'
import {TextureLoader,SRGBColorSpace,CanvasTexture,PlaneGeometry} from 'three'
import {normalizeCoverUrl} from './coverUrl'

const coverPools=new WeakMap()
function coverPool(gl){
 let pool=coverPools.get(gl)
 if(!pool){
  const loader=new TextureLoader().setCrossOrigin('anonymous')
  pool=createResourcePool(async src=>{
   const texture=await loader.loadAsync(src)
   texture.colorSpace=SRGBColorSpace
   texture.anisotropy=Math.min(8,gl.capabilities.getMaxAnisotropy())
   return texture
  },texture=>texture.dispose())
  coverPools.set(gl,pool)
 }
 return pool
}

export {CoverImage} from './CoverImage.jsx'

// Do not suspend the entire scene on an external image; preserve the book on failure.
export function BookCoverMesh({url,position=[0,0,0],rotation=[0,0,0],size=[.3,.4],onColor,binding=false}){
 const {gl}=useThree()
 const src=spineSource(url)||normalizeCoverUrl(url),[loaded,setLoaded]=useState(null)
 useEffect(()=>{
  if(!src)return
  let live=true
  const lease=coverPool(gl).acquire(src)
  lease.promise.then(t=>{
   if(!live)return
   setLoaded({src,texture:t})
   if(onColor){try{const canvas=document.createElement('canvas');canvas.width=32;canvas.height=32;const ctx=canvas.getContext('2d');ctx.drawImage(t.image,0,0,32,32);onColor(coverColor(ctx.getImageData(0,0,32,32).data))}catch{/* CORS: keep the book's chosen colour. */}}
  },()=>{if(live)setLoaded(null)})
  return ()=>{live=false;lease.release()}
 },[src,gl,onColor])
 if(!src||loaded?.src!==src)return null
 const faceSize=fitImage(loaded.texture.image.width,loaded.texture.image.height,size)
 if(binding)return <SpineFace texture={loaded.texture} size={faceSize} position={position} rotation={rotation}/>
 return <mesh userData={{noCameraCollision:true}} position={position} rotation={rotation}><BlenderPropGeometry kind="plane" args={faceSize}/><meshBasicMaterial map={loaded.texture} toneMapped={false} polygonOffset polygonOffsetFactor={-1}/></mesh>
}

// The spine bows a few millimetres away from the boards. Only the face bends,
// so the shelf footprint and the picking target stay fixed.
function SpineFace({texture,size:[w,h],position,rotation,horizontal=false}){
 const geometry=useMemo(()=>{
  const g=new PlaneGeometry(w,h,horizontal?1:12,horizontal?12:1)
  const vertices=g.attributes.position
  for(let i=0;i<vertices.count;i++){
   const x=2*(horizontal?vertices.getY(i)/h:vertices.getX(i)/w)
   vertices.setZ(i,.009*(1-x*x))
  }
  g.computeVertexNormals()
  return g
 },[w,h,horizontal])
 useEffect(()=>()=>geometry.dispose(),[geometry])
 return <mesh userData={{noCameraCollision:true}} position={position} rotation={rotation}>
  <primitive object={geometry} attach="geometry"/>
  <meshStandardMaterial map={texture} roughness={.74}/>
 </mesh>
}

export function SpineTitle({book,color,size,position,horizontal=false}){
 const [width,height]=size
 const texture=useMemo(()=>{
  const c=document.createElement('canvas')
  c.width=horizontal?512:Math.round(512*width/height)
  c.height=horizontal?Math.round(512*height/width):512
  const x=c.getContext('2d'),{width:w,height:h}=c
  x.fillStyle=color
  x.fillRect(0,0,w,h)
  x.fillStyle='rgba(20,10,5,.19)'
  x.fillRect(0,0,w,h)
  x.fillStyle='#d5b071'
  for(const offset of [21,27,483,489]){
   if(horizontal)x.fillRect(offset,7,2,h-14)
   else x.fillRect(6,offset,w-12,2)
  }
  x.fillStyle='#fff1ce'
  x.textAlign='center'
  x.textBaseline='middle'
  x.font='bold 38px serif'
  if(horizontal)x.fillText(book.title,w/2,h/2,w-90)
  else{
   const words=Array.from((book.title||'').trim())
   const chars=words.length>14?[...words.slice(0,13),'…']:words
   const step=Math.min(46,325/Math.max(1,chars.length))
   x.font='bold '+Math.floor(step*.91)+'px serif'
   chars.forEach((ch,i)=>x.fillText(ch,w/2,213+step*(i-(chars.length-1)/2),w-12))
   x.font='24px serif'
   x.fillText(book.author||'◆',w/2,432,w-15)
  }
  const texture=new CanvasTexture(c)
  texture.colorSpace=SRGBColorSpace
  return texture
 },[book.title,book.author,width,height,color,horizontal])
 useEffect(()=>()=>texture.dispose(),[texture])
 return <SpineFace texture={texture} size={size} position={position} horizontal={horizontal}/>
}
