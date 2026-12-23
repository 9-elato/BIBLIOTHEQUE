import test from 'node:test'
import assert from 'node:assert/strict'
import {REALMS,SKY_LEVEL,MANOR_STOPS,ISLANDS,PLANETS,stopById,dreamFloor} from '../src/dream/atlas.js'
import {DREAM_KEY,TREASURES,brightNight,normalizeDream,destinations,crossing,dreamClimate,loadDream,saveDream,dreamSnapshot} from '../src/dream/discoveries.js'
import {ROOM_SPOTS} from '../src/layout.js'
import {walkHeight,movePlayer} from '../src/navigation.js'
import {findClickPath} from '../src/clickNavigation.js'
import {interactionAt} from '../src/interactions.js'
import {SEATS} from '../src/seating.js'
const world={end:46,entranceOpen:true}
const known=normalizeDream({found:Object.keys(TREASURES),visited:Object.keys(REALMS),bridge:true,shelf:true})
function checkPath(start,goal,w,id){
 assert.equal(walkHeight(goal.x,goal.z,goal.level,w),goal.level,id+' floor')
 const path=findClickPath(start,goal,w)
 assert.ok(path,id+' path')
 for(const q of path){
  const next=movePlayer(start,q.x-start.x,q.z-start.z,w)
  assert.ok(Math.hypot(next.x-q.x,next.z-q.z)<.02,id+' walk')
  start=next
 }
 return start
}
for(const [realm,m] of Object.entries({manor:{stops:MANOR_STOPS,seats:SEATS.filter(p=>/^(attic-|roof-|terrace-)/.test(p.id))},...REALMS})){
 test(realm+' · reachable interactions, seats and safe portal landings',()=>{
  const key=realm==='manor'?null:realm,w={...world,realm:key}
  const errors=[]
  for(const p of [...m.stops,...(m.seats||[])]){
   const [x,z]=key?m.spawn:p.level===7.8?ROOM_SPOTS.roofrest:ROOM_SPOTS.attic
   const start={x,z,level:p.level},goal={...p.at||p.entry,level:p.level}
   try{
    const end=checkPath(start,goal,w,p.id)
    const action=interactionAt(end,{world:w},true)
    assert.equal(p.at?action?.station:action?.seat?.id,p.id,p.id+' action '+action?.label)
    for(const to of destinations(key,p.id,'tower',known)){
     const t=crossing(key,p.id,to,'tower',known)
     const [a,b,h]=t.spot
     assert.equal(walkHeight(a,b,h,{...world,realm:t.realm}),h,p.id+' landing '+to)
    }
   }catch(e){errors.push(e.message.split('\n')[0])}
  }
  assert.deepEqual(errors,[])
 })
}
test('the daybed, roof telescope and ivy door connect on foot via the original landing',()=>{
 const [x,z,level]=ROOM_SPOTS.atticbed,bed={x,z,level}
 const scope=stopById(null,'roofScope'),door=stopById(null,'ivyDoor')
 const roof=checkPath(bed,{...scope.at,level:scope.level},world,'bed to garden')
 const end=checkPath(roof,{...door.at,level:door.level},world,'telescope to door')
 assert.equal(interactionAt(end,{world}).station,'ivyDoor')
 checkPath(end,bed,world,'garden to bed')
})
test('clear night, castle, tower journal, bridges and return by the same book',()=>{
 assert.equal(brightNight('night','sunny'),true)
 assert.equal(brightNight('night','snow'),false)
 assert.equal(brightNight('morning','sunny'),false)
 const s=normalizeDream({found:['star']})
 const go=(realm,id,to,origin)=>crossing(realm,id,to,origin,s)
 assert.equal(go(null,'ivyDoor','tower'),null)
 s.found.push('castle')
 assert.equal(go(null,'ivyDoor','tower').realm,'tower')
 assert.equal(go('tower','up','lab').realm,'lab')
 assert.equal(go('lab','up','summit').realm,'summit')
 assert.equal(go('summit','skyDoor','bridge'),null)
 s.found.push('journal')
 assert.equal(go('summit','skyDoor','bridge').realm,'bridge')
 assert.equal(go(null,'starDoor','clouds'),null)
 s.bridge=true
 assert.equal(go(null,'starDoor','clouds').realm,'clouds')
 assert.equal(go('bridge','end','castle').realm,'castle')
 for(const [i,k] of ISLANDS.entries())assert.equal(go(k,'cross',ISLANDS[i+1]||'valley').realm,ISLANDS[i+1]||'valley')
 assert.equal(go('castle','waystone','rock'),null)
 for(const [k,id] of [['lens','skyBook'],['tower','starbook']]){
  const a=go(k,id,'cosmos')
  for(const planet of PLANETS){
   const b=go('cosmos','planetMap',planet,a.origin)
   const c=go(planet,'library','cosmos',b.origin)
   const d=go('cosmos','return',k,c.origin)
   assert.equal(d.realm,k)
   assert.deepEqual(d.spot.slice(0,2),Object.values(stopById(k,id).at))
  }
 }
 assert.equal(walkHeight(-1.51,-6,SKY_LEVEL,{realm:'bridge'}),null)
 assert.equal(crossing(null,'ivyDoor','tower',null,normalizeDream({orb:true})).realm,'tower')
})
test('personal records round-trip, validate collectibles and keep weather overrides separate',()=>{
 const data=new Map(),storage={setItem:(k,v)=>data.set(k,v),getItem:k=>data.get(k)}
 loadDream(storage)
 assert.ok(saveDream({...known,display:[...known.found,'x'],note:'서쪽의 별',climate:{cosmic:{time:'night'},fantasy:{weather:'snow'}}},storage))
 assert.ok(data.has(DREAM_KEY))
 loadDream(storage)
 assert.equal(dreamSnapshot().note,'서쪽의 별')
 assert.equal(dreamSnapshot().display.length,6)
 assert.deepEqual(dreamClimate('tower','morning','sunny'),{time:'morning',weather:'snow'})
 assert.deepEqual(dreamClimate('cosmos','noon','rain'),{time:'night',weather:'rain'})
 assert.deepEqual(dreamClimate('dome','noon','rain'),{time:'noon',weather:'rain'})
 assert.deepEqual(normalizeDream({visited:['__proto__'],found:['fake','star','star']}).found,['star'])
})
test('the three novel destinations preserve discovery slots and arrive clear of the return portal',()=>{
 const saved=normalizeDream({visited:['luna','rings','storm'],found:['moon','ice','opal']})
 const titles=['마션 · 화성','아르테미스 · 달','프로젝트 헤일메리 · 에리드']
 for(const [i,id] of PLANETS.entries()){
  assert.equal(REALMS[id].name,titles[i])
  assert.ok(saved.visited.includes(id))
  const sample=stopById(id,'sample')
  assert.ok(saved.found.includes(sample.token))
  const door=stopById(id,'library'),arrival=crossing('cosmos','planetMap',id,'tower',saved)
  assert.ok(Math.abs(arrival.spot[0]-door.x)>2)
  assert.equal(arrival.spot[2],SKY_LEVEL)
 }
})

test('the existing harmony keepsake belongs to Rocky and remains reachable',()=>{
 const saved=normalizeDream({visited:['storm'],found:['harmony']})
 assert.deepEqual(saved.found,['harmony'])
 assert.equal(TREASURES.harmony[0],'로키의 인사')
 const echo=stopById('storm','echo')
 assert.ok(echo.name.includes('로키'))
 assert.equal(dreamFloor('storm',echo.x,echo.z,echo.level),null)
 assert.equal(dreamFloor('storm',echo.at.x,echo.at.z,echo.level),echo.level)
})
