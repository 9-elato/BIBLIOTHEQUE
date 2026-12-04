import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Box3,Group,Vector3} from 'three'
import {BOOK_COCKTAILS,bookCocktail} from '../src/bookBarMenu.js'
import {createSeatDrinkPose,poseSeatDrinkCup,drinkSipContact,drinkGripPoint} from '../src/seatDrinkPose.js'
import {READING_SOFA_SEATS} from '../src/readingLoungeLayout.js'
import {bookBarCoaster} from '../src/bookBarRest.js'
import bounds from '../src/generated/bookbarBounds.json' with {type:'json'}
import {GAME_SPOTS} from '../src/miniGames.js'

for(const design of BOOK_COCKTAILS)test(`${design.id}: authored glass, lip contact, coaster and menu agree`,async()=>{
 const data=readFileSync(new URL('../public/'+design.model,import.meta.url))
 const {scene}=await new GLTFLoader().parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'')
 const box=new Box3().setFromObject(scene)
 assert.ok(Math.abs(box.min.y)<.01)
 assert.ok(box.max.y>=design.height&&box.max.y<design.height+.13)
 assert.ok(box.max.x-box.min.x<.4)
 const drink=bookCocktail(design),root=new Group(),cup=new Group();root.add(cup)
 const contact=new Vector3().fromArray(drinkSipContact(drink).point),scratch=createSeatDrinkPose()
 assert.ok(drinkGripPoint(drink)[1]<design.height)
 for(const seat of READING_SOFA_SEATS)for(const lean of [0,.12])for(const side of ['left','right']){
  root.position.set(seat.x,7.98,seat.z);root.rotation.set(-lean,seat.turn,0);root.updateMatrixWorld(true)
  const mouth=new Vector3(0,.82,.54),coaster=bookBarCoaster(seat.id)
  poseSeatDrinkCup(cup,root,mouth,drink,side,{sip:1,shelf:0},coaster,scratch);cup.updateWorldMatrix(true,false)
  assert.ok(contact.clone().applyMatrix4(cup.matrixWorld).distanceTo(mouth.clone().applyMatrix4(root.matrixWorld))<1e-6,'rim meets mouth for either hand and recline')
  poseSeatDrinkCup(cup,root,mouth,drink,side,{sip:0,shelf:1},coaster,scratch);cup.updateWorldMatrix(true,false)
  assert.ok(new Vector3().setFromMatrixPosition(cup.matrixWorld).distanceTo(new Vector3(coaster.x,coaster.y,coaster.z))<1e-6)
  assert.ok(new Vector3(0,1,0).transformDirection(cup.matrixWorld).distanceTo(new Vector3(0,1,0))<1e-6,'parked glass stays upright')
 }
 const png=readFileSync(new URL('../public/menu/cocktails/'+design.image,import.meta.url))
 assert.equal(png.readUInt32BE(16),512);assert.equal(png.readUInt32BE(20),512)
})

test('Blender props include service tools, mounted lights and a separated game tray',()=>{
 for(const name of ['Two piece shaker','Double jigger','Walnut muddler','Long twisted bar spoon','Strainer disc','Ceramic cup','Reading lantern base','Wall sconce bracket','Pendant canopy','Game card tray'])assert.ok(bounds.some(b=>b.name===name),name)
 const game=GAME_SPOTS.find(g=>g.id==='shelves'),tray=bounds.find(b=>b.name==='Game card tray')
 assert.ok(game.x>tray.rect[0]&&game.x<tray.rect[1]&&game.z>tray.rect[2]&&game.z<tray.rect[3])
 assert.ok(game.z< -5,'game no longer overlaps books on the kotatsu')
})
