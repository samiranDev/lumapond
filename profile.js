// One offline identity per wallet. Renaming or changing portraits never rekeys it.
const playerIdentity=(()=>{
 const alphabet='23456789ABCDEFGHJKLMNPQRSTUVWXYZ'
 const limit=16
 const segments=typeof Intl.Segmenter==='function'?new Intl.Segmenter(undefined,{granularity:'grapheme'}):null
 const validId=id=>/^LP(?:-[2-9A-HJ-NP-Z]{4}){4}$/.test(id)
 function ensure(s){
  if(validId(s.playerId))return false
  const bytes=crypto.getRandomValues(new Uint8Array(16))
  s.playerId='LP-'+Array.from(bytes,n=>alphabet[n&31]).join('').match(/.{4}/g).join('-')
  return true
 }
 function read(value){
  const text=typeof value==='string'?value.normalize('NFC').replace(/\s+/gu,' ').trim():''
  const count=Array.from(segments?segments.segment(text):text).length
  const valid=count<=limit&&text.length<=128&&/[\p{L}\p{N}]/u.test(text)&&
   !/[\p{Cc}\p{Bidi_Control}\u200b\ufeff<>]/u.test(text)
  return {text,count,valid}
 }
 function name(s){
  const value=read(s.playerName)
  return value.valid?value.text:s.playerId?'Luma '+s.playerId.slice(-4):'You'
 }
 // The browser preview has no credentials, Google tokens or cloud save.
 function login(s,defaults){
  if(s.previewLogin)return false
  s.previewLogin=true
  if(!s.previewLinkGift){
   const d=s.daily??=defaults()
   for(let i=0;i<3;i++)d.bonus[i]++
   s.coins+=500
   s.previewLinkGift=true
  }
  return true
 }
 function logout(s){
  if(!s.previewLogin)return false
  s.previewLogin=false
  return true
 }
 // Offline demo receipts pair the inviter and friend. No server validation.
 function thanks(s){return s.invitedBy?s.invitedBy+'/'+s.playerId:''}
 function redeem(s,code){
  const ids=code.trim().toUpperCase().split('/')
  const [inviter,friend]=ids
  if(ids.length>2||!ids.every(validId))return 'Check the code and try again.'
  if(friend){
   if(inviter!==s.playerId)return 'This code belongs to another player.'
   if(friend===s.playerId)return 'Use a code from a friend.'
   if(s.thankedBy?.includes(friend))return 'Already collected for this friend.'
   ;(s.thankedBy??=[]).push(friend)
  }else{
   if(inviter===s.playerId)return 'Enter a friend’s ID, not your own.'
   if(s.invitedBy)return 'You already used a friend’s ID.'
   s.invitedBy=inviter
  }
  ;(s.referralBoxes??=[]).push(code.trim().toUpperCase())
  return ''
 }
 function openBox(s,key,roll=Math.random()){
  if(!key||s.referralBoxes?.[0]!==key)return null
  const gem=roll<.25,unit=gem?'gems':'coins',amount=gem?5:250
  s.referralBoxes.shift()
  s[unit]+=amount
  const totals=s.referralLoot??={coins:0,gems:0}
  totals[unit]+=amount
  return {unit,amount}
 }
 return {ensure,read,name,limit,login,logout,thanks,redeem,openBox}
})()
if(typeof module!=='undefined')module.exports=playerIdentity

