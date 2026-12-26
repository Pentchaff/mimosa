// Ordre figé de la v0. Ne jamais recalculer ces tables depuis le cursus courant.
const lessons = `depuis arrivee sejour routine weekend marche bento boulangerie gouts restaurant
rer chemin medecin mairie telephone hier enfance surprise oubli projets
pret mot sortie encore serie invitation date travail conseil reve
avis comparaison choix doute nuance malentendu discours courriel idee recul`.split(/\s+/)
const words = lessons.flatMap(id=>['a','b','c','d','e'].map(slot=>id+'/'+slot))
const mistakes = lessons.flatMap(id=>[null,id+'/grammar',id+'/listen',id+'/dictate',...Array(6).fill(null)])
const valid = condition=>{ if(!condition) throw new Error('Profil Mimosa invalide') }
const natural = n=>Number.isSafeInteger(n) && n>=0
const object = x=>x!==null && typeof x==='object' && !Array.isArray(x)
const date = x=>typeof x==='string' && /^\d{4}-\d\d-\d\d$/.test(x) &&
  Number.isFinite(Date.parse(x)) && new Date(x).toISOString().startsWith(x)

function convert(input, reverse){
  const x = structuredClone(input)
  valid(object(x) && (reverse ? x.schema===1 : !Object.hasOwn(x,'schema')))
  function reference(table){
    return value=>{
      const n = reverse ? table.indexOf(value) : value
      valid(natural(n) && !!table[n])
      return reverse ? n : table[n]
    }
  }
  const lesson=reference(lessons), word=reference(words), mistake=reference(mistakes)
  function key(k,ref){
    if(reverse) return ref(k)
    valid(String(Number(k))===k)
    return ref(Number(k))
  }
  function dictionary(data,ref,check){
    valid(object(data))
    return Object.fromEntries(Object.entries(data).map(([k,v])=>{
      valid(check(v))
      return [key(k,ref),v]
    }))
  }
  valid(Array.isArray(x.done) && Array.isArray(x.mistakes) && object(x.days))
  valid(Object.entries(x.days).every(([d,xp])=>date(d)&&natural(xp)))
  x.done=x.done.map(lesson)
  x.mistakes=x.mistakes.map(mistake)
  x.notes=dictionary(x.notes,lesson,v=>typeof v==='string')
  x.cards=dictionary(x.cards,word,v=>Array.isArray(v)&&date(v[0])&&natural(v[1])&&v[1]<=5)
  if(x.history!==undefined){
    valid(Array.isArray(x.history))
    for(const h of x.history){
      valid(object(h)&&date(h.day)&&[h.seconds,h.right,h.total].every(natural)&&h.right<=h.total)
      h.i=lesson(h.i)
    }
  }
  const s=x.session
  if(s!=null){
    valid(object(s)&&Array.isArray(s.steps)&&natural(s.k)&&s.k<=s.steps.length)
    valid(Array.isArray(s.pool)&&Array.isArray(s.errors)&&object(s.attempts))
    valid(Number.isFinite(s.seconds)&&s.seconds>=0&&natural(s.round)&&s.round>0)
    s.i=lesson(s.i)
    s.pool=s.pool.map(word)
    s.errors=s.errors.map(word)
    s.steps=s.steps.map(step=>{
      valid(typeof step==='string')
      if(['recall','intro','pairs','mix','grammar','listen','dictate','story','echo','talk'].includes(step)) return step
      const match=step.match(reverse ? /^(ear|type):(.+)$/ : /^(ear|type)(\d+)$/)
      valid(match)
      return match[1]+(reverse?'':':')+key(match[2],word)
    })
  }
  if(reverse) delete x.schema
  else x.schema=1
  return x
}

export const toLegacy = profile=>convert(profile,true)
export function migrate(profile){
  return convert(profile?.schema===1 ? toLegacy(profile) : profile,false)
}

// À appeler au démarrage avant toute écriture, après intégration des lecteurs v1.
export function upgrade(storage){
  const raw=storage.getItem('miho')
  if(raw===null) return null
  const old=JSON.parse(raw)
  const next=migrate(old)
  if(old.schema===1) return next
  const encoded=JSON.stringify(next)
  if(storage.getItem('miho.v0')===null) storage.setItem('miho.v0',raw)
  if(storage.getItem('miho')!==raw) throw new Error('Profil modifié dans un autre onglet')
  storage.setItem('miho',encoded)
  return next
}
