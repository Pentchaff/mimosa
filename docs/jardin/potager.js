// Règles du potager. Les indices du catalogue sont persistants, ajouter en fin de liste.
const potager=(()=>{
  const names=['Basilic','Radis','Salade','Tomate','Fraise','Citrouille','Pain','Beurre','Lait','Œuf','Farine','Sucre']
  const jp=['バジル','ラディッシュ','レタス','トマト','いちご','かぼちゃ','パン','バター','牛乳','卵','小麦粉','砂糖']
  const minutes=[1,5,15,60,180,480]
  const recipes=[
    ['Tomates au basilic',[3,0],'Coupe la tomate puis ajoute les feuilles.','Couper la tomate','Mixer les feuilles'],
    ['Tartine aux radis',[6,7,1],'Étale le beurre avant de garnir le pain de radis.','Beurrer le pain','Garnir le pain'],
    ['Salade composée',[2,1,3],'Mélange les trois légumes dans un saladier.','Mélanger les légumes','Faire bouillir les légumes'],
    ['Soupe de citrouille',[5,8],'Fais cuire la citrouille dans le lait avant de mixer.','Faire cuire la citrouille','Mixer la citrouille crue'],
    ['Fraises au sucre',[4,11],'Saupoudre légèrement les fraises de sucre.','Ajouter un peu de sucre','Verser tout le sucre'],
    ['Crêpe',[10,9,8],'Le premier côté est doré. Retourne la crêpe.','La cuire de l’autre côté','La plier en quatre'],
    ['Pain perdu',[6,9,8,7],'Trempe le pain dans le mélange avant de le faire dorer.','Tremper le pain','Faire dorer le pain'],
    ['Omelette au basilic',[9,0,7],'Bats les œufs avant de les verser dans la poêle.','Fouetter les œufs','Verser les œufs entiers']
  ]
  // Chaque date de livraison correspond à un épisode, dans cet ordre immuable.
  const menu=[5,1,7,6,0,2,3,4]
  function order(s){
    const dates=s.deliveries||[]
    return dates.at(-1)===s.day?null:menu[dates.length]??null
  }
  function day(t){
    const d=new Date(t)
    return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()
  }
  const fresh=t=>({schema:1,rev:0,day:day(t),time:t,seeds:minutes.map(()=>1),plots:[null,null],
    stock:names.map((_,i)=>+(i===0||i>=6)),book:recipes.map((_,i)=>+(i===0)),
    plate:null,coins:0,pot:false,practice:0})
  const nat=n=>Number.isSafeInteger(n)&&n>=0
  const index=(i,n)=>nat(i)&&i<n
  function require(ok){if(!ok)throw Error('Action indisponible')}
  function calendarDay(n){
    if(!nat(n)||String(n).length!==8)return false
    const iso=String(n).replace(/^(....)(..)(..)$/, '$1-$2-$3')
    return Number.isFinite(Date.parse(iso))&&new Date(iso).toISOString().startsWith(iso)
  }
  function validate(s){
    require(s&&calendarDay(s.day)&&Number.isFinite(new Date(s.time).getTime()))
    require(s.schema===1&&[s.rev,s.time,s.day,s.coins,s.practice].every(nat)&&typeof s.pot==='boolean')
    for(const [arr,length] of [[s.seeds,6],[s.stock,12],[s.book,8]])require(Array.isArray(arr)&&arr.length===length&&arr.every(nat))
    require(s.plate===null||index(s.plate,8))
    require(Array.isArray(s.plots)&&s.plots.length===2&&s.plots.every(p=>p===null||index(p.crop,6)&&nat(p.ready)&&nat(p.start)&&p.start<=s.time&&p.ready>=p.start&&p.ready<=p.start+minutes[p.crop]*60000))
    if(s.deliveries!==undefined){
      const dates=s.deliveries
      require(Array.isArray(dates)&&dates.length<=menu.length&&dates.every((d,i)=>calendarDay(d)&&d<=s.day&&(!i||dates[i-1]<d)))
    }
    if(s.study!==undefined){
      const ledger=s.study
      require(ledger&&nat(ledger.cursor)&&nat(ledger.balance))
      const partial=ledger.partial
      require(partial&&typeof partial==='object'&&!Array.isArray(partial))
      require(Object.entries(partial).every(([key,n])=>String(Number(key))===key&&index(Number(key),40)&&nat(n)))
    }
    return s
  }
  // La séance passe de session à history au bilan. Premier relevé sans rétroactivité.
  function sync(old,{history=[],session}){
    if(!Array.isArray(history)||history.length<(old.study?.cursor||0))return old
    const s=structuredClone(old)
    const ledger=s.study??={cursor:history.length,balance:0,partial:{}}
    while(ledger.cursor<history.length){
      const h=history[ledger.cursor++]
      if(!index(h?.i,40)||!nat(h.total))return old
      ledger.balance+=Math.max(0,h.total+Number(h.compared===true)-(ledger.partial[h.i]||0))
      ledger.partial={}
    }
    if(index(session?.i,40)&&session.attempts){
      const n=Object.values(session.attempts).filter(v=>typeof v==='boolean'||v==='compare').length
      const previous=ledger.partial[session.i]||0
      if(n>previous){
        if(old.study)ledger.balance+=n-previous
        ledger.partial[session.i]=n
      }
    }
    if(JSON.stringify(old.study)===JSON.stringify(ledger))return old
    s.rev++
    return validate(s)
  }
  function tick(s,t){
    s.time=Math.max(s.time,t)
    const today=day(s.time)
    if(today>s.day){
      for(let i=6;i<12;i++)s.stock[i]=Math.max(1,s.stock[i])
      s.day=today
    }
  }
  function apply(old,a,t){
    const s=structuredClone(validate(old))
    require(a.rev===s.rev)
    tick(s,t)
    const {i,j}=a,p=s.plots[i]
    switch(a.type){
      case 'tick':break
      case 'sow':
        require(index(i,2)&&!p&&index(j,6)&&s.seeds[j]>0)
        s.seeds[j]--
        s.plots[i]={crop:j,start:s.time,ready:s.time+minutes[j]*60000}
        break
      case 'pick':
        require(index(i,2)&&p&&s.time>=p.ready)
        s.stock[p.crop]+=2
        s.plots[i]=null
        break
      case 'redeem':case 'practice':
        require(index(i,12))
        if(a.type==='redeem'){
          require(s.study?.balance>0)
          s.study.balance--
        }else{
          require(a.answer===i)
          s.practice++
        }
        if(a.reward==='grow'){
          require(index(j,2)&&s.plots[j]?.crop===i&&s.plots[j].ready>s.time)
          s.plots[j].ready=Math.max(s.time,s.plots[j].ready-300000)
        }else if(a.reward==='help'){
          const target=order(s)
          require(a.type==='practice'&&target!==null&&recipes[target][1].includes(i)&&!s.stock[i]&&s.plate!==target)
          s.stock[i]++
        }else if(i<6)s.seeds[i]++
        else s.stock[i]++
        break
      case 'cook':
        require(index(i,8)&&s.plate===null&&a.answer===recipes[i][3])
        for(const k of recipes[i][1]){require(s.stock[k]>0);s.stock[k]--}
        s.book[i]++
        s.plate=i
        break
      case 'deliver':
        require(index(i,8)&&s.plate===i&&order(s)===i)
        s.deliveries??=[]
        s.deliveries.push(s.day)
        s.coins+=5
        s.plate=null
        break
      case 'sell':case 'give':
        require(index(i,8)&&s.plate===i)
        if(a.type==='sell')s.coins+=5
        s.plate=null
        break
      case 'pot':
        require(s.coins>=10&&!s.pot)
        s.coins-=10
        s.pot=true
        break
      default:require(false)
    }
    s.rev++
    return validate(s)
  }
  function restoreGarden(garden,cursor){
    if(!garden)return null
    return validate({...garden,study:{cursor,balance:garden.study?.balance??0,partial:{}}})
  }
  const journal='mimosa.restore',soundKey='mimosa.jardin.son'
  function writeLocal(key,value){
    if(value===null)localStorage.removeItem(key)
    else localStorage.setItem(key,value)
    require(localStorage.getItem(key)===value)
  }
  // Sous transaction exclusive, le jeton confirme que le jardin a été écrit.
  // Sinon les anciennes valeurs restent disponibles, même après fermeture.
  function recover(token){
    const raw=localStorage.getItem(journal)
    if(!raw)return
    const old=JSON.parse(raw)
    if(old.id!==token){
      // Annuler dans l’ordre inverse pour ne jamais dépasser le quota initial.
      writeLocal(soundKey,old.sound)
      writeLocal('miho',old.profile)
    }
    writeLocal(journal,null)
  }
  return {restoreGarden,journal,soundKey,writeLocal,recover,menu,order,names,jp,minutes,recipes,day,apply,fresh,validate,sync}
})()
if(typeof module!=='undefined')module.exports=potager
