import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import {BOOT_TASKS,bootProgress,storedJourney,chooseJourney} from '../src/journeyState.js'
import {CHARACTER_PROFILES} from '../src/avatarCharacters.js'
import {transportFor} from '../src/transportLayout.js'

const memory=initial=>{const data=new Map(Object.entries(initial));return {data,getItem:key=>data.get(key)??null,setItem:(key,value)=>data.set(key,value)}}
test('fresh visitors cannot continue an invented default character',()=>{
 assert.equal(storedJourney(memory({})),null)
 assert.equal(storedJourney(memory({'mll-character':'retired-id'})),null)
})
test('new journey preserves all records and persists every approved avatar',()=>{
 const original={'mll-movie-journal-v1':'[{"title":"Amelie"}]','mll-private-book-notes-v1':'private','virtual-library-v1':'books'}
 const storage=memory(original)
 for(const p of CHARACTER_PROFILES){chooseJourney(storage,p.id);assert.equal(storedJourney(storage),p.id);for(const [key,value] of Object.entries(original))assert.equal(storage.getItem(key),value)}
 const before=[...storage.data]
 assert.throws(()=>chooseJourney(storage,'imaginary'))
 assert.deepEqual([...storage.data],before)
})
test('progress counts completed real tasks once; unknown tasks never advance it',()=>{
 assert.equal(bootProgress([]),0)
 assert.equal(bootProgress(['engine','engine','unknown']),20)
 assert.equal(bootProgress(BOOT_TASKS.map(t=>t.id)),100)
 assert.equal(bootProgress(['engine','manor','presentation','records']),80)
})
test('selection reuses eight deployed models, portraits and shared transport assignments',()=>{
 assert.equal(CHARACTER_PROFILES.length,8)
 for(const p of CHARACTER_PROFILES){assert.ok(existsSync('public/'+p.model));assert.ok(existsSync(`public/characters/${p.id}.png`));assert.equal(transportFor(p.id),{ghost:'hover',fox:'bicycle',rabbit:'motorcycle',dog:'skateboard'}[p.family])}
})
test('entry keeps shared-link routing and waits for rendered world before exposing controls',()=>{
 const shell=readFileSync('src/GameLaunch.jsx','utf8'),app=readFileSync('src/main.jsx','utf8'),entry=readFileSync('src/entry.jsx','utf8')
 assert.match(entry,/AccountSync db=\{db\} renderPending/)
 assert.match(shell,/inert=\{stage!=='playing'/)
 assert.match(app,/recordMenuOpen\|\|launchBlocked\|\|cameraMenuOpen/)
 assert.match(app,/has\('share'\)\?'settings'/)
 assert.match(app,/onWorldReady=\{onWorldReady\}/)
 assert.doesNotMatch(shell,/setInterval|Math\.random/)
 for(const aspect of ['landscape','portrait'])assert.ok(existsSync('public/images/manoir-matin-'+aspect+'.webp'))
})
