import React,{useEffect,useLayoutEffect,useMemo,useRef} from 'react'
import {Color,DoubleSide,Object3D,PlaneGeometry,Float32BufferAttribute} from 'three'
import {meadowHeight} from './meadowLayout.js'
import {groundColor,hasSnowCover} from './seasonPalette.js'
import {natureMood} from './natureMood.js'
import {cafeX,cafeZ} from './cafeExpansion.js'
import {UPPER_BOUNDS} from './cafeUpperLayout.js'
import {SEA_LEVEL} from './seaWalk.js'

const smooth=x=>{const t=Math.max(0,Math.min(1,x));return t*t*(3-2*t)}
// The walkable meadow begins at z=32. Continue its western shoulder around
// the inlet and taper the far hills under the sea, below the coastal meshes.
export function flightTerrain(x,z){
 const west=-42-67*smooth((z-17)/25)-3*Math.sin(z*.14)
 const north=-35+2*Math.sin(x*.12)
 const terrain=meadowHeight(Math.max(-110,Math.min(110,x)),Math.max(32,z))
 const bank=smooth(Math.max((west-x)/14,(north-z)/12,(20-z)/12*(x< -38?1:0)))
 const distant=smooth(Math.max((Math.abs(x)-94)/48,(z-178)/48))
 const hills=distant*(5+4*Math.sin(x*.1)*Math.cos(z*.063)+3*Math.sin(x*.045+z*.09))
 const y=terrain*smooth((z-29)/5)+hills
 return (1-bank)*(y-.27)+bank*(SEA_LEVEL-.55)
}
function panorama(grass){
 const g=new PlaneGeometry(416,354,208,177)
 g.rotateX(-Math.PI/2);g.translate(0,0,93)
 const positions=g.attributes.position,colors=[],base=new Color(grass),stone=new Color('#898376')
 for(let i=0;i<positions.count;i++){
  const x=positions.getX(i),z=positions.getZ(i)
  // Keep the two real headlands, sea stairs and recessed garden open.
  const inlet=x<8&&x>-76&&z< -12
  const courtyard=x>4&&x<31&&z<29&&z> -9
  const y=inlet?SEA_LEVEL-.5:courtyard?-5.96:flightTerrain(x,z)
  positions.setY(i,y)
  const c=base.clone().lerp(stone,smooth((-y-.32)/3)).multiplyScalar(.89+.12*Math.sin(x*.182+z*.08))
  colors.push(c.r,c.g,c.b)
 }
 g.setAttribute('color',new Float32BufferAttribute(colors,3))
 g.computeVertexNormals()
 return g
}

// Fill the distant canopy without instantiating another forest of animated trees.
function Groves({mood,snow}){
 const canopy=useRef(),trunks=useRef()
 useLayoutEffect(()=>{
  const obj=new Object3D(),leaves=canopy.current,bark=trunks.current
  const random=n=>Math.abs(Math.sin(n*176.145)*853.1)%1
  let index=0
  for(let i=0;i<85;i++){
   const x=(i%2?1:-1)*(48+random(i+17)*60),z=43+random(i+91)*155
   for(let j=0;j<9;j++){
    const k=i*9+j,a=x+random(k)*18-9,b=z+random(k+3)*15-7.5
    if((a>-52&&a<53)||(a<0&&b<44))continue
    const y=Math.max(meadowHeight(a,b)-.18,flightTerrain(a,b)-.05),h=3.4+random(k+101)*5.6
    obj.position.set(a,y+h*.33,b);obj.scale.set(.18,h*.78,.18);obj.updateMatrix()
    bark.setMatrixAt(index,obj.matrix)
    obj.position.y=y+h*.75;obj.scale.set(h*.31,h*.53,h*.34);obj.updateMatrix()
    leaves.setMatrixAt(index,obj.matrix)
    leaves.setColorAt(index,new Color(snow?'#dde0d5':mood.near).lerp(new Color(mood.mid),random(k+30)))
    index++
   }
  }
  for(const mesh of [leaves,bark]){mesh.count=index;mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere()}
  leaves.instanceColor.needsUpdate=true
 },[mood,snow])
 return <>
  <instancedMesh ref={canopy} args={[null,null,765]}><icosahedronGeometry args={[1,0]}/><meshLambertMaterial/></instancedMesh>
  <instancedMesh ref={trunks} args={[null,null,765]}><cylinderGeometry args={[.68,1,.99,5]}/><meshLambertMaterial color="#594537"/></instancedMesh>
 </>
}

function WestWing(){
 const [left,,near,far]=UPPER_BOUNDS
 const x=(cafeX(left)+cafeX(-34))/2,z=(cafeZ(near)+cafeZ(far))/2
 const width=cafeX(-34)-cafeX(left),depth=cafeZ(far)-cafeZ(near)
 // Stone plinth and support piers below the cantilevered private rooms.
 return <group position={[x,0,z]}>
  <mesh position={[0,.85,0]}><boxGeometry args={[width,2.4,depth]}/><meshLambertMaterial color="#8c8375"/></mesh>
  {[-1,1].map(side=><group key={side} position={[side*(width/2-.52),0,0]}>
   {[-.47,-.23,0,.23,.47].map(t=><mesh key={t} position={[0,4.52,depth*t]}>
    <boxGeometry args={[.82,5.04,.82]}/><meshLambertMaterial color="#b6ad98"/>
   </mesh>)}
   <mesh position={[0,6.65,0]}><boxGeometry args={[1,.7,depth]}/><meshLambertMaterial color="#66554a"/></mesh>
  </group>)}
 </group>
}

export default function FlightLandscape({season,weather,time}){
 const grass=groundColor(season,weather)
 const geometry=useMemo(()=>panorama(grass),[grass])
 const mood=useMemo(()=>natureMood(time,weather,season),[time,weather,season])
 useEffect(()=>()=>geometry.dispose(),[geometry])
 return <group name="estate-flight-panorama" userData={{noCameraCollision:true}}>
  <mesh geometry={geometry}><meshLambertMaterial side={DoubleSide} vertexColors emissive={grass} emissiveIntensity={.1}/></mesh>
  <Groves mood={mood} snow={hasSnowCover(season,weather)}/>
  <WestWing/>
 </group>
}
