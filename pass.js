// Golden Lotus is a local season. A win or first visit starts the clock.
// Count local calendar dates so a daylight-saving transition costs no day.
const lotusSeason=(()=>{
 const price=15,limit=50,duration=30
 const today=()=>{
  const d=new Date(Date.now())
  return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000)
 }
 const weekly=[
  ['Clear 5 levels',5],['Earn 3 stars twice',2],['Save an explorer',1],['Clear 8 levels',8]
 ]
 const make=()=>({start:today(),points:0,day:-1,weekly:[0,0,0,0],rescued:[],gold:false,claimed:[],active:[]})
 const age=p=>Math.max(0,today()-p.start)
 const tier=p=>Math.floor(p.points/price)
 const open=p=>age(p)<duration
 function clear(p,level,stars){
  if(!open(p)||tier(p)>=limit)return 0
  const day=today(),rescue=level===10||level===20
  let gain=10+(stars===3?5:0)
  if(day>p.day){p.day=day;gain+=20}
  if(rescue&&!p.rescued.includes(level)){p.rescued.push(level);gain+=50}
  const counts=[true,stars===3,rescue,true]
  weekly.forEach(([,target],i)=>{
   if(!counts[i]||age(p)<7*i||p.weekly[i]>=target)return
   if(++p.weekly[i]===target)gain+=100
  })
  gain=Math.min(gain,limit*price-p.points)
  p.points+=gain
  return gain
 }
 const cosmetics={
  1:['crown','Lotus crown','A heart-shaped jewel for Home and play.'],
  10:['jewel','Lotus pearl','Add a violet lotus marble to Luma’s juggling act.'],
  15:['stars','Star cheers','Little golden stars dance around Luma on Home.'],
  20:['bird','Sunny','A baby phoenix flies beside Luma on Home.'],
  25:['trail','Star trail','Leave a golden sparkle behind regular shots.'],
  30:['garden','Petal pond','Two lotus flowers bloom on Luma’s lily pad.'],
  40:['set','Pearl set','Give all five of Luma’s juggling marbles a lotus finish.'],
  50:['wings','Lotus wings','Spread golden wings behind Luma on Home and in play.']
 }
 const free={1:['coins',100],2:['gems',1],3:['echo',1],4:['coins',75],5:['surge',1],10:['gems',2],15:['echo',1],20:['coins',200],25:['gems',3],30:['storm',1],40:['gems',5],50:['chest',1]}
 const regular=[['coins',75],['gems',1],['coins',50],['surge',1],['echo',1],['coins',100],['storm',1],['gems',2]]
 const powers=['surge','echo','storm']
 function reward(n,gold){
  const id=(gold?'g':'f')+n,cosmetic=gold&&cosmetics[n]
  if(cosmetic){
   const [kind,label,detail]=cosmetic
   return {id,n,gold,kind,label,detail,cosmetic:true}
  }
  const [kind,base]=n===0?(gold?['gems',3]:['surge',1]):gold&&n===5?['coins',500]:!gold&&free[n]||regular[(n+(gold?3:0))%regular.length]
  const amount=base*(gold&&n>0&&n!==5?2:1)
  const label=kind==='chest'?'Lotus chest':powers.includes(kind)?kind[0].toUpperCase()+kind.slice(1):kind==='coins'?'Coins':'Gems'
  const detail=kind==='chest'?'500 coins, 10 gems and one of each power.':
   powers.includes(kind)?amount+' spare '+label+' shot'+(amount===1?'':'s')+'.':amount+' '+(amount===1?kind.slice(0,-1):kind)+'.'
  return {id,n,gold,kind,label,amount,detail}
 }
 const items=Array.from({length:(limit+1)*2},(_,i)=>reward(Math.floor(i/2),i%2===1))
 const ready=(p,r)=>r.n<=tier(p)&&(!r.gold||p.gold)&&!p.claimed.includes(r.id)
 const pending=p=>items.filter(r=>ready(p,r))
 function grant(s,r,defaults){
  const p=s.lotusPass
  if(!p||!ready(p,r))return false
  p.claimed.push(r.id)
  if(r.cosmetic){
   if(r.kind==='set'||r.kind==='jewel')s.marbleSet=null
   p.active.push(r.kind)
  }
  else if(r.kind==='chest'){
   s.coins+=500;s.gems+=10
   const d=s.daily??=defaults()
   for(let i=0;i<3;i++)d.bonus[i]++
  }else if(powers.includes(r.kind)){
   const d=s.daily??=defaults()
   d.bonus[powers.indexOf(r.kind)]+=r.amount
  }else s[r.kind]+=r.amount
  return true
 }
 return {make,clear,age,tier,open,pending,grant,ready,items,weekly,powers,price,limit,duration,today}
})()
if(typeof module!=='undefined')module.exports=lotusSeason

