// Ordre figé de la v0. Ne jamais recalculer ces tables depuis le cursus courant.
const lessons = `depuis arrivee sejour routine weekend marche bento boulangerie gouts restaurant
rer chemin medecin mairie telephone hier enfance surprise oubli projets
pret mot sortie encore serie invitation date travail conseil reve
avis comparaison choix doute nuance malentendu discours courriel idee recul`.split(/\s+/)
const words = lessons.flatMap(id=>['a','b','c','d','e'].map(slot=>id+'/'+slot))
const mistakes = lessons.flatMap(id=>[null,id+'/grammar',id+'/listen',id+'/dictate',...Array(6).fill(null)])
const valid = (condition,reason='Profil Mimosa invalide')=>{ if(!condition) throw new Error(reason) }
const natural = n=>Number.isSafeInteger(n) && n>=0
const object = x=>x!==null && typeof x==='object' && !Array.isArray(x)
const date = x=>typeof x==='string' && /^\d{4}-\d\d-\d\d$/.test(x) &&
  Number.isFinite(Date.parse(x)) && new Date(x).toISOString().startsWith(x)

function convert(input, reverse){
  const x = structuredClone(input)
  valid(object(x) && (reverse ? x.schema===1 : !Object.hasOwn(x,'schema')))
  function reference(table,reason){
    return value=>{
      const n = reverse ? table.indexOf(value) : value
      valid(natural(n) && !!table[n],reason)
      return reverse ? n : table[n]
    }
  }
  const lesson=reference(lessons,'Leçon inconnue'), word=reference(words,'Carte inconnue'), mistake=reference(mistakes,'Erreur de leçon inconnue')
  function key(k,ref){
    if(reverse) return ref(k)
    valid(String(Number(k))===k)
    return ref(Number(k))
  }
  function dictionary(data,ref,reason,check){
    valid(object(data),reason)
    return Object.fromEntries(Object.entries(data).map(([k,v])=>{
      valid(check(v),reason)
      return [key(k,ref),v]
    }))
  }
  valid(Array.isArray(x.done) && Array.isArray(x.mistakes))
  valid(object(x.days)&&Object.entries(x.days).every(([d,xp])=>date(d)&&natural(xp)), 'Dates ou XP invalides')
  x.done=x.done.map(lesson)
  x.mistakes=x.mistakes.map(mistake)
  x.notes=dictionary(x.notes,lesson,'Notes invalides',v=>typeof v==='string')
  x.cards=dictionary(x.cards,word,'Date ou palier de carte invalide',v=>Array.isArray(v)&&v.length===2&&date(v[0])&&natural(v[1])&&v[1]<=5)
  if(x.history!==undefined){
    valid(Array.isArray(x.history),'Historique invalide')
    for(const h of x.history){
      valid(object(h)&&date(h.day)&&[h.seconds,h.right,h.total].every(natural)&&h.right<=h.total, 'Date ou score invalide')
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

const formats={sayAgain:'talk',writeAgain:'write',pairs:'read',grammar:'read',story:'read',ear:'hear',listen:'hear',type:'write',free:'write',dictation:'write',talk:'talk'}
const boolean = value=>typeof value==='boolean'
const verdict = value=>boolean(value)||value==='compare'
const writingMode = value=>['free','dictation'].includes(value)
function flags(row,keys){
  for(const key of keys)if(row[key]!==undefined)valid(boolean(row[key]))
}

function validateDetails(row,active){
  flags(row,['compared','writingHelp'])
  if(row.writingMode!==undefined)valid(writingMode(row.writingMode))
  if(row.writing!==undefined){
    const w=row.writing
    valid(object(w))
    flags(w,['self'])
    for(const event of [w.first,w.last]){
      valid(object(event)&&writingMode(event.mode)&&boolean(event.help))
      valid(['model','variant','minor','retry','compare'].includes(event.kind))
    }
  }
  if(row.recalls!==undefined){
    valid(Array.isArray(row.recalls))
    for(const r of row.recalls){
      valid(object(r)&&natural(r.i)&&lessons[r.i]&&[3,7].includes(r.gap))
      valid((active&&r.day===undefined)||date(r.day))
      valid(r.due===undefined||date(r.due))
      flags(r,['help','shown','written','skip'])
    }
  }
  if(row.observations!==undefined){
    valid(active?object(row.observations):Array.isArray(row.observations))
    for(const o of Object.values(row.observations)){
      valid(object(o)&&date(o.day)&&verdict(o.first)&&boolean(o.help))
      valid(o.last===undefined||verdict(o.last))
      flags(o,['correctedWithHelp'])
      valid(typeof o.format==='string'&&Object.hasOwn(formats,o.format)&&formats[o.format]===o.skill,'Compétence invalide')
      const word=['pairs','ear','type'].includes(o.format)
      valid(typeof o.id==='string'&&o.id.startsWith(word?'w':'l'))
      const id=Number(o.id.slice(1))
      valid(natural(id)&&String(id)===o.id.slice(1)&&(word?words:lessons)[id])
      valid(o.gap===undefined||[3,7].includes(o.gap))
    }
  }
}

// Vérifier la copie avec les tables historiques sans migrer le stockage local.
export function validateBackup(profile){
  valid(object(profile))
  valid(!Object.hasOwn(profile,'version')&&!Object.hasOwn(profile,'schema'), 'Version non prise en charge')
  valid(!Object.hasOwn(profile,'__proto__'))
  convert(profile,false)
  flags(profile,['sound','readPairs'])
  for(const row of profile.history??[])validateDetails(row,false)
  const s=profile.session
  if(s!=null){
    validateDetails(s,true)
    valid(s.round<=3&&(s.xp===undefined||natural(s.xp)))
    valid(s.drafts===undefined||Array.isArray(s.drafts)&&s.drafts.every(v=>v===null||typeof v==='string'))
    valid(s.clip===undefined||typeof s.clip==='string')
    const stepKey=k=>String(Number(k))===k&&natural(Number(k))&&Number(k)<s.steps.length
    valid(Object.entries(s.attempts).every(([k,v])=>stepKey(k)&&verdict(v)))
    if(s.aids!==undefined)valid(object(s.aids)&&Object.entries(s.aids).every(([k,v])=>stepKey(k)&&boolean(v)))
    if(s.repeats!==undefined)valid(object(s.repeats)&&Object.entries(s.repeats).every(([k,v])=>
      /^(ear|type)\d+$/.test(k)&&s.steps.includes(k)&&boolean(v)))
    valid(s.extra===undefined||natural(s.extra)&&s.extra<=4)
    s.steps.forEach((step,i)=>{if(step==='recall')valid(s.recalls?.[i])})
  }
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
