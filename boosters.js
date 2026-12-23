// Inventory belongs to the same wallet in the shop, the picker and on the board.
function shotPrices(container,i,wallet,daily,done){
 container.replaceChildren()
 for(const unit of ['coins','gems']){
  const price=pondEconomy.boosters[i][unit],b=document.createElement('button')
  b.dataset.unit=unit
  b.disabled=wallet.balances[unit]<price
  b.setAttribute('aria-label','Buy one '+powers[i]+' for '+price+(unit==='coins'?' gold coins':' gems'))
  b.append('Buy',pondMap.pass.icon({kind:unit,amount:1},false),String(price))
  b.onclick=()=>{
   if(!b.isConnected||b.disabled||!container.closest('dialog').open)return
   b.disabled=true
   done(wallet.updateDaily(s=>pondEconomy.buyBooster(s,i,unit,daily.defaults)))
  }
  container.append(b)
 }
}

function createBoosters(wallet,daily){
 const sheet=$('boosters'),fit=fitPocket(sheet),play=$('boostPlay'),watch=$('boostVideo')
 const cards=$('boostCards'),prices=$('boostBuy'),notice=$('boostNotice')
 let selected,n,launch,previous,lesson,animation,lastFrame
 // Use the same 30 fps glass animation as the Shop. Only the three cores repaint.
 function animate(now){
  if(!sheet.open||document.hidden)return
  const frame=reduced?0:Math.floor(now*.03)
  if(frame!==lastFrame){
   for(const card of cards.children)pondMap.pass.paintMarble(card.firstElementChild,frame/30)
   lastFrame=frame
  }
  if(!reduced)animation=requestAnimationFrame(animate)
 }
 function restart(){
  cancelAnimationFrame(animation)
  lastFrame=-1
  animate(performance.now())
 }
 document.addEventListener('visibilitychange',restart)
 function select(i){
  selected=i===selected?-1:i
  refresh()
 }
 function renderCards(){
  if(cards.children.length)return
  $('boostTitle').append(ribbonTitle('Boosters'))
  $('boostTitle').setAttribute('aria-label','Boosters')
  powers.forEach((name,i)=>{
   const b=document.createElement('button')
   b.append(pondMap.pass.icon({kind:name.toLowerCase()},false),name,document.createElement('b'))
   b.onclick=()=>select(i)
   cards.append(b)
  })
 }
 function refresh(message=''){
  if(!sheet.open)return
  purse('boostPurse',wallet.balances)
  powers.forEach((name,i)=>{
   const b=cards.children[i],count=daily.reserve(i)
   b.setAttribute('aria-pressed',selected===i)
   b.setAttribute('aria-label',name+', '+count+' in stock. '+intro[i])
   b.lastChild.textContent=count
  })
  const chosen=selected>=0,owned=chosen&&daily.reserve(selected)>0
  $('boostEffect').textContent=chosen?intro[selected]:'Tap a booster for details and prices'
  if(chosen){
   shotPrices(prices,selected,wallet,daily,ok=>{
    if(ok)audio('win',1.12)
    refresh(ok?'+1 '+powers[selected]+' saved':'Check your balance')
   })
  }else{
   prices.textContent=''
  }
  const d=pondEconomy.day(wallet.balances,daily.today())
  watch.disabled=!!d.mystery?.includes(n)
  watch.textContent=watch.disabled?'Random booster claimed':'Watch for a random booster'
  const ready=owned&&!lesson
  play.textContent=ready?'Play with '+powers[selected]:'Play'
  notice.textContent=message||(lesson?'Practice round · Boosters stay saved':
   ready?'One shot spent when you fire':chosen?'Buy one or play without it':'No booster needed to play')
 }
 function leave(start){
  if(!sheet.open)return
  const go=launch
  launch=null
  cancelAnimationFrame(animation)
  sheet.close();paused=previous;last=performance.now()
  if(!start)return
  go()
  if(selected>=0&&!firstSteps.active&&powerCount(selected))arm=selected
  sync();board()
 }
 function open(number,start){
  if(sheet.open)return
  n=number;launch=start;previous=paused;paused=true;aim=drag=null
  wallet.reload()
  lesson=n===1&&firstSteps.needsIntro
  selected=-1
  $('boostLevel').textContent='Level '+n+' · '+names[n-1]
  renderCards();fit();sheet.showModal();refresh();restart()
  play.focus({preventScroll:true})
 }
 watch.onclick=()=>{
  if(!sheet.open||watch.disabled)return
  watch.disabled=true
  let won
  const ok=wallet.updateDaily(s=>{
   won=pondEconomy.mystery(s,daily.today(),n,daily.defaults)
   return won>=0
  })
  if(ok){selected=won;audio('win',1.14)}
  refresh(ok?'+1 '+powers[won]+(lesson?' saved for later':' selected'):'Already claimed today')
 }
 play.onclick=()=>leave(true)
 $('boostClose').onclick=()=>leave(false)
 sheet.oncancel=e=>{e.preventDefault();leave(false)}
 window.addEventListener('storage',e=>{
  if(sheet.open&&e.key==='luma.pond.preview.spin.v1'){wallet.reload();refresh()}
 })
 window.addEventListener('pond-calendar',()=>refresh())
 return {open}
}
