;(()=>{
const {names,jp,minutes,recipes,day,apply,fresh,validate}=potager
const root=byId('atelier'),unlock=byId('unlock'),main=document.querySelector('main')
const use=(id,x=0,y=0,scale=1)=>`<use href="#${id}" transform="translate(${x} ${y}) scale(${scale})"/>`
const art=(id,cls='')=>`<svg class="art ${cls}" viewBox="-34 -34 68 68" aria-hidden="true">${use(id)}</svg>`
const icons=[
 use('leaf',0,0,1.3),
 '<path d="M0 17q9 6 2 13" fill="none" stroke="#ab5945" stroke-width="2"/><circle r="17" cy="5" fill="#ee4762"/><path d="M-15 12Q0 20 15 12Q0 33-15 12" fill="#fff1d5"/>'+use('sprig',0,-6,.5),
 '<circle r="23" fill="#5caa4b"/><circle r="16" cx="-10" cy="-7" fill="#8ecd54"/><circle cx="10" cy="-10" r="15" fill="#a1dc6b"/><path d="M-20 3Q0 8 14-13Q19 17-4 21Z" fill="#c0e885"/>',
 use('tomato'),
 '<path d="M0 26C-9 24-34-15-12-18Q0-22 12-18C34-15 9 24 0 26" fill="#eb4454"/><path d="M-19-21L-6-18L0-27L7-18L19-22L11-13L1-8L-6-14Z" fill="#388054"/><path d="M-10-5v3M2-3v3M10-7v3M-4 8v3M6 6v3" stroke="#ffe5a3" stroke-width="3" stroke-linecap="round"/>',
 '<path d="M0-10L4-26" stroke="#547541" stroke-width="8"/><ellipse rx="29" ry="20" cy="3" fill="#eb7824"/><ellipse rx="14" ry="21" cy="3" fill="#ffae30" stroke="#da651c" stroke-width="2"/>',
 '<rect x="-25" y="-16" width="50" height="32" rx="16" fill="#d88838"/><path d="M-11-14l-5 13M3-14L-2 0M17-13L12 0" stroke="#ffe1a2" stroke-width="6" stroke-linecap="round"/>',
 '<path d="M-25-9L4-21L26-11V9L-5 22L-25 11Z" fill="#edac33"/><path d="M-25-9L4-21L26-11L-5 3Z" fill="#ffec84"/><path d="M-25-9L-5 3V22L-25 11" fill="#ffda58"/>',
 '<path d="M-10-23H10V-13L16-3V23H-16V-3L-10-13Z" fill="#fff" stroke="#6396a3" stroke-width="2"/><path d="M-11-23H11M-15 8H15" stroke="#4f9aba" stroke-width="9"/>',
 '<path d="M0-25C-17-25-33 24 0 24S17-25 0-25" fill="#ffdfae" stroke="#c08758" stroke-width="2"/><ellipse cx="-6" cy="-5" rx="4" ry="9" fill="#fff4d8"/>',
 '<path d="M-16-23H16L12-14L21 20Q0 27-21 20L-12-14Z" fill="#ecc287" stroke="#bc8453" stroke-width="2"/><path d="M-13-14H13" stroke="#a95933" stroke-width="4"/><ellipse cy="5" rx="13" ry="11" fill="#fff2ca"/>',
 '<path d="M0-23L22-12V12L0 24L-22 12V-12Z" fill="#d4e5ee" stroke="#8aaaba" stroke-width="2"/><path d="M0-23L22-12L0 0L-22-12Z" fill="white"/><path d="M0 0V24L22 12V-12" fill="#b9d2e3"/>'
]
const plate='<circle cy="2" r="31" fill="#ead7b3"/><circle r="30" fill="#fffef5" stroke="#42847c" stroke-width="2"/><circle r="23" fill="#f3ebd2"/>'
const dishes=[
 use('round',-7,-4,.45)+use('round',7,5,.45)+use('leaf',2,0,.5),
 use('food6',0,0,.9)+[-12,0,12].map(x=>use('food1',x,0,.36)).join(''),
 use('food2',0,0,.9)+use('food1',-10,5,.5)+use('food3',10,-5,.49),
 '<circle r="22" fill="#ef852d"/><path d="M12 3C9 21-21 10-13-7Q-5-19 9-9Q15 2 0 3" fill="none" stroke="#ffdf9e" stroke-width="3"/>'+use('leaf',-3,-4,.35),
 use('food4',-8,-4,.58)+use('food4',10,-3,.58)+use('food4',0,10,.55)+use('food11',5,1,.28),
 '<path d="M-22 5A23 23 0 0 0 22 5L0-18Z" fill="#bc642b"/><path d="M-22 1Q-4 26 22 2L0-19Z" fill="#fac46c"/><path d="M-18-1L-1 8L0-19" fill="#ffdf9f"/>',
 '<rect x="-17" y="-16" width="34" height="34" rx="8" fill="#9f532a"/><rect x="-13" y="-13" width="26" height="27" rx="6" fill="#e79b48"/>'+use('food7',1,-1,.35),
 '<path d="M-22 4Q-9-30 22-5Q13 27-22 4" fill="#f6ad30"/><path d="M-20 1Q-6-21 21-6Q3 10-20 1" fill="#ffdc57"/>'+use('leaf',2,-2,.45)
]
byId('cultures').innerHTML=icons.map((v,i)=>`<g id="food${i}">${v}</g>`).join('')+dishes.map((v,i)=>`<g id="meal${i}">${plate+v}</g>`).join('')
// Une transaction relit la révision avant de modifier le stock. Lecture seule de miho hors récupération après interruption.
let db,state,view='garden',selected=0,busy=false,message='',quiz=null
const openDB=new Promise((resolve,reject)=>{
  const req=indexedDB.open('mimosa.potager',1)
  req.onupgradeneeded=()=>req.result.createObjectStore('jeu')
  req.onsuccess=()=>resolve(req.result)
  req.onerror=()=>reject(req.error)
})
function readProfile(){
  try{
    const data=JSON.parse(localStorage.getItem('miho')||'{}')
    if(data&&typeof data==='object'&&!Array.isArray(data))return data
  }catch{}
  return null
}
function transaction(action){
  return new Promise((resolve,reject)=>{
    const tx=db.transaction('jeu','readwrite'),store=tx.objectStore('jeu'),token=store.get('restoreId'),req=store.get('garden')
    let result
    req.onsuccess=()=>{
      try{
        if(localStorage.getItem(potager.journal)){
          potager.recover(token.result)
          reloadSound()
        }
        const old=req.result,now=Date.now()
        if(old)validate(old)
        if(action?.type==='unlock'){
          result=old||fresh(now)
        }else if(action){
          result=apply(old,action,now)
        }else if(old&&(day(now)>old.day||old.plots.some(p=>p&&old.time<p.ready&&p.ready<=now))){
          result=apply(old,{type:'tick',rev:old.rev},now)
        }else result=old
        if(result){
          const profile=readProfile()
          if(profile)result=potager.sync(result,profile)
          if(result!==old)store.put(result,'garden')
        }
      }catch{tx.abort()}
    }
    tx.oncomplete=()=>resolve(result)
    tx.onabort=()=>reject(tx.error||Error('Conflit'))
  })
}
function warning(){
  byId('gardenStatus').textContent='Sauvegarde indisponible. Réessaie après avoir vérifié le stockage du navigateur.'
}
async function refresh(){
  db=await openDB
  state=await transaction()
  return state
}
async function reward(){
  try{
    db=await openDB
    const first=!state
    state=await transaction({type:'unlock'})
    unlock.hidden=false
    unlock.textContent=first?'Recevoir mes six graines et ouvrir le potager':'Retrouver mon potager'
  }catch{warning()}
}
function go(next,i=0,note=''){
  view=next;selected=i;message=note
  main.classList.add('free')
  const reaction=next==='gift'||next==='memory'
  main.classList.toggle('gift',reaction)
  show('firstMeal',!reaction)
  show('giftMeal',reaction)
  if(reaction){
    byId('giftMeal').setAttribute('href','#meal'+(next==='memory'?potager.menu[i]:i))
    show('garden',false)
    show('table',true)
    show('reaction',true)
    show('board',false)
    show('dish',false)
    for(const id of ['plant','basket','kitchen','soil','cutTomato','addHerb'])byId(id).hidden=true
  }
  root.hidden=false
  render()
  window.scrollTo(0,0)
}
async function commit(action,next,note,cue=0,i=0){
  if(busy)return
  busy=true
  try{
    state=await transaction({...action,rev:state.rev})
    byId('gardenStatus').textContent=''
    sound(cue)
    go(next,i,note)
  }catch{
    try{await refresh();go('garden',0,'Action non enregistrée. Le jardin a été actualisé.')}
    catch{warning()}
  }finally{busy=false}
}
function countdown(p){
  const secs=Math.ceil((p.ready-Math.max(Date.now(),state.time))/1000)
  if(secs<=0)return 'Récolter × 2'
  if(secs<60)return secs+' s'
  if(secs<3600)return Math.floor(secs/60)+' min '+secs%60+' s'
  return Math.floor(secs/3600)+' h '+Math.floor(secs/60)%60+' min'
}
function bed(p,i){
  const x=i?284:100,y=i?236:175
  if(!p)return `<g transform="translate(${x} ${y})"><circle r="15" fill="#fff7db"/><path d="M-7 0H7M0-7V7" stroke="#326344" stroke-width="4" stroke-linecap="round"/></g>`
  const t=Math.max(Date.now(),state.time),ripe=t>=p.ready
  const scale=ripe ? .94 : t<(p.start+p.ready)/2 ? .43 : .7
  return `<g transform="translate(${x} ${y})">${[-27,24].map((dx,n)=>`<g transform="translate(${dx} ${n?9:-3}) scale(${scale})"><use href="#sprig" class="sway ${n?'late':''}"/>${ripe?use('food'+p.crop,0,-11,.82):''}</g>`).join('')}${ripe?use('star',0,-51):''}</g>`
}
const button=(cmd,label,cls='')=>`<button type="button" class="${cls}" data-cmd="${cmd}">${label}</button>`
const item=(i,value)=>`<span class="tag ${value?'':'missing'}">${art('food'+i)}${names[i]} × ${value}</span>`
const canCook=i=>recipes[i][1].every(k=>state.stock[k]>0)
// Titre, Marcel, Louis, dénouement, expression à retenir, sens en japonais.
const episodes=[
  ['La clé perdue','J’ai promis de rouvrir la terrasse… et j’ai perdu la clé. Une crêpe pour me donner du courage ?','Tu as regardé dans la poche de ton tablier ?','La clé est tombée quand j’ai secoué mon tablier ! Louis, tu me connais trop bien.','Donne-moi du courage !','勇気をちょうだい！'],
  ['La table bancale','La table penche. Pose une tartine aux radis dessus, on va voir si elle glisse.','Attends, je glisse un bout de bois sous le pied… Voilà !','La tartine n’a pas bougé. Enfin, jusqu’à ce que je la mange.','Ça tient !','これでぐらつかないね！'],
  ['Le nez de Louis','Je voudrais tester une omelette au basilic. Je parie que Louis reconnaîtra mon herbe secrète.','J’ai le nez fin, moi. Bande-moi les yeux !','Il a deviné avant même que je pose l’assiette. Il faut dire que c’est lui qui a planté le basilic.','Avoir le nez fin','鼻が利く'],
  ['Le pain de la veille','Il reste une baguette d’hier. Si on en faisait du pain perdu pour le goûter ?','Ma grand-mère en faisait le dimanche. Je peux mettre la table ?','Louis a fermé les yeux à la première bouchée. Il paraît que ça a le goût du dimanche.','Le pain de la veille','前日のパン'],
  ['Deux couverts de plus','Les voisins passent ce midi. Tu nous prépares des tomates au basilic ?','Je mets deux couverts de plus. Tu me passes les fourchettes ?','Les voisins sont repartis avec la recette et nous ont laissé un parasol jaune !','Mettre le couvert','食卓の準備をする'],
  ['Un coup de vent','Le parasol s’est envolé ! Une salade composée pour remercier ceux qui nous le rapporteront ?','Je vois du jaune derrière les pommiers. J’y vais !','Louis est revenu sous le parasol, entouré de trois poussins. On a partagé la salade.','Un coup de vent','ひと吹きの強い風'],
  ['La répétition','Il fait frais sur la terrasse. Une soupe de citrouille nous ferait du bien avant l’ouverture.','Je souffle sur ma cuillère. Cette fois, pas question de me brûler la langue !','Louis en a repris deux fois. Demain, on ouvre pour de bon !','En reprendre','おかわりする'],
  ['À la bonne franquette','La terrasse est pleine ! Il manque juste les fraises au sucre pour le dessert.','J’ai gardé une chaise à côté de moi. Assieds-toi, Miho !','À nous trois ! J’ai accroché la clé près de la porte. Cette fois, tout le monde sait où elle est.','À la bonne franquette','気取らず、みんなで気楽に']
]
const rabbit='<svg class="portrait" viewBox="0 0 90 90" aria-hidden="true"><circle cx="45" cy="45" r="44" fill="#d2e7ab"/><path d="M16 77Q45 48 74 77Q46 100 16 77" fill="#38887a"/><g fill="#fff1d6" stroke="#b98051" stroke-width="2"><ellipse cx="31" cy="29" rx="10" ry="26" transform="rotate(-13 31 29)"/><ellipse cx="59" cy="29" rx="10" ry="26" transform="rotate(13 59 29)"/><ellipse cx="45" cy="53" rx="32" ry="23"/></g><path d="M26 12l4 13M64 12l-4 13M22 59h5M63 59h5" stroke="#ffa88e" stroke-width="6" stroke-linecap="round"/><g fill="#503425"><circle cx="32" cy="51" r="3.5"/><circle cx="58" cy="51" r="3.5"/><path d="M40 56h10l-5 5z"/></g><path d="M38 62q4 5 7-1 3 6 7 1" stroke="#503425" stroke-width="2" fill="none"/></svg>'
const chef='<svg class="portrait" viewBox="0 0 90 90" aria-hidden="true"><circle cx="45" cy="45" r="44" fill="#ffdf93"/><use href="#faceBase"/><use href="#openEyes"/><path d="M39 65Q45 71 51 65" stroke="#563827" fill="none" stroke-width="2"/></svg>'
function speech(who,line){
  return '<div class="speech">'+(who==='Louis'?rabbit:chef)+'<div><b>'+who+'</b><p>'+line+'</p></div></div>'
}
function bulletin(){
  const n=state.deliveries?.length||0,i=potager.order(state)
  const album=n?button('album','Mes souvenirs · '+n+' / '+episodes.length,'wide minor'):''
  if(i===null)return '<div class="paper letter"><b>'+(n===episodes.length?'La terrasse est ouverte !':'Merci pour le plat ! À demain pour la suite.')+'</b>'+album+'</div>'
  return '<div class="paper letter"><small>La terrasse de Marcel · '+(n+1)+' / '+episodes.length+'</small><h2>'+episodes[n][0]+'</h2>'+
    button('story',art('meal'+i)+'<span>'+recipes[i][0]+'<small>Lire la commande · +5 pièces</small></span>','wide gold')+album+'</div>'
}
function story(){
  const n=state.deliveries?.length||0,i=potager.order(state)
  if(i===null)return bulletin()
  const [title,m,l]=episodes[n]
  const missing=recipes[i][1].filter(k=>!state.stock[k])
  return '<div class="paper letter"><small>La terrasse de Marcel · '+(n+1)+' / 8</small><h2>'+title+'</h2>'+speech('Marcel',m)+speech('Louis',l)+
    (state.plate!==null?button('plate',state.plate===i?'Voir ma commande':'Servir d’abord le plat en attente','wide primary'):
    button('recipe:'+i,art('meal'+i)+(missing.length?'Voir la recette':'En cuisine !'),'wide primary')+
    (missing.length?'<p>Il te manque un ingrédient ? Réponds à Louis pour le recevoir.</p>'+missing.map(k=>button('help:'+k,art('food'+k)+'Demander · '+names[k],'wide gold')).join(''):''))+'</div>'
}
function album(){
  return '<h2>Mes souvenirs</h2><div class="pair plates">'+(state.deliveries||[]).map((date,k)=>
    button('memory:'+k,art('meal'+potager.menu[k])+episodes[k][0]+'<small>'+String(date).replace(/(....)(..)(..)/,'$3/$2/$1')+'</small>','tile')).reverse().join('')+'</div>'
}
function memory(k){
  const [title,m,l,end,phrase,ja]=episodes[k]
  return '<div class="paper letter"><h2>'+title+'</h2>'+speech('Marcel',end)+
    '<div class="keepsake"><b>'+phrase+'</b><small lang="ja">'+ja+'</small></div>'+
    '<details><summary>Relire la commande</summary>'+speech('Marcel',m)+speech('Louis',l)+'</details></div>'+
    button('album','Mes souvenirs','wide gold')+button('garden','Retour au potager','wide primary')
}
function garden(){
  const s=state
  return `<div class="gardenView">
  <svg viewBox="0 0 400 314" aria-hidden="true"><use href="#trug"/><g id="beds">${s.plots.map(bed).join('')}</g>
  ${s.pot?'<g transform="translate(187 94)"><path d="M-15 0H15L10 21H-10Z" fill="#358f91"/>'+use('sprig',0,2,.72)+use('star',0,-24,.7)+'</g>':''}</svg>
  <button id="leftBed" data-cmd="bed:0" aria-label="Parcelle de gauche"></button>
  <button id="rightBed" data-cmd="bed:1" aria-label="Parcelle de droite"></button>
  <button id="hut" data-cmd="book" aria-label="Ma cuisine"></button>
  <button id="provisions" data-cmd="stock" aria-label="Mes ingrédients"></button>
  </div><div class="pair">${s.plots.map((p,i)=>button('bed:'+i,(p?names[p.crop]:'Parcelle '+(i+1))+'<small id="clock'+i+'">'+(p?countdown(p):'Choisir une graine')+'</small>','tile')).join('')}</div>
  <div class="pair">${button('lesson',readProfile()?.session?'Reprendre la leçon':'Leçon du jour','primary')}${button('rewards',balance(),'gold')}</div>
  ${bulletin()}
  <div class="paper"><b>Louis · Le maraîcher</b><p>${!s.plots.some(Boolean)?'Plante un radis. Une question de français suffit pour le récolter tout de suite !':'Les plantes continuent de pousser quand tu quittes le jardin. Touche une parcelle pour gagner du temps.'}</p></div>
  ${s.plate===null&&canCook(5)?button('recipe:5','Préparer une crêpe maintenant','wide primary'):''}
  ${!s.pot?button('pot','Pot turquoise · 10 pièces','wide'):''}
  ${button('replay','Rejouer la commande de Marcel','wide minor')}`
}
function plot(i){
  const p=state.plots[i]
  if(!p)return `<h2>Parcelle ${i+1}</h2><p>Une graine donne deux ingrédients.</p><div class="tiles">${minutes.map((m,k)=>button((state.seeds[k]?'sow:':'seed:')+k,art('food'+k)+names[k]+'<small>'+(m<60?m+' min':m/60+' h')+' · × '+state.seeds[k]+'</small><small>'+(state.seeds[k]?'Planter':'Gagner une graine')+'</small>','tile')).join('')}</div>`
  const ready=countdown(p)==='Récolter × 2'
  return `<div class="paper">${art('food'+p.crop,'heroArt')}<h2>${names[p.crop]}</h2><p id="timeLeft">${ready?'La récolte est prête !':countdown(p)}</p>
  ${ready?button('pick:'+i,'Récolter × 2','wide primary'):button('grow:'+i,'Réviser pour gagner 5 min','wide primary')}</div>`
}
function book(){
  return `<h2>Mon livre de recettes</h2><p>Prépare un plat pour révéler son illustration.</p><div class="pair plates">${recipes.map(([name],i)=>button('recipe:'+i,art('meal'+i,state.book[i]?'':'unknown')+name+'<small>'+(state.book[i]?'✓ '+state.book[i]+' fois':'À découvrir')+'</small><small>'+(canCook(i)?'Ingrédients réunis':'Voir les ingrédients')+'</small>','tile')).join('')}</div>`
}
function recipe(i){
  const [name,items,task,correct,wrong]=recipes[i]
  const choices=(i+state.book[i])%2?[wrong,correct]:[correct,wrong]
  return `<div class="paper"><h2>${name}</h2><div class="details">${items.map(k=>item(k,state.stock[k])).join('')}</div>
  <p>Il faut une unité de chaque ingrédient.</p>
  ${!canCook(i)?items.filter(k=>!state.stock[k]).map(k=>button(k<6?'garden':'refill:'+k,(k<6?'Cultiver · ':'Réviser pour obtenir · ')+names[k],'wide')).join(''):state.plate!==null?'Libère d’abord ton assiette.':
  '<p><b>'+task+'</b></p><p>Quel geste fais-tu en premier ?</p>'+choices.map(c=>button(c===correct?'cook':'retry',c,'wide gold')).join('')}</div>`
}
function stock(){
  return '<h2>Mon panier</h2><p>Les provisions épuisées reviennent demain. Tu peux aussi les gagner en révisant.</p>'+
    ['Cultures · gagner une graine','Provisions · obtenir une unité'].map((title,n)=>'<h3>'+title+'</h3><div class="tiles">'+names.slice(n*6,n*6+6).map((label,k)=>{
      const i=n*6+k
      return button((n?'refill:':'seed:')+i,art('food'+i)+label+' × '+state.stock[i]+(n?'':'<small>Graines × '+state.seeds[i]+'</small>'),'tile')
    }).join('')+'</div>').join('')
}
// Les gestes restent purement visuels. L’assiette est déjà sauvegardée.
function kitchen(i){
  const group=(cls,body,delay=0)=>'<g class="'+cls+'" style="--wait:'+delay+'ms">'+body+'</g>'
  const repeat=(n,draw)=>Array.from({length:n},(_,k)=>draw(k)).join('')
  const bowl='<ellipse cx="150" cy="105" rx="89" ry="32" fill="#fff9e8" stroke="#38877f" stroke-width="5"/>'
  const rim='<path d="M60 104C62 149 104 170 150 170S238 149 240 104C215 145 85 145 60 104" fill="#58ac9e" stroke="#328073" stroke-width="3"/><path d="M85 134Q135 168 213 135" stroke="#cbeedb" stroke-width="4" stroke-dasharray="4 8" fill="none"/>'
  const toast='<rect x="90" y="71" width="120" height="76" rx="21" fill="#a64d26"/><rect x="90" y="65" width="120" height="75" rx="21" fill="#ffe3a3" stroke="#d38943" stroke-width="6"/>'
  const milk='<ellipse cx="150" cy="111" rx="80" ry="24" fill="#ffe196"/>'
  const radish='<circle r="16" fill="#fff9e2" stroke="#dc3d57" stroke-width="4"/><circle r="9" fill="#ffdfcc"/>'
  const pan='<path d="M210 134L277 107" stroke="#303e43" stroke-width="16" stroke-linecap="round"/><path d="M60 126Q70 172 141 172T222 126" fill="#293942"/><ellipse cx="141" cy="127" rx="81" ry="26" fill="#51616a" stroke="#263841" stroke-width="4"/>'
  const steam=repeat(3,k=>group('aroma','<path transform="translate('+(112+k*38)+' 78)" d="M0 0C-20-18 20-25 0-43" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round"/>',k*160))
  const scenes=[
    ()=>group('wholeFruit',use('tomato',150,108,1.55))+
      repeat(3,k=>group('fanSlice',use('round',103+47*k,109,1.04),180+230*k))+
      group('chopTool',use('blade',166,52,.88))+group('settleFood',use('leaf',150,97,.98),820),
    ()=>toast+group('spreadButter','<rect x="102" y="77" width="96" height="51" rx="14" fill="#ffcb46"/><path d="M116 92h62m-47 17h53" stroke="#fff098" stroke-width="7" stroke-linecap="round"/>')+
      group('butterTool','<g transform="translate(143 76) rotate(-35)">'+use('blade',0,0,.74)+'</g>')+
      repeat(4,k=>group('settleFood','<g transform="translate('+(113+k*25)+' '+(95+k%2*16)+')">'+radish+'</g>',540+105*k)),
    ()=>bowl+['food2','round','food1','food2','round','food2'].map((id,k)=>group('tossFood',use(id,94+k*22,104+k%2*9,id==='food1'?1:.79),k*80)).join('')+
      group('stirTool','<path d="M149 116L212 25" stroke="#ad5f36" stroke-width="12" stroke-linecap="round"/><ellipse cx="149" cy="110" rx="20" ry="15" fill="#d68d50"/>')+rim,
    ()=>'<path d="M44 111H256" stroke="#723e35" stroke-width="20" stroke-linecap="round"/><rect x="63" y="87" width="174" height="81" rx="25" fill="#ce5641"/><ellipse cx="150" cy="87" rx="86" ry="27" fill="#ffac39" stroke="#ffdf9b" stroke-width="6"/>'+
      repeat(5,k=>group('simmer','<circle cx="'+(98+k*26)+'" cy="'+(89-k%2*8)+'" r="8" fill="#ffda76" stroke="#fff0ac" stroke-width="2"/>',k*105))+steam+
      '<path d="M88 121v20" stroke="#fa9370" stroke-width="8" stroke-linecap="round"/>',
    ()=>bowl+use('food4',108,103,1.2)+use('food4',187,96,1.28)+use('food4',148,104,1.37)+
      repeat(28,k=>group('sugarRain','<circle cx="'+(87+k*37%123)+'" cy="'+(80+k*17%40)+'" r="2.7" fill="#fff"/>',120+k*29))+rim,
    ()=>group('panFlick',pan)+group('flipCrepe','<ellipse cx="141" cy="123" rx="68" ry="20" fill="#ffdc84" stroke="#c47b35" stroke-width="4"/><path d="M100 120q16-11 44-9m8 20q22 1 36-9" fill="none" stroke="#efaa49" stroke-width="6" stroke-linecap="round"/><ellipse cx="128" cy="125" rx="10" ry="4" fill="#cf8035"/>'),
    ()=>bowl+milk+group('dipToast',toast)+'<path d="M74 117Q107 107 147 117T226 117Q158 151 74 117" fill="#ffe196"/>'+rim+
      repeat(4,k=>group('splashMilk','<circle cx="'+(k%2?218:81)+'" cy="103" r="5" fill="#ffda79"/>',410+k*95)),
    ()=>bowl+milk+group('yolks','<ellipse cx="121" cy="106" rx="23" ry="14" fill="#ff9d25"/><ellipse cx="175" cy="106" rx="24" ry="15" fill="#ff9d25"/>')+
      group('beatEggs','<g transform="translate(150 108) rotate(31)" stroke="#556d72" fill="none" stroke-width="4"><ellipse rx="21" ry="31"/><ellipse rx="10" ry="31"/><path d="M0-30V-94" stroke="#b56843" stroke-width="14" stroke-linecap="round"/></g>')+rim
  ]
  const scene=scenes[i]()
  const stars=[[75,54],[217,121],[224,42],[81,143]].map(([x,y],k)=>group('kitchenSpark',use('star',x,y,1.1),1340+90*k)).join('')
  return '<svg class="cooking" viewBox="0 0 300 190" aria-hidden="true"><rect width="300" height="190" fill="url(#cloth)"/><rect x="15" y="14" width="270" height="169" rx="32" fill="#cc8950"/><rect x="15" y="8" width="270" height="169" rx="32" fill="#ffcf8f"/><path d="M36 53h50M216 155h38M223 30h31M41 131h24" stroke="#f2b66e" stroke-width="5" stroke-linecap="round"/><ellipse cx="150" cy="153" rx="85" ry="17" fill="#9e4b26" opacity=".17"/>'+
    group('prepScene',scene)+group('finishedMeal',use('meal'+i,150,93,2.38))+stars+'</svg>'
}
function plateView(){
  const i=state.plate
  return `<div class="paper"><h2>${recipes[i][0]}</h2>${kitchen(i)}
   ${button('watchCook','↻ Revoir le geste','wide minor watchCook')}
   <p>Que fais-tu du plat ?</p>
   ${potager.order(state)===i?button('deliver','Livrer la commande · +5 pièces','wide gold'):''}
   ${button('sell','Vendre · +5 pièces','wide primary')}${button('give','Offrir à Marcel','wide gold')}</div>`
}
function challenge(){
  const {i,reward}=quiz
  const options=[i,(i+1+state.practice%4)%12,(i+6+state.practice%5)%12]
  for(let n=0;n<(i+state.practice)%3;n++)options.push(options.shift())
  return `<div class="paper"><b>Louis · ${reward==='grow'?'Gagner 5 minutes':reward==='help'?'Pour la commande':i<6?'Gagner une graine':'Remplir le panier'}</b>
  <p>Comment dit-on ce mot en français ?</p><p class="quiz" lang="ja">${jp[i]}</p>
  ${options.map(k=>button('answer:'+k,names[k],'wide gold')).join('')}</div>`
}
const lesson=byId('lesson')
function balance(){
  const n=state.study?.balance||0
  return n+' récompense'+(n>1?'s':'')
}
function rewards(){
  const n=state.study?.balance
  const now=Math.max(Date.now(),state.time)
  return '<h2>'+balance()+'</h2><p>Chaque exercice de la leçon du jour te donne un choix, même si tu te trompes. Tu peux garder tes récompenses pour plus tard.</p>'+
    (!n?button('lesson','Aller à la leçon','wide primary'):
    state.plots.map((p,j)=>p&&p.ready>now?button('water:'+j,art('food'+p.crop)+names[p.crop]+' · Parcelle '+(j+1)+' · −5 min','wide primary'):'').join('')+
    ['Une graine','Une provision'].map((title,k)=>'<h3>'+title+'</h3><div class="tiles">'+names.slice(k*6,k*6+6).map((name,i)=>
      button('claim:'+(k*6+i),art('food'+(k*6+i))+name,'tile')).join('')+'</div>').join(''))
}
let pausedProfile
function study(){
  if(window.frameElement?.id==='gardenFrame'){parent.closeGarden(true);return}
  if(!state.study||!readProfile())return go('garden',0,'Progression inaccessible. Vérifie le stockage du navigateur.')
  if(lesson.open)return
  byId('earned').textContent=balance()
  lesson.showModal()
  const current=lesson.querySelector('iframe')
  if(current&&pausedProfile===localStorage.getItem('miho')){
    current.contentWindow.requestGardenLesson()
    return
  }
  // Une autre fenêtre a pu terminer la séance pendant la visite.
  current?.remove()
  const frame=document.createElement('iframe')
  frame.id='gardenLesson'
  frame.title='Leçon du jour'
  frame.src='../../index.html'
  frame.dataset.request='daily'
  lesson.append(frame)
}
byId('backGarden').onclick=()=>lesson.close()
lesson.onclose=async()=>{
  const frame=lesson.querySelector('iframe')
  if(lesson.open)return
  // Conserver le formulaire uniquement pendant une séance en cours.
  if(frame?.contentWindow.pauseGardenLesson?.())pausedProfile=localStorage.getItem('miho')
  else frame?.remove()
  try{await refresh();if(!state)return location.reload();go(state.study?.balance?'rewards':'garden')}catch{warning()}
}
document.querySelector('footer a').onclick=e=>{
  if(state&&!e.ctrlKey&&!e.metaKey){e.preventDefault();study()}
}
async function reconcile(){
  if(!state||busy)return
  const rev=state.rev,previousPlate=state.plate
  try{
    await refresh()
    if(!state)return location.reload()
    if(lesson.open)byId('earned').textContent=balance()
    else if(!root.hidden&&state.rev!==rev){
      if(view==='plate'&&state.plate!==previousPlate)go('garden')
      else if(view!=='plate')render()
    }
  }catch{warning()}
}
window.addEventListener('storage',e=>{
  if(e.key===potager.journal&&!e.newValue){
    reloadSound()
    if(!state&&!lesson.open)return location.reload()
    reconcile()
  }else if(e.key==='miho')reconcile()
})
window.addEventListener('pageshow',reconcile)
window.refreshGarden=reconcile
function render(){
  const tabs=[['garden','Potager'],['book','Recettes'],['stock','Panier']]
  const screen={garden,album,story,memory,rewards,book,stock,plot,recipe,plate:plateView,quiz:challenge,
    gift:()=>'<div class="paper"><b>Marcel · Le chef</b><p>'+[
      'Les tomates et le basilic vont si bien ensemble !','Le croquant des radis sur le pain beurré, quel délice !','Les légumes sont bien frais, merci !','Cette soupe est toute douce. Elle me réchauffe !','Juste ce qu’il faut de sucre, bravo !','Une crêpe dorée des deux côtés, comme je les aime !','Le pain est moelleux au milieu et croustillant sur les bords !','Le basilic parfume très bien cette omelette !'
    ][selected]+'</p></div>'+button('garden','Retour au potager','wide primary')}[view]
  root.innerHTML=`<div class="bar"><b>${state.book.filter(Boolean).length} / 8 recettes</b><b>${state.coins} pièces</b></div>
    <div class="tabs">${tabs.map(([id,name])=>button(id,name,id===view?'active':'')).join('')}</div>
    <div role="status">${message?'<p class="notice">'+message+'</p>':''}</div>
    ${state.plate!==null&&view!=='plate'?button('plate','Servir · '+recipes[state.plate][0],'gold wide'):''}
    ${screen(selected)}
    ${view==='recipe'?button('book','Retour au livre','minor wide'):view==='plot'||view==='quiz'?button('garden','Retour au potager','minor wide'):''}
    <small class="fallback">Sauvegarde sur cet appareil · この端末に保存</small>`
}
function dispatch(cmd){
  const [type,id]=cmd.split(':'),i=Number(id)
  if(type==='watchCook'){
    root.querySelector('.cooking').outerHTML=kitchen(state.plate)
    sound('dish'+state.plate)
    return
  }
  if(type==='deliver')return commit({type,i:state.plate},'memory','Commande livrée · +5 pièces',5,state.deliveries?.length||0)
  if(type==='memory')sound(5)
  if(type==='lesson')return study()
  if(type==='claim'||type==='water'){
    const grow=type==='water',crop=grow?state.plots[i].crop:i
    return commit({type:'redeem',reward:grow?'grow':'item',i:crop,j:i},grow?'garden':'rewards',
      names[crop]+(grow?' · Pousse accélérée !':i<6?' · Une graine gagnée !':' · Une provision gagnée !'),5)
  }
  if(['memory','story','album','rewards','garden','book','stock','plate','recipe'].includes(type)){if(type!=='memory')sound(0);go(type,i);return}
  if(type==='bed'){sound(0);go('plot',i);return}
  if(type==='replay'){
    main.classList.remove('free','gift')
    root.hidden=true
    unlock.hidden=false
    stage=0
    draw()
    window.scrollTo(0,0)
    return
  }
  if(type==='sow')return commit({type,i:selected,j:i},'garden',names[i]+' · La graine est en terre !',1)
  if(type==='pick')return commit({type,i},'garden',names[state.plots[i].crop]+' × 2 dans le panier !',1)
  if(['seed','grow','refill','help'].includes(type)){
    quiz={i:type==='grow'?state.plots[i].crop:i,reward:type,j:i,origin:view,from:selected}
    go('quiz')
    return
  }
  if(type==='answer'){
    if(i!==quiz.i){sound('hint');go('quiz',0,'Encore un essai ! Le mot commence par « '+names[quiz.i][0]+' ».');return}
    const {reward,origin,from}=quiz
    const note=names[i]+' · '+(reward==='grow'?'Pousse accélérée !':reward==='seed'?'Une graine gagnée !':'Une unité ajoutée !')
    return commit({type:'practice',...quiz,answer:i},origin,note,5,from)
  }
  if(type==='retry'){sound('hint');go('recipe',selected,'Relis la consigne. Tu gardes tous tes ingrédients.');return}
  if(type==='cook')return commit({type,i:selected,answer:recipes[selected][3]},'plate',state.book[selected]?'Bon appétit !':'Nouvelle recette découverte !','dish'+selected)
  if(type==='sell')return commit({type,i:state.plate},'garden','Plat vendu · +5 pièces')
  if(type==='give')return commit({type,i:state.plate},'gift','',5,state.plate)
  if(type==='pot'){
    if(state.coins<10){go('garden',0,'Vends un plat pour 5 pièces. Il te manque '+(10-state.coins)+' pièces.');return}
    return commit({type},'garden','Ton pot turquoise décore le jardin !',5)
  }
}
root.onclick=e=>{
  const el=e.target.closest('button[data-cmd]')
  if(el&&!busy)dispatch(el.dataset.cmd)
}
unlock.onclick=async()=>{
  try{await refresh();go('garden',0,'La recette de Marcel est dans ton livre. Retrouve tes graines et tes provisions dans le panier.')}
  catch{warning()}
}
function updateTimes(){
  if(!state||busy||root.hidden||document.hidden)return
  const now=Date.now()
  if(day(now)>state.day||state.plots.some(p=>p&&state.time<p.ready&&p.ready<=now)){
    busy=true
    refresh().then(()=>{if(view==='quiz'&&quiz.reward==='grow'&&state.plots[quiz.j]?.ready<=state.time)go('plot',quiz.j,'La récolte est prête !');else if(view==='plate'&&state.plate===null)go('garden');else if(view!=='quiz'&&view!=='plate')render()}).catch(warning).finally(()=>busy=false)
    return
  }
  state.plots.forEach((p,i)=>{
    if(!p)return
    const clock=byId('clock'+i)||(i===selected&&byId('timeLeft'))
    if(clock&&p.ready>state.time)clock.textContent=countdown(p)
  })
}
setInterval(updateTimes,1000)
document.addEventListener('visibilitychange',updateTimes)
window.addEventListener('served',reward)
refresh().then(s=>{
  if(s){
    unlock.hidden=false
    unlock.textContent='Retrouver mon potager'
    if(stage===0)go('garden')
  }
}).catch(warning)
})()