function createPlayerProfile(wallet,special,vault,daily){
 const sheet=$('playerProfile'),fit=fitPocket(sheet),form=$('profileForm')
 const field=$('playerName'),note=$('profileNote'),id=$('playerId')
 const choices=$('portraitChoices'),face=$('profileFace')
 let selected,initialName
 function message(){
  note.textContent=wallet.persistent?'Saved in this browser only.':'Session only. Storage is unavailable.'
 }
 function preview(){
  const s=wallet.balances,g=face.getContext('2d')
  g.clearRect(0,0,480,480)
  drawProfileFrame(g,240,240,480,selected??s.profile,wornBadge(s),selected==null&&special.equipped?special.actor:null)
  const active=selected??(special.equipped?-1:s.profile||0)
  Array.from(choices.children).forEach((button,i)=>button.setAttribute('aria-pressed',String(active===i)))
 }
 function buildChoices(){
  for(const [i,name] of ['Luma','Crown','Lotus','Explorer'].entries()){
   const button=document.createElement('button'),icon=document.createElement('canvas')
   button.type='button'
   button.setAttribute('aria-label',name+' portrait')
   icon.width=icon.height=176
   icon.setAttribute('aria-hidden','true')
   drawInventoryArt(icon.getContext('2d'),'profile'+i,88,88,176)
   button.append(icon);choices.append(button)
   button.onclick=()=>{selected=i;preview()}
  }
 }
 field.oninput=()=>{
  const value=playerIdentity.read(field.value)
  $('nameCount').textContent=value.count+' / '+playerIdentity.limit
  field.setAttribute('aria-invalid',String(!value.valid))
  if(value.valid)message()
  else note.textContent=value.count>playerIdentity.limit?'Use up to 16 characters.':'Enter a nickname with letters or numbers.'
 }
 form.onsubmit=e=>{
  e.preventDefault()
  const value=playerIdentity.read(field.value)
  if(!value.valid){field.oninput();field.focus();return}
  wallet.updateDaily(s=>{
   if(value.text!==initialName)s.playerName=value.text
   if(selected!=null)s.profile=selected
   return true
  })
  if(selected!=null)special.removeLook()
  pondMap.drawTrim()
  sheet.close()
 }
 $('copyPlayerId').onclick=async()=>{
  try{
   await navigator.clipboard.writeText(id.textContent)
   note.textContent='Player ID copied.'
  }catch{
   const range=document.createRange()
   range.selectNodeContents(id)
   const selection=window.getSelection()
   selection.removeAllRanges();selection.addRange(range)
   note.textContent='Select Copy to copy your player ID.'
  }
 }
 const account=$('profileAccount'),login=$('profileLogin'),confirm=$('accountConfirm')
 function accountButton(){
  const s=wallet.balances
  login.querySelector('span').textContent=s.previewLogin?'Logout':'Login'
  login.classList.toggle('hasGift',!s.previewLinkGift)
  if(!login.querySelector('canvas'))login.prepend(pondMap.pass.icon({kind:'chest'},false))
 }
 function showAccount(show){
  wallet.reload()
  const s=wallet.balances
  account.hidden=!show
  $('profileLayout').hidden=show
  sheet.setAttribute('aria-labelledby',show?'accountTitle':'profileTitle')
  $('profileScroll').scrollTop=0
  if(!show){accountButton();login.focus({preventScroll:true});return}
  if(!$('accountChest').firstChild){
   $('accountChest').append(pondMap.pass.icon({kind:'chest'},false))
   for(const kind of ['coins','surge','echo','storm']){
    const cell=document.createElement('span')
    cell.append(pondMap.pass.icon({kind,amount:500},false),kind==='coins'?'500':'×1')
    $('accountLoot').append(cell)
   }
  }
  const out=!!s.previewLogin
  $('accountTitle').textContent=out?'Logout':'Login'
  $('accountOffer').textContent=s.previewLinkGift?'Link gift collected':'One-time link gift'
  $('accountNote').textContent=out?'Leave the preview? Your profile, progress and rewards stay in this browser.':
   'Offline demo. No Google account is linked. Your progress stays in this browser.'
  confirm.textContent=out?'Log out':s.previewLinkGift?'Preview login':'Preview link & collect'
  confirm.onclick=()=>{
   let gift=false
   const changed=wallet.updateDaily(state=>{
    if(out)return playerIdentity.logout(state)
    gift=!state.previewLinkGift
    return playerIdentity.login(state,daily.defaults)
   })
   if(!changed){showAccount(true);return}
   if(gift){
    audio('win',1.1)
    $('accountTitle').textContent='Gift collected!'
    $('accountOffer').textContent='Added to your inventory'
    $('accountNote').textContent='500 gold and one each of Surge, Echo and Storm. Preview login only.'
    confirm.textContent='Done'
    confirm.onclick=()=>showAccount(false)
   }else showAccount(false)
  }
  $('profileClose').focus({preventScroll:true})
 }
 login.onclick=()=>showAccount(true)
 $('accountBack').onclick=()=>showAccount(false)
 $('profileClose').onclick=()=>$('profileLayout').hidden?showAccount(false):sheet.close()
 sheet.oncancel=e=>{if($('profileLayout').hidden){e.preventDefault();showAccount(false)}}
 $('profileFrames').onclick=()=>{sheet.close();vault.open(true)}
 function open(fromEntry=false){
  if(sheet.open)return
  wallet.reload()
  const s=wallet.balances
  if(!choices.children.length)buildChoices()
  selected=null
  initialName=field.value=playerIdentity.name(s)
  id.textContent=s.playerId
  $('profileStars').textContent=$('starCount').querySelector('b').textContent+' stars'
  $('profileLevels').textContent=clearedLevels(s)+' / 20 levels'
  preview();field.oninput()
  fit();sheet.showModal()
  showAccount(fromEntry&&!s.previewLogin)
  $('profileScroll').scrollTop=0
  $('profileClose').focus({preventScroll:true})
 }
 return {open}
}

