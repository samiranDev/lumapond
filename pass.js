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
  1:['crown','Lotus crown','A heart-shaped jewel for Luma to wear on Home.'],
  10:['jewel','Lotus pearl','Add a violet lotus marble to Luma’s juggling act.'],
  15:['stars','Star cheers','Little golden stars dance around Luma on Home.'],
  20:['bird','Sunny','A baby phoenix flies beside Luma on Home.'],
  25:['trail','Star trail','Leave a golden sparkle behind regular shots.'],
  30:['garden','Petal pond','Two lotus flowers bloom on Luma’s lily pad.'],
  40:['set','Pearl set','Give all five of Luma’s juggling marbles a lotus finish.'],
  50:['wings','Lotus wings','Spread golden wings behind Luma on Home.']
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
  if(r.cosmetic)p.active.push(r.kind)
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
 let earned=0,view=null,lastButton,timer,midnight,hourly
 const atlas={
  chest:[133,556,430,338],bird:[679,539,444,351],
  crown:[110,902,466,342],jewel:[697,892,372,360],wings:[0,0,1254,536]
 }
 function sprite(key,x,y,width){
  const region=atlas[key],height=width*region[3]/region[2]
  c.drawImage(art['lotus-pass'],...region,x-width/2,y-height/2,width,height)
 }
 function wings(t){
  if(!wearing('wings'))return
  for(const side of [-1,1]){
   c.save();c.translate(97+side*42,153);c.scale(side,1)
   c.rotate(.1*sin(t*3))
   c.drawImage(art['lotus-pass'],872,37,377,365,-8,-43,60,58)
   c.restore()
  }
 }
 function decorate(t){
  const bob=2.37*sin(t*PI/2)
  if(wearing('crown'))sprite('crown',97,89+bob,40)
  if(wearing('bird')){
   c.save();c.translate(167+3*cos(t*3),142+4*sin(t*4));c.rotate(.07*sin(t*3));sprite('bird',0,0,47);c.restore()
  }
  if(wearing('garden'))for(const side of [-1,1])lotus(97+side*55,183+bob,.49)
  if(wearing('stars'))for(let i=0;i<5;i++){
   const a=PI*(i+1)/6
   glint(97+84*cos(a),155-92*sin(a),3+2*cos(t*3+i*4))
  }
 }
 function marble(i,x,y,t){
  if(!(wearing('set')||i===1&&wearing('jewel')))return false
  sprite('jewel',x,y,24)
  if(!reduced)glint(x-4,y-5,1.8+sin(4*t+i))
  return true
 }
 function icon(r){
  const canvas=document.createElement('canvas')
  const wide=r.kind==='wings'
  canvas.width=wide?504:160;canvas.height=wide?220:160
  canvas.setAttribute('aria-hidden','true')
  if(wide)canvas.className='goldArt'
  const saved=c
  try{
   c=canvas.getContext('2d');c.setTransform(wide?6.3:2,0,0,wide?6.3:2,canvas.width/2,canvas.height/2)
   c.lineCap=c.lineJoin='round'
   if(atlas[r.kind])sprite(r.kind,0,0,r.kind==='jewel'?70:79)
   else if(r.kind==='coins'||r.kind==='gems'){
    const draw=r.kind==='coins'?coin:gem
    if(r.amount>=(r.kind==='coins'?100:2)){
     draw(-17,8);draw(17,8);draw(0,-10)
    }else{c.scale(1.86,1.86);draw(0,0)}
   }else if(r.kind==='garden')lotus(0,6,1.36)
   else if(r.kind==='set'){
    sprite('jewel',-16,11,44);sprite('jewel',16,11,44);sprite('jewel',0,-12,45)
   }else if(r.kind==='stars'||r.kind==='trail'){
    for(let i=0;i<3;i++)label('star',-20+i*20,r.kind==='trail'?19-i*17:i===1?-9:10,i===1?43:31,'#ffdf19','#b6420b',3,'Material')
   }else energy.draw(c,model.powers.indexOf(r.kind),0,0,32,0)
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
 function countdown(){
  const p=read(),end=new Date((p.start+model.duration)*86400000)
  const hours=Math.max(0,Math.floor((new Date(end.getUTCFullYear(),end.getUTCMonth(),end.getUTCDate())-Date.now())/3600000))
  $('passTime').textContent=!model.open(p)?'Ended':hours?Math.floor(hours/24)+'d '+hours%24+'h':'< 1h'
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
 function showPanel(p){
  const heading=$('passHeading'),closed=!model.open(p)
  body.replaceChildren();body.className=''
  accept.hidden=true;accept.onclick=null
  function paragraph(text){
   const line=document.createElement('p');line.textContent=text;body.append(line)
  }
  function button(label,click){
   accept.textContent=label;accept.onclick=click;accept.hidden=false
  }
  if(view==='missions'){
   heading.textContent='Missions';body.className='passMissions'
   paragraph(p.points+' / 750 points'+(wallet.persistent?'':' · Session only'))
   paragraph('Earn a tier every 15 points. Win +10, three stars +5, first rescue on levels 10 and 20 +50 each.')
   const row=(name,value)=>{
    const line=document.createElement('div'),v=document.createElement('b')
    v.textContent=value;line.append(name,v);body.append(line)
   }
   row('First win today · +20',p.day>=model.today()?'Done':closed?'Ended':'0 / 1')
   model.weekly.forEach(([name,target],i)=>{
    const count=p.weekly[i],later=model.age(p)<i*7
    row(name,count>=target?'Done':closed?'Ended':later?'Day '+(i*7+1):count+' / '+target)
   })
   paragraph('Weekly missions give 100 points each. They stay open until the season ends.')
   return
  }
  if(view==='gold'){
   heading.textContent=p.gold?'Gold active':'Gold Pass'
   body.append(icon({kind:'wings'}))
   paragraph('Unlock all 50 Gold rewards as you play, including tiers you’ve already earned.')
   paragraph(p.gold?'Gold is active for this season. Keep your claimed rewards.':'Free preview for this season. No payment or renewal.')
   if(!p.gold&&!closed)button('Activate free preview',()=>{
    const ok=wallet.updateDaily(s=>{
     const current=s.lotusPass
     if(current.gold||!model.open(current))return false
     current.gold=true;return true
    })
    returnToTrack()
    if(ok){bell(3);toast('Gold Pass activated!')}
   })
   return
  }
  const r=view,claimed=p.claimed.includes(r.id)
  heading.textContent=r.label;body.append(icon(r))
  paragraph((r.gold?'Gold':'Free')+(r.n?' · Tier '+r.n:' · Welcome gift'))
  paragraph(r.detail)
  if(claimed){
   if(r.cosmetic)button(wearing(r.kind)?'Put away':'Equip',()=>{
    wallet.updateDaily(s=>{
     const current=s.lotusPass
     if(!current.claimed.includes(r.id))return false
     if(current.active.includes(r.kind))current.active=current.active.filter(k=>k!==r.kind)
     else current.active.push(r.kind)
     return true
    })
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
 function open(){
  if(dialog.open)return
  wallet.updateDaily(s=>{
   if(s.lotusPass)return false
   s.lotusPass=model.make();return true
  })
  view=null;panel.hidden=true;$('passLayout').inert=false
  notice.textContent='';fit();dialog.showModal();refresh();$('passClose').focus()
  const p=read()
  jump(model.pending(p)[0]?.n??Math.min(model.limit,model.tier(p)+1))
  hourly=setInterval(countdown,60000)
 }
 function close(){
  clearTimeout(timer);clearInterval(hourly);dialog.close();pondMap.animate(0,true)
 }
 $('passTasks').onclick=()=>openPanel('missions',$('passTasks'))

 action.onclick=()=>openPanel('gold',action)
 all.onclick=()=>claim()
 $('passMeter').onclick=()=>jump(Math.min(model.limit,model.tier(read())+1))
 back.onclick=returnToTrack;$('passClose').onclick=close
 dialog.oncancel=e=>{e.preventDefault();view?returnToTrack():close()}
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
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)update()})
 update()
 return {open,clear,wearing,wings,decorate,marble,resetRound(){earned=0},get earned(){return earned}}
}
