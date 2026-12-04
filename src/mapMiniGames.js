import {GAME_SPOTS,LOUNGE_GAME} from './miniGames.js'
import {floorName} from './navigation.js'
import {zoneAt} from './layout.js'
import {roomFurniture,furniturePoint} from './mapFurniture.js'

// Use the playable props' world positions and the same projection as their tables.
export function mapMiniGames(plan,stackLayout){
 return [LOUNGE_GAME,...GAME_SPOTS].flatMap(game=>{
  const roomName=floorName(game.x,game.z,game.level)||zoneAt(game.x,game.z,stackLayout?.end)
  const room=plan.rooms.find(r=>r.label&&r.name===roomName)
  const source=room&&roomFurniture(room,stackLayout)
  return source?[{...game,roomName,point:furniturePoint(room,source,game.x,game.z)}]:[]
 })
}