// The Pass shares one wallet write with the corresponding currency or spare
// shots. Its own record never replaces Daily, Shop or rescue chest history.
function createAdventurePass(wallet,daily,coin,gem){
 const model=lotusSeason,dialog=$('lotusPass'),home=$('pass')
 const all=$('passAll'),action=$('passAction'),back=$('passBack')
 const panel=$('passPanel'),body=$('passBody'),accept=$('passAccept')
 const notice=$('passNotice'),track=$('passTrack')
 const read=()=>wallet.balances.lotusPass
 const wearing=key=>read()?.active.includes(key)||false
 let earned=0,view=null,lastButton,timer,midnight,tick
 const atlas={
  chest:[133,556,430,338],bird:[679,539,444,351],
  crown:[110,902,466,342],jewel:[697,892,372,360],wings:[0,0,1254,536]
 }
 function sprite(key,x,y,width){
  const region=atlas[key],height=width*region[3]/region[2]
  c.drawImage(art['lotus-pass'],...region,x-width/2,y-height/2,width,height)
 }
 function decorate(t){
  const bob=2.37*sin(t*PI/2)
  if(wearing('bird')){
   c.save();c.translate(167+3*cos(t*3),142+4*sin(t*4));c.rotate(.07*sin(t*3));sprite('bird',0,0,47);c.restore()
  }
  if(wearing('garden'))for(const side of [-1,1])lotus(97+side*55,183+bob,.49)
  if(wearing('stars'))for(let i=0;i<5;i++){
   const a=PI*(i+1)/6
   glint(97+84*cos(a),155-92*sin(a),3+2*cos(t*3+i*4))
  }
 }
 // The pearl remains a Home cosmetic. Its lotus follows the same roll as
 // the gameplay sets, with a fixed gold rim around the glass.
 let lotusInlay
 function drawPearl(g,x,y,r,angle){
  if(!lotusInlay){
   lotusInlay=document.createElement('canvas')
   lotusInlay.width=lotusInlay.height=200
   const h=lotusInlay.getContext('2d')
   h.translate(100,100);h.scale(.51,.51);h.translate(-189,-191)
   h.clip(new Path2D('M65 184Q84 171 110 178Q104 157 116 137Q134 139 148 151Q159 118 190 104Q218 117 232 151Q248 139 263 137Q273 156 268 177Q293 169 312 182Q293 247 240 252Q253 261 255 275Q216 281 190 256Q158 285 121 278Q124 262 140 254Q86 251 65 184Z'))
   h.drawImage(art['lotus-pass'],...atlas.jewel,0,0,372,360)
  }
  g.save()
  g.beginPath();g.arc(x,y,r,0,tau);g.fillStyle='#ffcb39';g.fill()
  sphere.draw(4,x,y,r*.925,reduced||!rollingGlass?sphere.identity:sphere.free(-.45,angle),g,lotusInlay)
  g.restore()
 }
 function marble(i,x,y,t){
  if(!(wearing('set')||i===1&&wearing('jewel')))return false
  drawPearl(c,x,y,11,t*PI+i)
  return true
 }
 // Use the Shop's four-second power loops. Only visible rewards share this
 // clock. The gameplay clock stays paused while the Pass is open.
 const visibleMarbles=new Set()
 let animation=0,lastFrame=-1
 function paintMarble(canvas,t){
  const kind=canvas.dataset.marble,power=model.powers.indexOf(kind)
  const g=canvas.getContext('2d')
  g.clearRect(-40,-40,80,80)
  if(power>=0){
   energy.draw(g,power,0,0,32,t*1.5,.2)
   return
  }
  const saved=c
  try{
   c=g
   function pearl(x,y,w,offset){
    drawPearl(g,x,y,w*.45,t*PI/2+offset)
   }
   if(kind==='jewel')pearl(0,0,70,0)
   else{
    pearl(-16,11,44,0);pearl(16,11,44,2);pearl(0,-12,45,4)
   }
  }finally{c=saved}
 }
 function animateMarbles(now){
  animation=0
  if(!dialog.open||document.hidden)return
  const frame=reduced?0:Math.floor(now*.03)
  let active=false
  for(const canvas of visibleMarbles){
   if(view&&!panel.contains(canvas))continue
   active=true
   if(frame!==lastFrame)paintMarble(canvas,frame/30)
  }
  lastFrame=frame
  if(active&&!reduced)animation=requestAnimationFrame(animateMarbles)
 }
 function syncMarbles(){
  cancelAnimationFrame(animation)
  lastFrame=-1
  animateMarbles(performance.now())
 }
 const marbleObserver=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries){
   if(isIntersecting&&target.isConnected)visibleMarbles.add(target)
   else visibleMarbles.delete(target)
  }
  syncMarbles()
 })
 function retireMarble(el){
  if(!el?.dataset.marble)return
  marbleObserver.unobserve(el)
  visibleMarbles.delete(el)
 }
 function icon(r,observe=true){
  const canvas=document.createElement('canvas')
  const wide=r.kind==='wings'
  const resolution=observe?1:2
  canvas.width=(wide?504:160)*resolution;canvas.height=(wide?220:160)*resolution
  canvas.setAttribute('aria-hidden','true')
  if(wide)canvas.className='goldArt'
  const saved=c
  try{
   const scale=(wide?6.3:2)*resolution
   c=canvas.getContext('2d');c.setTransform(scale,0,0,scale,canvas.width/2,canvas.height/2)
   c.lineCap=c.lineJoin='round'
   if(model.powers.includes(r.kind)||r.kind==='jewel'||r.kind==='set'){
    canvas.dataset.marble=r.kind
    paintMarble(canvas,reduced?0:performance.now()/1000)
    if(observe)marbleObserver.observe(canvas)
   }else if(atlas[r.kind])sprite(r.kind,0,0,79)
   else if(r.kind==='coins'||r.kind==='gems'){
    const draw=r.kind==='coins'?coin:gem
    if(r.amount>=(r.kind==='coins'?100:2)){
     draw(-17,8);draw(17,8);draw(0,-10)
    }else{c.scale(1.86,1.86);draw(0,0)}
   }else if(r.kind==='garden')lotus(0,6,1.36)
   else if(r.kind==='stars'||r.kind==='trail'){
    for(let i=0;i<3;i++)label('star',-20+i*20,r.kind==='trail'?19-i*17:i===1?-9:10,i===1?43:31,'#ffdf19','#b6420b',3,'Material')
   }
  }finally{c=saved}
  return canvas
 }
 function badge(){
  const p=read(),count=p?model.pending(p).length:0
  home.classList.toggle('passReady',count>0)
  home.setAttribute('aria-label','Adventure Pass'+(count?', '+count+' rewards ready':''))
 }
 function clear(n,stars){
  wallet.updateDaily(s=>{
   const p=s.lotusPass??=model.make()
   earned=model.clear(p,n,stars)
   return earned>0
  })
  badge()
 }
 function toast(text){
  clearTimeout(timer);notice.textContent=text
  timer=setTimeout(()=>notice.textContent='',2300)
 }
 function syncClock(){
  const now=new Date(Date.now())
  const seconds=now.getHours()*3600+now.getMinutes()*60+now.getSeconds()+now.getMilliseconds()/1000
  const hands=$('passClock').children
  for(const [i,period] of [43200,3600,60].entries()){
   hands[i].style.setProperty('--period',period+'s')
   hands[i].style.setProperty('--offset',-(seconds%period)+'s')
   for(const a of hands[i].getAnimations())a.currentTime=0
  }
 }
 function countdown(){
  clearTimeout(tick)
  const p=read(),end=new Date((p.start+model.duration)*86400000)
  const now=Date.now(),left=Math.max(0,Math.ceil((new Date(end.getUTCFullYear(),end.getUTCMonth(),end.getUTCDate())-now)/1000))
  const hours=Math.floor(left/3600),pad=n=>String(n).padStart(2,'0')
  $('passTime').classList.toggle('expired',!left)
  $('passRemaining').textContent=!left?'Ended':reduced?(hours?Math.floor(hours/24)+'d '+hours%24+'h':'< 1h'):
   Math.floor(hours/24)+'d '+pad(hours%24)+':'+pad(Math.floor(left/60)%60)+':'+pad(left%60)
  if(left&&!document.hidden&&dialog.open){
   const period=reduced?60000:1000
   tick=setTimeout(countdown,period-now%period+10)
  }
 }
 // Limit the animation to the visible rows, even for a full-season claim.
 function revealRows(ids){
  if(reduced)return
  const bounds=track.getBoundingClientRect()
  let delay=0
  for(const button of track.querySelectorAll('[data-reward]')){
   if(ids&&!ids.has(button.dataset.reward))continue
   const r=button.getBoundingClientRect()
   if(r.top>=bounds.bottom)break
   if(r.bottom<=bounds.top)continue
   const el=ids?button.querySelector('i'):button
   el.animate(ids?[{scale:'0'},{scale:'1.35',offset:.64},{scale:'1'}]:
     [{translate:'0 10%',opacity:.3},{translate:'0 0',opacity:1}],
     {duration:320,delay,fill:'backwards',easing:'ease-out'})
   delay+=38
  }
 }
 function celebrate(rewards){
  if(reduced)return
  const hero=$('passHero')
  const dial=hero.querySelector('.vaultDial')
  dial.animate([{rotate:'0deg'},{rotate:'-12deg',offset:.15},{rotate:'189deg',offset:.8},{rotate:'180deg'}],
   {duration:750,easing:'ease-in-out'})
  for(let i=0;i<6;i++){
   const spark=i>=rewards.length
   const jewel=spark?document.createElement('span'):icon(rewards[i])
   jewel.className=spark?'vaultPrize vaultSpark':'vaultPrize'
   hero.append(jewel)
   const side=i%2?1:-1,x=i===0&&rewards.length===1?0:(1.2+Math.floor(i/2)*.85)*side,y=-1.63+i%3*.46
   const frames=[]
   for(let j=0;j<=20;j++){
    const u=j/20
    frames.push({transform:'translate('+x*u*100+'%,'+(y*4*u*(1-u)+u*u)*100+'%) rotate('+side*u*28+'deg) scale('+Math.min(1,.2+u*4)+')',
     opacity:Math.min(1,5*(1-u))})
   }
   const flight=jewel.animate(frames,{duration:810,delay:140+i*48,fill:'backwards'})
   flight.onfinish=flight.oncancel=()=>{retireMarble(jewel);jewel.remove()}
  }
 }
 function refresh(){
  badge()
  if(!dialog.open)return
  const p=read(),tier=model.tier(p),points=p.points%model.price
  const done=tier===model.limit,goal=Math.min(tier+1,model.limit)
  countdown()
  $('passTier').textContent=goal
  const meter=$('passMeter')
  meter.querySelector('i').style.width=(done?100:100*points/model.price)+'%'
  meter.querySelector('strong').textContent=done?'Max':points+'/'+model.price
  meter.setAttribute('aria-label',p.points+' points. Jump to tier '+goal)
  if(view){showPanel(p);return}
  if(!$('passGoldTitle').firstElementChild)$('passGoldTitle').prepend(icon({kind:'crown'}))
  const scroll=track.scrollTop
  const rows=document.createDocumentFragment()
  const reuse=track.children.length===model.limit+1
  for(let n=0;n<=model.limit;n++){
   const row=track.children[n]??document.createElement('div')
   if(!reuse){
    const node=document.createElement('b')
    node.className='passMedal';node.setAttribute('aria-hidden','true')
    if(n){
     const number=document.createElement('span')
     number.textContent=n;node.append(number)
    }else node.append(icon({kind:'crown'}))
    row.append(node)
   }
   row.className='passRow '+(n<=tier?'earned':n===goal?'current':'future')
   for(const r of model.items.slice(n*2,n*2+2)){
    const b=reuse?row.children[r.gold?2:0]:document.createElement('button')
    const ready=model.ready(p,r),claimed=p.claimed.includes(r.id)
    if(!reuse){
     const number=document.createElement('span')
     number.textContent=r.kind==='chest'?'Chest':r.amount?(model.powers.includes(r.kind)?'×':'')+r.amount:r.label.split(' ').at(-1)
     b.append(icon(r),number)
     b.onclick=()=>openPanel(r,b)
     if(r.gold)row.append(b)
     else row.prepend(b)
    }
    const state=claimed?(r.cosmetic&&wearing(r.kind)?'Equipped':'Claimed'):ready?'Claim':n>tier?'Locked':'Gold Pass needed'
    b.className=ready?'canClaim':claimed?'taken':''
    b.dataset.reward=r.id
    b.setAttribute('aria-label',(n?'Tier '+n:'Welcome')+(r.gold?' Gold':' Free')+', '+(r.cosmetic?r.label:r.detail)+' '+state)
    b.querySelector('i')?.remove()
    if(ready||claimed||r.gold&&!p.gold){
     const tag=document.createElement('i')
     tag.textContent=ready?'Claim':claimed?'\ue156':'\ue3ae'
     b.append(tag)
    }
   }
   if(!reuse)rows.append(row)
  }
  const count=model.pending(p).length
  all.hidden=count<2;all.textContent='Claim all ('+count+')'
  action.textContent=p.gold?'Active':model.open(p)?'Activate':'Ended'
  action.disabled=!p.gold&&!model.open(p)
  if(!reuse)track.replaceChildren(rows)
  track.scrollTop=scroll
  syncMarbles()
 }
 function claim(item){
  const granted=[]
  wallet.updateDaily(s=>{
   for(const r of item?[item]:model.pending(s.lotusPass)){
    if(model.grant(s,r,daily.defaults))granted.push(r)
   }
   return granted.length>0
  })
  if(view)returnToTrack()
  else refresh()
  if(!granted.length)return
  if(granted.some(r=>r.kind==='crown'))pondMap.special.removeLook()
  revealRows(new Set(granted.map(r=>r.id)))
  celebrate(granted)
  bell(2)
  if(granted.length===1){
   const r=granted[0]
   toast(r.cosmetic?r.label+' equipped':r.label+' · Collected!')
  }else toast(granted.length+' rewards collected!')
 }
 function openPanel(next,from){
  lastButton=from;view=next;notice.textContent=''
  $('passLayout').inert=true;panel.hidden=false
  refresh();$('passHeading').focus({preventScroll:true})
 }
 function returnToTrack(){
  view=null;panel.hidden=true;$('passLayout').inert=false
  refresh()
  const id=lastButton?.dataset.reward
  const button=id?track.querySelector('[data-reward="'+id+'"]'):lastButton
  if(button?.isConnected&&!button.disabled)button.focus({preventScroll:true})
  else $('passMeter').focus()
 }
 function backFromPanel(){
  if(view!=='points')return returnToTrack()
  view='missions';refresh()
  $('passRules').focus({preventScroll:true})
 }
 function showPanel(p){
  const heading=$('passHeading'),closed=!model.open(p)
  body.replaceChildren();body.className=''
  back.textContent=view==='points'?'Back to missions':'Back to rewards'
  const crest=$('passCrest')
  function title(text,kind){
   heading.setAttribute('aria-label',text)
   const ribbon=ribbonTitle(text)
   ribbon.setAttribute('aria-hidden','true')
   heading.replaceChildren(ribbon)
   retireMarble(crest.firstElementChild)
   crest.replaceChildren(icon({kind}))
   syncMarbles()
  }
  accept.hidden=true;accept.onclick=null
  function paragraph(text){
   const line=document.createElement('p');line.textContent=text;body.append(line)
  }
  function button(label,click){
   accept.textContent=label;accept.onclick=click;accept.hidden=false
  }
  if(view==='missions'||view==='points'){
   const rules=view==='points'
   title(rules?'Points':'Missions','wings')
   body.className='passMissions'
   const row=(name,value)=>{
    const line=document.createElement('div'),v=document.createElement('b')
    v.textContent=value;line.append(name,v);body.append(line)
   }
   if(rules){
    paragraph(model.price+' points per tier')
    row('Win a level','+10')
    row('Three-star bonus','+5')
    row('First win of the day','+20')
    row('First rescue (10 & 20)','+50 each')
    row('Weekly mission','+100')
    paragraph('Weekly goals stay open all season.')
    return
   }
   paragraph(p.points+' / '+model.price*model.limit+' points')
   const total=body.firstElementChild
   if(!wallet.persistent){
    const note=document.createElement('small')
    note.textContent='Session only';total.append(note)
   }
   const info=document.createElement('button')
   info.id='passRules';info.textContent='i'
   info.setAttribute('aria-label','How to earn Pass points')
   info.title='How to earn points'
   info.onclick=()=>{view='points';refresh();heading.focus({preventScroll:true})}
   total.append(info)
   row('First win today · +20',p.day>=model.today()?'Done':closed?'Ended':'0 / 1')
   model.weekly.forEach(([name,target],i)=>{
    const count=p.weekly[i],later=model.age(p)<i*7
    row(name,count>=target?'Done':closed?'Ended':later?'Day '+(i*7+1):count+' / '+target)
   })
   return
  }
  if(view==='gold'){
   title(p.gold?'Gold active':'Gold Pass','wings')
   if(p.gold){
    const count=model.pending(p).filter(r=>r.gold).length
    paragraph('Tier '+model.tier(p)+' of '+model.limit)
    paragraph(count?count+' Gold reward'+(count===1?' is':'s are')+' ready to claim.':'All earned Gold rewards collected!')
    paragraph(closed?'The season has ended. Your collected rewards are yours to keep.':'Gold stays active all season. You keep the rewards you collect.')
    return
   }
   paragraph('50 Gold rewards')
   paragraph('Unlock a Gold reward at every tier, including tiers you’ve already earned.')
   paragraph(closed?'Season ended.':'Free for this season. No payment or renewal.')
   if(!p.gold&&!closed)button('Activate free preview',()=>{
    const ok=wallet.updateDaily(s=>{
     const current=s.lotusPass
     if(current.gold||!model.open(current))return false
     current.gold=true;return true
    })
    returnToTrack()
    if(ok){celebrate([{kind:'crown'},{kind:'gems',amount:1}]);bell(3);toast('Gold Pass activated!')}
   })
   return
  }
  const r=view,claimed=p.claimed.includes(r.id)
  title(r.label,r.kind)
  paragraph((r.gold?'Gold':'Free')+(r.n?' · Tier '+r.n:' · Welcome gift'))
  paragraph(r.detail)
  if(claimed){
   if(r.cosmetic)button(wearing(r.kind)?'Put away':'Equip',()=>{
    wallet.updateDaily(s=>{
     const current=s.lotusPass
     if(!current.claimed.includes(r.id))return false
     if(current.active.includes(r.kind))current.active=current.active.filter(k=>k!==r.kind)
     else{
      if(r.kind==='set'||r.kind==='jewel')s.marbleSet=null
      current.active.push(r.kind)
     }
     return true
    })
    if(r.kind==='crown'&&wearing('crown'))pondMap.special.removeLook()
    returnToTrack();toast(r.label+(wearing(r.kind)?' equipped':' put away'))
   })
   else paragraph('Already collected')
  }else if(model.ready(p,r))button('Claim reward',()=>claim(r))
  else if(closed)paragraph('Season ended')
  else{
   const need=r.n*model.price-p.points
   if(need>0)paragraph(need+' more points to reach this tier.')
   if(r.gold&&!p.gold)button('See Gold Pass',()=>{view='gold';refresh();heading.focus()})
   else button('View missions',()=>{view='missions';refresh();heading.focus()})
  }
 }
 function jump(n){
  const row=track.children[n]
  track.scrollTop=row.offsetTop-(track.clientHeight-row.offsetHeight)/2
 }
 function fit(){
  const r=$('pondHome').getBoundingClientRect()
  Object.assign(dialog.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'})
 }
 function open(tier){
  if(dialog.open)return
  wallet.updateDaily(s=>{
   if(s.lotusPass)return false
   s.lotusPass=model.make();return true
  })
  view=null;panel.hidden=true;$('passLayout').inert=false
  notice.textContent='';fit();dialog.showModal();refresh();$('passClose').focus()
  const p=read()
  jump(tier??model.pending(p)[0]?.n??Math.min(model.limit,model.tier(p)+1))
  syncClock();revealRows()
 }
 function close(){
  clearTimeout(timer);clearTimeout(tick)
  cancelAnimationFrame(animation)
  for(const a of dialog.getAnimations({subtree:true}))if(!a.animationName)a.cancel()
  for(const el of dialog.querySelectorAll('.vaultPrize')){retireMarble(el);el.remove()}
  dialog.close();pondMap.drawTrim();pondMap.animate(0,true)
 }
 $('passTasks').onclick=()=>openPanel('missions',$('passTasks'))

 action.onclick=()=>openPanel('gold',action)
 all.onclick=()=>claim()
 $('passMeter').onclick=()=>{
  const n=Math.min(model.limit,model.tier(read())+1)
  jump(n)
  if(!reduced)track.children[n].querySelector('.passMedal').animate(
   [{scale:'1'},{scale:'1.23',filter:'brightness(1.4)',offset:.42},{scale:'1'}],
   {duration:530,easing:'ease-out'})
 }
 back.onclick=backFromPanel;$('passClose').onclick=close
 $('passDismiss').onclick=returnToTrack
 dialog.oncancel=e=>{e.preventDefault();view?backFromPanel():close()}
 new ResizeObserver(()=>{if(dialog.open)fit()}).observe($('pondHome'))
 window.addEventListener('resize',()=>{if(dialog.open)fit()})
 function update(){
  wallet.reload()
  if(!read()&&dialog.open)close()
  refresh()
  clearTimeout(midnight)
  const d=new Date(Date.now());d.setHours(24,0,0,50)
  midnight=setTimeout(update,Math.max(100,d-Date.now()))
 }
 window.addEventListener('storage',e=>{if(e.key==='luma.pond.preview.spin.v1')update()})
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden){clearTimeout(tick);cancelAnimationFrame(animation);return}
  update()
  if(dialog.open)syncClock()
 })
 update()
 return {open,clear,wearing,decorate,marble,icon,paintMarble,drawPearl,resetRound(){earned=0},get earned(){return earned}}
}