function createReferrals(wallet){
 const sheet=$('referDialog'),fit=fitPocket(sheet),status=$('inviteStatus'),input=$('inviteInput')
 const artGroup=$('referArt')
 function drawFriends(){
  const icon=kind=>pondMap.pass.icon({kind,amount:5},false)
  if(!artGroup.children.length){
   const portraits=['left','right'].map(side=>{
    const el=document.createElement('canvas')
    el.className=side;el.width=el.height=320
    return el
   })
   artGroup.append(icon('wings'),...portraits,icon('chest'),icon('coins'),icon('gems'))
   for(const [i,kind] of ['coins','gems'].entries())$('boxOptions').children[i].prepend(icon(kind))
  }
  const player=wallet.balances.profile||0
  for(const [side,n] of [['left',player],['right',player===2?1:2]]){
   const g=artGroup.querySelector('.'+side).getContext('2d')
   g.clearRect(0,0,320,320)
   drawInventoryArt(g,'profile'+n,160,160,320)
  }
 }
 function refreshInvite(){
  const s=wallet.balances
  $('inviteCode').textContent=s.playerId
  $('copyThanks').hidden=!s.invitedBy
  const n=s.thankedBy?.length||0
  const loot=s.referralLoot
  $('friendCount').textContent=n+(n===1?' friend':' friends')+' · '+(loot?.coins||0)+' gold · '+(loot?.gems||0)+' gems'
  status.textContent=s.invitedBy?'Send your thank-you code back to your friend.':'Offline preview · One box per friend'
  const key=s.referralBoxes?.[0]
  $('referCard').hidden=!!key
  $('boxPanel').hidden=!key
  if(!key)return
  $('boxHeading').textContent='What’s inside?'
  $('boxStatus').textContent='Open your box to win one prize.'
  const open=$('openMystery')
  open.textContent='Open box'
  open.onclick=()=>{
   let prize
   const ok=wallet.updateDaily(state=>!!(prize=playerIdentity.openBox(state,key)))
   if(!ok){refreshInvite();return}
   refreshInvite()
   $('copyInvite').focus({preventScroll:true})
   pondMap.openChest(prize.unit,prize.amount,'Added to your wallet')
  }
 }
 $('referOpen').onclick=()=>{
  wallet.reload()
  drawFriends()
  fit();sheet.showModal()
  input.value='';refreshInvite()
  $('referScroll').scrollTop=0
  $('referClose').focus({preventScroll:true})
 }
 async function share(value){
  try{await navigator.clipboard.writeText(value);status.textContent='Copied! Send it to your friend.'}
  catch{input.value=value;input.focus();input.select();status.textContent='Select Copy to share this code.'}
 }
 $('copyInvite').onclick=()=>share(wallet.balances.playerId)
 $('copyThanks').onclick=()=>share(playerIdentity.thanks(wallet.balances))
 $('referCard').onsubmit=e=>{
  e.preventDefault()
  let error
  const ok=wallet.updateDaily(s=>!(error=playerIdentity.redeem(s,input.value)))
  if(!ok){status.textContent=error;return}
  refreshInvite()
  $('openMystery').focus({preventScroll:true})
  $('referScroll').scrollTop=0
  if(!reduced)artGroup.animate([{scale:1},{scale:1.09},{scale:1}],{duration:480,easing:'ease-out'})
  input.value=''
  audio('win',1.1)
 }
 $('referClose').onclick=()=>sheet.close()
}
