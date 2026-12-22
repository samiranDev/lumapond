// Victory theatre. Board geometry, input and simulation stay frozen behind the dialog.
const victory=(()=>{
 const smooth=u=>{u=clamp(u);return u*u*(3-2*u)}
 const rise=(t,a,b)=>smooth((t-a)/(b-a))
 const hump=(t,start,len)=>sin(PI*clamp((t-start)/len))
 const first=1.04, interval=.32
 const contact=i=>first+i*interval
 const lastHit=n=>contact(max(n-1,0))
 function oval(x,y,w,h,fill,tilt=0){
  c.beginPath();c.ellipse(x,y,w,h,tilt,0,tau);c.fillStyle=fill;c.fill()
 }
 function orb(x,y,r,...colors){
  const g=c.createRadialGradient(x,y,0,x,y,r)
  colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col))
  return g
 }
 function pathFill(svg,fill,lineWidth=0,edge='#543414'){
  const p=new Path2D(svg)
  if(lineWidth){c.lineWidth=lineWidth;c.strokeStyle=edge;c.stroke(p)}
  c.fillStyle=fill;c.fill(p)
 }
 function poseKey(n,second){
  return (n===3?3:n===2&&second>=1&&second<=2?2:1)+'-'+second
 }
 function preload(s,second){
  const key=poseKey(s.n,second)
  if(!s.poses.has(key)){
   const img=new Image()
   img.src='art/luma-'+key+'.webp'
   s.poses.set(key,img)
  }
  return s.poses.get(key)
 }
 function actor(s,t){
  // After the one-shot reaction, loop the breathing and blinking part only.
  const idle=s.n===3?4:3
  const time=t<idle?t:idle+(t-idle)%2
  const tick=floor(time*60+.00001),second=floor(tick/60),frame=tick%60
  const image=preload(s,second)
  if(!s.still){
   const next=second===idle+1?idle:second+1
   preload(s,next)
   for(const key of s.poses.keys())if(key!==poseKey(s.n,second)&&key!==poseKey(s.n,next))s.poses.delete(key)
  }
  const y=115*(1-rise(t,.18,.58))-9*hump(t,.43,.3)
  if(image.complete&&image.naturalWidth){
   c.drawImage(image,frame%10*320,floor(frame/10)*320,320,320,-112,y-119,224,224)
  }else{
   c.drawImage(luma3d.draw(time,s.n||1),-112,y-119,224,224)
  }
 }
 function sparks(t,n){
  for(let i=0;i<36;i++){
   const age=t-lastHit(n)-.05-(i%6)*.037
   if(age<0||age>2.2||n<2)continue
   const side=i%2?1:-1,x=side*(95+(i*31%74)+((i*51)%30)*age+17*sin(5*age+i)),y=-14-(i*67%166)*age+189*age*age+i%9*4
   c.save();c.translate(x,y);c.rotate(i+age*6);c.globalAlpha*=1-rise(age,1.39,2)
   box(-3,-6,6,12,1.4,['#ff308f','#ffed37','#5aff9d','#46daff','#ff9333'][i%5])
   c.restore()
  }
 }
 function starAt(i,t,n){
  const x=(i-1)*90,y=i===1?191:198,d=i===1?106:96
  const age=t-contact(i)
  label('star',x,y+2,d*.89,'#fffdf0','#fff7ce',10,'Material')
  label('star',x,y,d*.89,gradient(y-40,78,['#cc985d','#e8bb80','#fff0bc']),'#dba560',4,'Material')
  label('star',x,y+2,d*.72,gradient(y-29,60,['#d7aa74','#f7d99e']),'#fff0cba8',2,'Material')
  if(i>=n||age<-.30)return
  const u=clamp(1+age/.3)
  const arc=p=>[x*p+(i-1)*35*sin(p*PI),y+183*(1-p)**1.55]
  if(u<1){
   for(let j=1;j<14;j++){
    const v=u-j*.024
    if(v<0)continue
    const [a,b]=arc(v)
    light(a,b,24-j,'#ffc327',.37)
    glint(a+sin(j*12.3+i)*j,b,5-j*.33)
   }
  }
  const [a,b]=arc(u),burst=hump(age,0,.33)
  if(burst>0)light(x,y,82,'#ffae0a',burst)
  c.save();c.translate(a,b);c.rotate((i===2?1:-1)*1.87*(1-u)+.09*hump(age,0,.19))
  const k=d*(.17+.83*u+.24*sin(PI*u)+.22*hump(age,0,.16)-.085*hump(age,.16,.13))
  c.drawImage(medal,-k/2,-k/2,k,k)
  if(age>=0&&age<.46){
   const p=age/.46
   light(0,0,61,'#fff2b8',1.15*(1-p)**5)
   for(let j=0;j<12;j++){
    const ang=j*tau/12+.39,r=21+(j%3*9+31)*(1-(1-p)**3)
    glint(cos(ang)*r,sin(ang)*r+16*p*p,(j%2?4:9)*sin(p*PI))
   }
  }
  const sweep=clamp((t-lastHit(n)-.25-i*.13)/.32)
  if(sweep>0&&sweep<1)glint((sweep-.54)*65,-13,14*sin(PI*sweep))
  c.restore()
 }
 function info(s,t){
  const {n,points,count,totalCount,gift,lv,treasure,flat}=s
  const title=treasure?'Treasure!':'Victory!'
  c.drawImage(ribbonTitle(title),-200,0,400,112)
  box(-76,105,152,39,19,'#fffbe1')
  const palette=finishes[barStyle]
  box(-75,104,150,38,19,gradient(104,38,[palette.glow,palette.ink,palette.ink]))
  box(-73,106,146,32,17,gradient(106,32,[palette.glow,palette.rim,palette.ink,palette.rim]))
  label('Level '+lv,0,122,24,pondColors.ivory,palette.ink,3)
  for(const dir of [-1,1]){
   circle(91*dir,123,5,palette.ink);circle(91*dir,122,4,palette.rim);circle(90*dir,120,1.8,'#fff')
  }
  const ratio=rise(t,lastHit(n)-.05,lastHit(n)+.32)
  const y=flat?265:gift?258:270
  c.save();c.globalAlpha*=rise(t,lastHit(n)-.04,lastHit(n)+.14)
  label(round(points*ratio).toLocaleString('en-US')+' points',0,y,31,pondColors.wood,'#fff8db',3)
  const earned=pondMap.pass.earned
  label(earned?'+'+earned+' Pass points':lv===20?'All 3 keys collected!':count===totalCount?'All marbles cleared!':count+' / '+totalCount+' cleared',0,y+30,20,'#8a3156','#fff8db',2)
  c.restore()
  if(gift){
   const a=t-lastHit(n)-.06
   c.save();c.translate(0,flat?360:320)
   c.globalAlpha*=rise(a,0,.23)
   const k=1+.09*hump(a,.13,.23)
   c.scale(k,k)
   box(-89,-17,178,38,16,'#8e3e0e');box(-89,-19,178,37,16,gradient(-19,37,['#eeaa53','#c16925','#a94714']))
   energy.draw(c,2,-59,0,24,t)
   label('+1 Storm',23,0,22,'#fffce4','#7c280b',2)
   c.restore()
  }else if(flat){
   label(names[lv-1],0,350,24,'#924817','#fff9e5',2)
  }
  for(let i=0;i<3;i++)starAt(i,t,n)
 }
 function rays(t){
  c.save()
  c.scale(1,.68)
  light(0,0,170,'#ffd035',.42)
  c.rotate(.19*t)
  for(let i=0;i<15;i++){
   c.rotate(tau/15)
   pathFill('M0 0 L-24 -168 H24 Z',gradient(-168,168,['#ffe95700','#ffe87834','#ffea74ba']))
  }
  c.restore()
  for(let i=0;i<12;i++){
   const x=79+(i*53%69),y=-91+(i*35%108)+5*sin(t*2+i)
   glint((i%2?1:-1)*x,y,1+4*(.5+.5*sin(t*3+i*5)))
  }
 }
 function render(s,time){
  const t=s.still?4.4:time,saved=c
  c=s.screen.getContext('2d')
  c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,s.w,s.h);c.save()
  c.lineJoin='round';c.lineCap='round'
  const ax=s.flat?157:208,ay=s.flat?184:119
  const panelX=s.flat?516:208,panelY=s.flat?2:140
  const fade=rise(t,0,.30),slide=63*(1-rise(t,0,.40))-5*hump(t,.31,.21)
  if(!s.shaded){
   $('screen-shade').style.opacity=rise(t,0,.38)
   if(t>=.38)s.shaded=true
  }
  c.globalAlpha=fade
  c.translate(ax,ay+slide)
  // A painted arch behind the actor follows the existing stage transform.
  c.save()
  c.globalAlpha*=.86
  const colors=['#ff539a','#ff932d','#ffe638','#65ed60','#2fe3ff','#956aff']
  c.lineWidth=7.6
  colors.forEach((color,i)=>{
   c.beginPath();c.arc(0,s.flat?50:64,(s.flat?151:173)-i*7,PI*1.06,PI*1.94)
   c.strokeStyle=color;c.stroke()
  })
  c.restore()
  rays(t)
  if(s.flat){
   oval(0,89,112,29,'#21611a')
   oval(0,83,112,29,gradient(55,56,['#bbef2e','#77c111','#9ad722']))
  }
  c.save()
  if(s.flat){c.beginPath();c.rect(-160,-190,320,286);c.clip()}
  actor(s,t)
  c.restore()
  c.save();c.translate(panelX-ax,panelY-ay)
  c.save();c.shadowColor='#2c0c73ac';c.shadowBlur=19;c.shadowOffsetY=11
  c.drawImage(art['rainbow-frame'],-200,0,400,400*art['rainbow-frame'].height/art['rainbow-frame'].width)
  c.restore()
  info(s,t);c.restore()
  sparks(t,s.n)
  c.restore();c=saved
  const f=rise(t,lastHit(s.n)+(s.gift ? .22 : .12),lastHit(s.n)+.49)
  s.finished=t>=(s.n===3?3.56:lastHit(s.n)+1.31)
  s.actions.style.opacity=f
  s.actions.style.transform='translateY('+(1-f)*10+'px)'
  if(s.actions.inert!==(f<.96))s.actions.inert=f<.96
 }

 // Generate the agreed three-note study in one buffer. No timer drift between notes.
 function track(n){
 const sr=44100,len=sr*4
 const out=new Float64Array(len)
let seed=804
function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2147483648-1}
let tau=Math.PI*2
function star(at,f,number){
 let low=0, mid=0,air=0,band=0
 for(let i=0;i<len;i++){
  let t=i/sr-at
  if(t<-.178||t>1.08)continue
  const u=Math.min(1,(t+.178)/.178)
  const n=rnd()
  low+=.105*(n-low)
  mid+=(.21+.28*u)*(n-mid)
  air+=.68*(n-air)
  band+=.24*(mid-low-band)
  const swish=(band*1.65+(air-mid)*.33)*(t<0?Math.pow(u,2.1):Math.exp(-t*41))
  let v=swish
  if(t>=0){
   const attack=1-Math.exp(-t*1200)
   const hit=Math.sin(tau*(150*t+3.35*(1-Math.exp(-t*126))))*.39*Math.exp(-t*47)
   const chime=[1,2.004,3.012,4.18].reduce((s,k,j)=>s+[.29,.093,.039,.019][j]*Math.sin(tau*f*k*t)*Math.exp(-t*[6.6,10,17,28][j]*(number===2?.78:1)),0)
   v+=attack*(hit+chime+(air-low)*.52*Math.exp(-t*95))
   if(number===2&&t>.044){
    const q=t-.044
    v+=.092*(1-Math.exp(-q*120))*Math.exp(-q*5.8)*(Math.sin(tau*q*f*.75)+.52*Math.sin(tau*q*f*1.5))
   }
  }
  out[i]+=v*(1+.045*number)
 }
}

 ;[523.25,659.25,783.99].slice(0,n).forEach((f,i)=>star(contact(i),f,i))
 function ping(at,f,end,amp,duration){
  for(let i=0;i<sr*duration;i++){
   const u=i/sr/duration
   out[round(at*sr)+i]+=amp*sin(tau*duration*u*(f+.5*(end-f)*u))*min(1,u*40)*(1-u)**3
  }
 }
 ping(.29,330,1046,.12,.34)
 if(n===3){
  ping(1.82,440,1370,.13,.32)
  ping(2.36,1318,1330,.14,.42);ping(2.365,1976,1983,.06,.31)
  ping(2.52,585,154,.11,.25);ping(3.06,434,962,.1,.25)
  ping(3.25,1046,1046,.08,.48);ping(3.32,1568,1568,.052,.51)
 }
 for(let i=0;i<len;i++)out[i]=.52*Math.tanh(out[i]*1.42)
 return new Float32Array(out)
 }
 let active=null,warmed=null
 const soundCache=[]
 function warm(){
  const n=stars()
  warmed={n,poses:new Map()}
  preload(warmed,0);preload(warmed,1)
 }
 function prepare(){for(let i=0;i<=3;i++)soundCache.push(track(i))}
 function layoutScene(s){
  const screen=placeDialog()
  s.flat=screen.height<screen.width*.78&&screen.height<630
  s.w=s.flat?724:416;s.h=s.flat?510:654
  const k=min((screen.width-4)/s.w,(screen.height-6)/s.h,1.32)
  const wrap=s.screen.parentElement
  wrap.classList.toggle('flat',s.flat)
  wrap.style.width=s.w+'px';wrap.style.height=s.h+'px'
  wrap.style.transform='scale('+k+')'
  modal.style.width=s.w*k+'px';modal.style.height=s.h*k+'px'
  s.screen.width=s.w*2;s.screen.height=s.h*2
  s.actions.style.setProperty('--tap',max(54,48/k)+'px')
 }
 function tick(now){
  const s=active
  if(!s)return
  const t=s.node&&ac.state==='running'?ac.currentTime-s.when:(now-s.start)/1000
  render(s,max(0,t))
  if(!s.still&&!film)s.frame=requestAnimationFrame(tick)
 }
 function begin(s,skip=false){
  cancelAnimationFrame(s.frame);stopEffects()
  s.start=performance.now();s.node=null
  if(effectsAllowed()&&!skip&&!s.still&&ac){
   const buffer=ac.createBuffer(1,44100*4,44100)
   buffer.copyToChannel(soundCache[s.n],0)
   const node=ac.createBufferSource()
   node.buffer=buffer;node.connect(ac.destination)
   notes.add(node);node.onended=()=>notes.delete(node)
   s.node=node;s.when=ac.currentTime+.03;node.start(s.when)
  }
  if(skip)s.start-=4400
  tick(performance.now())
 }
 function close(){
  if(!active)return
  cancelAnimationFrame(active.frame);stopEffects();active=null
  $('screen-shade').style.removeProperty('opacity')
  modal.classList.remove('celebrate')
  modal.style.removeProperty('width');modal.style.removeProperty('height')
  modal.removeAttribute('aria-label')
 }
 function stars(){return level===20&&rescue.keys===3?3:[1,2,3].filter(i=>score/(total*50)>=i/3).length}
 function open(){
  const gift=level%5===0,treasure=mode==='Frenzy'
  const n=stars()
  const title=(treasure?'Treasure':'Victory')+', level '+level+', '+n+' of 3 stars, '+score+' points, '+(level===20?'all three keys collected.':cleared+' of '+total+' cleared.')+(gift?' Pond Delivery, one extra Storm.':'')
  const buttons=btn(gift?'delivery':'next',gift?'Pond Delivery':level===20?'Back to level 1':'Continue','advance')+
   '<div>'+btn('reset','Replay','retry')+'<button class="icon map" aria-label="Levels" data-action="levels">&#xf56d;</button></div>'
  show('<div class="stage"><canvas aria-hidden="true"></canvas><button class="actor" aria-label="Skip or replay celebration"></button><div class="wins" inert>'+buttons+'</div></div>',false)
  const announcement=title+(pondMap.pass.earned?' Earned '+pondMap.pass.earned+' Pass points.':'')
  modal.classList.add('celebrate');modal.setAttribute('aria-label',announcement);$('live').textContent=announcement
  const s=active={poses:warmed?.n===n?warmed.poses:new Map(),n,gift,treasure,lv:level,points:score,count:cleared,totalCount:total,still:reduced,screen:modal.querySelector('canvas'),actions:modal.querySelector('.wins')}
  warmed=null
  layoutScene(s)
  s.screen.onclick=()=>{if(!s.finished)begin(s,true)}
  const actorButton=modal.querySelector('.actor')
  modal.focus({preventScroll:true})
  actorButton.disabled=s.still
  actorButton.onclick=()=>{unlock();begin(s,!s.finished)}
  begin(s)
 }
 function resize(){if(!active)return false;layoutScene(active);render(active,4.4);return true}
 function preview(){
  show('<h2>Victory preview</h2><p>Choose a star celebration to play with sound.</p>'+[1,2,3].map(i=>btn('celebrate'+i,i+' star'+(i>1?'s':''),'leaf')).reverse().join(' '),false)
 }
 function sample(n){
  dismiss();setup(n===3?10:5);finishFeed()
  balls=[];stage=2;remaining=0;started=true;ended=true
  score=n===3?2850:Math.ceil(n*total*50/3)
  cleared=n===3?total:floor(total*n/3);meters.score=score;board();open()
 }
 return {prepare,warm,stars,open,close,resize,preview,sample,track,seek:t=>render(active,t),get visible(){return !!active}}
})()
