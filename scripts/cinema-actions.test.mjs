import test from 'node:test'
import assert from 'node:assert/strict'
import {applyCinemaAction,advanceCinemaSnack,cinemaSnackMotion,returnCinemaSnack,CINEMA_SNACK_DURATION,positionCinemaCup,CINEMA_STRAW_TIP} from '../src/cinemaActions.js'
import {Vector3} from 'three'
import {BOOK_COCKTAILS,bookCocktail} from '../src/bookBarMenu.js'
import {SEATS,startSitting,startStanding,advanceSeating} from '../src/seating.js'
const world={end:45,gateReady:true,entranceOpen:true}
test('cinema actions require settled seating, selected snacks and prevent overlapping gestures',()=>{
 const s={seat:{recliner:true},phase:'entering'}
 assert.equal(applyCinemaAction(s,'popcorn',{popcorn:true}),false)
 s.phase='seated'
 assert.equal(applyCinemaAction(s,'popcorn',{}),false)
 assert.equal(applyCinemaAction(s,'popcorn',{popcorn:true}),true)
 assert.equal(applyCinemaAction(s,'cola',{cola:true}),false)
 assert.equal(applyCinemaAction(s,'recline',{}),false)
 let snack=s.snack;for(let i=0;i<70;i++)snack=advanceCinemaSnack(snack,.1)
 assert.equal(snack,null)
 assert.equal(applyCinemaAction({seat:{},phase:'seated'},'recline',{}),false)
})

test('popcorn completes three separate mouth visits before returning to rest',()=>{
 let visits=0,wasUp=false
 for(let t=0;t<CINEMA_SNACK_DURATION.popcorn;t+=.01){
  const p=cinemaSnackMotion({kind:'popcorn',elapsed:t}),up=p.lift>.99
  if(up&&!wasUp)visits++;wasUp=up
  assert.ok(p.lift>=0&&p.lift<=1);assert.ok(p.bite>=1&&p.bite<=3)
 }
 assert.equal(visits,3)
 const end=cinemaSnackMotion({kind:'popcorn',elapsed:6.599});assert.ok(end.reach<.001&&end.lift<.001)
})

test('standing interruption lowers the cup before releasing its grip',()=>{
 const original={kind:'cola',elapsed:1.8},returning=returnCinemaSnack(original)
 assert.equal(cinemaSnackMotion(returning).lift,cinemaSnackMotion(original).lift)
 const halfway=cinemaSnackMotion({...returning,returnElapsed:.20});assert.equal(halfway.reach,1);assert.ok(halfway.lift<1)
 const down=cinemaSnackMotion({...returning,returnElapsed:.31});assert.equal(down.lift,0);assert.ok(down.reach>.9)
 let state=returning;for(let i=0;i<5;i++)state=advanceCinemaSnack(state,.1)
 assert.equal(state,null)
 assert.equal(applyCinemaAction({seat:{recliner:true},phase:'seated',posture:'reclined',recline:.1},'cola',{cola:true}),false)
})

test('upright cola straw meets the mouth while its glass stays in front of the body',()=>{
 for(const mouth of [new Vector3(0,.73,.58),new Vector3(0,.82,.527),new Vector3(0,.82,.55)]){
  const cup=positionCinemaCup(new Vector3(),mouth,1)
  assert.ok(cup.clone().add(new Vector3(...CINEMA_STRAW_TIP)).distanceTo(mouth)<1e-9)
  assert.ok(cup.z-.105>mouth.z+.10)
  assert.ok(cup.y+.38<mouth.y)
 }
})

test('book bar offers six distinct literary drinks with retained color and alcohol-free options',()=>{
 assert.equal(new Set(BOOK_COCKTAILS.map(i=>i.name)).size,6)
 for(const item of BOOK_COCKTAILS){const a=bookCocktail(item),b=bookCocktail(item,true);assert.equal(a.vessel,'glass');assert.equal(a.color,item.color);assert.equal(a.zeroProof,false);assert.equal(b.zeroProof,true);assert.equal(a.straw,false)}
})
test('all recliners tilt smoothly, toggle upright and allow safe standing',()=>{
 for(const seat of SEATS.filter(s=>s.recliner)){
 let s=startSitting({...seat.entry,level:seat.level,yaw:0},seat,world)
 for(let i=0;i<100;i++)s=advanceSeating(s,.05,world).seating
 assert.equal(s.phase,'seated');assert.equal(s.recline,0)
 assert.equal(applyCinemaAction(s,'recline',{}),true)
 for(let i=0;i<60;i++)s=advanceSeating(s,.05,world).seating
 assert.ok(s.recline>.41&&s.recline<=.42)
 applyCinemaAction(s,'recline',{});for(let i=0;i<60;i++)s=advanceSeating(s,.05,world).seating
 assert.ok(s.recline<.001)
 s=startStanding(s,world);for(let i=0;i<100&&s;i++)s=advanceSeating(s,.05,world).seating
 assert.equal(s,null)
 }
})
