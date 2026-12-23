// Local prototype only. A demo button represents a completed rewarded ad.
// Ordinary play and earned gifts never depend on an ad or an available offer.
const pondEconomy=(()=>{
 // Local calendar boundaries keep all seasonal surfaces in sync while offline.
 function calendar(now=new Date()){
  const y=now.getFullYear()
  const fri=23+(4-new Date(y,10,1).getDay()+7)%7
  const windows=[['friday',10,fri,4],['christmas',11,20,7]]
  for(const [id,month,start,length] of windows){
   const end=new Date(y,month,start+length)
   if(now>=new Date(y,month,start)&&now<end)return {id,key:y+'-'+id,end}
  }
  return null
 }
 // One free present for the whole event, independent of the shop offer.
 function gift(s,key,now){
  if(calendar(now)?.key!==key||!key||s.festivalGifts?.includes(key))return false
  ;(s.festivalGifts??=[]).push(key)
  s.coins+=150
  return true
 }
 const prices={
  shades:['coins',1200],bow:['coins',1800],hearts:['coins',2400],
  scarf:['coins',3200],goggles:['coins',4500],pendant:['coins',6000],
  captain:['gems',45],wizard:['gems',90],hero:['gems',150],
  suite0:['coins',4000],suite1:['coins',10000],suite2:['coins',20000]
 }
 function migrate(s){
  // Preserve the buying power of bars from the earlier prototype.
  if(Object.hasOwn(s,'gold')){
   if(Number.isSafeInteger(s.gold)&&s.gold>0)s.coins+=400*s.gold
   delete s.gold
  }
  // The free fitting room recorded only the last equipped choices.
  if(!Array.isArray(s.purchases))
   s.purchases=[s.marbleSet,...Object.values(s.wardrobe||{})].filter(id=>prices[id])
  return s
 }
 function buy(s,id){
  if(!Object.hasOwn(prices,id))return false
  migrate(s)
  const [unit,n]=prices[id]
  if(s.purchases.includes(id)||!Number.isSafeInteger(s[unit])||s[unit]<n)return false
  s[unit]-=n;s.purchases.push(id)
  return true
 }
 function day(s,date){
  if(!s.tasks||date>s.tasks.date)s.tasks={date,wins:0,levels:[],claims:[],boosts:0,saves:0,spins:0}
  return s.tasks
 }
 // Only a first rescue can create a level gem box. Existing boxes retain
 // their original contents, including older bonus shots.
 function earnRescue(s,n,roll=Math.random){
  if((n!==10&&n!==20)||s.rescues?.[n])return false
  s.rescues??={}
  s.rescues[n]={gems:n===10?3+Math.floor(roll()*3):5+Math.floor(roll()*4),
   coins:n===10?100:200,bonus:-1,claimed:false}
  return true
 }
 function collectRescue(s,n,defaults){
  const box=s.rescues?.[n]
  if((n!==10&&n!==20)||!box||box.claimed)return false
  s.coins+=box.coins;s.gems+=box.gems
  if(box.bonus>=0)(s.daily??=defaults()).bonus[box.bonus]++
  box.claimed=true
  return true
 }
 function win(s,date,n,stars,first,saved){
  const d=day(s,date),repeat=d.levels.includes(n)
  const coins=(repeat?20:50)+(first?50:0)+(d.levels.length?0:50)
  if(!repeat)d.levels.push(n)
  s.coins+=coins
  const extra=!saved&&d.boosts<3?coins:0
  return {date,coins,gems:0,extra}
 }
 function boost(s,date,receipt){
  const d=day(s,date)
  if(!receipt?.extra||receipt.extra!==receipt.coins||receipt.date!==d.date||d.boosts>=3||receipt.claimed)return false
  d.boosts++;s.coins+=receipt.extra;receipt.claimed=true
  return true
 }
 // Reuse previous claim keys so a saved prize cannot be collected twice.
 const bonusKeys={coins:'matches',power:'swap'}
 function claim(s,date,kind,i,defaults){
  const d=day(s,date),key=bonusKeys[kind]
  if(!Object.hasOwn(bonusKeys,kind)||d.claims.includes(key))return false
  if(kind==='coins')s.coins+=100
  if(kind==='power'){
   if(![0,1,2].includes(i))return false
   ;(s.daily??=defaults()).bonus[i]++
  }
  d.claims.push(key)
  return true
 }
 // One shared price list and one wallet transaction for both entry points.
 const boosters=[{coins:150,gems:2},{coins:200,gems:3},{coins:250,gems:4}]
 function buyBooster(s,i,unit,defaults){
  if(![0,1,2].includes(i)||!['coins','gems'].includes(unit))return false
  const cost=boosters[i][unit]
  if(!Number.isSafeInteger(s[unit])||s[unit]<cost)return false
  s[unit]-=cost
  ;(s.daily??=defaults()).bonus[i]++
  return true
 }
 function mystery(s,date,n,defaults){
  const d=day(s,date)
  if(!Number.isInteger(n)||n<1||n>20||d.mystery?.includes(n))return -1
  const i=Math.floor(Math.random()*3)
  ;(d.mystery??=[]).push(n)
  ;(s.daily??=defaults()).bonus[i]++
  return i
 }
 function continueRound(s,date,method){
  const d=day(s,date)
  if(method==='coins'&&s.coins>=900)s.coins-=900
  else if(method==='demo'&&d.saves<2)d.saves++
  else return false
  return true
 }
 const videoSpins=5,spinLimit=1+videoSpins
 function spin(s,date,expected){
  const d=day(s,date)
  if(d.spins!==expected||d.spins>=spinLimit||s.receipt!==null)return false
  d.spins++
  return true
 }
 // Offer prices are integer US cents. Bundles expire with the matching event.
 const packs={
  pebble:{coins:1200,cents:99,covers:'Sunglasses'},
  pouch:{coins:4000,cents:299,covers:'the Crystal set'},
  basket:{coins:8000,cents:499,covers:'Crystal + Sky scarf'},
  hoard:{coins:20000,cents:999,covers:'the Moonlight set'},
  dew:{gems:20,cents:99,covers:'all three pals'},
  petal:{gems:75,cents:299,covers:'Captain + all pals'},
  lotus:{gems:150,cents:499,covers:'Sun hero'},
  lagoon:{gems:260,cents:799,covers:'Sun hero + Wizard'},
  ocean:{gems:360,cents:999,covers:'all three costumes'},
  christmas:{name:'Christmas Chest',cents:499,parts:['basket','lotus']},
  friday:{name:'Midnight Treasure',cents:799,parts:['hoard','lagoon']}
 }
 // The introductory rate replaces the normal discount. Seasonal bundles
 // already have their own price. Round down once, in whole US cents.
 function salePrice(cents,discount){
  return {cents,discount,due:Math.floor(cents*(100-discount)/100)}
 }
 // Price the matching currency packs separately. Apply an available first
 // discount to the more expensive pack only. Exclude the exclusive art.
 function bundle(s,[coinId,gemId],due){
  const coin=packs[coinId],gem=packs[gemId]
  const [high,low]=[coin.cents,gem.cents].sort((a,b)=>b-a)
  const list=salePrice(high,s.previewSales?.count?10:50).due+salePrice(low,10).due
  return {coins:coin.coins,gems:gem.gems,list,savings:list-due}
 }
 function airdropPrice(s){
  // The full pack has its own demo list price. Its currency comparison
  // changes with the Shop's introductory discount, independently of this sale.
  const price=salePrice(1990,90)
  const {coins,gems,list}=bundle(s,['pouch','petal'],price.due)
  return {...price,coins,gems,currencyList:list}
 }
 function purchaseAirdrop(s,defaults){
  if(s.previewAirdrop)return false
  const d=s.daily??=defaults()
  s.previewAirdrop={equipped:true}
  const q=airdropPrice(s)
  s.coins+=q.coins;s.gems+=q.gems
  for(let i=0;i<3;i++)d.bonus[i]+=3
  return true
 }
 function quote(s,id,now=new Date()){
  if(!Object.hasOwn(packs,id))return null
  const pack=packs[id],active=calendar(now)
  if(pack.parts&&active?.id!==id)return null
  const event=pack.parts?active.key:null
  const first=!s.previewSales?.count
  const price=salePrice(pack.cents,first?50:pack.parts?0:10)
  return {...pack,id,event,first,...price,
   claimed:!!event&&!!s.previewSales?.events.includes(event),
   ...(pack.parts?bundle(s,pack.parts,price.due):{list:pack.cents}),
   sequence:s.previewSales?.count||0}
 }
 function purchase(s,offer,now){
  if(!offer)return false
  const q=quote(s,offer.id,now)
  if(!q||q.claimed||q.event!==offer.event||q.sequence!==offer.sequence||q.due!==offer.due)return false
  const sales=s.previewSales??={count:0,events:[]}
  if(q.event)sales.events.push(q.event)
  sales.count++
  s.gems+=q.gems||0;s.coins+=q.coins||0
  return true
 }
 return {earnRescue,collectRescue,boosters,buyBooster,mystery,calendar,gift,prices,migrate,buy,day,win,boost,bonusKeys,claim,continueRound,spin,spinLimit,videoSpins,packs,airdropPrice,purchaseAirdrop,quote,purchase}
})()
if(typeof module!=='undefined')module.exports=pondEconomy
