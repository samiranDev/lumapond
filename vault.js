// Inventory reads each reward at its source. A preview never writes to the
// wallet. The same checks run again after loading the latest save on Equip.
const market=typeof module==='undefined'?pondEconomy:require('./rewards.js')
const profileBadges=['Bronze','Silver','Gold','Platinum','Diamond','Legend'].map((name,i)=>({
 id:'badge'+i,name,i,group:'Badges',type:'badge',goal:[0,3,6,10,15,20][i],
 about:'Frame your profile portrait with this badge.'
}))
function clearedLevels(s){
 // Only rescue chests are reliable evidence of individual clears in old saves.
 const ids=new Set(Object.keys(s.levelStars||{}).map(Number)
  .filter(n=>Number.isInteger(n)&&n>=1&&n<=20&&[0,1,2,3].includes(s.levelStars[n])))
 for(const n of [10,20])if(s.rescues?.[n])ids.add(n)
 return ids.size
}
function saveClear(s,n,stars){
 if(!Number.isInteger(n)||n<1||n>20||![0,1,2,3].includes(stars))return false
 s.levelStars??={}
 if(s.levelStars[n]>=stars)return false
 s.levelStars[n]=stars
 return true
}
function wornBadge(s){
 const badge=profileBadges.find(b=>b.id===s.profileBadge)
 if(s.profileBadge===null)return null
 return badge&&clearedLevels(s)>=badge.goal?badge:profileBadges[0]
}
const wardrobeItems=[
 ['captain','Captain','costume'],['wizard','Wizard','costume'],['hero','Sun hero','costume'],
 ['shades','Sunglasses','eyewear'],['hearts','Sweetheart','eyewear'],['goggles','Goggles','eyewear'],
 ['bow','Bow tie','neck'],['scarf','Sky scarf','neck'],['pendant','Emerald','neck']
].map(([id,name,slot])=>({id,name,slot,group:'Looks',type:'wear',
 about:slot==='costume'?'Dress Luma on Home and during play.':'Wear this on Home and during play.'}))
const jewelSets=['Crystal','Seashell','Moonlight'].map((name,i)=>({
 id:'suite'+i,name,i,type:'suite',group:'Marbles',about:[
  'A folded prism shines inside clear glass.',
  'A silky ribbon curls around a pearl.',
  'A glowing crescent cradles tiny stars.'
 ][i]
}))
function wornSet(s){return jewelSets.find(item=>item.id===s.marbleSet)}
function wardrobeFor(s,preview){
 const outfit={}
 for(const {id,slot} of wardrobeItems)if(s.wardrobe?.[slot]===id)outfit[slot]=id
 const has=key=>s.lotusPass?.active?.includes(key)
 if(has('crown'))outfit.headwear='crown'
 else if(s.daily?.royal)outfit.headwear='royal'
 else if(s.daily?.hat)outfit.headwear='hat'
 if(has('wings'))outfit.wings=true
 if(preview?.type==='wear'){
  if(preview.slot!=='eyewear'&&outfit.headwear==='royal')delete outfit.headwear
  outfit[preview.slot]=preview.id
 }else if(preview?.id==='wings')outfit.wings=true
 else if(['hat','royal','crown'].includes(preview?.id))outfit.headwear=preview.id
 // The royal mantle fills both the collar and the torso. Keep the previous
 // choices in the save so taking off the full outfit restores them.
 if(outfit.headwear==='royal'){
  outfit.costume='mantle'
  delete outfit.neck
 }
 return outfit
}
function vaultCatalog(daily,shop,season,powers,intro){
 const profile=['Luma','Crown','Lotus','Explorer'].map((name,i)=>({
  id:'profile'+i,name,group:'Looks',type:'profile',i,about:'Your player portrait.'
 }))
 const pals=shop.pals.map(p=>({
  id:p.name,name:p.name,group:'Pals',type:'pal',pal:p,about:'A baby '+p.kind+' for Home.'
 }))
 const weekly=daily.names.map((name,i)=>({
  id:'orb'+i,name,i,type:'orb',group:'Marbles',day:7*(i+1),about:'Luma juggles this jewel on Home.'
 }))
 const extras=[
  ['hat','Sun hat',14,'A sunny look for Home and play.'],
  ['friend','Dart',21,'A dragonfly friend for Home.'],
  ['royal','Royal Luma',30,'Wear a crown and cape in place of your costume and neckwear.']
 ].map(([id,name,day,about],i)=>({id,name,day,about,i:i+1,type:'extra',group:i===1?'Pals':'Looks'}))
 const gold=season.items.filter(r=>r.cosmetic).map(r=>({
  id:r.kind,name:r.label,group:r.kind==='bird'?'Pals':['jewel','set'].includes(r.kind)?'Marbles':'Looks',
  type:'pass',reward:r,about:r.detail
 }))
 const stock=powers.map((name,i)=>({
  id:'shot'+i,name,i,group:'Powers',type:'shot',about:intro[i]+'. Spent only when fired.'
 }))
 return [...profile,...wardrobeItems,...jewelSets,...profileBadges,...pals,...weekly,...stock,...extras,...gold]
}

