import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {createWinterPlay,advanceWinter,snowFlight,winterHands,winterHandTarget,TREE_STOP} from '../src/winterPlay.js'
import {interactionAt} from '../src/interactions.js'
import {walkHeight} from '../src/navigation.js'
import {heldProps} from '../src/avatarActionState.js'
import {findClickPath} from '../src/clickNavigation.js'
import {STATION} from '../src/transportLayout.js'

function game(){
 const play=createWinterPlay(),world={end:43.1,season:'winter',weather:'sunny',entranceOpen:true,gateReady:true}
 const player={x:0,z:23,level:0,yaw:0,bodyYaw:0,character:'jindo'}
 const tick=(cmd,frames=1,blanket=true)=>{
  if(cmd)play.request(cmd)
  let pose
  for(let i=0;i<frames;i++){
   world.snowman=play.man
   pose=advanceWinter(play,player,world,1/30,(x,z)=>walkHeight(x,z,0,world)===0,blanket)
  }
  return pose
 }
 return {play,world,player,tick}
}
test('snow is local to the garden and leaves doors, benches, station and other seasons usable',()=>{
 const {world,player}=game()
 const action=p=>interactionAt({...player,...p},{world})?.type
 assert.equal(action({}),'winter')
 assert.equal(action({x:5.6,z:23.75}),'seat')
 assert.equal(action(STATION.boarding),'transport')
 assert.equal(action({z:14.6}),'door')
 assert.notEqual(action({level:7.2}),'winter')
 world.season='summer';assert.notEqual(action({}),'winter')
 world.weather='snow';assert.equal(action({}),'winter')
})
test('rolling uses real travel, respects obstacles and gives the finished snowman a footprint',()=>{
 const {world,play,player,tick}=game()
 tick('toggle');tick('roll',40)
 assert.equal(play.ball.distance,0)
 tick('build');assert.equal(play.man,null)
 for(let i=0;i<31;i++){player.z-=.1;tick()}
 assert.equal(play.snapshot().progress,100)
 const point={x:play.ball.x,z:play.ball.z}
 tick('build',40)
 assert.equal(play.man.age,1)
 assert.equal(walkHeight(point.x,point.z,0,world),null)
 assert.equal(walkHeight(player.x,player.z,0,world),0)
 tick('close');tick('toggle')
 assert.equal(play.snapshot().man,true)
 tick('clear',2);assert.equal(walkHeight(point.x,point.z,0,world),0)
 Object.assign(player,{x:5.6,z:20.8})
 tick('roll');assert.equal(play.ball.clear,false)
 tick('cancel');assert.equal(play.ball,null)
})
test('snow melts when the cover disappears even with the controls closed',()=>{
 const {world,play,player,tick}=game()
 tick('toggle');tick('roll')
 for(let i=0;i<18;i++){player.z-=.18;tick()}
 tick('build',32);tick('close')
 assert.ok(play.man&&play.snapshot().man)
 world.season='spring';tick()
 assert.equal(play.man,null)
 assert.equal(play.snapshot().man,false)
 assert.equal(play.snapshot().open,false)
})
test('packing, aiming, release and the powder burst use one throw and return the hands',()=>{
 const {play,player,tick}=game()
 tick('toggle');tick('pack');tick('throw')
 assert.equal(play.flight,null)
 const a=tick(null,24)
 assert.equal(a.kind,'ready')
 assert.equal(heldProps({winter:a},{id:'saved'},null).book,false)
 player.bodyYaw=-Math.PI/2
 const release=tick('throw',9),f=play.flight
 assert.equal(winterHands(release).held,false)
 const point=u=>snowFlight({...f,t:f.duration*u})
 assert.ok(point(.4).y>point(0).y&&point(1).x>point(0).x&&point(1).y<.12)
 assert.ok(point(1.1).burst>0)
 tick(null,60);assert.equal(play.flight,null)
 assert.equal(heldProps({},true,null).book,true)
})
test('walk to the existing snowy fir and independently hang or take down decorations',()=>{
 const {play,world,player,tick}=game()
 let goal
 play.walk=p=>{goal=p}
 tick('toggle');tick('walk')
 assert.deepEqual(goal,TREE_STOP)
 assert.ok(findClickPath(player,goal,world)?.length)
 Object.assign(player,goal)
 assert.equal(interactionAt(player,{world}).label,'트리 꾸미기')
 tick('toggle')
 for(const key of ['lights','baubles','star'])tick(key)
 assert.equal(play.decor,7)
 tick('lights');assert.equal(play.decor,5)
 tick('close');assert.equal(play.decor,5)
 assert.equal(createWinterPlay().decor,0)
 world.season='summer';tick('toggle')
 assert.equal(play.open,false)
})
test('a seated snack peels, lifts a piece to the mouth twice, ends and cancels on standing',()=>{
 const {play,player,tick}=game()
 tick('orange');assert.equal(play.action,null)
 player.seated={seat:{id:'garden-1'},phase:'seated'}
 const peel=tick('orange',22)
 assert.ok(winterHands(peel).peel<1)
 const mouth=new Vector3(0,.85,.5)
 for(const elapsed of [2.29,3.69]){
  while(play.action.t<elapsed)tick()
  const h=winterHands(play.action)
  assert.ok(h.peel===1&&h.lift>.99)
  assert.ok(winterHandTarget(new Vector3(),play.action,h,-1,mouth).distanceTo(mouth)<.01)
 }
 tick(null,46);assert.equal(play.action,null)
 tick('orange');player.seated.phase='leaving';tick()
 assert.equal(play.action,null)
})
