// A fixed modal above the phone, including when the desktop controls are visible.
function fitPocket(dialog){
 function fit(){
  const r=canvas.getBoundingClientRect()
  dialog.classList.toggle('sideBySide',r.width>=.8*r.height)
  Object.assign(dialog.style,{left:r.left+r.width/2+'px',top:r.top+r.height/2+'px',
   width:r.width+'px',height:r.height+'px'})
 }
 const bounds=new ResizeObserver(()=>{if(dialog.open)fit()})
 bounds.observe(canvas)
 window.addEventListener('resize',()=>{if(dialog.open)fit()})
 return fit
}
function purse(id,s){
 const el=$(id)
 el.replaceChildren()
 for(const k of ['coins','gems']){
  const cell=document.createElement('span')
  cell.setAttribute('aria-label',s[k]+' '+k)
  cell.append(pondMap.pass.icon({kind:k,amount:1},false))
  cell.append(s[k].toLocaleString('en-US'));el.append(cell)
 }
}
function createPondRewards(wallet,daily){
 const sheet=$('quests'),fit=fitPocket(sheet),notice=$('questNotice')
 const today=daily.today,rules=pondEconomy
 const progress=()=>rules.day(wallet.balances,today())
 let receipt,used,midnight,timer,showingDay,active
 function reset(){receipt=null;used=false}
 const icon=(kind,amount=1)=>pondMap.pass.icon({kind,amount},false)
 function remaining(end){
  const minutes=Math.max(1,Math.ceil((end-Date.now())/60000)),hours=Math.floor(minutes/60)
  return hours>=24?Math.floor(hours/24)+'d '+hours%24+'h':hours+'h '+minutes%60+'m'
 }
 function tick(){
  const now=new Date()
  $('bonusTime').textContent='Resets in '+remaining(now.setHours(24,0,0,0))
  if(active)sheet.querySelectorAll('.eventTimer b').forEach(el=>el.textContent=remaining(active.end))
 }
 function specials(e,ready){
  $('seasonBoard').hidden=!e
  const cards=$('specialCards')
  cards.replaceChildren()
  if(!e)return
  const q=rules.quote(wallet.balances,e.id)
  if(!q)return
  const winter=e.id==='christmas'
  for(const free of [true,false]){
   const card=document.createElement('article'),done=free?!ready:q.claimed
   const title=free?(winter?'Winter Gift':'Festival Gift'):(winter?q.name:'Black Friday')
   card.innerHTML='<h3>'+title+'</h3><span class="eventTimer" aria-label="Time remaining"><i class="eventClock"><i></i><i></i><i></i></i><b></b></span>'+
    '<p>'+(free?'A free gift from Luma':'Limited shop bundle')+'</p>'+
    '<div class="eventArt"></div><div class="eventPrize"><strong>Rewards</strong><div><span>'+(free?150:q.coins)+'</span>'+(free?'':'<span>'+q.gems+'</span>')+'</div>'+
    '<button '+(done?'disabled':'')+'>'+(done?'Collected':free?'Collect':'View bundle')+'</button></div>'
   if(free)card.querySelector('.eventArt').innerHTML='<i class="shopParcel"></i>'
   else card.querySelector('.eventArt').append(icon('chest'))
   const reward=card.querySelector('.eventPrize span')
   reward.prepend(icon('coins'))
   if(!free)reward.nextElementSibling.prepend(icon('gems'))
   reward.parentNode.setAttribute('aria-label',free?'150 coins':q.coins+' coins and '+q.gems+' gems')
   card.querySelector('button').onclick=()=>{
    if(!sheet.open||!card.isConnected||rules.calendar()?.key!==e.key){refresh();return}
    if(!free){sheet.close();pondMap.shop.open('bundles');return}
    if(wallet.updateDaily(s=>rules.gift(s,e.key))){
     audio('win',1.12);notice.textContent='Added 150 coins'+(wallet.persistent?'':' · Session only')
    }
    refresh()
   }
   cards.append(card)
  }
 }
 function refresh(){
  active=rules.calendar();showingDay=today()
  const ready=active&&!wallet.balances.festivalGifts?.includes(active.key)
  $('events').classList.toggle('questReady',!!ready)
  $('events').setAttribute('aria-label','Events and daily rewards'+(ready?', free gift available':''))
  if(!sheet.open)return
  purse('questPurse',wallet.balances)
  specials(active,ready)
  const d=progress(),chosen=showingDay%3
  $('dailyExtras').replaceChildren()
  for(const [kind,label] of [['coins','100 coins'],['power','1 '+powers[chosen]]]){
   const btn=document.createElement('button')
   btn.disabled=d.claims.includes(rules.bonusKeys[kind])
   btn.dataset.bonus=kind
   if(!btn.disabled)btn.setAttribute('aria-label','Watch an ad for '+label)
   btn.innerHTML='<strong>'+label+'</strong><span>'+(btn.disabled?'Claimed':'Watch')+'</span>'
   btn.prepend(icon(kind==='power'?powers[chosen].toLowerCase():kind,kind==='coins'?100:2))
   btn.onclick=()=>{
    if(!sheet.open||!btn.isConnected||today()!==showingDay){refresh();return}
    const ok=wallet.updateDaily(s=>rules.claim(s,today(),kind,chosen,daily.defaults))
    if(ok)audio('win',1.12)
    notice.textContent=ok?'Added '+label+(wallet.persistent?'':' · Session only'):'Already claimed'
    refresh()
   }
   $('dailyExtras').append(btn)
  }
  tick()
 }
 function open(bonuses=false){
  if(sheet.open)return
  wallet.reload();fit();sheet.showModal()
  if(!$('eventPass').querySelector('canvas')){
   $('eventPass').querySelector('i').append(icon('wings'))
   wallet.paintBadge($('eventSpin').querySelector('canvas'))
  }
  notice.textContent=wallet.persistent?'':'Saving unavailable · Session only'
  refresh();$('questClose').focus({preventScroll:true})
  const scroll=$('eventScroll')
  scroll.scrollTop=bonuses?scroll.scrollHeight:0
  clearInterval(timer);timer=setInterval(tick,15000)
 }
 sheet.onclose=()=>{clearInterval(timer)}
 $('questClose').onclick=()=>sheet.close()
 $('explorers').onclick=()=>{sheet.close();rescue.events()}
 $('eventCalendar').onclick=()=>{sheet.close();daily.open()}
 $('eventSpin').onclick=()=>{sheet.close();wallet.open()}
 $('eventPass').onclick=()=>{sheet.close();pondMap.pass.open();$('passTasks').click()}
 function schedule(){
  clearTimeout(midnight)
  const now=new Date(),next=new Date(now)
  next.setHours(24,0,0,50)
  midnight=setTimeout(syncDay,next-now)
 }
 function syncDay(){
  if(today()!==showingDay){
   notice.textContent='';refresh()
   window.dispatchEvent(new Event('pond-calendar'))
  }else if(sheet.open)tick()
  schedule()
 }
 schedule()
 window.addEventListener('storage',e=>{
  if(e.key==='luma.pond.preview.spin.v1'){wallet.reload();refresh()}
 })
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)syncDay()})
 refresh()
 function record(n,stars){
  if(receipt)return
  wallet.updateDaily(s=>{
   const first=s.levelStars?.[n]==null&&!s.rescues?.[n]
   starCup.record(s,n,stars,Date.now())
   saveClear(s,n,stars)
   receipt=rules.win(s,today(),n,stars,first,used)
   return true
  })
  refresh()
 }
 function victoryRow(actions,sample){
  const r=sample||receipt
  if(!r)return
  const note=document.createElement('section')
  note.className='banked';note.setAttribute('role','status')
  function update(){
   const amount=r.coins+(r.claimed?r.extra:0)
   note.textContent='Earned '+amount+' gold'+(r.gems?' and '+r.gems+' gems':'')
  }
  update();actions.prepend(note)
  if(r.extra&&!r.claimed&&(sample||r.date===today())){
   const b=document.createElement('button')
   b.className='demoClaim'
   b.innerHTML='<b>2× coins</b><small>'+r.coins+' → '+(r.coins*2)+' gold</small>'
   b.setAttribute('aria-label','Watch a video to double coins from '+r.coins+' to '+(r.coins*2)+' gold')
   b.onclick=()=>{
    if((!sample&&receipt!==r)||!ended||b.disabled)return
    const ok=sample?(r.claimed=true):wallet.updateDaily(s=>rules.boost(s,today(),r))
    if(ok){audio('win',1.14);update();victory.paid()}
    b.disabled=true;b.removeAttribute('aria-label');b.textContent=ok?'Coins doubled!':'Offer ended'
   }
   actions.insertBefore(b,note.nextSibling)
  }
  return r
 }
 function secondChance(){
  if(level<3||mode==='Rescue'||mode==='Frenzy'||used||firstSteps.active||
    balls.length<4||cleared*2<total)return false
  wallet.reload()
  const count=Math.ceil(balls.length/2),canAd=progress().saves<2
  if(!canAd&&wallet.balances.coins<900)return false
  const tip='Clear '+count+' of '+balls.length+' marbles'
  show('<section class="secondChance"><canvas width="640" height="328" aria-hidden="true"></canvas><div class="chancePaper"><h3 aria-label="Second chance"></h3><p>Level '+level+' · '+score.toLocaleString('en-US')+' points</p>'+
   '<strong>'+tip+'</strong><p>Keep score and powers.</p>'+
   (canAd?'<button class="demoClaim" id="saveDemo" aria-label="Watch an ad to clear '+count+' marbles">Clear '+count+' marbles</button>':'')+
   '<button id="saveCoins">Use 900 coins</button><small id="saveBalance"></small><div>'+
   btn('reset','Retry free')+btn('levels','Levels')+'</div></div></section>',false)
  restPanel.portrait(modal.querySelector('.secondChance>canvas'),3.15)
  modal.querySelector('.secondChance h3').append(ribbonTitle('Second chance'))
  function showFunds(){
   $('saveCoins').disabled=wallet.balances.coins<900
   $('saveBalance').textContent='Balance · '+wallet.balances.coins.toLocaleString('en-US')+' coins'
  }
  showFunds()
  function resume(method){
   if(used||!ended||!$('saveCoins'))return
   if(!wallet.updateDaily(s=>rules.continueRound(s,today(),method))){
    showFunds()
    if(method==='demo')$('saveDemo').disabled=true
    return
   }
   used=true
   const removed=balls.splice(-count)
   cleared+=removed.filter(b=>!b.added).length
   // Keep the remaining chain in order, with the front safely clear of the pit.
   const head=Math.min(balls.at(-1).s,lengthPx-3*D)
   balls.forEach((b,i)=>b.s=Math.max(R+6,head-D*(balls.length-1))+i*D)
   if(!balls.some(b=>b.c===loaded))loaded=pick()
   if(!balls.some(b=>b.c===next))next=pick()
   plunge=0;ended=started=false;chosenHint=balls.at(-1)
   join=shot=swapAnim=aim=drag=null;wait=combo=0;fx=[]
   dismiss();sync();board();canvas.focus({preventScroll:true})
  }
  if(canAd)$('saveDemo').onclick=()=>resume('demo')
  $('saveCoins').onclick=()=>resume('coins')
  modal.querySelector('[data-action="reset"]').focus({preventScroll:true})
  return true
 }
 return {open,reset,record,victoryRow,secondChance,
  get won(){return !!receipt},get waiting(){return used&&!started}}
}