function vaultStatus(item,s,golden=false){
 const {id,i,type}=item,d=s.daily,p=s.lotusPass
 const active=k=>!!p?.active.includes(k)
 let owned=false,on=false,source='',amount
 if(type==='airdrop'){
  owned=!!s.previewAirdrop;on=s.previewAirdrop?.equipped;source='Royal Airdrop'
 }else if(type==='profile'){
  owned=true;on=!golden&&(s.profile||0)===i;source='Profile'
 }else if(type==='badge'){
  const n=clearedLevels(s)
  owned=n>=item.goal;on=wornBadge(s)===item
  source=owned?'Profile frame':n+' / '+item.goal+' levels cleared'
 }else if(type==='wear'){
  owned=!!s.purchases?.includes(id);on=!golden&&wardrobeFor(s)[item.slot]===id
  source=item.slot==='costume'?'Frog costume':item.slot==='eyewear'?'Eyewear':'Neck accessory'
 }else if(type==='suite'){
  owned=!!s.purchases?.includes(id);on=!golden&&s.marbleSet===id;source='Premium marble set'
 }else if(type==='pal'){
  owned=!!s.shop?.owned.includes(id);on=s.shop?.active===id
  source=owned?'Pond Pal':'Shop · '+item.pal.price+' gems'
 }else if(type==='shot'){
  amount=d?.bonus[i]||0;owned=amount>0
  source=amount+' spare shot'+(amount===1?'':'s')
 }else if(type==='pass'){
  owned=!!p?.claimed.includes(item.reward.id)
  on=active(id)&&!(golden&&id==='crown')&&!(id==='jewel'&&active('set'))&&!(item.group==='Marbles'&&wornSet(s))
  source='Gold Pass · Tier '+item.reward.n
 }else{
  owned=(d?.days||0)>=item.day
  on=!golden&&(type==='orb'?d?.marble===i&&!active('set')&&!wornSet(s):id==='friend'?d?.friend:wardrobeFor(s).headwear===id)
  source='Daily · Day '+item.day
 }
 if(!owned&&market.prices[id]){
  const [unit,cost]=market.prices[id]
  source=cost.toLocaleString('en-US')+' '+unit
 }
 return {owned,on:owned&&!!on,source,amount}
}

function vaultEquip(s,item,enable,golden=false){
 const {owned,on}=vaultStatus(item,s,golden)
 if(!owned||on===enable||item.type==='shot')return false
 const {id,i,type}=item,d=s.daily,p=s.lotusPass
 function remove(kind){if(p)p.active=p.active.filter(k=>k!==kind)}
 if(type==='airdrop')s.previewAirdrop.equipped=enable
 else if(type==='profile'){
  if(!enable)return false
  s.profile=i
 }else if(type==='badge')s.profileBadge=enable?id:null
 else if(type==='wear'){
  if(enable&&item.slot!=='eyewear'&&d?.royal)d.royal=false
  s.wardrobe??={}
  s.wardrobe[item.slot]=enable?id:null
 }else if(type==='suite')s.marbleSet=enable?id:null
 else if(type==='pal')s.shop.active=enable?id:null
 else if(type==='orb'){
  if(enable){remove('set');s.marbleSet=null}
  d.marble=enable?i:-1
 }else if(type==='extra'){
  if(enable&&id!=='friend'){
   remove('crown')
   d.royal=d.hat=false
  }
  d[id]=enable
 }else if(type==='pass'){
  if(enable&&item.group==='Marbles')s.marbleSet=null
  if(enable&&id==='jewel')remove('set')
  remove(id)
  if(enable)p.active.push(id)
 }
 return true
}
if(typeof module!=='undefined')module.exports={vaultCatalog,vaultStatus,vaultEquip,clearedLevels,saveClear,wornBadge,wardrobeFor}

