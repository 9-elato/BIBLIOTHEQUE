import test from 'node:test'
import assert from 'node:assert/strict'
import {movieDetails,movieRatingLabel} from '../src/movieDetails.js'
import {saveMovie,readMovieJournal,MOVIE_JOURNAL_KEY} from '../src/movieJournal.js'
import {catalogSnapshot} from '../src/shareCatalog.js'
import {updateSharedRecord} from '../src/sharedRecordEdit.js'
import {recordSnapshot,setRecordAccount} from '../src/recordStorage.js'
import {mergeRecords} from '../src/recordMerge.js'
import {TIME_CHOICES,solarProfile,sceneLighting} from '../src/natureMood.js'

test('movie ratings distinguish half stars and unrated records',()=>{
 assert.equal(movieRatingLabel(1.5),'★☆ (1.5점)')
 assert.equal(movieRatingLabel(.5),'☆ (0.5점)')
 assert.equal(movieRatingLabel(5),'★★★★★ (5점)')
 assert.equal(movieRatingLabel(0),'미평가')
})
test('extended movie journals survive edits, account snapshots and merging without exposing private details',()=>{
 const storage=new Map();globalThis.localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)};globalThis.window={dispatchEvent(){}}
 setRecordAccount('')
 const input={title:'Film',rating:1.5,format:'scene',poster:'data:image/jpeg;base64,AAAA',summary:'private summary',quote:'private quote',scene:'private scene',question:'private question',revisit:'private revisit',mood:'private mood',tags:'private tags',notes:'private notes'}
 const movie=saveMovie(input),base=recordSnapshot()
 saveMovie({id:movie.id,title:'Updated',rating:2,notes:'updated'})
 const edited=readMovieJournal()[movie.id]
 assert.equal(edited.poster,input.poster);assert.equal(edited.scene,input.scene)
 const merged=mergeRecords(base,recordSnapshot(),base)
 assert.equal(JSON.parse(merged[MOVIE_JOURNAL_KEY])[movie.id].quote,input.quote)
 const shared=catalogSnapshot([],readMovieJournal())
 assert.ok(!JSON.stringify(shared.publicData).includes('private'))
 assert.equal(shared.privateData.films[0].poster,input.poster)
 const update=updateSharedRecord(shared.publicData,shared.privateData,'films',movie.id,{rating:2.5},movieDetails({...edited,question:'changed'}))
 assert.equal(update.notes.films[0].question,'changed')
 assert.equal(update.notes.films[0].notes,'updated')
 assert.throws(()=>saveMovie({title:'Bad',rating:1.3}))
 assert.equal(movieDetails({poster:'javascript:alert(1)'}).poster,'')
 assert.equal(movieDetails({poster:'data:image/svg+xml;base64,AAAA'}).poster,'')
 assert.equal(movieDetails({format:'legacy'}).format,'free')
})
test('four selectable times retain distinct sunlight and readable interiors in every weather',()=>{
 assert.deepEqual(TIME_CHOICES.map(([id])=>id),['morning','noon','evening','night'])
 const profiles=TIME_CHOICES.map(([id])=>solarProfile(id))
 assert.ok(profiles[0].direction[0]>0&&profiles[2].direction[0]<0)
 assert.ok(profiles[1].direction[1]>profiles[0].direction[1])
 for(const [time] of TIME_CHOICES)for(const weather of ['sunny','cloudy','rain','fog','snow']){
  const light=sceneLighting({time,weather,cozy:true})
  assert.ok(light.ambient>=.46&&light.hemisphere>=.72)
 }
})
