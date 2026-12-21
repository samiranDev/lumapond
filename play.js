const modal=$('modal'),playing=new Set(),notes=new Set()
let ac,last=0,ready=false,film=false,refitAfterResult=false
let audioAway=document.hidden||!document.hasFocus()
function effectsAllowed(){return sound&&!film&&!audioAway&&!document.hidden}
function unlock(){
 if(audioAway||document.hidden||film||(!sound&&!pondMusic.enabled)||!window.AudioContext)return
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
 playing.add(s);s.onended=()=>playing.delete(s);s.play().catch(()=>playing.delete(s))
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
function stopEffects(){for(let s of playing)s.pause();playing.clear();for(let o of notes)o.stop();notes.clear()}
function surfaceSize(){
 const st=getComputedStyle(document.querySelector('main'))
 const w=innerWidth-parseFloat(st.paddingLeft)-parseFloat(st.paddingRight)
 const h=innerHeight-parseFloat(st.paddingTop)-parseFloat(st.paddingBottom)-slot
 const desk=getComputedStyle(document.querySelector('aside')).display!=='none'
 const wide=!desk&&w>h*1.17
 let W,H,scale
 if(wide){H=390;scale=min(h/H,w/610);W=clamp(round(w/scale),610,950)}
 else{W=390;scale=min((desk?w*.44:w)/W,(h-(desk?38:0))/(desk?812:632));H=clamp(round((h-(desk?38:0))/scale),632,885)}
 return {W,H,scale,wide}
}
function fit(){
 ;({W,H,scale,wide}=surfaceSize())
 $('frame').style.removeProperty('--menu-ratio')
 canvas.width=W*2;canvas.height=H*2;ctx.setTransform(2,0,0,2,0,0)
 $('frame').style.width=W*scale+'px'
 $('pondHome').style.bottom=slot+'px'
 $('slot').hidden=!slot;$('slot').style.height=slot+'px'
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
 hit(wide?{x:40,y:197}:{x:323,y:39},'goal','Level goal and matching lesson',wide?65:54,wide?68:114)
 layout.pads.forEach((p,i)=>hit(p,'power'+i,powers[i]+' · '+intro[i],70))
 hit(anchor,'swap','Swap loaded marble with the smaller marble on Luma’s back',78).style.pointerEvents='none'
 meters.feverButton=hit(layout.feverButton,'feverInfo','Frog Fever, how it works',wide?62:66)
 meters.feverButton.id='feverInfo'
 meters.spoken=-1
}
function syncSidebar(n){
 const chapter=floor((n-1)/4),kind=modeOf(n)
 document.querySelector('.chapter').textContent=worlds[chapter]
 document.body.dataset.world=chapter
 $('kind').textContent='Level '+n+'  ·  '+kind;$('title').textContent=names[n-1]
 $('detail').textContent=tips[kind]
}
function sync(){
 syncHud()
 applyPondPalette()
 syncSidebar(pondMap.active?pondMap.current:level)
 layout.pads.forEach((p,i)=>{
  let b=$('inputs').querySelector('[data-action="power'+i+'"]')
  b.setAttribute('aria-pressed',arm===i);b.setAttribute('aria-label',powers[i]+', '+intro[i]+', '+(fever?fever+' free':powerCount(i)+' left'))
 })
}
function applyPondPalette(){
 const css=document.body.style,p=finishes[barStyle]
 css.setProperty('--pond-ink',p.ink)
 css.setProperty('--pond-face',p.rim)
 css.setProperty('--pond-light',p.glow)
}
const available=()=>!paused&&!ended&&!plunge&&!join&&!shot&&!swapAnim&&!wait&&!trick&&entry<=0
function swap(){
 if(!available()||arm>=0)return
 ;[loaded,next]=[next,loaded];if(!reduced)swapAnim={age:0};audio('swap')
}
function power(i){
 if(!available())return
 if(!powerCount(i)&&!fever){panel('empty',i);return}
 arm=arm===i&&!fever?-1:i;audio('swap');sync()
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
 $('screen-shade').style.height=r.height+'px'
 return r
}
function dismiss(){
 lesson.close()
 restPanel.close()
 fromPause=false
 victory.close()
 modal.close();paused=pondMap.active;last=performance.now();aim=drag=null
 $('screen-shade').hidden=true
 if(refitAfterResult){refitAfterResult=false;fit();board()}
}
function show(html,canClose=true){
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
 if(name==='feverInfo'){
  const status=fever?fever+' free '+(fever===1?'shot':'shots')+' left':charge+' of 3 matches'
  show('<h2>Frog Fever</h2><p><b>'+status+'</b></p><p>Each match wakes Luma and lights a pearl. Light all three to turn Luma gold and earn three free power shots.</p><p>Choose a power before each shot. Your own supply stays untouched.</p>'+btn('back','Resume','leaf')+btn('help','How to play','leaf')+
    (level===6&&!started&&stage===1&&!fever&&arm<0&&!entry?btn('demo','Watch combo','leaf'):''))
 }
 if(name==='help')show('<h2>How to play</h2><p>Drag to aim, then release to shoot. Tap Luma to swap with the smaller marble on his back.</p><p>Match three of the same color. Matching ends pull back together and can start a cascade.</p><p>Three matches charge Frog Fever. Stars track your score. Clear both waves to win.</p>'+btn('back',fromPause?'Back to Pause':'Resume','leaf')+btn('demo','Watch combo','leaf'))
 if(name==='levels')return pondMap.open()
 if(name==='empty')show('<h2>'+powers[i]+'</h2><p>'+intro[i]+'. No uses left this round. Charge Frog Fever to earn three free shots.</p>'+btn('back','Got it','leaf'))
 if(name==='settings'){
  const toggle=(id,label,val)=>'<button class="setting" aria-pressed="'+val+'" data-action="'+id+'">'+label+'<span>'+(val?'On':'Off')+'</span></button>'
  const styles='<label class="setting">Route finish<select id="finish">'+finishNames.map((s,j)=>'<option value="'+j+'" '+(routeFinish===j?'selected':'')+'>'+s+'</option>').join('')+'</select></label>'
  const select=(id,title,choices,current)=>'<label class="setting">'+title+'<select id="'+id+'">'+choices.map(([value,name])=>'<option value="'+value+'" '+(current===value?'selected':'')+'>'+name+'</option>').join('')+'</select></label>'
  const bars=select('hud-style','HUD style',hudStyles.map((s,j)=>[j,s.name]),hudStyle)+
   select('bars','Accent',[[-2,'Match style'],[-1,'By world'],...finishes.map((s,j)=>[j,s.name])],barChoice)
  const music=toggle('music','Music',pondMusic.enabled)+
   '<label class="setting mix">Volume<input type="range" min="0" max="100" step="1" id="volume" value="'+pondMusic.volume+'"><output for="volume">'+pondMusic.volume+'%</output></label>'
  show('<h2>Settings</h2>'+music+toggle('sound','Sound effects',sound)+bars+styles+toggle('glass','Rolling glass',rollingGlass)+toggle('ripples','Sunlit ripples',sunlitRipples)+toggle('motion','Reduced motion',reduced)+toggle('slow','Half speed',slow)+'<label class="setting">Banner space<select id="space">'+[0,50,90,100,150].map(n=>'<option value="'+n+'" '+(slot===n?'selected':'')+'>'+(n?n+' px':'Off')+'</option>').join('')+'</select></label>'+(fromPause||pondMap.active?'':'<p>Changing the layout restarts this preview level.</p>')+btn('back',pondMap.active?($('mapStage').classList.contains('trail')?'Back to Map':'Back to Home'):fromPause?'Back to Pause':'Resume','leaf'))
 }
}
function result(win){
 if(win){pondMap.record(level,victory.stars());return victory.open()}
 const title='Whirlpool!'
 const nextAction=btn('reset','Try again','leaf')
 const scene='<div class="result-scene"><img class="mascot" alt="" src="art/sunlit-worry.png"></div>'
 show(scene+'<div class="summary"><b>Level '+level+' · '+names[level-1]+'</b><h2>'+title+'</h2>'+
  '<p>'+score.toLocaleString('en-US')+' points · '+cleared+' of '+total+' cleared</p>'+
  nextAction+'<div class="menu">'+btn('levels','Levels')+'</div></div>',false)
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
 if(a==='goal'){if(!ended&&!plunge)lesson.open(false);return}
 if(a.startsWith('celebrate'))return victory.sample(+a.slice(-1))
 if(a==='delivery'){show('<img class="mascot" src="art/reward.png" alt=""><h2>Pond Delivery</h2><p>A firefly brought you an extra Storm for the next level.</p>'+btn('gift','Collect & continue','leaf'),false);audio('bloom');return}
 if(['pause','levels','settings','help','feverInfo'].includes(a)){panel(a);return}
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
  panel('settings');board();return
 }
 if(a==='back'){if(fromPause)return panel('pause');dismiss();if(ended)result(!balls.length||mode==='Frenzy');return}
 if(a==='swap'){swap();return}
 if(a.startsWith('power')){power(+a.slice(5));return}
 dismiss();stopEffects()
 if(a==='demo'){setup(6);trick=.72;sync();return}
 else if(a.startsWith('go'))setup(+a.slice(2))
 else {setup(level+(a==='prev'?-1:a==='reset'?0:1));if(a==='gift'){stock[2]++;sync()}}
 board();lesson.open(true)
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
 canvas.setPointerCapture(e.pointerId)
 drag={...p,id:e.pointerId,onFrog:hypot(p.x-anchor.x,p.y-anchor.y)<50,old:angle}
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
 move(e);drag=null
 if(aim){aim=null;fire(angle)}else swap()
}
canvas.onpointercancel=()=>{if(drag)angle=drag.old;drag=null;aim=null}
window.onkeydown=e=>{
 if(!ready||paused||e.target.tagName==='BUTTON'&&e.code==='Space')return
 if(e.key==='Escape'){e.preventDefault();panel('pause');return}
 if(e.code==='Space'&&entry){e.preventDefault();unlock();finishFeed();return}
 if(!available())return
 unlock()
 if(e.code==='Space'){e.preventDefault();fire(angle)}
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
 const h=innerHeight-parseFloat(st.paddingTop)-parseFloat(st.paddingBottom)-slot
 scale=min(w*(desk?.44:1)/W,(h-(desk?38:0))/H)
 // Menu layout may change orientation while the existing course is frozen.
 const view=pondMap.active?surfaceSize():{W,H,scale}
 $('frame').style.setProperty('--menu-ratio',view.W+' / '+view.H)
 $('frame').style.width=view.W*view.scale+'px'
 $('pondHome').style.bottom=slot+'px'
 $('slot').hidden=!slot;$('slot').style.height=slot+'px'
 controls(false);sync()
 if(modal.open)placeDialog()
}
window.onresize=()=>{
 if(pondMap.active){
  if(pondMap.resume)fitPaused()
  else fit()
  pondMap.find()
  if(modal.open)placeDialog()
  return
 }
 if(!ready)return
 if(modal.open){
  if(lesson.beforePlay){
   const inventory=stock.slice()
   fit();stock=inventory;sync();board();lesson.resize();return
  }
  fitPaused();placeDialog();restPanel.resize();lesson.resize()
  if(victory.resize())refitAfterResult=true
  board();return
 }
 if(refitAfterResult){refitAfterResult=true;return}
 fit();board()
}
window.addEventListener('scroll',()=>{if(modal.open)placeDialog()},{passive:true})
function step(dt){while(dt>1e-8){let h=min(1/120,dt);advance(h);dt-=h}}
function loop(t){
 let dt=clamp((t-last)/1000,0,.075);last=t
 if(!paused&&!film&&!document.hidden){step(dt*(slow?.5:1));board()}
 if(pondMap.active&&!document.hidden&&!modal.open&&!$("pondSpin").open&&!$("pondDaily").open&&!$("specialDrop").open)pondMap.animate(dt)
 pondMusic.update()
 requestAnimationFrame(loop)
}
﻿// Only completed resources, scene preparation and the first board advance the meter.
function loadingScreen(total){
 const root=$('mapLoading'),meter=$('loadMeter'),fill=meter.firstElementChild
 let done=0
 function advance(){
  const percent=round(++done*100/total)
  meter.setAttribute('aria-valuenow',percent)
  fill.style.width=percent+'%'
  $('loadText').textContent='Loading '+percent+'%'
 }
 function finish(){
  root.hidden=true
  document.querySelector('main').inert=false
 }
 return {advance,finish,paint:()=>new Promise(resolve=>requestAnimationFrame(resolve))}
}
async function start(){
 document.body.classList.toggle('still',reduced)
 const files=['sunlit-garden','water','caustics','environments','bank-props','paradise','sunlit-water','sunlit-marbles',...energy.sheets,'reward','garden-props','sunlit-worry','sunlit-hero','victory-frame']
 const direct=['#victory','#pause','#play'].includes(location.hash)||new URLSearchParams(location.search).has('hud')
 const loader=loadingScreen(files.length+4)
 const fonts=['625 20px Fredoka','20px Material'].map(f=>document.fonts.load(f).then(loader.advance))
 await Promise.all([...fonts,...files.map(async n=>{
  const img=art[n]=new Image();img.src='art/'+n+'.png';await img.decode();loader.advance()
 })])
 await loader.paint()
 if(direct)document.body.classList.remove('mapping')
 else level=1
 prepare();loader.advance();await loader.paint()
 fit();ready=true;board()
 if(!direct)pondMap.open(true)
 else if(location.hash==='#victory')victory.preview()
 else if(location.hash==='#pause'){finishFeed();board();panel('pause')}
 else lesson.open(true)
 loader.advance()
 loader.finish()
 returnToPond()
 last=performance.now()
 requestAnimationFrame(loop)
}
start().catch(error=>{
 const screen=$('mapLoading')
 screen.hidden=false
 $('loadText').textContent='Could not load. Tap to retry.'
 screen.onclick=()=>location.reload()
 console.error(error)
})