const usd=n=>'$'+(n/100).toFixed(2)
function createPondOffers(wallet,onChange){
 const sheet=$('packs'),list=$('packList'),fit=fitPocket(sheet),rules=pondEconomy
 $('packClose').onclick=()=>sheet.close()
 const items=q=>['gems','coins'].filter(k=>q[k]).map(k=>q[k].toLocaleString('en-US')+' '+k).join(' + ')
 const art=q=>{
  if(!q.event)return pondMap.pass.icon({kind:q.gems?'gems':'coins',amount:q.gems||q.coins},false)
  const el=document.createElement('i')
  el.className='shopParcel'
  return el
 }
 const saleLabel=q=>q.first?'First purchase · '+q.discount+'% off':q.discount?'Save '+q.discount+'%':'One-time purchase'
 function review(q){
  if(sheet.open)return
  const card=$('packReview')
  card.innerHTML='<div><h3 aria-label="Confirm pack"></h3>'+
   '<strong>'+items(q)+'</strong><p>'+(q.event?'Save '+usd(q.savings)+' vs. separate packs':'Enough for '+q.covers)+'</p>'+
   (q.discount?'<p class="saleReview"><s>'+usd(q.cents)+'</s> '+usd(q.due)+'</p>':'')+
   '<p>Demo only · No charge</p>'+
   '<button id="confirmPack">Confirm US'+usd(q.due)+'</button><button id="cancelPack">Cancel</button></div>'
  card.prepend(art(q))
  card.querySelector('h3').append(ribbonTitle('Confirm pack'))
  $('cancelPack').onclick=()=>sheet.close()
  $('confirmPack').onclick=()=>{
   if(!sheet.open)return
   const ok=wallet.updateDaily(s=>rules.purchase(s,q))
   if(ok)audio('win',1.15)
   sheet.close()
   onChange(ok?'Added '+items(q):'Offer changed. Please check the price.')
  }
  fit();sheet.showModal();$('cancelPack').focus({preventScroll:true})
 }
 function render(category){
  const event=rules.calendar()?.id
  const bundle=category==='bundles'
  const ids=bundle?[event]:Object.keys(rules.packs).filter(id=>rules.packs[id][category]&&!rules.packs[id].parts)
  list.innerHTML='<div class="packGrid"></div>'
  $('packDiscount').textContent=''
  const quotes=ids.map(id=>rules.quote(wallet.balances,id)).filter(Boolean)
  const best=bundle?null:quotes.reduce((a,b)=>b[category]*a.due>a[category]*b.due?b:a)
  for(const q of quotes){
   const id=q.id
   const b=document.createElement('button')
   b.dataset.pack=id;b.disabled=q.claimed
   if(list.firstChild.childElementCount===0&&q.discount)$('packDiscount').textContent=saleLabel(q)
   const original=q.discount?'<s>'+usd(q.cents)+'</s> ':''
   if(!bundle&&q.discount){
    b.className='packSale'
    b.innerHTML='<em>'+(best===q?'Best rate':q.discount+'% OFF')+'</em><b>'+items(q)+'</b><div>'+original+'<span>'+usd(q.due)+'</span></div>'
    b.prepend(art(q))
    b.setAttribute('aria-label',items(q)+', '+(best===q?'Best rate, ':'')+saleLabel(q)+', was '+usd(q.cents)+', now US'+usd(q.due))
   }else{
    b.innerHTML=(bundle?'<strong>'+q.name+'</strong>':'')+'<b>'+items(q)+'</b>'+
     (bundle?'<small>'+usd(q.list)+' separately · One per event</small>':'')+
     '<span>'+(q.claimed?'Collected':original+usd(q.due))+'</span>'
    b.prepend(art(q))
   }
   b.onclick=()=>review(q)
   list.firstChild.append(b)
  }
 }
 window.addEventListener('pond-calendar',()=>{
  if(sheet.open&&list.querySelector('[data-pack="christmas"],[data-pack="friday"]'))sheet.close()
 })
 return {render}
}
