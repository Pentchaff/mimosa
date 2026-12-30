import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
execFileSync(process.execPath,['src/storage/embed.mjs','--check'])
import {migrate,toLegacy,upgrade} from '../src/storage/profile.mjs'

const day='2026-12-25'
const done=Array.from({length:40},(_,i)=>i)
const pool=Array.from({length:200},(_,i)=>i)
const legacy={
  done,notes:{5:'メモ'},sound:false,readPairs:true,days:{[day]:36},
  history:[{day,i:39,right:1,total:2,seconds:601}],
  cards:Object.fromEntries(pool.map(i=>[i,[day,i%6]])),
  mistakes:done.flatMap(i=>[1,2,3].map(k=>10*i+k)),
  session:{i:5,k:2,round:1,seconds:54,steps:['intro','pairs','ear25','type199','talk'],
    errors:[199],pool,attempts:{1:false},drafts:['例'],xp:3}
}
const raw=JSON.stringify(legacy,null,2)
const profile=migrate(legacy)
assert.equal(profile.session.i,'marche')
assert.equal(profile.session.steps[2],'ear:marche/a')
assert.equal(Object.keys(profile.cards).length,200)
assert.deepEqual(migrate(JSON.parse(JSON.stringify(profile))),profile)
assert.deepEqual(toLegacy(profile),JSON.parse(raw))
assert.equal(JSON.stringify(legacy,null,2),raw)
function mock(value,fail){
  const data=new Map([['miho',value]])
  return {getItem:k=>data.get(k)??null,setItem(k,v){
    if(k===fail) throw Error('quota')
    data.set(k,v)
  }}
}
const db=mock(raw)
assert.deepEqual(upgrade(db),profile)
assert.deepEqual(upgrade(db),profile)
assert.equal(db.getItem('miho.v0'),raw)
assert.deepEqual(toLegacy(JSON.parse(db.getItem('miho'))),legacy)
for(const key of ['miho','miho.v0']){
  const full=mock(raw,key)
  assert.throws(()=>upgrade(full),/quota/)
  assert.equal(full.getItem('miho'),raw)
}
for(const delta of [{schema:2},{cards:{200:[day,0]}},{mistakes:[4]},{done:[40]},
  {days:{[day]:-1}},{session:{...legacy.session,steps:['type200']}}]){
  const invalid=JSON.stringify({...legacy,...delta})
  const bad=mock(invalid)
  assert.throws(()=>upgrade(bad))
  assert.equal(bad.getItem('miho'),invalid)
  assert.equal(bad.getItem('miho.v0'),null)
}
console.log('40 leçons, 200 cartes, 120 erreurs, reprise, export, quotas et profils invalides OK')

const withRecall=structuredClone(legacy)
withRecall.session.steps.unshift('recall')
withRecall.session.recalls=[{i:0,gap:3,due:day,help:true,shown:false}]
assert.deepEqual(toLegacy(migrate(withRecall)),withRecall)

import {validateBackup} from '../src/storage/profile.mjs'
validateBackup(legacy)
validateBackup(withRecall)
const row=legacy.history[0]
for(const delta of [
  {days:[]},{notes:[]},{sound:1},{readPairs:'true'},{version:42},
  {cards:{1:['2026-02-29',0]}},{cards:{1:[day,6]}},{cards:{1:[day,1,2]}},
  {history:[{...row,right:3}]},{history:[{...row,recalls:[{day,i:40,gap:3}]}]},
  {history:[{...row,observations:[{id:'w200'}]}]},{history:[{...row,writing:[]}]},
  {session:{...legacy.session,attempts:{0:'false'}}}
]) assert.throws(()=>validateBackup({...legacy,...delta}),JSON.stringify(delta))
