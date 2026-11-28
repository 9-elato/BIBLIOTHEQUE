import test from 'node:test'
import assert from 'node:assert/strict'
import {GYUL_DECK,isHap,hapKey,allHaps,gyulRound,submitHap,declareGyul,duelDeck,duelStep} from '../src/geniusGames.js'
test('all 27 cards and 117 possible valid triples obey each attribute independently',()=>{
 assert.equal(new Set(GYUL_DECK.map(c=>c.id)).size,27);assert.equal(allHaps(GYUL_DECK).length,117)
 assert.ok(isHap([0,13,26].map(i=>GYUL_DECK[i])))
 assert.equal(isHap([0,0,0].map(i=>GYUL_DECK[i])),false)
 assert.equal(isHap([0,1,3].map(i=>GYUL_DECK[i])),false)
})
test('gyul scoring rejects duplicates and premature declarations and freezes a finished board',()=>{
 let s={...gyulRound(()=>.3),cards:GYUL_DECK.slice(0,9)}
 s=declareGyul(s);assert.equal(s.score,-1);assert.equal(s.done,false)
 const answers=allHaps(s.cards);for(const key of answers)s=submitHap(s,key.split('-').map(Number))
 assert.equal(s.score,answers.length-1)
 const duplicate=submitHap(s,answers[0].split('-').map(Number));assert.equal(duplicate.score,s.score-1);assert.equal(duplicate.found.length,s.found.length)
 s=declareGyul(s);assert.equal(s.score,answers.length+2);assert.ok(s.done);assert.equal(declareGyul(s),s)
 assert.equal(hapKey([3,1,2]),hapKey([2,3,1]))
})
test('rounds have nine distinct cards and black-white cannot reuse spent tiles or change committed order',()=>{
 for(let i=0;i<40;i++)assert.equal(new Set(gyulRound().cards.map(c=>c.id)).size,9)
 const order=duelDeck(()=>.42);let s={hand:[0,1,2,3,4,5,6,7,8],order,round:0,wins:0,losses:0,history:[]}
 s=duelStep(s,0);assert.equal(duelStep(s,0),s)
 for(let n=1;n<9;n++)s=duelStep(s,n)
 assert.equal(s.round,9);assert.equal(s.hand.length,0);assert.equal(s.order,order);assert.equal(duelStep(s,1),s);assert.equal(new Set(s.history.map(h=>h.other)).size,9)
})
