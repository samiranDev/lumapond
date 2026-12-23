// All purchases use the preview wallet. One write covers both debit and grant.
function createPondShop(wallet,daily,coin,gem){
 const sheet=$('pondShop'),gift=$('shopGift'),goods=$('shopGoods'),detail=$('shopDetail')
 const tab=document.querySelector('.pondLink[data-illustration="4"]')
 const confirm=$('shopConfirm'),message=$('shopMessage')
 const pals=[
  {name:'Pip',kind:'duckling',price:3},
  {name:'Rosie',kind:'butterfly',price:5},
  {name:'Splash',kind:'dragon',price:8}
 ]
 const catalog=powers.map((name,i)=>({name,price:pondEconomy.boosters[i].coins,unit:'coins',id:i}))
  .concat(pals.map(p=>({...p,unit:'gems'})))
 let category='items'
 const tabs=[...$('shopTabs').children]
 const offers=createPondOffers(wallet,text=>{
  refresh();notify(text)
  const active=tabs.find(b=>b.dataset.category===category)
  active.focus({preventScroll:true})
 })
 for(const b of tabs)b.onclick=()=>{
  if(!selected&&category===b.dataset.category)return
  selected=null;category=b.dataset.category;message.textContent=''
  refresh();restart()
 }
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
 let palModel,previewModel
 function pet(g,p,x,y,w,t,large=false){
  const rig=large?(previewModel??=createPondModel(1.25)):(palModel??=createPondModel(.75))
  const frame=rig.companion(pondPalPose,p.kind,reduced?0:t)
  g.drawImage(frame,x-w/2,y-w/2,w,w)
 }
 function companion(g,t){
  const p=pals.find(p=>wearing(p))
  if(!p)return
  if(p.kind==='duckling')pet(g,p,30,166,44,t)
  else{
   const butterfly=p.kind==='butterfly',phase=t*tau/(butterfly?5:4)
   pet(g,p,28+5*sin(phase),butterfly?132+12*sin(2*phase):146+7*sin(phase),48,t)
  }
 }
 function animate(now){
  if(!sheet.open||document.hidden||category!=='items')return
  if(!reduced)raf=requestAnimationFrame(animate)
  const frame=reduced?0:floor(now*.03)
  if(lastFrame===frame)return
  lastFrame=frame
  for(const item of selected?[selected]:catalog){
   const el=selected?detail.querySelector('canvas'):item.art
   const g=el.getContext('2d'),r=el.width/2,t=reduced?0:frame/30
   g.clearRect(0,0,el.width,el.height)
   if(item.kind)pet(g,item,r,r,2*r,t,!!selected)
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
  if(wallet.balances[item.unit]<item.price)return 'Gem packs'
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
  const hasBundle=!!pondEconomy.calendar()
  if(!hasBundle&&category==='bundles')category='items'
  for(const b of tabs){
   b.hidden=b.dataset.category==='bundles'&&!hasBundle
   b.setAttribute('aria-pressed',b.dataset.category===category)
  }
  $('shopOffers').hidden=category==='items'
  if(category!=='items')offers.render(category)
  gift.disabled=!readyGift()
  gift.querySelector('strong').textContent=gift.disabled?'Claimed':'Claim'
  goods.hidden=!!selected||category!=='items';detail.hidden=!selected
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
  confirm.hidden=!item.kind
  $('shopPrices').hidden=!!item.kind
  if(!item.kind){
   $('shopStatus').textContent='In stock · '+daily.reserve(item.id)
   shotPrices($('shopPrices'),item.id,wallet,daily,ok=>{
    if(ok){audio('win',1.12);back();notify('+1 '+item.name+' saved')}
    else{refresh();notify('Check your balance')}
   })
  }else{
   $('shopStatus').textContent=owned(item)?(wearing(item)?'With Luma on Home':'In your collection'):
    need>0?amount(item.price,item.unit)+' · Need '+need+' more':'Equips on Home'
   confirm.textContent=action=offer(item)
  }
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
   shop.last=stamp;s.coins+=150
   return true
  })
  refresh()
  if(ok){audio('win',1.1);notify('+150 coins')}
 }
 confirm.onclick=()=>{
  const item=selected
  if(!item?.kind)return
  wallet.reload()
  // A wallet change in another tab must never turn an equip into a purchase.
  if(action!==offer(item)){refresh();return}
  if(action==='Gem packs'){tabs.find(b=>b.dataset.category==='gems').click();return}
  const ok=wallet.updateDaily(s=>{
   if(action!==offer(item))return false
   const shop=s.shop??=newShop()
   if(!owned(item)){
    if(s[item.unit]<item.price)return false
    s[item.unit]-=item.price
    shop.owned.push(item.name)
   }
   if(item.kind)shop.active=wearing(item)?null:item.name
   return true
  })
  if(!ok){refresh();return}
  back();audio('win',1.12)
  notify(item.name+(wearing(item)?' joined Luma!':' put away'))
 }
 function fit(){
  const r=$('pondHome').getBoundingClientRect()
  Object.assign(sheet.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'})
 }
 function open(initial='items'){
  if(sheet.open)return
  category=initial;wallet.reload();selected=null;message.textContent=''
  fit();sheet.showModal()
  sheet.querySelectorAll('[data-money]').forEach(money)
  $('shopTabs').querySelector('i').replaceChildren(pondMap.pass.icon({kind:'chest'},false))
  refresh();restart();$('shopClose').focus()
  if(!wallet.persistent)notify('Saving unavailable')
 }
 function close(){
  cancelAnimationFrame(raf);clearTimeout(timer)
  sheet.close();pondMap.animate(0,true)
 }
 window.addEventListener('pond-calendar',()=>{refresh();if(sheet.open)restart()})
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
 return {open,companion,pals,pet}
}

