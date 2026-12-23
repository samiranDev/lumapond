// Weekly best stars are independent of lifetime ratings and the Season Pass.
const starCup=(()=>{
 const identity=typeof module==='undefined'?playerIdentity:require('./profile.js')
 const rivals=[
  ['Pip','Lily Lake','Pip',45],['Skye','Crystal River','Splash',39],
  ['Rosie','Lotus Grove','Rosie',34],['Sunny','Honey Falls','bird',29],
  ['Scout','Jade Lagoon','profile3',25],['Dart','Reed Cove','friend',21],
  ['Poppy','Petal Pond','profile2',18],['Finch','Sunlit Pond','bird',14],
  ['Kai','Blue Bay','profile1',11],['Dew','Misty Vale','Rosie',7],
  ['Mochi','Bamboo Bend','profile2',4]
 ]
 const gold=50,perStage=3,stages=20
 function prize(rank){return [0,1000,750,500][rank]??(rank<=6?250:100)}
 function collect(s,key){
  const awards=s.starCup?.awards
  if(!awards?.length||awards[0].key!==key)return 0
  const {amount}=awards.shift()
  s.coins+=amount
  return amount
 }
 function week(now){
  const start=new Date(now)
  start.setHours(0,0,0,0);start.setDate(start.getDate()-(start.getDay()+6)%7)
  const end=new Date(start);end.setDate(start.getDate()+7)
  return {key:start.getFullYear()*10000+(start.getMonth()+1)*100+start.getDate(),start:+start,end:+end}
 }
 function score(cup){return Object.values(cup.best).reduce((sum,v)=>sum+v,0)}
 function completed(cup){return Math.floor(score(cup)/perStage)}
 function pending(cup){return cup.bank+(completed(cup)-cup.claimed)*gold}
 function startWeek(s,now){
  const {key}=week(now),prior=s.starCup
  if(prior&&prior.key>=key)return false
  const best={}
  // Welcome existing players once. Never re-import their ratings at rollover.
  if(!prior)for(let n=1;n<=stages;n++){
   const stars=s.levelStars?.[n]
   if([1,2,3].includes(stars))best[n]=stars
  }
  // At the finish every simulated rival has reached its weekly target.
  // Rotation changes who holds each score, so use the full set of targets.
  const awards=prior?.awards||[]
  if(prior&&score(prior)>0){
   const stars=score(prior)
   const rank=1+rivals.filter(r=>r[3]>stars).length
   awards.push({key:prior.key,rank,stars,amount:prize(rank)})
  }
  s.starCup={key,best,claimed:0,bank:prior?pending(prior):0,awards}
  return true
 }
 function record(s,n,stars,now){
  startWeek(s,now)
  if(!Number.isInteger(n)||n<1||n>stages||![1,2,3].includes(stars))return
  s.starCup.best[n]=Math.max(stars,s.starCup.best[n]||0)
 }
 function claim(s,key,now){
  const cup=s.starCup
  if(!cup||cup.key!==key||week(now).key!==key)return 0
  const amount=pending(cup)
  cup.claimed=completed(cup);cup.bank=0
  s.coins+=amount
  return amount
 }
 function standings(s,now){
  const {start,end,key}=week(now)
  const pace=.25+.75*(now-start)/(end-start)
  const rows=rivals.map(([name,pond,face],i)=>({
   name,pond,face,stars:Math.ceil(pace*rivals[(i+key)%rivals.length][3])
  }))
  rows.unshift({name:identity.name(s),pond:'Your best stars',face:'profile'+([1,2,3].includes(s.profile)?s.profile:0),stars:score(s.starCup),me:true})
  // Stable sorting keeps the player ahead on equal scores.
  return rows.sort((a,b)=>b.stars-a.stars)
 }
 return {week,startWeek,record,score,pending,claim,standings,completed,perStage,gold,stages,prize,collect}
})()
if(typeof module!=='undefined')module.exports=starCup

