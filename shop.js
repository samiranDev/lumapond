// All purchases use the preview wallet. One write covers both debit and grant.
function createPondShop(wallet,daily,coin,gem){
 const sheet=$('pondShop'),gift=$('shopGift'),goods=$('shopGoods'),detail=$('shopDetail')
 const tab=document.querySelector('.pondLink[data-illustration="4"]')
 const confirm=$('shopConfirm'),message=$('shopMessage')
 const pals=[
  {name:'Pip',kind:'duckling',price:3,x:4},
  {name:'Rosie',kind:'butterfly',price:5,x:412},
  {name:'Splash',kind:'dragon',price:8,x:826}
 ]
 const catalog=powers.map((name,i)=>({name,price:[150,200,250][i],unit:'coins',id:i}))
  .concat(pals.map(p=>({...p,unit:'gems'})))
 const cards=[],status=()=>wallet.balances.shop
 const owned=item=>!!item.kind&&status()?.owned.includes(item.name)
 const wearing=item=>owned(item)&&status().active===item.name
 const readyGift=()=>daily.today()>(status()?.last||0)
 const newShop=()=>({last:0,owned:[],active:null})
 let selected=null,action='',raf,timer,midnight,lastFrame
 const amount=(n,unit)=>n.toLocaleString('en-US')+' '+(n===1?unit.slice(0,-1):unit)
 tab.setAttribute('aria-haspopup','dialog')
 tab.setAttribute('aria-controls',sheet.id)
 function badge(){
  tab.classList.toggle('dailyReady',readyGift())
  tab.setAttribute('aria-label',readyGift()?'Shop, free gift ready':'Shop')
 }
 function money(el){
  const saved=c
  try{
   c=el.getContext('2d')
   const k=el.width/42
   c.setTransform(k,0,0,k,el.width/2,el.height/2)
   c.clearRect(-21,-21,42,42)
   ;(el.dataset.money==='coins'?coin:gem)(0,0)
  }finally{c=saved}
 }
 function pet(g,p,x,y,w,t){
  const beat=sin(3*t)
  g.save()
  g.translate(x,y+w*.042*beat)
  g.rotate(.065*sin(4*t))
  // The four subjects share one transparent atlas. Preserve the source aspect.
  g.drawImage(art.shop,p.x,838,410,410,-w/2,-w/2,w,w)
  g.restore()
 }
 function companion(g,t){
  const p=pals.find(p=>wearing(p))
  if(p)pet(g,p,25+3*sin(t*2),145,47,t)
 }
 function animate(now){
  if(!sheet.open||document.hidden)return
  if(!reduced)raf=requestAnimationFrame(animate)
  const frame=reduced?0:floor(now*.03)
  if(lastFrame===frame)return
  lastFrame=frame
  for(const item of selected?[selected]:catalog){
   const el=selected?detail.querySelector('canvas'):item.art
   const g=el.getContext('2d'),r=el.width/2,t=reduced?0:frame/30
   g.clearRect(0,0,el.width,el.height)
   if(item.kind)pet(g,item,r,r,1.88*r,t)
   else energy.draw(g,item.id,r,r,r*.82,t*1.5,.2)
  }
 }
 function restart(){
  cancelAnimationFrame(raf);lastFrame=-1;animate(performance.now())
 }
 function notify(text){
  clearTimeout(timer)
  message.textContent=text+(wallet.persistent?'':' · Session only')
  timer=setTimeout(()=>message.textContent='',2600)
 }
 for(const item of catalog){
  const card=document.createElement('button')
  card.type='button'
  card.innerHTML='<canvas width="160" height="160" aria-hidden="true"></canvas><b></b><span><canvas width="84" height="84" aria-hidden="true"></canvas><strong></strong></span>'
  card.querySelector('b').textContent=item.name
  card.querySelector('span canvas').dataset.money=item.unit
  item.art=card.firstElementChild
  card.onclick=()=>{
   message.textContent=''
   selected=item;refresh();restart();$('shopItem').focus()
  }
  $(item.kind?'shopPets':'shopShots').append(card)
  cards.push(card)
 }
 function offer(item){
  if(wearing(item))return 'Put away'
  if(owned(item))return 'Equip'
  if(wallet.balances[item.unit]<item.price)return 'Spin & Earn'
  return 'Buy for '+amount(item.price,item.unit)
 }
 function refresh(){
  badge()
  if(!sheet.open)return
  for(const [id,key] of [['shopCoins','coins'],['shopGems','gems']]){
   const n=wallet.balances[key]
   $(id).textContent=n.toLocaleString('en-US')
   $(id).style.fontSize=n>999999?'.68em':n>9999?'.85em':''
   $(id).parentElement.setAttribute('aria-label',amount(n,key))
  }
  gift.disabled=!readyGift()
  gift.querySelector('strong').textContent=gift.disabled?'Claimed':'Claim'
  goods.hidden=!!selected;detail.hidden=!selected
  catalog.forEach((item,i)=>{
   const card=cards[i],label=wearing(item)?'Equipped':owned(item)?'Owned':''
   card.querySelector('strong').textContent=label||item.price
   card.querySelector('span canvas').hidden=!!label
   card.classList.toggle('equipped',!!wearing(item))
   card.setAttribute('aria-label',item.name+', '+(label||amount(item.price,item.unit))+', view details')
  })
  if(!selected)return
  const item=selected,need=item.price-wallet.balances[item.unit]
  $('shopItem').textContent=item.name+(item.kind?'':' shot')
  $('shopAbout').textContent=item.kind?'A baby '+item.kind+' to keep Luma company on Home. Yours to keep.':intro[item.id]+'. Adds one spare shot.'
  $('shopStatus').textContent=owned(item)?(wearing(item)?'With Luma on Home':'In your collection'):
   need>0?amount(item.price,item.unit)+' · Need '+need+' more':item.kind?'Equips on Home':'Spare shots saved: '+daily.reserve(item.id)
  confirm.textContent=action=offer(item)
 }
 function back(){
  const previous=selected
  selected=null;refresh();restart()
  cards[catalog.indexOf(previous)]?.focus()
 }
 gift.onclick=()=>{
  const ok=wallet.updateDaily(s=>{
   const shop=s.shop??=newShop(),stamp=daily.today()
   if(stamp<=shop.last)return false
   shop.last=stamp;s.coins+=150;s.gems++
   return true
  })
  refresh()
  if(ok){audio('win',1.1);notify('+150 coins and 1 gem')}
 }
 confirm.onclick=()=>{
  const item=selected
  if(!item)return
  wallet.reload()
  // A wallet change in another tab must never turn an equip into a purchase.
  if(action!==offer(item)){refresh();return}
  if(action==='Spin & Earn'){close();wallet.open();return}
  const ok=wallet.updateDaily(s=>{
   if(action!==offer(item))return false
   const shop=s.shop??=newShop()
   if(!owned(item)){
    if(s[item.unit]<item.price)return false
    s[item.unit]-=item.price
    if(item.kind)shop.owned.push(item.name)
    else (s.daily??=daily.defaults()).bonus[item.id]++
   }
   if(item.kind)shop.active=wearing(item)?null:item.name
   return true
  })
  if(!ok){refresh();return}
  back();audio('win',1.12)
  notify(item.kind?item.name+(wearing(item)?' joined Luma!':' put away'):'+1 '+item.name+' shot saved')
 }
 function fit(){
  const r=$('pondHome').getBoundingClientRect()
  Object.assign(sheet.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'})
 }
 function open(){
  if(sheet.open)return
  wallet.reload();selected=null;message.textContent=''
  fit();sheet.showModal()
  sheet.querySelectorAll('[data-money]').forEach(money)
  refresh();restart();$('shopClose').focus()
  if(!wallet.persistent)notify('Saving unavailable')
 }
 function close(){
  cancelAnimationFrame(raf);clearTimeout(timer)
  sheet.close();pondMap.animate(0,true)
 }
 $('shopClose').onclick=close
 $('shopBack').onclick=back
 sheet.oncancel=e=>{e.preventDefault();selected?back():close()}
 new ResizeObserver(()=>{if(sheet.open)fit()}).observe($('pondHome'))
 window.addEventListener('resize',()=>{if(sheet.open)fit()})
 window.addEventListener('storage',e=>{
  if(e.key!=='luma.pond.preview.spin.v1')return
  wallet.reload();refresh()
  if(!sheet.open&&pondMap.active)pondMap.animate(0,true)
 })
 function schedule(){
  clearTimeout(midnight)
  const date=new Date(Date.now());date.setHours(24,0,0,50)
  midnight=setTimeout(()=>{refresh();schedule()},max(100,date-Date.now()))
 }
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden){cancelAnimationFrame(raf);return}
  wallet.reload();refresh();schedule();if(sheet.open)restart()
 })
 badge();schedule()
 return {open,companion}
}