// The same depth renderer used by Luma shades the joints and moving heads.
// Model coordinates are centred on the animal. Positive Z faces the viewer.
function pondPalPose({model,point,world,ball,arm},kind,t){
 const pip=kind==='duckling',rosie=kind==='butterfly'
 const sides=[-1,1],phase=t*tau/(rosie?5:4)
 const ink=0x371328,cream=0xfff3be,gold=0xffb014,pink=0xff5696
 const coat=pip?0xffce12:rosie?0xff77b3:0x1faefa
 const pulse=(at,len)=>sin(PI*clamp(((t%4)-at)/len))**2
 const shut=pulse(pip?.91:rosie?1.7:2.41,.21)+pulse(3.47,.18)
 const turn=.23*sin(phase)+.14,look=.9*sin(phase+.4)
 const chirp=pulse(.47,.32)+pulse(.88,.25)+pulse(2.36,.46)
 const stroke=sin(phase*(rosie?17:9))
 const jump=pip?pulse(1.22,.56)+.5*pulse(1.88,.4):0
 const lift=pip?-25*jump:rosie?-8*sin(phase*2)-3*stroke:-5*cos(phase*2)-4*stroke
 const tilt=pip?.19*sin(2*phase)*(.3+.7*chirp):rosie?.13*sin(phase*2):-.14+.084*sin(phase)
 const body=model(turn*.7,0,tilt,pip?0:rosie?0:6,8+lift,0)
 const joint=(m,a,b,r,h,col)=>arm(point(m,...a),point(m,...b),r,h,col)
 function eye(m,side,x,y,z,r){
  const k=1-shut
  if(k<.26){
   joint(m,[side*(x-r*.7),y+2,z],[side*x,y-1,z+2],2,2,ink)
   joint(m,[side*x,y-1,z+2],[side*(x+r*.7),y+2,z],2,2,ink)
   return
  }
  const u=x*side
  ball(m,u,y,z,r,r*1.12*k,7,0xfff9e5)
  ball(m,u+look,y,z+4,r*.87,r*k,6,ink,2)
  ball(m,u+look,y+1,z+6,r*.7,r*.88*k,6,0x231122,2)
  ball(m,u+look-.31*r,y-.42*r*k,z+12,.24*r,.24*r*k,2,0xffffff)
  ball(m,u+look+.37*r,y+.27*r*k,z+12,.10*r,.10*r*k,2,0xffebd5)
 }
 function face(m,w,h,d){
  ball(m,0,0,0,w,h,d,coat)
  for(const s of sides){
   eye(m,s,w*.45,-h*.08,d*.91,w*.27)
   ball(m,s*w*.68,h*.29,d*.69,w*.15,h*.114,3,0xff7998)
  }
 }
 if(pip){
  // A pair of little hops with planted feet between them.
  ball(body,0,34,0,43,43,36,coat)
  ball(body,0,39,12,33,36,28,cream,1,6)
  for(const s of sides){
   const foot=model(0,.19,-s*.11,22*s,88-26*jump,17)
   for(let j=-1;j<=1;j++)ball(foot,j*9,0,5-abs(j)*4,10,8,19,0xff8309,1,4)
   const beat=.4+.58*jump+.22*sin(phase*7)
   const wing=model(.13*s,0,s*(beat-1.03),s*37,34+lift,6)
   for(let j=0;j<3;j++)ball(wing,s*(24-j*4),j*9-11,j*3,25,11,11,0xffbf09,1,6)
  }
  const head=model(turn,.1*chirp-.14*jump,tilt,3*look,-23+lift+3*sin(phase*3),22)
  face(head,57,49,47)
  for(let k=0;k<3;k++)joint(head,[-5+8*k,-40,2],[-18+14*k,-60+6*k,1],10,3,coat)
  ball(head,0,21,46,17,7+4*chirp,12,0x691815)
  ball(head,0,25+5*chirp,50,15,6,14,0xff7d00)
  ball(head,0,15,52,19,7,17,0xff9900)
  return
 }
 if(rosie){
  // Both pairs hinge on the thorax. The hind wings trail the forewings.
  for(const s of sides){
   for(let j=0;j<2;j++){
    const a=.61+.56*sin(phase*17-j*.54)
    const wing=model(s*a,0,s*(j?.65:-.76),...point(body,s*9,12+j*7,-9))
    const r=j?33:43
    ball(wing,s*r,0,0,r+10,r*.77,9,0xbc207d)
    ball(wing,s*r,0,3,r+5,r*.69,9,j?0xff5797:0xff479d)
    ball(wing,s*(r-3),0,7,r*.8,r*.49,7,j?0xff9f6a:0xffacdb)
    for(const k of [-1,1])ball(wing,s*r*1.65,k*9,11,5,5,4,0xffef9e)
    ball(wing,s*(r+4),0,14,r*.29,r*.26,3,0xffea58)
   }
  }
  for(let j=0;j<4;j++)ball(body,0,18+13*j,0,19-j*2,15,16,j%2?0xff629b:gold)
  const head=model(turn,.03,tilt,3*look,-17+lift,22)
  for(const s of sides){
   joint(head,[s*10,-30,0],[s*26,-63,1],3.4,2,0x7e2558)
   ball(head,s*27,-65,1,7,7,7,gold)
   joint(body,[s*10,22,8],[s*26,19+6*stroke,13],5,6,pink)
  }
  face(head,40,37,37)
  ball(head,0,13,35,8,5+2*chirp,4,ink)
  ball(head,0,16,38,5,2+2*chirp,2,0xff495f)
  return
 }
 // Splash steers with the tail as the wing membranes fold and open.
 let prev=point(body,0,44,0)
 for(let i=1;i<=12;i++){
  const u=i/12
  const tip=[7-98*u,52+lift+22*sin(u*PI)-30*u*u+13*u*sin(phase*3-u*4),-6-12*u]
  arm(prev,tip,18-13*u,17-13*u,coat)
  if(i>4&&i%2===0)arm(tip,[tip[0]+2,tip[1]-23+i,tip[2]],8-i*.25,1,gold)
  prev=tip
 }
 for(const s of sides){
  const wing=model(.28*s,0,s*(.5*stroke-.22),...point(body,s*23,21,-17))
  const at=(u,v)=>[s*(65*u+10*v),-32*sin(2.1*u)+v*(33-12*u+6*cos(u*5*PI)),10*sin(u*PI)]
  for(let i=0;i<=30;i++){
   const u=i/30
   joint(wing,at(u,0),at(u,1),3,2,0x38e3da)
   if(i<30)joint(wing,at(u,0),at(u+1/30,0),5-2*u,5-2*u,0x0071db)
   if(i%12===2)joint(wing,at(u,0),at(u,1),3,1,0x189ddd)
  }
 }
 ball(body,0,35,0,39,42,34,coat)
 ball(body,1,38,18,31,35,22,0x8ff6df,1,6)
 for(const s of sides){
  const foot=point(body,s*23,68+4*s*stroke,5)
  ball(world,...foot,15,15,19,coat)
  joint(body,[s*28,24,14],[s*(49+3*stroke),33+10*stroke,39],12,10,coat)
 }
 const head=model(turn,.08,tilt,10+4*look,-19+lift,19)
 for(const s of sides){
  joint(head,[s*25,-33,2],[s*39,-65,-5],12,2,gold)
  joint(head,[s*36,-19,1],[s*60,-35,-8],14,1,0x1878e4)
 }
 face(head,50,44,42)
 ball(head,0,20,32,33,19,16,0x91f7ee)
 ball(head,0,23,46,17,9+3*chirp,4,ink)
 ball(head,0,28,49,10,4+2*chirp,3,0xff5976)
 for(const s of sides){
  ball(head,s*13,19,50,3,4,2,0xfff9d1)
  ball(head,s*6,10,46,2,2,2,0x0756a2)
 }
}
