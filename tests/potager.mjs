import assert from 'node:assert/strict'
import game from '../docs/jardin/potager.js'
let time=new Date(2026,11,26,10).getTime(),s=game.fresh(time)
function act(type,i,j,extra={}){
  const a={rev:s.rev,type,i,j,...extra}
  s=game.apply(s,a,time)
  s=JSON.parse(JSON.stringify(s))
  assert.throws(()=>game.apply(s,a,time))
}
assert.throws(()=>act('cook',0,0,{answer:game.recipes[0][3]}))
for(let i=0;i<6;i++){
  act('sow',i%2,i)
  assert.throws(()=>act('pick',i%2))
  if(!i)act('practice',0,0,{answer:0,reward:'grow'})
  else time+=game.minutes[i]*60000
  act('tick')
  time-=2000
  act('pick',i%2)
  assert.throws(()=>act('pick',i%2))
  time+=2000
}
for(let i=0;i<8;i++){
  const [,ingredients,,answer,wrong]=game.recipes[i]
  for(const k of ingredients)if(!s.stock[k])act('practice',k,null,{answer:k})
  assert.throws(()=>act('cook',i,null,{answer:wrong}))
  act('cook',i,null,{answer})
  assert.throws(()=>act('cook',i,null,{answer}))
  act(i<2?'sell':'give',i)
  assert.throws(()=>act('sell',i))
}
assert.ok(s.book.every(Boolean))
assert.equal(s.coins,10)
act('pot')
assert.throws(()=>act('pot'))
time+=86400000
act('tick')
assert.ok(s.stock.slice(6).every(Boolean))
assert.equal(s.coins,0)
assert.throws(()=>game.validate({...s,schema:3}))
console.log('8 recettes, reprises, récoltes, horloge, ventes et pot OK')
