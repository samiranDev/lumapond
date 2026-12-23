const modal=$('modal'),playing=new Set(),notes=new Set()
let ac,last=0,ready=false,film=false,refitAfterResult=false
let audioAway=document.hidden||!document.hasFocus()
function effectsAllowed(){return sound&&!film&&!audioAway&&!document.hidden}
function unlock(){
 if(!ready||audioAway||document.hidden||film||(!sound&&!pondMusic.enabled)||!window.AudioContext)return
 if(!ac){
  ac=new AudioContext()
  ac.onstatechange=()=>{if(ac.state==='running')pondMusic.load();pondMusic.update()}
 }
 if(ac.state==='running')pondMusic.load()
 else if(ac.state==='suspended'||ac.state==='interrupted')ac.resume().catch(()=>{})
}
// A browser may wait for a gesture anywhere, including the Home artwork.
for(const type of ['pointerdown','pointerup','keydown','click'])document.addEventListener(type,unlock,true)
function audio(name,rate=1){
 if(!effectsAllowed())return
 if(name==='shot'){
  rate=playTong()
  if(ac)return
 }
 const s=new Audio('art/'+name+'.wav')
 s.volume=name==='shot'?1:.32;s.playbackRate=rate
 if(name==='shot')s.preservesPitch=false
 if(name==='shot'||name==='hit'||name==='crush')marbleVoice.fallback(s)
 const done=()=>{playing.delete(s);marbleVoice.ended(s)}
 playing.add(s);s.onended=done;s.play().catch(done)
}
function bell(n){
 pondMusic.match(n)
 if(!ac||!effectsAllowed())return
 const now=ac.currentTime
 for(const {hz,delay,volume} of awardNotes(n)){
  const o=ac.createOscillator(),g=ac.createGain(),at=now+delay
  notes.add(o);o.onended=()=>notes.delete(o)
  o.frequency.value=hz
  g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(volume,at+.02);g.gain.exponentialRampToValueAtTime(.0001,at+.42)
  o.connect(g).connect(ac.destination);o.start(at);o.stop(at+.44)
 }
}
function stopEffects(){marbleVoice.stop();for(let s of playing)s.pause();playing.clear();for(let o of notes)o.stop();notes.clear()}
// Reserve space only after entry. Neither the artwork nor the sample receives input.
const bannerGap=10
function bannerSpace(){return ready&&slot?slot+bannerGap:0}
function fitBanner(){
 const space=bannerSpace()
 $('pondHome').style.bottom=$('inputs').style.bottom=space+'px'
 $('slot').hidden=$('shore').hidden=!space
 document.body.style.setProperty('--banner-height',slot+'px')
 document.body.style.setProperty('--banner-gap',(space?bannerGap:0)+'px')
}
// Cache a continuation of the dock's bottom edge whenever its artwork is rebuilt.
// No readback, control reflections or extra drawing in the animation loop.
function paintEdge(id,bed,trim,fraction=1,water=null){
 const edge=$(id),g=edge.getContext('2d')
 edge.width=bed.width;edge.height=bannerGap*2
 function edgeOf(source,w=bed.width){
  g.drawImage(source,0,source.height-1,source.width,1,(bed.width-w)/2,0,w,1)
 }
 if(water)edgeOf(water)
 edgeOf(bed)
 edgeOf(trim,bed.width*fraction)
 // Soften detail away from the join instead of extending the trim as stripes.
 const row=document.createElement('canvas')
 row.height=1
 for(let y=1;y<edge.height;y++){
  row.width=Math.ceil(edge.width/(1+y*1.6))
  const line=row.getContext('2d')
  line.imageSmoothingQuality='high'
  line.drawImage(edge,0,0,edge.width,1,0,0,row.width,1)
  g.drawImage(row,0,y,edge.width,1)
 }
}
function surfaceSize(){
 const st=getComputedStyle(document.querySelector('main'))
 const w=innerWidth-parseFloat(st.paddingLeft)-parseFloat(st.paddingRight)
 const h=innerHeight-parseFloat(st.paddingTop)-parseFloat(st.paddingBottom)-bannerSpace()
 const desk=getComputedStyle(document.querySelector('aside')).display!=='none'
 const wide=!desk&&w>h*1.17
 let W,H,scale
 if(wide){H=390;scale=min(h/H,w/610);W=clamp(round(w/scale),610,950)}
 else{W=390;scale=min((desk?w*.44:w)/W,(h-(desk?38:0))/(desk?812:632));H=clamp(round((h-(desk?38:0))/scale),632,885)}
 return {W,H,scale,wide}
}
function fit(){
 ;({W,H,scale,wide}=surfaceSize())
 $('frame').classList.remove('resultView')
 $('frame').style.removeProperty('--menu-ratio')
 canvas.width=W*2;canvas.height=H*2;ctx.setTransform(2,0,0,2,0,0)
 $('frame').style.width=W*scale+'px'
 fitBanner()
 layout=jadeLayout()
 setup(level)
 if(modal.open)placeDialog()
}
function controls(reset=true){
 if(reset)resetHud()
 const inputs=$('inputs');inputs.replaceChildren()
 function hit(p,id,text,d=56,w=d){
  let b=document.createElement('button')
  b.dataset.action=id;b.setAttribute('aria-label',text)
  const size=max(48,d*scale),width=max(48,w*scale)
  Object.assign(b.style,{left:clamp(p.x*scale-width/2,0,W*scale-width)+'px',top:clamp(p.y*scale-size/2,0,H*scale-size)+'px',width:width+'px',height:size+'px'})
  inputs.append(b);return b
 }
 hit(layout.pause,'pause','Pause')
 hit(layout.levelBtn,'levels','Level '+level+', choose level',68)
 hit(wide?{x:40,y:197}:{x:323,y:39},'goal',mode==='Rescue'?names[level-1]+', '+(level===10?'clear both waves':'collect all three keys')+', how to play':'Level goal and matching lesson',wide?65:54,wide?68:114)
 layout.pads.forEach((p,i)=>hit(p,'power'+i,powers[i]+' · '+intro[i],70))
 hit(anchor,'swap','Swap loaded marble with the smaller marble on Luma’s back',78).style.pointerEvents='none'
 hit(layout.infoButton,'goal','How to clear level '+level+', '+names[level-1],wide?58:62).id='levelInfo'
}
function syncSidebar(n){
 const chapter=floor((n-1)/4),kind=modeOf(n)
 document.querySelector('.chapter').textContent=worlds[chapter]
 document.body.dataset.world=chapter
 $('kind').textContent='Level '+n+'  ·  '+kind;$('title').textContent=names[n-1]
 $('detail').textContent=n===20?'Match all three key marbles before the flood. The gate opens on the last key.':tips[kind]
}
function sync(){
 syncHud()
 applyPondPalette()
 syncSidebar(pondMap.active?pondMap.current:level)
 layout.pads.forEach((p,i)=>{
  let b=$('inputs').querySelector('[data-action="power'+i+'"]')
  b.setAttribute('aria-pressed',arm===i);b.setAttribute('aria-label',powers[i]+', '+intro[i]+', '+powerCount(i)+' left')
 })
}
function applyPondPalette(){
 const css=document.body.style,p=finishes[barStyle]
 css.setProperty('--pond-ink',p.ink)
 css.setProperty('--pond-face',p.rim)
 css.setProperty('--pond-light',p.glow)
}
const available=()=>!paused&&!ended&&!plunge&&!rescue.failing&&!join&&!shot&&!swapAnim&&!wait&&!trick&&entry<=0
function swap(){
 if(!available()||arm>=0)return
 if(firstSteps.active&&!firstSteps.swapping)return firstSteps.retry()
 firstSteps.dismissTip()
 ;[loaded,next]=[next,loaded];if(!reduced)swapAnim={age:0};audio('swap')
}
function power(i){
 if(!available()||firstSteps.active)return
 firstSteps.dismissTip()
 if(!powerCount(i)){panel('empty',i);return}
 arm=arm===i?-1:i;audio('swap');sync()
}
let fromPause=false
// Dialogs stay in the pictured game screen, even when the desktop review has
// a separate navigation column. Use the canvas bounds, excluding banner space.
function placeDialog(){
 const r=(pondMap.active?$('pondHome'):canvas).getBoundingClientRect(),style=modal.style
 style.setProperty('--screen-width',r.width+'px')
 style.setProperty('--screen-height',r.height+'px')
 style.left=(r.left+r.width/2)+'px';style.top=(r.top+r.height/2)+'px'
 modal.classList.toggle('screen-landscape',r.width>r.height*1.25)
 modal.classList.toggle('tiny-screen',r.width<280||r.height<280)
 $('screen-shade').style.height=r.height+(bannerSpace()?bannerGap:0)+'px'
 return r
}
function dismiss(){
 rescue.close()
 lesson.close()
 restPanel.close()
 fromPause=false
 victory.close()
 modal.close();paused=pondMap.active;last=performance.now();aim=drag=null
 $('screen-shade').hidden=true
 if(refitAfterResult){refitAfterResult=false;fit();board()}
}
function show(html,canClose=true){
 rescue.close()
 lesson.close()
 restPanel.close()
 victory.close()
 paused=true;aim=drag=null;stopEffects()
 modal.innerHTML=(canClose?'<button class="icon close" aria-label="Close" data-action="back">&#xf647;</button>':'')+html
 placeDialog();$('screen-shade').hidden=false
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
const btn=(a,t,cl='')=>'<button class="'+cl+'" data-action="'+a+'">'+t+'</button>'
function panel(name,i){
 if(name==='pause'){fromPause=false;restPanel.open();return}
 if(restPanel.visible)fromPause=true
 if(name==='levels')return pondMap.open()
 support.open(name,i)
}
function result(win){
 if(win)pondMap.record(level,victory.stars())
 if(mode==='Rescue')return rescue.result(win)
 if(win)return victory.open()
 if(!pondMap.rewards.secondChance())support.open('loss')
}
function action(a){
 if(pondMap.active){
  if(a==='findLevel')return pondMap.find(true)
  if(a==='levels')return pondMap.showTrail()
  if(['prev','next','reset','demo'].includes(a)){
   unlock()
   const delta=a==='prev'?-1:a==='next'?1:0
   const n=(pondMap.current-1+delta+names.length)%names.length+1
   return pondMap.choose(a==='demo'?6:n,a)
  }
  if(a==='back')return dismiss()
  if(a==='continueMap'||a.startsWith('go')){
   unlock()
   return pondMap.choose(a==='continueMap'?pondMap.current:+a.slice(2))
  }
 }
 unlock()
 if(a==='replayGuide'){
  dismiss();setup(1);firstSteps.reset(true);board();canvas.focus({preventScroll:true});return
 }
 if(a==='goal'){if(!ended&&!plunge)lesson.open();return}
 if(a.startsWith('celebrate'))return victory.sample(+a.slice(-1))
 if(['pause','levels','settings','help'].includes(a)){panel(a);return}
 if(['music','sound'].includes(a)){
  if(a==='music')pondMusic.toggle()
  else{sound=!sound;if(!sound)stopEffects();pondMusic.save()}
  unlock()
  const b=modal.querySelector('[data-action="'+a+'"]')
  const on=a==='sound'?sound:pondMusic.enabled
  b.setAttribute('aria-pressed',on);b.querySelector('span').textContent=on?'On':'Off'
  $('volume').value=pondMusic.volume
  modal.querySelector('output').textContent=pondMusic.volume+'%'
  return
 }
 if(['motion','slow','ripples','glass'].includes(a)){
  if(a==='glass')rollingGlass=!rollingGlass
  if(a==='ripples'){sunlitRipples=!sunlitRipples;buildBase();if(pondMap.active)pondMap.fitWater()}
  if(a==='motion'){reduced=!reduced;document.body.classList.toggle('still',reduced);if(reduced){if(!fromPause)animTime=0;swapAnim=null;finishFeed();if(!remaining&&wait)wait=min(wait,.12)}}
  if(a==='slow')slow=!slow
  support.refreshToggle(a);board();return
 }
 if(a==='back'){if(fromPause)return panel('pause');dismiss();if(ended)result(!balls.length||mode==='Frenzy');return}
 if(a==='swap'){swap();return}
 if(a.startsWith('power')){power(+a.slice(5));return}
 if(a==='demo'){dismiss();stopEffects();setup(6);trick=.72;sync();return}
 const targetLevel=a.startsWith('go')?+a.slice(2):level+(a==='prev'?-1:a==='reset'?0:1)
 const n=(targetLevel+names.length-1)%names.length+1
 pondMap.boosters.open(n,()=>{
  dismiss();stopEffects();setup(n);board();canvas.focus({preventScroll:true})
 })
}
document.addEventListener('click',e=>{let b=e.target.closest('[data-action]');if(b&&ready)action(b.dataset.action)})
modal.addEventListener('input',e=>{
 if(e.target.id!=='volume')return
 pondMusic.volumeTo(+e.target.value)
 modal.querySelector('output').textContent=pondMusic.volume+'%'
 const b=modal.querySelector('[data-action="music"]')
 b.setAttribute('aria-pressed',pondMusic.enabled)
 b.querySelector('span').textContent=pondMusic.enabled?'On':'Off'
 unlock()
})
document.addEventListener('change',e=>{
 if(e.target.id==='hud-style'){hudStyle=+e.target.value;drawPanels();applyPondPalette();board()}
 if(e.target.id==='bars'){barChoice=+e.target.value;drawPanels();applyPondPalette();board()}
 if(e.target.id==='space'){slot=+e.target.value;if(fromPause||pondMap.active&&pondMap.resume)fitPaused();else fit();board()}
 if(pondMap.active&&['bars','hud-style','space'].includes(e.target.id)){pondMap.drawTrim();pondMap.find()}
 if(e.target.id==='space')restPanel.resize()
 if(e.target.id==='finish'){routeFinish=+e.target.value;buildBase();board()}
})
modal.addEventListener('cancel',e=>{
 e.preventDefault()
 if(fromPause)panel('pause')
 else if(!ended||pondMap.active)dismiss()
})
function pointer(e){
 const r=canvas.getBoundingClientRect()
 return {x:(e.clientX-r.x)*W/r.width,y:(e.clientY-r.y)*H/r.height}
}
canvas.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0||paused)return
 if(plunge){plunge=0;ended=true;result(false);return}
 if(entry){unlock();finishFeed();board();return}
 if(wait&&!remaining){wait=0;finish(true);return}
 if(!available())return
 unlock()
 const p=pointer(e)
 if(!wide&&(p.y<83||p.y>H-104))return
 if(wide&&(p.x<80||p.x>W-80))return
 const onFrog=hypot(p.x-anchor.x,p.y-anchor.y)<50
 if(!firstSteps.start(p,onFrog))return
 canvas.setPointerCapture(e.pointerId)
 drag={...p,id:e.pointerId,onFrog,old:angle}
 if(!drag.onFrog){aim=p;angle=dir(p)}
}
function move(e){
 if(drag?.id!==e.pointerId)return
 const p=pointer(e)
 if(aim||hypot(drag.x-p.x,drag.y-p.y)*scale>12){aim=p;angle=dir(p)}
}
canvas.onpointermove=move
canvas.onpointerup=e=>{
 if(e.pointerId!==drag?.id)return
 move(e);const gesture=drag;drag=null
 if(firstSteps.active)return firstSteps.release(pointer(e),gesture)
 if(aim){aim=null;fire(angle)}else swap()
}
canvas.onpointercancel=()=>{if(drag)angle=drag.old;drag=null;aim=null;if(firstSteps.active)firstSteps.retry()}
window.onkeydown=e=>{
 if(!ready||paused||e.target.tagName==='BUTTON'&&e.code==='Space')return
 if(e.key==='Escape'){e.preventDefault();panel('pause');return}
 if(e.code==='Space'&&entry){e.preventDefault();unlock();finishFeed();return}
 if(!available())return
 unlock()
 if(e.code==='Space'){e.preventDefault();firstSteps.keyboard()}
 if(e.key==='s')swap()
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();angle+=e.key==='ArrowLeft'?-.035:.035;aim=true}
}
function quiet(){
 audioAway=true
 pondMusic.stop();stopEffects()
 if(ready&&!paused&&!ended&&!film)panel('pause')
}
function returnToPond(){
 if(document.hidden||!document.hasFocus())return
 audioAway=false
 if(ready)unlock()
}
document.addEventListener('visibilitychange',()=>document.hidden?quiet():returnToPond())
window.addEventListener('blur',quiet)
window.addEventListener('focus',returnToPond)
window.addEventListener('pagehide',quiet)
window.addEventListener('pageshow',returnToPond)
// Fit the same frozen world after a viewport change, without restarting a wave.
function fitPaused(){
 const st=getComputedStyle(document.querySelector('main'))
 const desk=getComputedStyle(document.querySelector('aside')).display!=='none'
 const w=innerWidth-parseFloat(st.paddingLeft)-parseFloat(st.paddingRight)
 const h=innerHeight-parseFloat(st.paddingTop)-parseFloat(st.paddingBottom)-bannerSpace()
 scale=min(w*(desk?.44:1)/W,(h-(desk?38:0))/H)
 // Menu layout may change orientation while the existing course is frozen.
 const resultView=ended&&modal.open&&modal.classList.contains('celebrate')
 $('frame').classList.toggle('resultView',resultView)
 const view=pondMap.active||resultView?surfaceSize():{W,H,scale}
 $('frame').style.setProperty('--menu-ratio',view.W+' / '+view.H)
 $('frame').style.width=view.W*view.scale+'px'
 fitBanner()
 controls(false);sync();firstSteps.position()
 if(modal.open)placeDialog()
}
window.onresize=()=>{
 if(pondMap.active){
  if(pondMap.resume)fitPaused()
  else fit()
  pondMap.find()
  if(modal.open){placeDialog();restPanel.resize()}
  return
 }
 if(!ready)return
 if(modal.open){
  fitPaused();placeDialog();restPanel.resize();lesson.resize()
  if(victory.resize()||rescue.visible)refitAfterResult=true
  board();return
 }
 if(refitAfterResult){refitAfterResult=true;return}
 if(!ended){fitPaused();board();return}
 fit();board()
}
window.addEventListener('scroll',()=>{if(modal.open)placeDialog()},{passive:true})
function step(dt){while(dt>1e-8){let h=min(1/120,dt);advance(h);dt-=h}}
function loop(t){
 let dt=clamp((t-last)/1000,0,.075);last=t
 if(!paused&&!film&&!document.hidden){step(dt*(slow?.5:1));board()}
 if(pondMap.active&&!document.hidden&&!$('boosters').open&&!$('quests').open&&!$('leaderboard').open&&!$('playerProfile').open&&!$('referDialog').open&&!modal.open&&!$("pondSpin").open&&!$("pondDaily").open&&!$("specialDrop").open&&!$('quietPond').open&&!$('pondShop').open&&!$('lotusPass').open&&!$('pondVault').open)pondMap.animate(dt)
 pondMusic.update()
 requestAnimationFrame(loop)
}
﻿// Only completed resources, scene preparation and the first board advance the meter.
function loadingScreen(total){
 const root=$('mapLoading'),meter=$('loadMeter'),fill=meter.firstElementChild
 // Home's real frog, pad and glass materials are available before the
 // world textures. Run this wave independently of the level clock.
 const g=$('welcomeLuma').getContext('2d'),start=performance.now()
 function fitSplash(){
  if(pondMap.active)return
  const view=surfaceSize()
  $('frame').style.width=view.W*view.scale+'px'
  canvas.width=view.W*2;canvas.height=view.H*2
  if(root.classList.contains('livePond'))pondMap.fitWater()
 }
 fitSplash()
 window.addEventListener('resize',fitSplash)
 sphere.prepare()
 let tick=-1
 function welcome(now){
  if(root.hidden||!$('loadRetry').hidden)return
  if(!reduced)requestAnimationFrame(welcome)
  const frame=reduced?0:floor((now-start)*.024)
  if(frame===tick)return
  if(root.classList.contains('livePond'))pondMap.paintWaterLight(min(.08,(frame-tick)/24))
  tick=frame
  const t=frame/24
  g.setTransform(3,0,0,3,-120,0);g.clearRect(40,0,240,170)
  restPanel.lily(g,t,luma3d.draw(t%5.6,-8))
  const saved=c
  try{
   c=g
   for(let i=0;i<5;i++){
    const j=i-2
    marble([2,3,1,0,4][i],160+j*29,141-3*j*j+3*sin(t*PI/2),15.2,sphere.free(-PI/2,.22*sin(t*1.3+i)))
   }
  }finally{c=saved}
 }
 welcome(start)
 let done=0
 function advance(){
  const percent=round(++done*100/total)
  meter.setAttribute('aria-valuenow',percent)
  fill.style.width=percent+'%'
  $('loadText').textContent='Loading '+percent+'%'
 }
 async function finish(shortcut){
  window.removeEventListener('resize',fitSplash)
  if(!shortcut){
   // This offline prototype never requests credentials or changes save slots.
   const options=$('loginOptions'),demo=$('loginDemo'),games=$('playGames')
   function choose(showDemo){
    options.hidden=showDemo
    demo.hidden=!showDemo
    ;(showDemo?$('previewPlay'):games).focus({preventScroll:true})
   }
   $('loadFoot').hidden=true
   if(!pondMap.daily.persistent)$('localProgress').textContent='Progress lasts only for this session.'
   options.hidden=false
   games.onclick=()=>choose(true)
   $('loginBack').onclick=()=>choose(false)
   root.onkeydown=e=>{if(e.key==='Escape'&&!demo.hidden)choose(false)}
   const preview=await new Promise(resolve=>{
    $('guestPlay').onclick=()=>resolve(false)
    $('previewPlay').onclick=()=>resolve(true)
   })
   if(preview)pondMap.profile.open(true)
   else if(pondMap.spin.balances.previewLogin)pondMap.spin.updateDaily(s=>playerIdentity.logout(s))
  }
  root.hidden=true
  $('gameSurface').inert=document.querySelector('aside').inert=false
  ready=true
 }
 return {advance,finish,paint:()=>new Promise(resolve=>requestAnimationFrame(resolve))}
}
async function start(){
 document.body.classList.toggle('still',reduced)
 const files=['lotus-pass','shop','explorer','explorer-acting','rescue-kit','rainbow-garden','water','caustics','environments','bank-props','paradise','sunlit-water','sunlit-marbles',...energy.sheets,'reward','garden-props','rainbow-frame']
 const rescueLevel=Number(new URLSearchParams(location.search).get('rescue'))
 const selected=[10,20].includes(rescueLevel)
 if(selected)level=rescueLevel
 const direct=selected||['#victory','#pause','#play'].includes(location.hash)||new URLSearchParams(location.search).has('hud')
 files.push('inventory-badges','inventory-characters','inventory-glass','inventory-treasures','inventory-wardrobe')
 const shortcut=direct||['#leaderboard','#events','#packs','#shop','#pass','#inventory','#vault','#badges'].includes(location.hash)
 const loader=loadingScreen(files.length+5)
 const fonts=['670 44px Fredoka','20px Material'].map((f,i)=>document.fonts.load(f).then(()=>{
  if(i===0)paintWorldName($('welcomeLogo'),'Luma Pond',255)
  loader.advance()
 }))
 const images=files.map(async n=>{
  const img=art[n]=new Image();img.src='art/'+n+'.png';await img.decode();loader.advance()
 })
 const pond=Promise.all(['rainbow-garden','caustics'].map(n=>images[files.indexOf(n)])).then(()=>{
  if(!shortcut){
   pondMap.fitWater()
   $('mapLoading').classList.add('livePond')
  }
 })
 await Promise.all([pond,...fonts,marbleBlast.prepare().then(loader.advance),...images])
 await loader.paint()
 if(direct)document.body.classList.remove('mapping')
 else level=1
 prepare();loader.advance();await loader.paint()
 fit();board()
 if(!direct)pondMap.open(true)
 loader.advance()
 await loader.paint()
 await loader.finish(shortcut)
 // Refitting at entry keeps loading, login and its offline explanation full-height.
 fit();board()
 if(!direct){
  pondMap.find()
  if(!shortcut&&!$('playerProfile').open)$('mapPlay').focus({preventScroll:true})
 }else if(location.hash==='#victory')victory.preview()
 else if(location.hash==='#pause'){finishFeed();board();panel('pause')}
 if(!direct&&['#shop','#packs'].includes(location.hash))pondMap.shop.open(location.hash==='#packs'?'gems':'items')
 if(!direct&&location.hash==='#leaderboard')pondMap.leaderboard.open()
 if(!direct&&location.hash==='#events')pondMap.rewards.open()
 if(!direct&&location.hash==='#pass')pondMap.pass.open()
 if(!direct&&['#inventory','#vault'].includes(location.hash))pondMap.vault.open()
 if(!direct&&location.hash==='#badges')pondMap.vault.open(true)
 returnToPond()
 last=performance.now()
 requestAnimationFrame(loop)
}
start().catch(error=>{
 const screen=$('mapLoading')
 screen.hidden=false
 $('loginOptions').hidden=$('loginDemo').hidden=$('loadMeter').hidden=true
 $('loadFoot').hidden=$('loadRetry').hidden=false
 $('loadText').textContent='Could not load Luma Pond.'
 $('loadRetry').onclick=()=>location.reload()
 console.error(error)
})
