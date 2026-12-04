// Coordinates inside CafeCinema's compressed-depth group. One footprint per cabinet.
export const LOBBY_FIXTURES=[
 {id:'popcorn',x:-27,z:16.7,width:2,depth:1.4},
 {id:'grill',x:-24.5,z:16.7,width:2,depth:1.4},
 {id:'supplies',x:-19.5,z:16.5,width:4,depth:1},
 {id:'slippers',x:-32.65,z:18.4,width:1.7,depth:1.4},
]
export const lobbyFixtureRect=f=>[f.x-f.width/2,f.x+f.width/2,f.z-f.depth/2,f.z+f.depth/2]
