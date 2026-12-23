// The first lesson uses the real pairs and regular shots through both waves. Only a player gesture can call swap or fire. The hand has no input.
const firstSteps=(()=>{
 const strip=$('guideStrip'),cue=$('guideCue'),skip=$('guideSkip')
 const storage='luma.pond.preview.guide.v1.'
 const seen=new Set()
 function known(id){
  if(seen.has(id))return true
  try{return !!localStorage.getItem(storage+id)}catch{return false}
 }
 function remember(id){
  seen.add(id)
  try{localStorage.setItem(storage+id,'1')}catch{}
 }

 // Original translucent glove. The finger pad is the origin for every
 // pose, so a rotated hand always touches the indicated marble.
 const glove=document.createElement('canvas')
 glove.width=192;glove.height=224
 const g=glove.getContext('2d')
 g.scale(2,2);g.translate(26,15)
 function shape(path,top,base,y,h){
  const ramp=g.createLinearGradient(0,y,0,y+h)
  ramp.addColorStop(0,top);ramp.addColorStop(.58,top);ramp.addColorStop(1,base)
  const edge=new Path2D(path)
  g.lineJoin='round';g.strokeStyle='#391658';g.lineWidth=4.4;g.stroke(edge)
  g.fillStyle=ramp;g.fill(edge)
 }
 shape('M-7 41V1C-7 -9 8 -9 8 1V23Q16 17 23 25Q32 21 38 30Q50 27 51 40L50 51Q49 62 42 69L40 76L7 76Q6 70 -3 64L-19 45C-25 37 -16 30 -7 41Z','#fffefa','#b99bf4',-6,83)
 g.strokeStyle='#b294d6';g.lineWidth=2.5;g.lineCap='round'
 for(const [x,y] of [[8,23],[23,25],[38,30]]){g.beginPath();g.moveTo(x,y);g.lineTo(x,y+10);g.stroke()}
 shape('M6 70H44Q50 70 49 78L48 82Q47 87 42 87H8Q2 87 1 82L0 77Q-1 70 6 70Z','#69eaff','#0761dc',68,20)
 g.fillStyle='#ffe74d';g.beginPath();g.arc(39,78,4,0,tau);g.fill()
 const homeHand=glove.cloneNode()
 homeHand.getContext('2d').drawImage(glove,0,0)
 homeHand.id='playHand';homeHand.setAttribute('aria-hidden','true')
 homeHand.hidden=known('intro')
 $('mapPlay').parentNode.append(homeHand)
 function home(n,resuming){homeHand.hidden=n!==1||resuming||known('intro')}

 let guiding=false,feature=null,previous='',since=0
 // A single reminder per mechanic, even when the map is played out of order.
 // These never restrict play, aim a shot or start a rescue clock.
 function discovery(){
  if(level===3||level===11)return ['hunt','Pop 3 blue marbles for +500!',()=>point(balls.find(b=>b.c===3).s)]
  if(mode==='Frenzy')return ['frenzy','Frenzy! Pop as many as you can. You can’t lose.',()=>layout.levelBtn]
  if(balls.some(b=>b.fly))return ['fly','Pop the star marble to free a firefly.',()=>marked('fly')]
  if(balls.some(b=>b.ice))return ['ice','Match ice twice to break it.',()=>marked('ice')]
  if(level===10)return ['crystal','Matches lift the crystal. Rings add 5 seconds.',()=>marked('buoy')]
  if(level===20)return ['keys','Match all 3 keys before time runs out.',()=>marked('key')]
  return null
 }
 function marked(key){
  const b=balls.find(b=>b[key])
  return b&&point(b.s)
 }
 function position(){
  strip.style.top=((wide?43:H-137)*scale)+'px'
  strip.toggleAttribute('data-small',W*scale<335)
  for(const b of $('inputs').querySelectorAll('[data-action^=power]'))b.disabled=guiding
  if(feature&&!strip.hidden)placeTip()
 }
 // Pick a clear band once after entry. A tip must not cover the chain
 // as it moves, the shooter's mouth or the power dock.
 function placeTip(){
  const radius=strip.offsetHeight/(2*scale)+6
  const lo=radius+(wide?0:65),hi=H-radius-(wide?0:94)
  const candidates=[hi,lo,hi-66,lo+66,hi-132,lo+132]
  let best=-Infinity,y=hi
  const half=strip.offsetWidth/(2*scale)
  for(const cy of candidates){
   if(cy<lo||cy>hi)continue
   let room=abs(anchor.y-cy)-65
   for(const b of balls){
    const q=point(b.s)
    if(abs(q.x-W/2)<half+R)room=min(room,abs(q.y-cy)-R)
   }
   if(room>best){best=room;y=cy}
   if(room>radius+25)break
  }
  strip.style.top=y*scale+'px'
 }
 function reset(replay=false){
  previous='';strip.hidden=true
  guiding=level===1&&(replay||!known('intro'))
  $('slot').classList.toggle('tutorial',guiding)
  feature=discovery()
  if(feature&&known(feature[0]))feature=null
  if(guiding){
   // The ordinary opener has a lone blue at the front. Give the practice
   // wave two green ends so they close up after the first red match.
   balls.at(-1).c=balls[0].c
   finishFeed()
  }
  position()
  skip.textContent=guiding?'Skip':'Got it'
  skip.setAttribute('aria-label',guiding?'Skip introduction':'Dismiss tip')
 }
 function dismissTip(){
  if(!feature)return
  remember(feature[0]);feature=null;strip.hidden=true
 }
 function done(){
  if(guiding){
   $('slot').classList.remove('tutorial')
   guiding=false;remember('intro');homeHand.hidden=true
   for(const b of $('inputs').querySelectorAll('[data-action^=power]'))b.disabled=false
  }
  dismissTip();strip.hidden=true
 }
 skip.onclick=()=>{
  if(drag)angle=drag.old
  aim=drag=null
  done();canvas.focus({preventScroll:true});board()
 }
 // Query the current board instead of counting clicks. A cancel, a miss
 // or a blocked touch cannot move the child ahead to a different step.
 function task(){
  if(stage===1)return cleared===0?'red':'drag'
  if(cleared===4)return loaded===1?'swap':'green'
  return 'yellow'
 }
 function goal(){
  const name=task()
  if(name==='swap')return {name,...anchor}
  const color=name==='red'?2:name==='yellow'?1:0
  const pair=balls.filter(b=>b.c===color)
  if(!pair.length)return null
  const a=point(pair[0].s),b=point(pair.at(-1).s)
  const x=(a.x+b.x)/2,y=(a.y+b.y)/2
  return {name,x,y,a,b,color,angle:dir({x,y})}
 }
 function retry(){
  drag=aim=null;since=clock;previous=''
  const p=goal()
  if(p?.angle!=null)angle=p.angle
 }
 function start(p,onFrog){
  if(!guiding)return true
  const t=goal()
  if(!t)return false
  const near=hypot(p.x-t.x,p.y-t.y)<=max(36,27/scale)
  const ok=t.name==='swap'||t.name==='drag'||t.name==='yellow'?onFrog:near||onFrog
  if(!ok)retry()
  return ok
 }
 function canHit(t,a){
  if(!t||t.name==='swap')return false
  const hit=target(a).b
  return hit&&hit.c===t.color&&loaded===t.color
 }
 function release(p,gesture){
  const t=goal()
  if(!t)return retry()
  if(t.name==='swap'){
   if(!aim&&gesture.onFrog)swap()
   else retry()
   return
  }
  const near=hypot(p.x-t.x,p.y-t.y)<=max(36,27/scale)
  const a=near?t.angle:angle
  if(aim&&canHit(t,a)&&(near||gesture.onFrog)){
   aim=null;fire(a)
  }else retry()
 }
 function keyboard(){
  if(!guiding||canHit(goal(),angle))fire(angle)
  else retry()
 }
 function orient(){
  if(!guiding||aim||drag||entry||wait||shot||join||swapAnim||paused)return
  const t=goal()
  if(t?.angle!=null)angle=t.angle
 }
 function show(text,ready=false){
  if(cue.textContent!==text)cue.textContent=text
  strip.toggleAttribute('data-ready',!!ready)
  strip.hidden=false
 }
 function hand(x,y,turn,size,opacity=.83){
  c.save();c.translate(x,y);c.rotate(turn);c.scale(size,size)
  c.globalAlpha=opacity;c.drawImage(glove,-26,-15,96,112);c.restore()
 }
 function ring(p,r,good=false){
  c.save();c.translate(p.x,p.y)
  const half=p.a?hypot(p.a.x-p.b.x,p.a.y-p.b.y)/2:0
  if(half)c.rotate(atan2(p.b.y-p.a.y,p.b.x-p.a.x))
  c.beginPath();c.roundRect(-r-half,-r,2*(r+half),2*r,r)
  for(const [width,tint] of [[7,'#442265a6'],[4,good?'#7cff40':'#ffd028'],[1.5,'#fffef1']]){
   c.strokeStyle=tint;c.lineWidth=width;c.stroke()
  }
  c.restore()
 }
 function draw(){
  if(!guiding&&!feature)return
  if(ended||plunge||pondMap.active||paused||entry||shot||wait||join||swapAnim){
   strip.hidden=true;previous='';return
  }
  if(feature){
   const [id,text,getPoint]=feature,p=getPoint()
   if(!p||started||aim||arm>=0){dismissTip();return}
   show(text)
   if(!previous){previous=id;since=clock;remember(id);placeTip()}
   const age=clock-since
   if(age>=7){dismissTip();return}
   ring(p,id==='frenzy'?33:R+6)
   return
  }
  const p=goal()
  if(!p){strip.hidden=true;return}
  if(previous!==p.name){since=clock;previous=p.name}
  const exchange=p.name==='swap',slide=p.name==='drag'||p.name==='yellow'
  const good=aim&&canHit(p,angle)
  const lines={red:'Tap the red pair',drag:'Drag from the frog to green',swap:'Tap the frog to swap',green:'Tap the green pair',yellow:'Drag from the frog to yellow'}
  show(good?'Let go to shoot!':lines[p.name],good)
  const age=clock-since,period=slide?2.15:1.35
  const u=reduced||age>=2*period?1:age%period/period
  const tap=sin(PI*clamp((u-.16)/.55))**2
  ring(p,(exchange?52:R+6)+(drag?0:2*tap),good)
  if(drag||aim)return
  const start=slide?anchor:p
  let x=p.x,y=p.y
  if(slide){
   const f=reduced?0:clamp((u-.16)/.59),k=f*f*(3-2*f)
   x=mix(start.x,p.x,k);y=mix(start.y,p.y,k)
   const a=p.angle,d=hypot(p.x-start.x,p.y-start.y)
   c.save();c.translate(start.x,start.y);c.rotate(a)
   for(let j=0;j<3;j++){
    const at=58+(d-100)*.5+j*13
    for(const s of [-1,1])line(at-6,s*6,at,0,4,'#ffec66')
   }
   c.restore()
  }
  const down=wide&&stage===2&&!exchange
  const turn=down?-2.9:wide?-1.02:-.48
  const lift=slide?0:9*(1-tap)
  hand(x-sin(turn)*lift,y+cos(turn)*lift,turn,(slide?.78:.75)*(1-.12*tap),u===1?.67:.86)
 }
 return {reset,position,home,draw,orient,start,release,keyboard,retry,done,dismissTip,
  get needsIntro(){return !known('intro')},get active(){return guiding},get swapping(){return guiding&&task()==='swap'},
  get visible(){return guiding||feature&&!entry&&!started}}
})()
