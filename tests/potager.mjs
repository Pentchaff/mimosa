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

// Profil préexistant, alternance entre leçons, bilan, restauration et nouvelle tentative.
const history=[{i:3,total:12}]
let garden=game.sync(game.fresh(time),{history,session:{i:2,attempts:{0:true}}})
assert.equal(garden.study.balance,0)
const session={i:2,attempts:{0:true,1:false}}
garden=game.sync(garden,{history,session})
assert.equal(garden.study.balance,1)
assert.equal(game.sync(garden,{history,session}),garden)
garden=game.sync(garden,{history,session:{i:4,attempts:{1:true}}})
garden=game.sync(garden,{history,session})
assert.equal(garden.study.balance,2)
history.push({i:2,total:3})
garden=game.sync(garden,{history})
assert.equal(garden.study.balance,3)
assert.equal(game.sync(garden,{history:[]}),garden)
assert.equal(game.sync(garden,{history}),garden)
for(const i of [6,0,11]){
  const action={type:'redeem',i,rev:garden.rev}
  garden=game.apply(garden,action,time)
  assert.throws(()=>game.apply(garden,action,time))
}
assert.equal(garden.seeds[0],2)
assert.equal(garden.stock[6],2)
assert.throws(()=>game.apply(garden,{type:'redeem',i:3,rev:garden.rev},time))
assert.equal(game.sync(garden,{history,session}).study.balance,2)
console.log('Récompenses, historique et reprise OK')

let terrace=game.fresh(time)
const serve=(type,i,opts={})=>terrace=game.apply(terrace,{type,i,rev:terrace.rev,...opts},time)
assert.throws(()=>serve('deliver',5))
assert.throws(()=>serve('practice',0,{answer:0,reward:'help'}))
for(const dish of game.menu){
  time+=3*86400000
  serve('tick')
  assert.equal(game.order(terrace),dish)
  for(const i of game.recipes[dish][1]){
    if(!terrace.stock[i])serve('practice',i,{answer:i,reward:'help'})
    assert.throws(()=>serve('practice',i,{answer:i,reward:'help'}))
  }
  serve('cook',dish,{answer:game.recipes[dish][3]})
  assert.throws(()=>serve('deliver',(dish+1)%8))
  serve('deliver',dish)
  assert.throws(()=>serve('deliver',dish))
  assert.equal(game.order(terrace),null)
  terrace=JSON.parse(JSON.stringify(terrace))
}
assert.equal(terrace.coins,40)
time+=86400000
serve('tick')
assert.equal(game.order(terrace),null)
console.log('8 épisodes, absences, dépannage et service unique OK')

const free=game.sync(game.fresh(time),{})
const compared=game.sync(free,{session:{i:0,attempts:{1:'compare'}}})
assert.equal(compared.study.balance,1)
const closed={history:[{i:0,total:0,compared:true}]}
assert.equal(game.sync(compared,closed).study.balance,1)
assert.equal(game.sync(free,closed).study.balance,1)

const original=game.fresh(time)
const stock=original.stock.slice()
stock[0]=-1
for(const delta of [
  {stock},{schema:2},{day:20260229},{deliveries:[20250431]},
  {plots:[null,{crop:0,start:time,ready:time-1}]},
  {study:{cursor:0,balance:0,partial:[]}},{study:{cursor:0,balance:0,partial:{40:1}}}
]) assert.throws(()=>game.validate({...original,...delta}),JSON.stringify(delta))

// Après un transfert, les anciens essais sont soldés même si le bilan raccourcit.
for(const count of [1,8]){
  const old={...game.fresh(time),study:{cursor:5,balance:7,partial:{0:2}}}
  const history=Array(count).fill({i:0,total:3})
  const imported=game.restoreGarden(old,count)
  assert.deepEqual(imported.study,{cursor:count,balance:7,partial:{}})
  const attempt={history,session:{i:0,attempts:{0:false}}}
  const next=game.sync(imported,attempt)
  assert.equal(next.study.balance,8)
  assert.equal(game.sync(structuredClone(next),attempt).study.balance,8)
  assert.equal(game.sync(next,{history:[...history,{i:0,total:2}]}).study.balance,9)
  assert.equal(game.sync(old,{history:[]}),old)
}

// Le journal tient tout juste. Le profil plus court libère la place pour le son.
// En cas d'abandon, le rétablissement doit tenir dans le même quota.
{
  const profile=JSON.stringify({notes:{0:'exemple de note fictive'}})
  const journal=JSON.stringify({id:'interrompu',profile,sound:null})
  const values=new Map([[game.journal,journal],['miho',profile]])
  const size=entries=>Array.from(entries,([k,v])=>k.length+v.length).reduce((a,b)=>a+b,0)
  const quota=size(values)
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
    getItem:key=>values.get(key)??null,
    removeItem:key=>values.delete(key),
    setItem(key,value){
      if(size(new Map(values).set(key,value))>quota)throw new DOMException('Quota','QuotaExceededError')
      values.set(key,value)
    }
  }})
  try{
    game.writeLocal('miho','{}')
    game.writeLocal(game.soundKey,'off')
    game.recover('précédent')
    assert.deepEqual(values,new Map([['miho',profile]]))
  }finally{delete globalThis.localStorage}
}