// Each region includes transparent padding. Always fit both axes uniformly.
const inventoryRegions={}
function inventorySheet(sheet,ids,rects){
 ids.forEach((id,i)=>inventoryRegions[id]=['inventory-'+sheet,...rects[i]])
}
inventorySheet('badges',profileBadges.map(b=>b.id),[
 [52,39,414,453],[550,14,436,487],[1024,9,509,491],
 [4,525,500,481],[512,513,510,501],[1024,513,510,503]
])
inventorySheet('characters',['profile0','profile1','profile2','profile3','Pip','Rosie','Splash','friend','bird'],[
 [19,18,382,388],[429,14,389,395],[841,17,391,391],
 [9,427,399,398],[457,427,337,398],[838,440,406,361],
 [9,843,390,401],[424,901,384,240],[834,852,414,382]
])
inventorySheet('glass',['orb0','orb1','orb2','orb3','orb4','orb5','shot0','shot1','shot2'],
 Array.from({length:9},(_,i)=>[16+415*(i%3),17+416*Math.floor(i/3),391,391]))
inventorySheet('treasures',['hat','royal','crown','jewel','stars','trail','garden','set','wings'],[
 [10,92,403,259],[428,13,396,393],[842,78,407,252],
 [42,458,339,342],[421,463,408,308],[840,434,405,382],
 [7,911,405,305],[419,866,413,382],[833,900,421,298]
])
inventorySheet('treasures',['diadem','mantle'],[[525,13,201,140],[428,153,396,253]])
inventorySheet('wardrobe',wardrobeItems.map(i=>i.id),[
 [14,90,404,290],[423,90,404,290],[832,90,409,290],
 [16,536,396,172],[428,524,390,191],[829,506,411,213],
 [11,884,402,254],[431,855,390,321],[849,844,368,338]
])
function drawSetMarble(g,set,i,x,y,r,pose){
 treasures.draw(g,set,i,x,y,r,pose)
}
function drawInventoryArt(g,id,x,y,size){
 const [key,sx,sy,w,h]=inventoryRegions[id],scale=size/Math.max(w,h)
 g.drawImage(art[key],sx,sy,w,h,x-w*scale/2,y-h*scale/2,w*scale,h*scale)
}

// Use the same full-resolution frame and inset in the picker and the HUD.
// Each aperture covers the old shield mascot, retaining the rank's facets.
let goldenFace
function drawProfileFrame(g,x,y,size,profile,badge,goldActor){
 const face='profile'+([1,2,3].includes(profile)?profile:0)
 g.save()
 g.translate(x,y);g.scale(size/512,size/512)
 const rank=badge?.i
 const radius=badge?[175,170,161,163,155,152][rank]:211
 if(badge){
  drawInventoryArt(g,badge.id,0,0,512)
  g.translate(0,[-11,-14,-5,-2,-1,0][rank])
  const metal=g.createLinearGradient(-125,-162,112,155)
  const colors=[
   ['#692404','#ffd693','#b94e19'],['#24214c','#ffffff','#aab7d7'],
   ['#902704','#fff69b','#ffb800'],['#09384f','#edffff','#90dacb'],
   ['#0a2086','#eeffff','#33caff'],['#861242','#fffa92','#ffb001']
  ][rank]
  for(const [i,k] of [0,1,2,1,0,2,1,2].entries())metal.addColorStop(i/7,colors[k])
  g.beginPath();g.arc(0,0,radius+9,0,2*Math.PI)
  g.lineWidth=24;g.strokeStyle=colors[0];g.stroke()
  g.lineWidth=18;g.strokeStyle=metal;g.stroke()
 }
 g.beginPath();g.arc(0,0,radius,0,2*Math.PI);g.clip()
 if(goldActor){
  if(!goldenFace){
   goldenFace=document.createElement('canvas')
   goldenFace.width=goldenFace.height=320
   goldenFace.getContext('2d').drawImage(goldActor.draw(.18,-4),0,0,320,320)
  }
  g.fillStyle='#44e0ff';g.fillRect(-radius,-radius,radius*2,radius*2)
  g.drawImage(goldenFace,-radius*1.4,-radius*1.5,radius*2.8,radius*2.8)
 }else drawInventoryArt(g,face,0,0,radius*2.5)
 g.restore()
}

