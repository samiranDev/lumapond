// All support panels use the Pause stage, its pose clock and its frame geometry.
// The little teaching boards only draw examples. They never step the level.
const support=(()=>{
 const toggle=(id,label,val)=>'<button class="setting" aria-pressed="'+val+'" data-action="'+id+'">'+label+'<span>'+(val?'On':'Off')+'</span></button>'
 const select=(id,label,choices,current)=>'<label class="setting">'+label+'<select id="'+id+'">'+choices.map(([value,name])=>'<option value="'+value+'" '+(current===value?'selected':'')+'>'+name+'</option>').join('')+'</select></label>'
 function pages(labels,content){
  return '<div class="guideTabs" role="group" aria-label="Choose section">'+labels.map((name,i)=>
   '<button data-section="'+i+'" aria-controls="section'+i+'" aria-pressed="'+(i===0)+'">'+name+'</button>').join('')+'</div>'+
   content.map((html,i)=>'<div class="guidePage" id="section'+i+'" '+(i?'hidden':'')+'>'+html+'</div>').join('')
 }
 function settings(){
  const soundPage=toggle('music','Music',pondMusic.enabled)+
   '<label class="setting mix">Volume<input type="range" min="0" max="100" step="1" id="volume" value="'+pondMusic.volume+'"><output for="volume">'+pondMusic.volume+'%</output></label>'+
   toggle('sound','Sound effects',sound)+toggle('motion','Reduced motion',reduced)
  const look=select('hud-style','HUD style',hudStyles.map((s,j)=>[j,s.name]),hudStyle)+
   select('bars','Accent',[[-2,'Match style'],[-1,'By world'],...finishes.map((s,j)=>[j,s.name])],barChoice)+
   select('finish','Route finish',finishNames.map((s,j)=>[j,s]),routeFinish)
  const game=toggle('glass','Rolling glass',rollingGlass)+toggle('ripples','Sunlit ripples',sunlitRipples)+
   toggle('slow','Half speed',slow)+select('space','Banner space',[0,50,90,100,150].map(n=>[n,n?n+' px':'Off']),slot)
  const info=['Privacy policy','Contact support','Rate us'].map((name,i)=>
   '<button class="setting" aria-haspopup="dialog" data-info="'+['privacy','support','rate'][i]+'">'+name+'<span class="icon" aria-hidden="true">&#xf63b;</span></button>').join('')
  return pages(['General','Style','Play','Info'],[soundPage,look,game,info])
 }
 function refreshToggle(id){
  const on={motion:reduced,slow,ripples:sunlitRipples,glass:rollingGlass}[id]
  const b=modal.querySelector('[data-action="'+id+'"]')
  b.setAttribute('aria-pressed',on)
  b.querySelector('span').textContent=on?'On':'Off'
  if(id==='motion')restPanel.motion()
 }
 const illustration=key=>'<canvas class="diagram" data-picture="'+key+'" width="600" height="232" aria-hidden="true"></canvas>'
 function tutorial(){
  return pages(['Match','Swap','Chain','Fever'],[
   illustration('match')+'<p>Drag to aim and release to shoot. Match three of one color. Clear both waves.</p>',
   illustration('swap')+'<p>Tap Luma to swap the loaded marble with the one on his back.</p>',
   illustration('chain')+'<p>Matching ends pull together. Join three or more to start a cascade.</p>',
   illustration('powers')+'<p>Make three matches for three free shots. Pick a power before firing.</p>'
  ])
 }
 function renderDiagram(el,t){
  const prev=c
  try{
   c=el.getContext('2d')
   c.setTransform(2,0,0,2,0,0)
   c.clearRect(0,0,300,116)
   const key=el.dataset.picture
   if(key==='match'){lesson.illustrate(c,reduced?.7:t);return}
   if(key==='chain'){
    for(const [x,k] of [[39,0],[75,3],[189,3],[225,3],[261,1]])marble(k,x,31,18)
    for(const [x,k] of [[78,0],[114,3],[150,3],[186,3],[222,1]])marble(k,x,86,18)
    c.lineWidth=5;c.lineCap=c.lineJoin='round';c.strokeStyle='#fff5b0'
    c.stroke(new Path2D('M102 31H124L115 22M124 31L115 40M162 31H140L149 22M140 31L149 40'))
    return
   }
   if(key==='swap'){
    for(const [x,a,b] of [[76,2,3],[224,3,2]]){
     c.drawImage(shooter3d.shooter(-PI/2,0,0,false,false,true),x-43,16,86,86)
     marble(a,x,19,17);marble(b,x,97,12)
    }
    c.lineWidth=6;c.lineCap=c.lineJoin='round';c.strokeStyle='#fff5b0'
    c.stroke(new Path2D('M127 49H171L161 39M173 67H129L139 77'))
    return
   }
   for(let i=0;i<3;i++){
    if(key!=='powers'&&+key!==i)continue
    energy.draw(c,i,key==='powers'?62+i*88:150,58,key==='powers'?37:47,t*1.55+i*.68)
   }
  }finally{c=prev}
 }
 function open(name,i){
  let title,body,primary='back',label=fromPause?'Back to Pause':'Resume',secondary='',close=true
  if(name==='settings'){
   title='Settings';body=settings()
   if(pondMap.active)label=$('mapStage').classList.contains('trail')?'Back to Map':'Back to Home'
  }else if(name==='help'){
   title='How to play';body=tutorial()
   secondary=btn('demo','Watch combo','guideLink')
  }else if(name==='feverInfo'){
   title='Frog Fever'
   const status=fever?fever+' free '+(fever===1?'shot':'shots')+' left':charge+' of 3 matches'
   body='<h3>'+status+'</h3>'+illustration('powers')+'<p>'+(fever?'Choose a power before each free shot. Your stock stays intact.':'Each match lights a pearl. Light all three for three free power shots.')+'</p>'
   secondary=btn('help','How to play','guideLink')+(level===6&&!started&&stage===1&&!fever&&arm<0&&!entry?btn('demo','Watch combo','guideLink'):'')
  }else if(name==='empty'){
   title=powers[i];label='Got it'
   body=illustration(i)+'<h3>No shots left</h3><p>'+intro[i]+'. Make three matches to unlock free shots.</p>'
  }else if(name==='delivery'){
   title='Pond Delivery';primary='gift';label='Collect & continue';close=false
   body=illustration(2)+'<h3>+1 Storm</h3><p>A firefly brought you an extra power shot for the next level.</p>'
  }else if(name==='loss'){
   title='Whirlpool!';primary='reset';label='Try again';close=false
   body='<h3>Level '+level+'<br>'+names[level-1]+'</h3><p class="lostScore">'+score.toLocaleString("en-US")+' points</p><p>'+cleared+' of '+total+' marbles cleared</p>'
   secondary=btn('levels','Levels','guideLink')
  }else return
  show('<div class="stage nap guide '+name+'"><canvas width="640" height="328" aria-hidden="true"></canvas>'+
   '<section class="pauseFrame">'+frameTitle(title)+
   '<div class="guideBody">'+body+'</div>'+
   '<div class="wins">'+btn(primary,label,'advance')+'</div>'+
   (secondary?'<div class="guideLinks">'+secondary+'</div>':'')+
   (close?'<button class="icon restClose close" data-action="back" aria-label="Close">&#xf647;</button>':'')+
   '</section></div>',false)
  const wrap=modal.querySelector('.guide')
  for(const control of wrap.querySelectorAll('select'))stylePondSelect(control)
  const paint=t=>{
   const el=wrap.querySelector('.guidePage:not([hidden]) .diagram,.guideBody>.diagram')
   if(el&&(t===0||!['swap','chain'].includes(el.dataset.picture)))renderDiagram(el,t)
  }
  for(const b of wrap.querySelectorAll('[data-section]'))b.onclick=()=>{
   for(const other of wrap.querySelectorAll('[data-section]')){
    other.setAttribute('aria-pressed',other===b)
    $(other.getAttribute('aria-controls')).hidden=other!==b
   }
   paint(0)
  }
  restPanel.mount(true,paint)
 }
 return {open,refreshToggle}
})()