function createLeaderboard(wallet){
 const sheet=$('leaderboard'),fit=fitPocket(sheet),list=$('ranks'),podium=$('podium')
 const info=$('cupInfo'),help=$('cupRules'),claim=$('cupClaim')
 const prizePanel=$('cupPrize'),collect=$('cupCollect')
 let timer,shownKey,previous,awardKey
 function updateBadge(){
  const cup=wallet.balances.starCup
  const ready=!!cup&&(cup.awards?.length>0||starCup.pending(cup)>0||
   (cup.key<starCup.week(Date.now()).key&&starCup.score(cup)>0))
  $('rankOpen').classList.toggle('questReady',ready)
  $('rankOpen').setAttribute('aria-label','Star Cup leaderboard'+(ready?', gold ready to collect':''))
 }
 function prizeArt(rank){
  const art=pondMap.pass.icon(rank<=3?{kind:'chest'}:{kind:'coins',amount:100},false)
  art.className='loot'+rank
  return art
 }
 function showPrize(award){
  if(!award){
   if(!prizePanel.hidden){
    prizePanel.hidden=true;info.hidden=false;$('cupStandings').inert=false
    $('cupClose').focus({preventScroll:true})
   }
   return
  }
  if(awardKey===award.key&&!prizePanel.hidden)return
  awardKey=award.key
  if(!help.hidden)explain(false)
  info.hidden=true
  $('cupStandings').inert=true
  prizePanel.hidden=false
  $('prizeArt').querySelector('canvas')?.remove()
  $('prizeArt').append(prizeArt(award.rank))
  $('prizeResult').textContent='Rank '+award.rank+' · '+award.stars+(award.stars===1?' star':' stars')
  collect.textContent='Collect '+award.amount.toLocaleString('en-US')+' gold'
  collect.focus({preventScroll:true})
 }
 collect.onclick=()=>{
  if(!sheet.open||prizePanel.hidden)return
  let award
  const paid=wallet.updateDaily(s=>{
   award=s.starCup?.awards?.[0]
   return !!starCup.collect(s,awardKey)
  })
  refresh()
  if(!paid)return
  if(award.rank<=3)pondMap.openChest('coins',award.amount,'Star Cup · Rank '+award.rank)
  else audio('win',1.1)
 }
 function avatar(row){
  const el=document.createElement('canvas')
  el.width=el.height=200;el.setAttribute('aria-hidden','true')
  const g=el.getContext('2d')
  if(row.me&&pondMap.special.equipped)drawProfileFrame(g,100,100,218,0,null,pondMap.special.actor)
  else drawInventoryArt(g,row.face,100,100,row.face.startsWith('profile')?201:173)
  return el
 }
 function renderRows(rows){
  const key=rows.map(r=>r.name+r.stars+r.face).join()
  if(previous===key)return
  previous=key
  const pos=list.scrollTop
  list.replaceChildren();podium.replaceChildren()
  rows.forEach((r,i)=>{
   const n=i+1
   if(n<=3){
    const place=document.createElement('div')
    place.className='place rank'+n
    place.innerHTML='<div class="cupFace"></div><div class="plinth"><strong dir="auto"></strong><b>'+n+'</b></div>'
    place.querySelector('strong').textContent=r.name
    place.firstChild.append(avatar(r))
    podium.append(place)
   }
   const item=document.createElement('li')
   item.className='rank'+n+(r.me?' playerRank':'')
   const gold=starCup.prize(n).toLocaleString('en-US')
   item.setAttribute('aria-label','Rank '+n+', '+r.name+', '+r.stars+' stars, '+(r.me&&!r.stars?'earn a star to qualify':gold+' gold prize'))
   if(r.me)item.setAttribute('aria-current','true')
   item.innerHTML='<div class="ribbonRank"><b>'+n+'</b></div><div class="cupFace"></div>'+
    '<div class="cupName"><bdi></bdi><small>'+r.pond+'</small></div>'+
    '<div class="rankPrize"><b>'+gold+'</b></div><div class="cupScore">'+r.stars+'</div>'
   item.children[1].append(avatar(r))
   item.querySelector('bdi').textContent=r.name
   item.children[3].prepend(prizeArt(n))
   list.append(item)
  })
  list.scrollTop=pos
 }
 function refresh(){
  if(!sheet.open)return
  const now=Date.now(),week=starCup.week(now)
  wallet.reload()
  if(!wallet.balances.starCup||wallet.balances.starCup.key<week.key)
   wallet.updateDaily(s=>starCup.startWeek(s,now))
  const s=wallet.balances,cup=s.starCup
  shownKey=cup.key
  const left=Math.max(1,Math.ceil((week.end-now)/60000)),h=Math.floor(left/60)
  $('cupTime').textContent=h>=24?Math.floor(h/24)+'d '+h%24+'h':h+'h '+left%60+'m'
  const done=starCup.completed(cup),pending=starCup.pending(cup)
  const rest=starCup.score(cup)%starCup.perStage
  const progress=rest||(done>cup.claimed||done===starCup.stages?starCup.perStage:0)
  $('cupStages').textContent='Reward stages '+done+'/'+starCup.stages
  $('cupFill').style.width=progress/starCup.perStage*100+'%'
  $('cupCount').textContent=progress+'/'+starCup.perStage
  const complete=done===starCup.stages
  claim.disabled=!pending
  claim.querySelector('b').textContent=pending?'Claim '+pending:complete?'Done':starCup.gold
  claim.setAttribute('aria-label',pending?'Claim '+pending+' gold':complete?'All stages complete':'Next reward, '+starCup.gold+' gold')
  $('cupFooter').textContent=starCup.score(cup)?'Weekly gold prizes · Simulated rivals':'Earn 1 star to enter · Simulated rivals'
  renderRows(starCup.standings(s,now))
  showPrize(cup.awards?.[0])
  updateBadge()
  clearTimeout(timer)
  timer=setTimeout(refresh,Math.min(60000,week.end-now+50))
 }
 function explain(value){
  info.setAttribute('aria-expanded',value)
  info.hidden=value
  help.hidden=!value
  $('cupStandings').inert=value
  sheet.setAttribute('aria-labelledby',value?'rulesTitle':'cupTitle')
  $('cupClose').setAttribute('aria-label',value?'Back to leaderboard':'Close leaderboard')
  if(value){
   if(!$('rulesCoins').firstChild){
    $('rulesCoins').append(pondMap.pass.icon({kind:'coins',amount:100},false))
    $('rulesChest').append(prizeArt(1))
   }
   help.scrollTop=0
   $('rulesTitle').focus({preventScroll:true})
  }
  else info.focus({preventScroll:true})
 }
 info.onclick=()=>explain(help.hidden)
 list.onkeydown=e=>{
  if(e.key==='Home'||e.key==='End'){
   e.preventDefault()
   list.scrollTop=e.key==='Home'?0:list.scrollHeight
  }
 }
 $('cupOkay').onclick=()=>explain(false)
 $('cupClose').onclick=()=>help.hidden?sheet.close():explain(false)
 sheet.oncancel=e=>{if(!help.hidden){e.preventDefault();explain(false)}}
 sheet.onclose=()=>{clearTimeout(timer);sheet.classList.remove('earned')}
 claim.onclick=()=>{
  if(!sheet.open||claim.disabled)return
  let paid=0
  wallet.updateDaily(s=>!!(paid=starCup.claim(s,shownKey,Date.now())))
  refresh()
  if(!paid)return
  audio('win',1.1)
  $('cupReceipt').textContent='+'+paid+' gold'
  sheet.classList.add('earned')
 }
 $('cupReceipt').onanimationend=()=>sheet.classList.remove('earned')
 function sync(){
  if(sheet.open)refresh()
  else{wallet.reload();updateBadge()}
 }
 window.addEventListener('storage',e=>{if(e.key==='luma.pond.preview.spin.v1')sync()})
 window.addEventListener('pond-calendar',sync)
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()})
 function open(){
  if(sheet.open)return
  fit();sheet.showModal()
  if(!claim.querySelector('canvas'))claim.prepend(pondMap.pass.icon({kind:'coins',amount:50},false))
  previous=null;prizePanel.hidden=true;info.hidden=false
  explain(false);refresh();list.scrollTop=0
  if(prizePanel.hidden)$('cupClose').focus({preventScroll:true})
 }
 $('rankOpen').onclick=open
 $('cupEvent').onclick=()=>{$('quests').close();open()}
 return {open,updateBadge}
}