function createPondVault(wallet,daily,shop,pass,special){
 const sheet=$('pondVault'),grid=$('vaultGrid'),tabs=$('vaultTabs'),only=$('vaultOwned')
 const action=$('vaultAction'),stage=$('vaultStage'),scene=stage.firstElementChild
 const items=vaultCatalog(daily,shop,lotusSeason,powers,intro)
 const status=item=>vaultStatus(item,wallet.balances,special.equipped)
 const cards=new Map(),visible=new Set()
 const hero=$('inventoryHero').querySelector('canvas')
 const watch=new IntersectionObserver(entries=>{
  for(const e of entries){
   if(e.isIntersecting)visible.add(e.target)
   else visible.delete(e.target)
  }
 })
 let category='All',mine=false,selected,frame,last,mode,phase=0
 function model(g,outfit,t){
  // Render the actual frog with accessories attached to its moving joints.
  const frog=luma3d.draw(t%5.6,-8,outfit)
  // Seat the feet on the same platform, leaving clearance for headgear.
  const room=g.canvas.width===g.canvas.height?1.15:1.23
  const size=g.canvas.height*(outfit.headwear ? .99 : outfit.wings ? 1.02 : room)
  g.drawImage(frog,(g.canvas.width-size)/2,g.canvas.height*.95-size*214/224,size,size)
 }
 function draw(el,item,t,large){
  const g=el.getContext('2d'),x=el.width/2,y=el.height/2
  g.clearRect(0,0,el.width,el.height)
  if(item.type==='airdrop'){
   g.drawImage(special.actor.draw(t,-4),x-y,0,2*y,2*y)
   return
  }
  if(large&&(item.type==='wear'||['hat','royal','crown','wings'].includes(item.id))){
   model(g,wardrobeFor(wallet.balances,item),t)
   return
  }
  if(item.type==='shot'){
   energy.draw(g,item.i,x,y,y*.91,t,.1)
   return
  }
  if(item.id==='jewel'){
   pass.drawPearl(g,x,y,y*.89,t*2)
   return
  }
  if(item.type==='suite'||item.id==='set'){
   const r=y*(large?.46:.35)
   for(const [i,dx,dy] of [[0,-.94,-.84],[3,.94,-.84],[2,-1.76,.73],[1,1.76,.73],[4,0,.82]]){
    const a=t*1.62+i*1.3
    const px=x+dx*r,py=y+(dy+(reduced?0:.09*sin(a)))*r
    if(item.id==='set')pass.drawPearl(g,px,py,r,a)
    else drawSetMarble(g,item.i,i,px,py,r,sphere.free(-.38,a))
   }
   return
  }
  const wide=['hat','wings','crown','garden','friend','stars'].includes(item.id)
  const size=large?(wide?el.width*.91:el.height*.94):el.width*.92
  if(item.type==='badge'){
   drawProfileFrame(g,x,y,size,wallet.balances.profile,item,special.equipped?special.actor:null)
  }else if(large&&item.type==='profile'&&wornBadge(wallet.balances)){
   drawProfileFrame(g,x,y,size,item.i,wornBadge(wallet.balances))
  }else drawInventoryArt(g,item.id,x,y,size)
  if(reduced)return
  // A narrow specular pass is clipped to the icon, including jewel facets.
  const u=(t%3.8)/1.13
  if(u>1)return
  const pos=el.width*(u*1.6-.3),w=el.width*.14
  const light=g.createLinearGradient(pos-w,y-w*.35,pos+w,y+w*.35)
  light.addColorStop(0,'#fff0');light.addColorStop(.5,'#fffbd38c');light.addColorStop(1,'#fff0')
  g.save();g.globalCompositeOperation='source-atop'
  g.fillStyle=light;g.fillRect(0,0,el.width,el.height);g.restore()
 }
 const get=id=>items.find(item=>item.id===id)
 function animate(now){
  if(!sheet.open||document.hidden)return
  const tick=reduced?0:floor(now*.024)
  if(tick!==last){
   const force=last<0
   last=tick
   const t=tick/24
   if(selected)draw(scene,selected,t,true)
   else{
    if(force||tick%2===0){
     const g=hero.getContext('2d')
     g.clearRect(0,0,hero.width,hero.height)
     model(g,wardrobeFor(wallet.balances),t)
    }
    const list=force?sheet.querySelectorAll('canvas[data-sprite]'):visible
    for(const el of list){
     if(!el.isConnected)continue
     const item=get(el.dataset.sprite)
     if(!item)continue
     const at=t+Number(el.dataset.phase)
     // Idle icons are cached between highlights. Powers keep their own loops.
     if(!force&&!['shot','suite'].includes(item.type)&&!['set','jewel'].includes(item.id)&&at%3.8>1.24)continue
     draw(el,item,at,false)
    }
   }
  }
  if(!reduced)frame=requestAnimationFrame(animate)
 }
 function restart(){
  cancelAnimationFrame(frame);last=-1
  animate(performance.now())
 }
 function track(el,item){
  el.dataset.sprite=item.id
  el.dataset.phase=(phase++*.39%3.8).toFixed(2)
  el.style.setProperty('--offset','-'+el.dataset.phase+'s')
  watch.observe(el)
  return el
 }
 const detail=$('vaultDetail'),rack=$('vaultSlots'),sort=$('vaultSort'),layout=$('vaultLayout')
 let opener
 function artCopy(item){
  const el=document.createElement('canvas')
  el.width=el.height=176;el.setAttribute('aria-hidden','true')
  draw(el,item,0,false)
  return track(el,item)
 }
 function card(item){
  if(cards.has(item))return cards.get(item)
  const b=document.createElement('button')
  b.dataset.item=item.id
  b.dataset.kind=item.type
  b.innerHTML='<canvas width="176" height="176" aria-hidden="true"></canvas><span></span><i aria-hidden="true"></i>'
  b.querySelector('span').textContent=item.name
  if(item.type==='badge'){
   const label=document.createElement('small')
   label.textContent=item.goal?item.goal+' levels':'Starter'
   b.querySelector('span').append(label)
  }
  track(b.firstChild,item)
  b.setAttribute('aria-haspopup','dialog')
  b.onclick=()=>inspect(item,b)
  cards.set(item,b)
  return b
 }
 function inspect(item,from){
  opener=from;selected=item
  layout.inert=true;detail.hidden=false
  preview();$('vaultBack').focus({preventScroll:true})
 }
 function back(){
  cancelAnimationFrame(frame);selected=null
  detail.hidden=true;layout.inert=false
  const target=opener?.isConnected?opener:tabs.querySelector('[aria-pressed=true]')
  target?.focus({preventScroll:true})
  restart()
 }
 function preview(){
  const item=selected
  if(!item)return
  $('vaultName').textContent=item.name
  const finish=item.type==='suite'?item.id:['jewel','set'].includes(item.id)?'lotus':''
  if(finish)detail.dataset.finish=finish
  else delete detail.dataset.finish
  const state=status(item)
  $('vaultSource').textContent=(state.on?'Equipped · ':state.owned||item.type==='shot'?'':'Locked · ')+state.source
  $('vaultAbout').textContent=item.type==='badge'&&!state.owned?'Clear '+item.goal+' different levels to earn this badge.':item.about
  if(!state.owned&&market.prices[item.id]){
   const [unit,cost]=market.prices[item.id],balance=wallet.balances[unit]
   $('vaultSource').textContent=state.source+' · You have '+balance.toLocaleString('en-US')
   if(cost>balance)$('vaultAbout').textContent='Need '+(cost-balance).toLocaleString('en-US')+' more '+unit+'. '+(unit==='gems'?'Rescue the explorer at levels 10 and 20 for gem boxes.':'Play levels or claim daily gifts.')
   mode=cost>balance?(unit==='gems'?'Gem packs':'Daily bonuses'):'Buy · '+state.source
  }else if(item.type==='badge'&&!state.owned)mode='View map'
  else if(item.type==='shot'||!state.owned){
   mode=item.day?'Open Daily':item.reward?'Open Pass':'Open Shop'
  }else mode=state.on?(item.type==='profile'?'Equipped':'Put away'):'Equip'
  action.disabled=mode==='Equipped'
  action.textContent=mode
  action.classList.toggle('alt',mode!=='Equip')
  restart()
 }
 // Keep the same slots when an item is removed. Extra equipped accessories
 // remain visible with their check marks in the collection below.
 function loadout(){
  const worn=items.filter(item=>status(item).on)
  const slots=[
   [worn.find(i=>i.type==='airdrop'||i.type==='profile'),'profile0','Portrait'],
   [worn.find(i=>i.type==='badge'),'badge0','Badge'],
   [worn.find(i=>i.group==='Pals'),'Pip','Pals'],
   [worn.find(i=>i.group==='Marbles'),'orb1','Marbles'],
   [worn.find(i=>i.type==='wear'||['hat','royal','crown','trail','wings','garden','stars'].includes(i.id)),'shades','Looks'],
   ...items.filter(i=>i.type==='shot').map(i=>[i])
  ]
  if(category==='Looks')slots.splice(1,3,...['captain','shades','bow'].map(id=>{
   const item=get(id)
   return [worn.find(i=>i.slot===item.slot),id,item.slot]
  }))
  if(category==='Looks')slots[4]=[worn.find(i=>['hat','royal','crown'].includes(i.id)),'crown','Headwear']
  slots.forEach(([equipped,placeholder,label],index)=>{
   const item=equipped||get(placeholder),b=rack.children[index]||document.createElement('button')
   const stock=item.type==='shot'
   if(!b.parentNode)rack.append(b)
   if(b.dataset.slot!==item.id){
    if(b.firstChild){watch.unobserve(b.firstChild);visible.delete(b.firstChild)}
    b.replaceChildren(artCopy(item),document.createElement('i'))
    b.dataset.slot=item.id
   }
   const n=status(item).amount
   b.dataset.state=stock?'count':equipped?'equipped':'empty'
   b.lastChild.textContent=stock?'×'+n:equipped?'':'+'
   b.setAttribute('aria-label',stock?item.name+', '+n+' spare shots':equipped?item.name+', equipped':'Choose '+label.toLowerCase())
   b.onclick=()=>{
    if(equipped){inspect(item,b);return}
    mine=false;category=item.group;refresh(true)
    const first=items.find(i=>item.slot?i.slot===item.slot:label==='Headwear'?i.id==='hat':i.group===category&&(label!=='Looks'||i.type!=='profile'))
    const target=cards.get(first)
    target?.scrollIntoView({block:'nearest'});target?.focus({preventScroll:true})
   }
  })
 }
 function refresh(reset=false){
  if(special.purchased&&!get('goldenLuma')){
   items.unshift({id:'goldenLuma',name:'Golden Luma',group:'Looks',type:'airdrop',about:'Golden costume and five gold-rimmed marbles.'})
  }
  const group=items.filter(item=>category==='All'||item.group===category)
  const owned=group.filter(item=>status(item).owned)
  const list=mine?owned:group
  if(sort.value==='name')list.sort((a,b)=>a.name.localeCompare(b.name,'en'))
  if(sort.value==='owned')list.sort((a,b)=>Number(status(b).owned)-Number(status(a).owned))
  if(sort.value==='equipped')list.sort((a,b)=>Number(status(b).on)-Number(status(a).on))
  grid.classList.toggle('badgeGrid',category==='Badges')
  $('vaultTitle').textContent=category==='All'?'All items':category==='Badges'?'Profile badges':category
  $('vaultCount').textContent='Found '+owned.length+' / '+group.length+(wallet.persistent?'':' · Session only')
  only.setAttribute('aria-pressed',String(mine))
  $('vaultAll').setAttribute('aria-pressed',String(!mine))
  for(const tab of tabs.children)tab.setAttribute('aria-pressed',String(tab.textContent===category))
  const scroll=grid.scrollTop,focus=document.activeElement
  loadout()
  const buttons=list.map(item=>{
   const b=card(item),s=status(item)
   b.dataset.state=s.amount!=null?'count':s.on?'on':s.owned?'owned':'lock'
   b.lastChild.textContent=s.amount==null?'':'×'+s.amount
   b.setAttribute('aria-label',item.name+', '+(s.amount!=null?s.source:s.on?'equipped':s.owned?'owned':'locked, '+s.source))
   return b
  })
  if(!buttons.length){
   const empty=document.createElement('button')
   empty.className='vaultEmpty'
   empty.textContent='No '+category.toLowerCase()+' collected yet. View all'
   empty.onclick=()=>{mine=false;refresh(true);$('vaultAll').focus()}
   buttons.push(empty)
  }
  grid.replaceChildren(...buttons)
  if(grid.contains(focus))focus.focus({preventScroll:true})
  grid.scrollTop=reset?0:scroll
  if(selected){
   const g=hero.getContext('2d')
   g.clearRect(0,0,hero.width,hero.height)
   model(g,wardrobeFor(wallet.balances),reduced?0:performance.now()/1000)
   preview()
  }else restart()
 }
 function buildTabs(){
  for(const [name,id] of [['All','wings'],['Looks','shades'],['Pals','Pip'],['Marbles','suite0'],['Powers','shot0'],['Badges','badge2']]){
   const tab=document.createElement('button')
   const label=document.createElement('span')
   label.textContent=name
   tab.append(artCopy(get(id)),label)
   tab.onclick=()=>{category=name;refresh(true)}
   tabs.append(tab)
  }
 }
 only.onclick=()=>{mine=true;refresh(true)}
 $('vaultAll').onclick=()=>{mine=false;refresh(true)}
 sort.onchange=()=>refresh(true)
 $('vaultBack').onclick=back
 detail.onclick=e=>{if(e.target===detail)back()}
 action.onclick=()=>{
  if(mode==='Gem packs'){close();shop.open('gems');return}
  if(mode==='Daily bonuses'){close();pondMap.rewards.open(true);return}
  if(mode.startsWith('Buy · ')){
   if(wallet.updateDaily(s=>market.buy(s,selected.id)))audio('win',1.12)
   refresh();return
  }
  if(mode==='Open Shop'){close();shop.open();return}
  if(mode==='Open Daily'){close();daily.open();return}
  if(mode==='Open Pass'){const tier=selected.reward.n;close();pass.open(tier);return}
  if(mode==='View map'){close();pondMap.showTrail();return}
  const enable=mode==='Equip'
  const ok=wallet.updateDaily(s=>vaultEquip(s,selected,enable,special.equipped))
  if(ok){
   if(enable&&(['profile','orb','extra','wear','suite'].includes(selected.type)||selected.id==='crown'))special.removeLook()
   audio('win',1.12)
   if(!reduced)stage.animate([{scale:1},{scale:1.08},{scale:1}],{duration:310})
  }
  refresh()
  if(action.disabled)$('vaultBack').focus()
 }
 function fit(){
  const r=$('pondHome').getBoundingClientRect()
  Object.assign(sheet.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'})
 }
 function open(badges=false){
  if(sheet.open)return
  wallet.reload();category=badges?'Badges':'All';mine=false
  if(!tabs.children.length)buildTabs()
  fit();sheet.showModal();refresh(true);$('vaultClose').focus({preventScroll:true})
 }
 function close(){
  if(selected)back()
  cancelAnimationFrame(frame);sheet.close();pondMap.drawTrim();pondMap.animate(0,true)
 }
 $('vaultClose').onclick=close
 sheet.oncancel=e=>{e.preventDefault();selected?back():close()}
 new ResizeObserver(()=>{if(sheet.open)fit()}).observe($('pondHome'))
 window.addEventListener('resize',()=>{if(sheet.open)fit()})
 function update(){if(sheet.open){wallet.reload();refresh()}}
 window.addEventListener('storage',e=>{
  if(e.key!=='luma.pond.preview.spin.v1')return
  if(sheet.open)update()
  else if(pondMap.active){wallet.reload();pondMap.drawTrim()}
 })
 document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelAnimationFrame(frame);else update()})
 return {open,get set(){return wornSet(wallet.balances)},get outfit(){return wardrobeFor(wallet.balances)}}
}