// A nested dialog keeps the selected settings tab, focus and pause state.
// The offline demo never posts a rating or sends the user's message.
;(()=>{
 const dialog=$('pondInfo'),content=$('infoContent'),done=$('infoDone')
 const email='tradersamiran@gmail.com'
 const mail='<a href="mailto:'+email+'?subject=Luma%20Pond%20support">'+email+'</a>'
 const pages={
  privacy:['Privacy policy',
   '<h3>Marble Shooter - Luma Pond</h3><p>Browser preview · 22 December 2026</p>'+
   '<p>This offline game saves progress, rewards, equipped items, tutorial choices and audio preferences in this browser. Other people using this browser profile may see your progress.</p>'+
   '<h3>Your choices</h3><p>Clear this game’s browser storage to erase local progress. There is no cloud copy. If storage is blocked, progress lasts for this visit only.</p>'+
   '<p>Google Play Games, offers, purchases and rewards here are demonstrations. The game has no advertising or analytics services. It does not send your gameplay, identity or device data to us.</p>'+
   '<h3>Questions or deletion requests</h3><p>Contact Luma Pond support at '+mail+'. If you send email, your address and message go through email providers to support. Ask an adult for help before emailing. Leave out passwords and personal details.</p>'],
  support:['Contact support',
   '<p>Tell us the level and what happened. Leave out personal details.</p><p>'+mail+'</p>'+
   '<p>Tap the address to open your email app.</p><p id="copyStatus" role="status"></p>'],
  rate:['Rate us',
   '<p>Share an honest review of Luma Pond on Google Play.</p>'+
   '<p>Reviews are unavailable in this offline preview. No rating is collected here.</p>']
 }
 function fit(){
  const r=$('frame').getBoundingClientRect()
  Object.assign(dialog.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'})
 }
 document.addEventListener('click',event=>{
  const type=event.target.closest('[data-info]')?.dataset.info
  if(!type||!pages[type])return
  const [title,body]=pages[type]
  $('infoTitle').setAttribute('aria-label',title)
  $('infoTitle').replaceChildren(ribbonTitle(title))
  content.innerHTML=body
  dialog.dataset.page=type
  done.textContent=type==='support'?'Copy email':type==='rate'?'Close':'Got it'
  done.onclick=type==='support'?async()=>{
   const status=$('copyStatus')
   try{await navigator.clipboard.writeText(email);status.textContent='Email address copied.'}
   catch{status.textContent='Select the email address above to copy it.'}
  }:()=>dialog.close()
  fit();dialog.showModal();content.scrollTop=0
 })
 $('infoClose').onclick=()=>dialog.close()
 dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
 new ResizeObserver(()=>{if(dialog.open)fit()}).observe($('frame'))
 window.addEventListener('resize',()=>{if(dialog.open)requestAnimationFrame(fit)})
})()

// Keep the original select as the value source for the game and settings.
// The top-layer picker stays clear of scrolling cards and scaled panels.
function stylePondSelect(control){
 const title=control.getAttribute('aria-label')||control.parentNode.firstChild.textContent
 const trigger=document.createElement('button')
 trigger.type='button'
 trigger.className='pondChoice'
 trigger.dataset.for=control.id
 trigger.setAttribute('aria-haspopup','dialog')
 trigger.setAttribute('aria-expanded','false')
 function sync(){
  trigger.textContent=control.selectedOptions[0].textContent
  trigger.setAttribute('aria-label',title+', '+trigger.textContent)
 }
 control.hidden=true
 control.before(trigger)
 control.addEventListener('change',sync)
 sync()
 function open(){
  if(trigger.getAttribute('aria-expanded')==='true')return
  const menu=document.createElement('dialog')
  menu.className='pondChoices'
  menu.setAttribute('aria-label',title)
  const buttons=Array.from(control.options,(option,i)=>{
   const b=document.createElement('button')
   b.textContent=option.textContent
   b.disabled=option.disabled
   b.setAttribute('aria-pressed',String(option.selected))
   b.onclick=()=>{
    menu.close()
    if(control.selectedIndex!==i){
     control.selectedIndex=i
     control.dispatchEvent(new Event('change',{bubbles:true}))
    }
   }
   menu.append(b)
   return b
  })
  const parent=control.closest('dialog')
  function place(){
   const r=trigger.getBoundingClientRect()
   const bounds=$('pondHome').getBoundingClientRect()
   const left=bounds.width?Math.max(10,bounds.left+10):10
   const right=bounds.width?Math.min(innerWidth-10,bounds.right-10):innerWidth-10
   const width=Math.min(right-left,Math.max(203,r.width))
   const above=r.top-18,below=innerHeight-r.bottom-18
   const down=below>=Math.min(48*buttons.length+20,320)||below>=above
   const room=Math.max(130,down?below:above)
   Object.assign(menu.style,{width:width+'px',maxHeight:Math.min(innerHeight-20,room)+'px',
    left:Math.max(left,Math.min(right-width,r.right-width))+'px'})
   const y=down?r.bottom+7:r.top-menu.offsetHeight-7
   menu.style.top=Math.max(10,Math.min(innerHeight-10-menu.offsetHeight,y))+'px'
  }
  const dismiss=()=>menu.close()
  menu.onkeydown=e=>{
   const active=buttons.indexOf(document.activeElement)
   if(e.key==='Enter'&&active>=0){e.preventDefault();buttons[active].click();return}
   const next={ArrowDown:active+1,ArrowUp:active-1,Home:0,End:buttons.length-1}[e.key]
   if(next===undefined)return
   e.preventDefault()
   buttons[(next+buttons.length)%buttons.length].focus()
  }
  menu.onclick=e=>{if(e.target===menu)dismiss()}
  menu.onclose=()=>{
   window.removeEventListener('resize',place)
   parent.removeEventListener('close',dismiss)
   trigger.setAttribute('aria-expanded','false')
   menu.remove()
  }
  parent.addEventListener('close',dismiss)
  window.addEventListener('resize',place)
  trigger.setAttribute('aria-expanded','true')
  document.body.append(menu)
  menu.showModal()
  place()
  buttons[control.selectedIndex].focus()
 }
 trigger.onclick=open
 trigger.onkeydown=e=>{
  if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();open()}
 }
}
stylePondSelect($('vaultSort'))
