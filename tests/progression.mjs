import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createContext, runInContext} from 'node:vm'

const script = readFileSync('index.html','utf8').split('<script>')[1].split('</script>')[0]
const legacy = {done:[4],days:{'2025-01-01':21},cards:{2:['2025-01-02',1]},notes:{4:'テスト'},mistakes:[11],sound:true}
const localStorage = {miho:JSON.stringify(legacy)}
const plays = []
const noop = ()=>{}
function reload(){
  const element = {style:{}, append:noop, scrollIntoView:noop, classList:{remove:noop},innerHTML:''}
  const context = createContext({
    localStorage, location:{protocol:'file:'}, window:{scrollTo:noop}, navigator:{locks:{request:(_name,_options,grant)=>Promise.resolve(grant({}))}},
    setInterval:noop, setTimeout:noop, clearTimeout:noop, addEventListener:noop,
    document:{querySelector:()=>element,querySelectorAll:()=>[],createElement:()=>element,body:element,addEventListener:noop},
    Audio:class {pause(){} async play(){plays.push(this.src)}}
  })
  const run = code=>runInContext(code,context)
  run(script)
  return run
}
let run = reload()
assert.deepEqual(JSON.parse(run('JSON.stringify(S)')),legacy)
run("begin(0); Object.assign(daily,{steps:['intro','dictate'],k:1,seconds:605,attempts:{0:true}});save()")
run = reload()
run('resumeDay()')
assert.equal(run('stage'),3)
for(const years of [4,3]){
  const ok = run(`acceptsPhrase("Je suis arrivée en France il y a ${years}ans et j’y suis encore",d)`)
  assert.equal(ok,years===3)
  run(`check(${ok})`)
  if(!ok) run('run()')
}
assert.equal(run('daily.attempts[1]'),false)
run('advance()')
const win = run('celebrationSound')
assert.match(win,/^data:audio\/mpeg;base64,.{1000}/)
run = reload()
run('S.sound=false;celebrate()')
assert.equal(plays.filter(src=>src===win).length,1)
const after = JSON.parse(localStorage.miho)
assert.equal(after.history.length,1)
assert.equal(after.session,undefined)
assert.equal(Object.values(after.days).reduce((a,b)=>a+b),37)
assert.deepEqual(after.notes,legacy.notes)
assert.deepEqual(after.cards,legacy.cards)
assert.deepEqual(after.mistakes,[11])
console.log('Reprise, durée, premier essai, XP et appels audio OK')

const grade=(phrase,strict=false,i=0)=>run('assessPhrase('+JSON.stringify(phrase)+',D['+i+'],'+strict+')')
assert.equal(run("D.length===40 && D.every(l=>assessPhrase(l.f,l,true).kind==='model' && assessPhrase(otherWays[l.i],l).ok && !assessPhrase(otherWays[l.i],l,true).ok)"),true)
assert.equal(grade("Je suis arrivée en France il y a ３ans et j’y suis encore").kind,'minor')
assert.equal(grade("J’habite ici depuis trois ans.").kind,'variant')
assert.equal(grade("Je habite ici depuis trois ans.").kind,'minor')
assert.equal(grade("J’habite ici pendant trois ans").kind,'retry')
assert.equal(grade("Je n’habite pas ici depuis trois ans.").kind,'retry')
assert.equal(grade("J’habite ici depuis trois ans.",true).kind,'retry')
assert.equal(grade("Cela fait trois ans que je réside en France.").kind,'compare')
for(const n of ['4','13','3,5','-3','3.5','trois mois']){
  assert.equal(grade("Je suis arrivée en France il y a "+n+"ans et j’y suis encore").ok,false)
}
assert.equal(grade("Je suis arrivée en France il y a 4ans et j’y suis encore").kind,'retry')
console.log('40 modèles, variantes, dictées, élision et durées OK')

run=reload()
run("begin(0);Object.assign(daily,{steps:['ear0','type0','talk'],k:0});wordCheck(false,0)")
assert.equal(run("daily.steps.join(',')"),'ear0,type0,ear0,talk')
run("daily.k=1;wordCheck(true,0);daily.k=2;wordCheck(true,0)")
assert.equal(run("Object.keys(daily.observations).length"),2)
assert.equal(run("daily.observations['ear-w0'].first"),false)
assert.equal(run("daily.observations['ear-w0'].last"),true)
assert.equal(run("daily.observations['type-w0'].help"),false)
run("daily.k=3;daily.seconds=605;oralReply(true)")
assert.equal(run("recent().some(o=>o.skill==='talk'&&o.first&&!o.help)"),true)
run("S.history.at(-1).observations.forEach(o=>o.day=date(-1));begin(1)")
assert.equal(run("daily.steps.includes('ear0')"),true)
assert.equal(run("focusWord('type',recent())"),undefined)
assert.equal(run("guidance('ear')"),'discover')
assert.equal(run("guidance('type',Array.from({length:10},(_,i)=>({format:'type',first:i<7,help:false})))"),'support')
assert.equal(run("guidance('talk',Array.from({length:5},()=>({format:'talk',first:true,help:true})))"),'explain')
console.log('Rappel ciblé, autoévaluation, correction et aides séparées OK')

assert.ok(run("contexts.length===40&&prompts.length===40&&contexts.every((r,i)=>r.length===6&&r.every(Boolean)&&r[2]!==r[5]&&r[2]!==D[i].f&&r[5]!==D[i].f)"))
const plan=(history,today)=>JSON.parse(run('JSON.stringify(planRecall('+JSON.stringify(history)+',"'+today+'"))'))
const dates=[{i:0,day:'2028-02-26'},{i:0,day:'2028-02-27'}]
assert.equal(plan(dates,'2028-02-28').now.length,0)
assert.deepEqual(plan(dates,'2028-02-29').now,[{i:0,gap:3,due:'2028-02-29'}])
dates.push({recalls:[{i:0,gap:3,day:'2028-02-29',skip:true}]})
assert.equal(plan(dates,'2028-02-29').now.length,0)
assert.equal(plan(dates,'2028-03-01').now.length,1)
dates.push({recalls:[{i:0,gap:3,day:'2028-03-01'}]})
assert.equal(plan(dates,'2028-03-03').now.length,0)
assert.equal(plan(dates,'2028-03-04').now[0].gap,7)
dates.at(-1).recalls[0].day='2028-03-06'
assert.equal(plan(dates,'2028-03-06').now.length,0)
assert.equal(plan(dates,'2028-03-07').now[0].gap,7)
dates.push({recalls:[{i:0,gap:7,day:'2028-03-07'}]})
assert.equal(plan(dates,'2028-03-08').queue.length,0)
const missed=[1,2,3].map(i=>({i,day:'2027-12-31'}))
assert.equal(plan(missed,'2028-01-12').now.length,2)
missed.push({recalls:[{i:1,gap:3,day:'2028-01-12'}]})
assert.equal(plan(missed,'2028-01-12').now.length,1)
console.log('80 situations, reports, rattrapage et échéances OK')
