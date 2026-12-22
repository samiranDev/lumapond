// Map coordinates are measured up from the starting shore, in a 390-wide scene.
// Both the painted pearl trail and the HTML targets use the same centers.
const pondMap=(()=>{
 const height=1740
 const route=[
  [283,111],[288,249],[196,303],[100,349],[87,448],[179,503],
  [276,554],[287,653],[208,711],[103,766],[94,867],[191,922],
  [282,978],[286,1079],[204,1132],[104,1186],[85,1287],[177,1343],
  [273,1392],[271,1503]
 ].map(([x,h])=>({x,y:height-h}))
 const home=$('mapStage'),scroll=$('mapScroll'),nav=$('stops'),play=$('mapPlay'),locate=$('findLevel')
 const best=new Map()
 const drop=$('pondDrop'),noAds=$('noAds'),lives=$('lives'),avatar=$('portrait')
 const pearls=[]
 let outfit=0
 let active=false,current=1,resume=false,painted=false
 let onMap=false
 const retreat=$('retreat'),dock=$('pondDock')
 const activities=['Pass','Daily','Spin','Events','Shop','Home','Map']
 dock.innerHTML='<canvas id="mapShelf" aria-hidden="true" width="780" height="220"></canvas>'+
  '<canvas id="activityMotion" aria-hidden="true" width="1170" height="450"></canvas>'+
  [4,1,5,6,2].map(i=>'<button class="pondLink" data-illustration="'+i+'" aria-label="'+activities[i]+(i<5?', preview animation':'')+'"><span>'+activities[i]+'</span></button>').join('')
 const seats=[null,[117,40],[351,50],null,[39,53],[195,32],[273,40]]
 const activityMotion=createFeatureDock($('activityMotion'),seats,gemstone,{
  0:$('pass').querySelector('canvas'),3:$('events').querySelector('canvas')
 })
 function selectPage(map){
  onMap=map
  home.classList.toggle('trail',map)
  scroll.hidden=!map;retreat.hidden=map
  noAds.hidden=map;drop.hidden=true;locate.hidden=true
  for(const b of dock.querySelectorAll('button')){
   if(+b.dataset.illustration===(map?6:5))b.setAttribute('aria-current','page')
   else b.removeAttribute('aria-current')
  }
  if(map&&!painted)paint()
  find()
  animate(0,true)
 }
 home.addEventListener('click',e=>{
  const b=e.target.closest('[data-illustration]')
  if(!active||!b||modal.open||$('pondSpin').open||$('pondDaily').open)return
  const index=Number(b.dataset.illustration)
  if(index===5||index===6)selectPage(index===6)
  manualDock=2.6;activityMotion.replay(index)
  if(index===1)daily.open()
  if(index===2)spin.open()
 })
 // Anchor each halo to the actual reward, including the landscape layout.
 for(const id of ['dailyPanel','prizeWheel','quietHero']){
  const sun=document.createElement('div')
  sun.className='giftSun';sun.setAttribute('aria-hidden','true')
  for(const side of [-1,1]){
   const points=id==='dailyPanel'?[[16,28,1.7],[12,34,1],[22,32,.84],[27,42,1.2],[23,75,1.15]]:[[13,19,1.65],[19,24,.9],[25,32,1.44],[28,65,1.1],[18,72,1.45],[9,81,1]]
   for(const [x,y,w] of points){
    const star=document.createElement('i')
    star.style.cssText='left:'+(50+side*x)+'%;top:'+(y+side*1.4)+'%;width:'+w+'%;animation-delay:-'+((x*1.44+side)%4)+'s'
    sun.append(star)
   }
  }
  $(id).prepend(sun)
 }
 const spin=createPondSpin(coin,gemstone)
 const daily=createDailyTreasure(coin,gemstone,spin,dragon)
 const buttons=route.map((p,i)=>{
  const b=document.createElement('button')
  b.style.left=p.x/390*100+'%';b.style.top=p.y/height*100+'%'
  b.dataset.action='go'+(i+1)
  nav.append(b)
  return b
 })
 // Use the board's real lighting, edge colors, plants, buttons and medal.
 // Each surface is painted once. No gameplay canvas is sampled or scaled.
 function drawTrim(){
  const saved=c
  function surface(id){
   const target=$(id)
   c=target.getContext('2d')
   c.setTransform(2,0,0,2,0,0)
   c.clearRect(0,0,target.width/2,target.height/2)
  }
  try{
   surface('mapHeader')
   // Leave a full five-character clock beside the count, even at capacity.
   for(const [x,w] of [[69,109],[185,68],[260,68]]){
    box(x,21,w,37,18,'#003f47a3')
    box(x,19,w,37,18,gradient(19,37,pondColors.trim))
    box(x+1.6,20.6,w-3.2,33.8,17,gradient(20,35,['#cb64ff','#8624d3','#591298','#7f16ca']))
   }
   portrait()
   c.save();c.translate(199,38);c.scale(.9,.9);coin(0,0);c.restore()
   c.save();c.translate(274,38);c.scale(.88,.88);gemstone(0,0);c.restore()
   polishedButton(357,39,23)
   surface('livesCanvas')
   heart()
   surface('adCanvas')
   adBadge()
   surface('mapShelf')
   dockShelf(true)
  }finally{c=saved}
 }
 // Shared inventory art for Home and Spin & Earn.
 function coin(x,y){
  c.save();c.translate(x,y);c.rotate(-.22)
  circle(0,1,17,'#75320c')
  circle(0,0,16.5,gradient(-17,35,['#fffdd1','#ffec56','#e58809','#ffce32']))
  circle(0,0,13.6,'#aa5003')
  circle(0,.75,13,gradient(-12,26,['#ff9812','#ffc91a','#fff563']))
  c.drawImage(medal,-12,-12,24,24)
  trim(new Path2D('M-13 -6Q-10 -13 0 -14'),'#ffffcc',1.7)
  line(-9,-9,-6,-11,2,'white')
  c.restore()
 }
 function gemstone(x,y){
  c.save();c.translate(x,y)
  const outline=new Path2D('M-18 -4L-10 -13H10L18 -4L0 15Z')
  c.lineJoin='round'
  trim(outline,'#690945',3)
  c.fillStyle=gradient(-13,28,['#ffcdf5','#ff42b0','#bd0861']);c.fill(outline)
  for(const [path,fill] of [
   ['M-18 -4L-8 -4L0 15Z','#ff68ba'],['M18 -4L8 -4L0 15Z','#bd045f'],
   ['M-8 -4L0 -13L8 -4Z','#ff97d7'],['M-8 -4L-10 -13L0 -13Z','#ffe1fa'],
   ['M-8 -4L-10 -13L-18 -4Z','#ff47a4'],['M8 -4L10 -13L18 -4Z','#ff8bd0'],
   ['M0 -13L10 -13L8 -4Z','#f03798'],['M-8 -4L8 -4L0 15Z','#f20b83']
  ]){c.fillStyle=fill;c.fill(new Path2D(path))}
  trim(outline,'#ffb4e4',1.25)
  line(-17,-4,16,-4,1.2,'#fff4fcbd');line(-9,-4,0,14,1,'#ffcae0')
  glint(-9,-6,5)
  c.restore()
 }
 // Profile and refill controls are local previews.
 const honey=['#fffde8','#ffea52','#ff9e05','#b94c02','#ffdb30']
 const ease=(a,b,t)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u)}
 const pulse=(a,b,t)=>sin(PI*clamp((t-a)/(b-a)))
 function ink(d,fill,edge,width=1){
  const p=new Path2D(d)
  if(edge)trim(p,edge,width*2)
  c.fillStyle=fill;c.fill(p)
 }
 function oval(x,y,w,h,fill){
  c.fillStyle=fill;c.beginPath();c.ellipse(x,y,w,h,0,0,tau);c.fill()
 }
 function portrait(){
  c.save();c.translate(35,34)
  circle(0,2,29,'#4e230c')
  circle(0,0,28.5,gradient(-29,58,honey))
  circle(0,0,25.5,'#935010')
  circle(0,0,24.2,gradient(-24,48,['#efffff','#51f4ff','#0ca2d9','#046a99']))
  c.save();c.clip()
  c.drawImage((special.equipped?special.actor:puppet).draw(.18,-4),-32,-30,64,64)
  c.restore()
  const style=special.equipped?0:outfit
  if(style===1){
   c.save();c.translate(0,-17);c.rotate(-.09)
   ink('M-10 2L-13 -10L-5 -5L0 -14L6 -5L13 -10L10 3Z',gradient(-13,16,honey),'#7c3800',1.3)
   circle(0,-4,3,'#fc1355');circle(-1,-5,1,'white')
   c.restore()
  }else if(style===2)lotus(16,-12,.7)
  else if(style===3){
   oval(0,-20,13,9,gradient(-29,18,honey))
   box(-13,-22,26,6,2,'#da1444');oval(0,-17,22,3,'#b94c02');oval(0,-19,22,3,'#ffe35c')
  }
  box(-24,18,48,22,11,'#663211');box(-24,17,48,21,11,gradient(17,20,champagne))
  box(-22,19,44,17,9,gradient(19,17,['#c038f2','#540988']))
  c.drawImage(medal,-24,16,22,22);c.restore()
 }
 function heart(){
  c.translate(24,24);c.lineJoin='round'
  ink('M0 -10C-10 -24 -24 -12 -17 1Q-13 9 0 17Q15 8 18 -2C22 -14 9 -22 0 -10Z',
   gradient(-15,32,['#ffbbac','#ff394a','#f80436','#b70024','#ff647c']),'#730427',1.7)
  trim(new Path2D('M-16 -4Q-15 -15 -6 -12'),'#fff5e0',2.3)
  oval(9,-11,3.2,1.5,'#ffdabf')
  trim(new Path2D('M14 1Q11 8 1 13'),'#ff99aa',1.5)
 }
 function adBadge(lift=0){
  c.save();c.translate(35,25);c.lineJoin=c.lineCap='round'
  for(const s of [-1,1]){
   c.save();c.scale(s,1);c.translate(12,0);c.rotate(.18-.62*lift)
   for(let i=2;i>=0;i--){
    c.save();c.translate(0,i*4);c.rotate(i*.22)
    ink('M0 -3Q11 -4 20 -12Q20 2 0 5Z',gradient(-9,14,honey),'#823109')
    trim(new Path2D('M2 -2Q11 -3 17 -8'),'#fffbc6',1.2);c.restore()
   }
   c.restore()
  }
  for(const side of [-1,1]){
   line(0,-10,side*9,-21,2.6,'#803c07');line(0,-10,side*9,-21,1.35,'#ffe235')
   circle(side*9,-21,2.75,'#803c07');circle(side*9,-21.5,2.3,'#ffee5d')
  }
  box(-21,-15,42,33,9,'#683408')
  box(-20,-15,40,31,8,gradient(-15,31,honey))
  box(-17,-12,34,25,6,'#002544')
  box(-16,-11,32,23,5,gradient(-11,23,['#29d3ff','#0270ca','#00237a']))
  ink('M-8 -9L10 0L-8 9Z','#fffef4')
  for(const [w,col] of [[6.5,'#78082c'],[4.3,'#ff1c36']])line(-13,13,13,-13,w,col)
  line(-12,11,12,-13,1.1,'#ff9f88')
  if(lift>.3)glint(15,-12,5*lift)
  c.restore()
 }
 // Tiny articulated courier, tethered lid and independent wing beats.
 function dragon(x,y,t,angle){
  c.save();c.translate(x,y);c.rotate(angle)
  for(let j=5;j>0;j--){
   const r=4-j*.33,u=-9-j*4,v=1.3*j+sin(j*.68-5*t)*2
   circle(u,v,r+.7,'#793207');circle(u,v,r,gradient(v-r,2*r,honey))
  }
  for(const side of [-1,1]){
   c.save();c.translate(-6,-2);c.scale(side,1)
   for(let k=1;k>=0;k--){
    c.save();c.rotate(.6*k+.46*sin(41*t+side*.5+k*.35))
    c.scale(k?.76:1,.84+.14*cos(41*t+.45*side))
    ink('M0 1C-3 -9 12 -33 23 -26C33 -18 9 -2 0 1Z',gradient(-26,26,['#fffff8','#c4ffffeb','#5edcfff0','#fff']), '#148188',1.2)
    trim(new Path2D('M0 1Q4 -15 21 -24'),'#ffffff',1.35)
    trim(new Path2D('M0 0Q14 -2 23 -18'),'#fffbb4',1.5)
    c.restore()
   }
   c.restore()
  }
  oval(-5,1,11,7,'#803002');oval(-5,0,10,6.7,gradient(-6,13,honey))
  circle(7,-1,11,'#862700');circle(7,-2,10.6,gradient(-13,22,['#ffffb9','#ffed2c','#ffb510','#ff7900']))
  for(const s of [-1,1]){
   const u=9+s*5.2
   oval(u,-5,5.5,6.2,'#99530e');oval(u,-5,5,5.8,'white')
   oval(u+.6,-4,3.65,4.5,'#371e36');circle(u-.45,-5.5,1.65,'white')
  }
  trim(new Path2D('M6 3Q10 7 13 3'),'#76300c',1.6)
  c.restore()
 }
 function trunk(x,y,angle,opened){
  c.save();c.translate(x,y);c.rotate(angle)
  const brass='#7d3206',red=['#ff8f39','#ff4135','#b70b17','#e01b07']
  box(-24,-5,48,26,5,brass);box(-23,-6,46,25,4,gradient(-6,26,honey))
  box(-20,-4,40,20,2,gradient(-4,20,red))
  box(-20,10,40,1,0,'#9f071c')
  for(const x of [-17,12]){
   box(x,1,6,16,1,brass);box(x,1,5,16,1,lacquer(x,0,5,0,honey))
   circle(x+2.5,13,1.2,'#8c4116')
  }
  if(opened>0){
   oval(0,-3,23,6,brass)
   oval(0,-2,22,5,'#fff78e')
  }
  c.save();c.translate(0,-19*opened);c.rotate(-.13*opened);c.scale(1,1-.35*opened)
  ink('M-25 -1Q-26 -21 -15 -21H15Q26 -21 25 -1Z',gradient(-21,21,honey),brass,1.3)
  ink('M-22 -3Q-22 -18 -15 -18H15Q22 -18 22 -3Z',gradient(-18,16,red))
  for(const x of [-17,12]){
   box(x,-20,6,17,2,brass);box(x,-20,5,17,2,gradient(-20,17,honey))
  }
  box(-26,-6,52,9,2.5,brass);box(-25,-6,50,7.3,2,gradient(-6,8,honey))
  line(-21,-5.3,18,-5.3,1,'#fff8bd')
  circle(0,1,10,brass);circle(0,0,9.6,gradient(-10,20,honey))
  circle(0,0,7,'#07547b');c.drawImage(medal,-7,-7,14,14)
  c.restore()
  if(opened>0){
   light(0,-6,39,'#ffba0e',opened)
   oval(0,-5,21,opened*6,'#fffbdc')
   for(let i=0;i<5;i++){
    const a=i*.46-.92;c.save();c.rotate(a);c.globalAlpha*=.65*opened
    ink('M0 0L-7 -57H7Z',gradient(-57,57,['#ffef5200','#fffba4']))
    c.restore()
   }
  }
  c.restore()
 }
 function splash(x,y,t){
  if(t<0||t>=1)return
  c.save();c.translate(x,y);c.globalAlpha*=1-t
  for(let i=0;i<2;i++){
   c.beginPath();c.ellipse(0,2,29+36*t-9*i,8+15*t-4*i,0,0,tau)
   c.strokeStyle='#ddffff';c.lineWidth=2.6-1.6*t;c.stroke()
  }
  for(let i=0;i<16;i++){
   const x=(i%2?1:-1)*(18+(18+i%5*7)*t),y=-4*t*(1-t)*(19+i*13%31)+sin(i*7)*7
   oval(x,y,1.8,3,'#ebffff')
  }
  c.restore()
 }
 function scenery(top,t){
  for(const p of pearls){
   const y=top+p.y-height
   if(y<70||y>screenH-78||p.from!==current)continue
   const a=(t*.45)%1,u=1-(p.y-route[current].y)/(route[current-1].y-route[current].y)
   const hot=max(0,1-abs(a*2-.43-u)*4)
   if(hot>0){light(p.x,y,11,'#62fdff',hot);glint(p.x,y,5*hot)}
  }
  for(const [x,u,s] of [[322,413,1],[312,1241,.905]]){
   const y=top-u
   if(y<-76||y>screenH+76)continue
   c.save();c.translate(x,y);c.scale(s,s)
   // Highlights follow the two lips of the waterfall into its pool.
   for(let j=0;j<17;j++){
    const f=(j*.618+t*(.82+.06*(j%4)))%1
    const dx=j%2?13:0
    const px=dx+4*sin(j*51)-12*f
    const py=-31+f*66+(j%2?6:0)
    c.globalAlpha=.58*sin(PI*f)
    line(px,py,px-1,py+3+5*f,1.4,'#dfffff')
   }
   for(let j=0;j<9;j++){
    const q=(j*.31+t*1.48)%1
    c.globalAlpha=.75*sin(q*PI)
    circle(-5+sin(75*j)*(9+15*q),40-38*q*(1-q),1.7*(1-q*.5),'#dbffff')
   }
   c.restore()
  }
  for(const [x,u,s] of [[132,198,1],[278,443,-1],[75,643,1],[83,1024,1],[311,1182,-1],[132,1420,1]]){
   const y=top-u
   if(y<-48||y>screenH+48)continue
   for(let j=0;j<3;j++)petal(x,y,s*(.32+.46*j+.13*sin(2*t+x+j*.4)),22-(j-1)**2*6,10,['#f4ff7c','#b5e531','#70bd13','#207113'])
  }
  for(const [x,u,col] of [[80,287,'#ff8a09'],[320,491,'#ff63cb'],[48,690,'#52bbff'],[119,1108,'#ffae00'],[47,1430,'#9c58ff']]){
   const y=top-u
   if(y<54||y>screenH+54)continue
   c.save();c.translate(x+36*sin(.85*t+u),y-15*cos(t*1.8+u)+5*sin(3*t))
   c.rotate(.47*sin(1.8*t+u));c.scale(.6+.37*sin(13*t+x),1)
   for(const side of [-1,1]){
    c.save();c.scale(side,1)
    ink('M0 0C8 -14 16 -8 7 0C11 8 3 10 0 2Z',gradient(-9,15,['#fff9c8',col,'#f04265']),'#6e383f',.8)
    circle(7,-5,1.4,'#ffffdf')
    c.restore()
   }
   oval(0,0,1.55,5,'#562430');c.restore()
  }
 }
 // The delivery has its own local animation clock, never a reward grant.
 let arrival=0,refill=-1,badgeAge=-1,look=0,lastSpring=-1
 let refillStart=0
 let springTime=0,manualDock=0
 const springClock={land:2.65}
 const lifeNumber=lives.querySelector('b'),timer=lives.querySelector('small')
 lives.onclick=()=>{
  refill=refill<0?0:-1
  refillStart=performance.now()
  setHearts()
 }
 function setHearts(){
  const demo=refill>=0
  const digits=demo?'4':'5'
  if(lifeNumber.textContent!==digits){
   lifeNumber.textContent=digits
   if(!demo)timer.textContent='Full'
   lives.setAttribute('aria-label',demo?'Refill preview, 4 lives. Tap for full lives.':'5 lives, preview refill timer')
  }
  if(demo){
   const left=900-floor(refill)
   const text=String(floor(left/60)).padStart(2,'0')+':'+String(left%60).padStart(2,'0')
   if(timer.textContent!==text){
    timer.textContent=text
    lives.setAttribute('aria-label','4 lives. Refill preview, '+text+' remaining. Tap for full lives.')
   }
  }
 }
 noAds.onclick=createQuietPond(coin)
 function flap(age){
  const f=pulse(0,1.38,age),lift=f*(.57+.43*sin(13*age))
  const saved=c
  try{
   c=$('adCanvas').getContext('2d');c.clearRect(0,0,70,62)
   adBadge(lift)
  }finally{c=saved}
  $('adCanvas').style.transform='translateY('+(-7*f)+'px) rotate('+(f*7*sin(age*8))+'deg)'
 }
 const special=createAirdrop(coin,gemstone,heart)
 drop.onclick=()=>{if(!drop.hidden)special.open()}
 function delivery(t,y){
  const x=padX,flight=ease(.32,springClock.land,arrival)
  const ready=flight===1,age=arrival-springClock.land
  const landing=ready&&!reduced?sin(age*16)*Math.exp(-age*4):0
  const bob=1.7*sin(t*2.8)+9*landing
  const cx=mix(x+105,x,flight)
  const cy=y+mix(37+7*sin(PI*flight),bob,ease(.72,1,flight))
  c.save();c.translate(x,y+22+bob*.58)
  oval(0,3,40,11,'#00515668')
  c.save();c.scale(.83,.34);lily(0,0,1);c.restore()
  oval(0,-1,26,6,'#29500387');lotus(-29,2,.41);c.restore()
  splash(x,y+20,age/.73)
  c.save()
  // The courier swings free once the chest lands.
  const away=ease(.14,1.48,age)
  // Lead the chest through the open water alongside the two compact buttons.
  const u=cx-70*flight-18*away+4*sin(4*arrival)
  const v=cy-49+3*sin(7*arrival)-220*away
  if(age<.14){
   for(const side of [-1,1]){
    line(cx+side*18,cy-14,u,v+2,2.8,'#814114')
    line(cx+side*18,cy-14,u,v+2,1.25,'#fff497')
   }
  }
  if(away<1){
   c.save();c.translate(u,v);c.scale(-.82,.82)
   dragon(0,0,t,-.08+.1*cos(6*t)+.4*away);c.restore()
  }
  if(ready)light(cx,cy,44,'#ffda21',.39+.12*sin(3*t))
  trunk(cx,cy,(ready?.042*sin(t*2):.12*sin(6*t))+.1*landing,0)
  if(ready&&!reduced){
   const glimmer=pulse(0,1.25,(age+.3)%4.2)
   if(glimmer>0)glint(cx+19,cy-15,7*glimmer)
  }

  c.restore()
 }
 function updateSpring(dt,force){
  const step=reduced?0:dt
  springTime+=step
  manualDock=max(0,manualDock-step)
  if(!onMap&&!reduced&&floor((springTime-10)/17)!==floor((springTime-step-10)/17)&&!manualDock&&badgeAge<0)badgeAge=0
  if(badgeAge>=0){
   badgeAge=reduced?1.4:badgeAge+step
   flap(badgeAge)
   if(badgeAge>=1.38)badgeAge=-1
  }
  if(refill>=0){
   // Real elapsed time, independent of the animation timestep and reduced motion.
   refill=(performance.now()-refillStart)/1000
   if(refill>=900)refill=-1
   setHearts()
  }
  const top=height-waterView.scrollY,y=padY
  const visible=!onMap
  if(reduced)arrival=5
  else if(visible)arrival+=step
  const eligible=visible&&arrival>=springClock.land
  if(drop.hidden===eligible)drop.hidden=!eligible
  const focus=visible&&arrival>0&&arrival<3.7
  activityMotion.update(dt,force,focus||badgeAge>=0,onMap)
  look=focus&&!reduced?ease(.43,.98,arrival)-ease(2.86,3.35,arrival):0
  const frame=reduced?0:floor(springTime*30)
  if(frame===lastSpring&&!force&&!waterView.dirty)return
  lastSpring=frame
  const saved=c
  try{
   c=fx;c.clearRect(-wing,0,390+wing*2,screenH);c.save();c.lineJoin=c.lineCap='round'
   if(!reduced&&onMap)scenery(top,springTime)
   if(visible&&arrival>=0)delivery(reduced?0:springTime,y)
   c.restore()
  }finally{c=saved}
 }


 avatar.onclick=()=>{
  outfit=(outfit+1)%4;drawTrim()
  $('live').textContent=['Luma','Royal Luma','Lotus Luma','Explorer Luma'][outfit]
 }
 const fx=$('spring').getContext('2d')
 let screenH=0,padX=0,padY=0,wing=0
 function fitSpring(h){
  const room=195*($('pondHome').clientWidth/home.clientWidth-1)
  wing=room>=100?round(min(180,room)):0
  home.classList.toggle('sideActivities',wing>0)
  const edge=wing?-wing*.5:44
  const row1=wing?h*.29:123,row2=row1+87
  padX=390-edge;padY=row2
  function place(el,x,y){
   el.style.left=x/390*100+'%';el.style.top=y/h*100+'%'
  }
  place($('pass'),edge,row1);place($('events'),edge,row2)
  place(noAds,padX,row1);place(drop,padX,padY)
  const center=wing?293:195
  const padBottom=wing?(h-110+75)/2+min(101,(h-185)/2):h-281
  const size=wing?min(192,(h-182)*.9):min(291,(h-346)*.78)
  const playCenter=wing?(h-110+75)/2+27:h-185
  place(play.parentNode,center,playCenter)
  place(retreat.querySelector('.homeTitle'),center,playCenter-68)
  hero.canvas.style.width=size/390*100+'%'
  place(hero.canvas,wing?96:195,padBottom)
  screenH=h;fx.canvas.width=2*(390+2*wing);fx.canvas.height=round(2*h)
  fx.canvas.style.width=(390+2*wing)/390*100+'%'
  fx.canvas.style.left=-wing/390*100+'%'
  fx.setTransform(2,0,0,2,2*wing,0)
 }
 function paint(){
  const field=$('lagoon'),g=field.getContext('2d')
  field.width=780;field.height=(height+54)*2;g.scale(2,2)
  g.imageSmoothingQuality='high'
  // Keep decorative variation entirely independent of the simulation seed.
  let state=935
  const roll=()=>((state=Math.imul(1664525,state)+1013904223)>>>0)/4294967296
  function stops(grad,colors){colors.forEach((col,i)=>grad.addColorStop(i/(colors.length-1),col));return grad}
  function ellipse(x,y,w,h,fill){
   g.beginPath();g.ellipse(x,y,w,h,0,0,tau);g.fillStyle=fill;g.fill()
  }
  function atlas(key,i,x,up,width,angle=0,shadow=0,flip=false){
   const im=art[key],bank=key==='bank-props'
   const cols=bank?4:2,rows=bank?3:2,w=im.width/cols,h=im.height/rows
   g.save();g.translate(x,height-up);g.rotate(angle)
   if(flip)g.scale(-1,1)
   if(shadow){g.shadowColor='#00304f7d';g.shadowBlur=shadow*1.6;g.shadowOffsetY=shadow*1.8}
   g.drawImage(im,i%cols*w+2,floor(i/cols)*h+2,w-4,h-4,-width/2,-width*h/w/2,width,width*h/w)
   g.restore()
  }
  const rock=(...arg)=>atlas('bank-props',...arg),pond=(...arg)=>atlas('paradise',...arg),village=(...arg)=>atlas('garden-props',...arg)
  // Catmull-Rom interpolation gives each stop a continuous tangent.
  function pointAt(i,t){
   const a=route[i-1]||route[i],b=route[i],c=route[i+1],d=route[i+2]||c
   const axis=k=>b[k]+.5*t*((c[k]-a[k])+t*((2*a[k]-5*b[k]+4*c[k]-d[k])+t*(3*(b[k]-c[k])+d[k]-a[k])))
   return {x:axis('x'),y:axis('y')}
  }
  // Sand, glints of foam and grassy islands, all drawn in local shoreline coordinates.
  function bank(x,up,w,h,rotation,grass=true,tint='#b9ef35'){
   g.save();g.translate(x,height-up);g.rotate(rotation)
   const rim=new Path2D()
   for(let j=0;j<=144;j++){
    const a=j*tau/144,r=1+.034*cos(5*a+x)+.025*sin(3*a+up)+.016*cos(9*a)
    rim.lineTo(w*r*cos(a),h*r*sin(a))
   }
   rim.closePath()
   function wash(k,y,col,stroke=0){
    g.save();g.translate(0,y);g.scale(k,k)
    if(stroke){g.lineWidth=stroke;g.strokeStyle=col;g.stroke(rim)}
    else{g.fillStyle=col;g.fill(rim)}
    g.restore()
   }
   g.shadowColor='#caffef';g.shadowBlur=30
   wash(1.04,4,'#ccfff7b8');g.shadowBlur=0
   wash(1,5,'#e5a559')
   wash(1,2,stops(g.createLinearGradient(0,-h,0,h),['#ffd372','#fff3ba','#ffe2a2','#ffbe61']))
   wash(1,3,'#fff6d8',1.8)
   g.setLineDash([31,14,11,6,47,25,7,19])
   wash(1.09,4,'#ffffffd6',1.45);g.setLineDash([])
   if(grass){
    wash(.8,-4,'#f1c465')
    wash(.79,-8,stops(g.createLinearGradient(0,-h,0,h),['#92ce16',tint,tint,'#83c815','#548d04']))

   }
   g.restore()
  }
  for(let i=0;i<45;i++){
   const x=roll()*390,y=roll()*height,r=.4+roll()*1.45
   ellipse(x,y,r,r*.65,'#e0ffff83')
  }
  // Jade Lagoon — Luma's cottage, the first waterfall and a welcoming shore.
  bank(50,204,114,61,.1)
  rock(0,5,224,75);rock(1,137,193,56,.45,3)
  village(3,78,232,140,0,6)
  rock(1,13,184,65,-.3,3)
  pond(1,28,145,59,.16,4)
  bank(370,403,112,75,-.24)
  pond(2,379,453,108);rock(1,286,442,77,-.5,4)
  pond(3,323,413,138,0,3);rock(0,389,391,68)
  village(0,359,335,66,.15,4)

  // Floating Garden.
  bank(21,605,101,67,.15);bank(150,561,38,29,0)
  pond(2,21,653,104,.25,3);rock(1,76,644,64,-.2,3)
  village(1,107,607,127,.16,5)
  village(0,49,548,85,-.25,4);rock(3,174,563,41,0,3)
  bank(364,805,117,72,-.17)
  rock(0,351,837,114);rock(1,389,785,62,.23,3)
  pond(1,303,833,114,.1,6);rock(4,312,746,65,-.4,3)
  // Crystal River.
  bank(23,1013,117,66,.14,true,'#85ffcf')
  rock(2,57,1049,130);rock(5,66,1075,150,-.12,5);rock(9,128,1011,59,.3,3)
  rock(1,9,1018,70,0,2);rock(3,64,956,59,.05,3)
  bank(363,1226,110,75,-.14,true,'#ffaac9')
  rock(5,369,1276,120,.12,5);pond(3,313,1241,125,0,4);rock(6,291,1175,67,.45,2)
  // Sakura Garden and Golden Temple.
  bank(26,1425,116,67,.14,true,'#ffd1da')
  rock(7,64,1444,135,0,6);rock(6,16,1450,76,.2,2);rock(6,127,1420,66,-.3,2)
  village(0,52,1364,90,-.24,3)
  bank(191,1671,230,97,0,true,'#ffe552')
  rock(11,335,1617,113);rock(7,46,1641,107,.12,4);rock(1,295,1650,120)
  pond(1,178,1642,144,-.12,5)

  pond(0,384,-95,85,.2,3);pond(1,347,-107,58,.3,3)
  rock(3,4,-110,63,.15,2)
  // Space transparent water pearls by measured arc length. Keep the faces
  // clear at each end, including the larger active stop and the stars.
  function pearl({x,y},r){
   ellipse(x,y+1.8,r+.4,r,'#00658066')
   const glass=g.createRadialGradient(x-r*.2,y+r*.17,.25,x,y,r)
   for(const [f,col] of [[0,'#24aee1'],[.5,'#0486c2'],[.78,'#79eeff'],[1,'#fbffff']])glass.addColorStop(f,col)
   ellipse(x,y,r,r,glass)
   g.strokeStyle='#f4fff9';g.lineWidth=1.25;g.stroke()
   ellipse(x-r*.28,y-r*.46,r*.37,r*.25,'white')
   ellipse(x+r*.34,y+r*.43,r*.19,r*.15,'#fffff4')
  }
  for(let i=0;i<route.length-1;i++){
   const arc=[0],samples=72
   let prev=route[i]
   for(let j=1;j<=samples;j++){
    const p=pointAt(i,j/samples)
    arc.push(arc[j-1]+hypot(p.x-prev.x,p.y-prev.y))
    prev=p
   }
   const upright=abs(route[i+1].x-route[i].x)<40
   const length=arc[samples],margin=i===0?65:upright?53:45
   const end=length-(upright?36:39)
   const count=max(2,1+round((end-margin)/15))
   for(let k=0;k<count;k++){
    const d=mix(margin,end,k/(count-1))
    const j=arc.findIndex(s=>s>=d)
    const center=pointAt(i,(j-1+(d-arc[j-1])/(arc[j]-arc[j-1]))/samples)
    pearls.push({...center,from:i+1})
    pearl(center,4.1)
   }
  }
  // Separate small sprites animate over the cached scene, never the board.
  function floatAt(kind,x,u,delay){
   const el=document.createElement('i')
   el.className=kind;el.setAttribute('aria-hidden','true')
   el.style.cssText='left:'+x/390*100+'%;top:'+(height-u)/height*100+'%;animation-delay:-'+delay+'s'
   $('islands').insertBefore(el,nav)
   return el
  }
  for(const [x,u] of [[321,351],[310,1187],[48,539],[178,1576]]){
   for(const lag of [0,1.8])floatAt('mapWake',x,u,lag)
  }
  for(const [x,u] of [[198,155],[333,281],[51,339],[154,420],[303,504],[102,687],[348,704],[42,813],[300,947],[170,1098],[231,1176],[71,1241],[205,1420],[323,1512]]){
   const spark=document.createElement('i')
   spark.className='gleam';spark.setAttribute('aria-hidden','true')
   spark.style.cssText='left:'+x/390*100+'%;bottom:'+u/height*100+'%;animation-delay:-'+roll()*4.5+'s'
   $('islands').append(spark)
  }
  painted=true
 }
 // The bed stays screen-sized, while fish and banks share map coordinates.
 const waterView={g:$('swimmers').getContext('2d'),light:createPondLight(),h:0,
  scrollY:0,time:0,frame:-1,dirty:true}
﻿ // The horizon, waterfall and its moving highlights use the same uniform crop.
 function drawGarden(g,v,area){
  const img=art['rainbow-garden']
  const w=max(v.w,v.h*.674),h=w*img.height/img.width
  const x=(v.w-w)*.5,y=min(v.h*.066,v.h*.366-h*.321)
  v.garden={x,y,w,h,area}
  const wash=g.createLinearGradient(0,0,0,v.h)
  wash.addColorStop(0,'#1195ff');wash.addColorStop(.62,'#00ccff');wash.addColorStop(1,'#008adf')
  g.fillStyle=wash;g.fillRect(0,0,v.w,v.h)
  g.save()
  if(y>0)g.drawImage(img,0,0,img.width,1,x,0,w,y+1)
  g.drawImage(img,x,y,w,h)
  g.restore()
  g.save();g.translate(x,y);g.scale(w/1043,w/1043);g.clip(openWater,'evenodd')
  g.scale(1043/w,1043/w);g.translate(-x,-y)
  pondLight.depth(g,v.w,v.h,.08)
  g.restore()
  const shade=g.createLinearGradient(0,0,0,v.h)
  for(const [u,opacity] of [[0,.13],[.14,0],[.34,0],[.6,.02],[.86,.08],[1,.18]]){
   shade.addColorStop(u,'rgba(40,29,140,'+opacity+')')
  }
  g.fillStyle=shade;g.fillRect(0,0,v.w,v.h)
  if(y+h<v.h){
   const fade=g.createLinearGradient(0,y+h-90,0,y+h)
   fade.addColorStop(0,'#008adf00');fade.addColorStop(1,'#008adf')
   g.fillStyle=fade;g.fillRect(0,y+h-90,v.w,v.h)
  }
 }
 // Trace the waterline in the same 1043 x 1508 garden coordinates as the
 // background. Reflections disappear underneath rocks and foliage.
 const openWater=new Path2D('M101 511L240 502Q308 513 481 487L534 485Q700 509 781 482L830 477L822 535L923 558L996 564L1000 606L867 662L897 703L1043 711L1043 920L972 935L970 955L1043 964L1043 1017L904 981L960 1057L908 1040L941 1126L865 1166L920 1206L840 1306Q740 1330 673 1445Q540 1420 477 1508L290 1508L230 1419L290 1362L120 1238L60 1242L60 1160L5 1135L0 996L38 975L37 953L0 948L0 680L104 665L103 646L53 641L54 608L201 598L141 563Z')
 for(const [x,y,rx,ry] of [[219,533,63,14],[847,697,47,17],[68,1073,99,41],[876,1130,97,44],[374,1438,109,49]]){
  openWater.moveTo(x+rx,y);openWater.ellipse(x,y,rx,ry,0,0,tau)
 }
 function wavelet(g,x,y,r,flatten,opacity){
  g.save();g.translate(x,y);g.scale(1,flatten)
  g.globalAlpha=opacity;g.lineCap='round'
  for(const [a,b] of [[.22,1.27],[1.54,2.91],[3.95,5.43]]){
   g.beginPath();g.arc(0,3,r,a,b);g.strokeStyle='#003d4a';g.lineWidth=3;g.stroke()
   g.beginPath();g.arc(0,0,r,a,b);g.strokeStyle='#d5ffff';g.lineWidth=2.3;g.stroke()
  }
  g.restore()
 }
 function reflectGarden(g,t,v){
  const {x,y,w}=v.garden,u=w/1043
  // Short wave trains from the falls interfere with a slower cross swell.
  // Sample only the reflection on the pond. Banks and controls stay fixed.
  const bed=$('mapBed'),top=max(1,floor(y+475*u)),end=min(v.h-2,y+1400*u)
  g.save();g.globalAlpha=.83
  for(let row=top;row<end;row+=2){
   const z=(row-y)/u-490
   const a=z*.153-t*4.6,b=z*.064-t*2.9,d=z*.29+t*3.4
   const fall=Math.exp(-max(0,z)/185)
   const dx=u*((2.5+fall*2)*sin(a)+2.4*sin(b)+sin(d))
   const dy=u*((.65+fall*.7)*cos(a)+.8*cos(b)+.28*cos(d))
   g.drawImage(bed,0,(row+dy)*2,bed.width,4,dx-2,row,v.w+4,2)
  }
  g.restore()
 }
 function gardenLife(g,t,v){
  const {x,y,w,h,area}=v.garden
  const u=w/1043
  g.save()
  g.translate(x,y);g.scale(u,u);g.clip(openWater,'evenodd')
  g.scale(1/u,1/u);g.translate(-x,-y)
  if(!reduced&&sunlitRipples)reflectGarden(g,t,v)
  if(!reduced&&sunlitRipples){
   v.light.paint(t,g,.84)
   // Light from the falls catches the crests. Ripples widen towards the viewer.
   for(let k=0;k<5;k++){
    const f=(k*.2+t*.255)%1
    wavelet(g,x+u*322,y+u*(493+42*f),u*(40+250*f),.25+.13*f,.54*sin(PI*f)*(1-f))
   }
   g.restore()
   g.save();g.translate(x,y);g.scale(w/1043,w/1043)
   g.lineCap='round'
   for(let i=0;i<25;i++){
    const k=(i*.618+t*(.7+i%4*.09))%1
    const dx=210+i*5+36*k+18*sin(k*PI*.85),dy=327+139*k
    g.strokeStyle='rgba(211,255,255,'+.42*sin(k*PI)+')'
    g.lineWidth=1.6+i%3
    g.beginPath();g.moveTo(dx,dy);g.lineTo(dx+4*(1-k),dy+11);g.stroke()
   }
   for(let i=0;i<28;i++){
    const f=(i*.618+t*.97)%1
    g.fillStyle='rgba(235,255,255,'+.9*sin(PI*f)+')'
    g.beginPath();g.arc(305+85*sin(i*32)+16*f,481-155*f*(1-f),2+i%3,0,tau);g.fill()
   }
   g.restore()
  }else g.restore()
  if(!reduced){
   for(let i=0;i<12;i++){
    const k=(i*.389+t*.054)%1
    g.save();g.translate(v.w*((i*.618+.04)%1)+12*sin(t+i),v.h*(.12+.66*k))
    g.rotate(t+i);g.globalAlpha=sin(k*PI)*.8
    g.fillStyle=['#fff5ae','#fff7cc','#bfffff','#ffabd4','#ffcf27'][area]
    g.beginPath();g.ellipse(0,0,area===3?4:1.8,area===3?2:1.8,0,0,tau);g.fill();g.restore()
   }
  }
 }
 function fitWater(){
  const v=waterView,area=floor((current-1)/4)
  // Size the pond from its actual display, even when the board is letterboxed.
  const bounds=$('pondHome').getBoundingClientRect()
  const view=surfaceSize()
  v.w=view.W;v.h=round(v.w*bounds.height/bounds.width)
  v.scale=v.w*home.getBoundingClientRect().width/(390*bounds.width)
  fitSpring(v.h/v.scale)
  const bg=$('mapBed').getContext('2d')
  for(const g of [bg,v.g]){
   if(g.canvas.width!==2*v.w||g.canvas.height!==2*v.h){
    g.canvas.width=2*v.w;g.canvas.height=2*v.h
   }
   g.setTransform(2,0,0,2,0,0)
  }
  if(!onMap){
   drawGarden(bg,v,area);v.light.build(v.w,v.h)
   v.dirty=true
   return
  }
  paintWaterBed(bg,v.w,v.h,view.wide,area)
  if(sunlitRipples){
   v.light.build(v.w,v.h)
  }
  v.dirty=true
 }
 function swim(dt,force){
  const v=waterView,g=v.g
  if(!reduced)v.time+=dt
  const frame=reduced?0:floor(v.time*30)
  if(frame===v.frame&&!v.dirty&&!force)return
  v.frame=frame;v.dirty=false
  const t=frame/30
  g.clearRect(0,0,v.w,v.h)
  if(!onMap)return gardenLife(g,t,v)
  g.save();g.translate((v.w-390*v.scale)/2,0)
  g.scale(v.scale,v.scale);g.translate(0,height-v.scrollY)
  swimKoi(g,t,v.scrollY-height,v.h/v.scale)
  g.restore()
  if(!reduced&&sunlitRipples)v.light.paint(t,g,1)
 }
 // Closed splines are sampled by distance once. The motion clock controls
 // speed, so neither a tight bend nor a long stretch can snap a fish around.
 function circuit(knots){
  const samples=[],n=knots.length
  let length=0,last
  for(let i=0;i<n;i++){
   const a=knots[(i+n-1)%n],b=knots[i],c=knots[(i+1)%n],d=knots[(i+2)%n]
   for(let j=0;j<=56;j++){
    const t=j/56
    const axis=k=>b[k]+.5*t*((c[k]-a[k])+t*(2*a[k]-5*b[k]+4*c[k]-d[k]+t*(3*(b[k]-c[k])+d[k]-a[k])))
    const p={x:axis(0),y:-axis(1)}
    if(last){
     const span=hypot(p.x-last.x,p.y-last.y)
     while(samples.length<length+span){
      const q=(samples.length-length)/span
      samples.push({x:mix(last.x,p.x,q),y:mix(last.y,p.y,q)})
     }
     length+=span
    }
    last=p
   }
  }
  return d=>{
   const f=((d%length+length)%length)*samples.length/length
   const i=floor(f),a=samples[i],b=samples[(i+1)%samples.length]
   return {x:mix(a.x,b.x,f-i),y:mix(a.y,b.y,f-i)}
  }
 }
 const swims=[
  [[195,184],[217,235],[276,291],[341,254],[354,182],[323,129],[241,92],[185,111]],
  [[212,419],[195,363],[136,307],[50,331],[36,395],[61,481],[154,480]],
  [[230,568],[333,530],[355,616],[286,719],[203,698],[172,644]],
  [[132,892],[39,875],[42,779],[115,713],[211,800],[222,877]],
  [[191,995],[270,933],[353,991],[323,1094],[215,1102],[176,1052]],
  [[199,1238],[168,1154],[67,1126],[31,1231],[82,1309],[173,1300]],
  [[175,1440],[240,1374],[343,1425],[310,1542],[204,1543],[135,1493]]
 ].map(circuit)
 // Koi accelerate in short bursts along each swim path.
 function swimKoi(g,t,top,h){
  for(let j=0;j<swims.length;j++){
   const at=swims[j],seed=j*2.47
   const effort=.5+.5*sin(t*1.57+seed)
   const distance=t*(j%2?24:30)+6*(cos(seed)-cos(t*1.57+seed))+1.5*sin(3.2*t+seed)
   const phase=t*6.3+.42*sin(1.57*t+seed)+seed
   const p=at(distance),front=at(distance+6),back=at(distance-6)
   const yaw=atan2(front.y-back.y,front.x-back.x)
   const {x,y}=p
   if(y<top-60||y>top+h+60)continue
   const prev=at(distance-27)
   const curve=clamp((prev.y-p.y)*cos(yaw)-(prev.x-p.x)*sin(yaw),-10,10)
   // Sink into the green water near floating markers and edge foliage.
   // Islands and pearls are a separate layer physically above the fish.
   let clearance=min(x,390-x,y-top,h-y+top)
   for(const node of route){
    const dy=node.y-height-y
    if(abs(dy)<88)clearance=min(clearance,hypot(node.x-x,dy)-17)
   }
   const shallow=clamp((clearance-8)/43)
   const surface=shallow*shallow*(3-2*shallow)
   const size=(j%2?.87:1.13)*(.89+.11*surface+.04*sin(.81*t+seed))
   g.save();g.translate(x,y);g.rotate(yaw);g.scale(size,size)
   drawSwimmer(g,phase,effort,curve*size,j%3,surface)
   g.restore()
  }
 }
 // Top-down koi rig. A lateral wave travels from shoulder to tail.
 // Bending follows the wake of the previous turn, including the markings.
 function drawSwimmer(g,phase,effort,curve,type,surface){
  const beat=.44+.56*effort
  const spine=x=>{
   const k=clamp((10-x)/31)
   return k*k*(curve*.61+sin(phase-k*3.8)*5.2*beat)
  }
  const sway=.055*beat*sin(phase)
  g.rotate(sway)
  const warm=type===1,vermilion=warm?'#ffac17':'#fb5417'
  const tail=spine(-21),flex=atan2(spine(-16)-tail,5)
  const fan=flex*.64-.49*beat*sin(phase-4.9)
  const body=new Path2D()
  body.moveTo(18,0)
  body.bezierCurveTo(17,-5,12,-7.3,5,-7.6)
  body.bezierCurveTo(-6,-7.6+spine(-6),-11,-3.4+spine(-11),-21,tail-1.5)
  body.lineTo(-21,tail+1.5)
  body.bezierCurveTo(-11,3.4+spine(-11),-6,7.6+spine(-6),5,7.6)
  body.bezierCurveTo(12,7.3,17,5,18,0)
  body.closePath()
  const tint=(a,b,c,d,colors)=>{
   const color=g.createLinearGradient(a,b,c,d)
   colors.forEach((v,i)=>color.addColorStop(i/(colors.length-1),v))
   return color
  }
  const spot=(x,y,w,h,col,a=0)=>{
   g.fillStyle=col;g.beginPath();g.ellipse(x,y,w,h,a,0,tau);g.fill()
  }
  const stroke=(p,color,width)=>{
   g.strokeStyle=color;g.lineWidth=width;g.stroke(p)
  }
  g.globalAlpha=(.86+.07*sin(phase*.24))*(.19+.81*surface)
  g.save();g.translate(-20,tail);g.rotate(fan)
  for(const sign of [-1,1]){
   g.save();g.scale(1,sign)
   const length=16+sign*2*sin(phase-4)
   const lobe=new Path2D()
   lobe.moveTo(2,-1.9)
   lobe.bezierCurveTo(-3,1,-6,8,-length,9.4)
   lobe.quadraticCurveTo(-length+2,3,-9,1.1)
   lobe.quadraticCurveTo(-5,-1,2,-1.9)
   g.fillStyle=tint(0,0,-length,7,[vermilion,warm?'#ffdf65':'#ffb480','#fffce9','#fcffffb8'])
   g.fill(lobe)
   stroke(lobe,'#fff6ddc2',.55)
   for(let k=0;k<3;k++){
    const ray=new Path2D()
    ray.moveTo(-2,.4);ray.quadraticCurveTo(-6,1+k,-length+4+k,4.6+k*1.25)
    stroke(ray,'#fff7cea0',.6)
   }
   g.restore()
  }
  g.restore()
  for(const side of [-1,1]){
   // Paired pectoral fins fan out on a glide and tuck on a strong kick.
   g.save();g.translate(8,side*5);g.scale(1,side)
   g.rotate(.26*sin(phase*.78+side*.45)-.2*(1-effort))
   const fin=new Path2D('M0 0Q-2 9 -10 10Q-14 6 -7 0Z')
   g.fillStyle=tint(0,0,-7,10,[vermilion,'#ffc096','#ffffe9be'])
   g.fill(fin)
   stroke(fin,'#ffffe2b5',.5)
   for(let i=0;i<3;i++){
    const ray=new Path2D();ray.moveTo(-2,1);ray.lineTo(-10+i*2,7+i*.2)
    stroke(ray,'#fffbd4aa',.6)
   }
   spot(-16,side*spine(-8)-.6,4,1.8,'#ffdfacb5',-.5)
   g.restore()
  }
  g.fillStyle=tint(0,-8,0,8,warm?['#ba5521','#ffad21','#ffe47d','#ffa210','#d66b11']:
   ['#de7943','#fff0c9','#fffff7','#ffeecc','#ca904a'])
  g.fill(body)
  g.save();g.clip(body)
  // Each patch stays on its own section of the spine.
  spot(10.6,.05,5.2,4.75,warm?'#ff7d09':'#ff561c')
  spot(6.4,1,2.2,2.4,vermilion)
  spot(1,-3,4.7,5,vermilion,-.37)
  spot(-2.5,spine(-2.5)+.9,3.8,4.8,type===2?'#263740':vermilion)
  spot(-8,spine(-8)+2.8,4.4,3.1,warm?'#ff8b0a':'#ef4218')
  spot(-13,spine(-13)-2.3,3.4,4.9,vermilion)
  spot(-18,spine(-18),2.1,2.8,type===2?'#253039':vermilion)
  for(let i=-4;i<3;i++)for(let j=-1;j<=1;j++){
   const x=i*2.45+j%2,y=spine(x)+j*2.6
   const arc=new Path2D();arc.arc(x,y,1.45,2.5,3.8)
   stroke(arc,'#fff4b760',.5)
  }
  const ridge=new Path2D()
  ridge.moveTo(4,-.5);ridge.quadraticCurveTo(-3,-3.3,-13,spine(-13))
  ridge.quadraticCurveTo(-3,.6,4,-.5)
  g.fillStyle='#fffddaac';g.fill(ridge)
  spot(10.5,-2,4,1.2,'#fffbd99c',.17)
  g.restore()
  for(const side of [-1,1]){
   spot(13,side*4.1,1.78,1.55,'#ffdb8c')
   spot(13.4,side*4.15,1.17,1.16,'#301d16')
   spot(13.7,side*4.15-.45,.51,.51,'white')
   const gill=new Path2D();gill.moveTo(10,side*2);gill.quadraticCurveTo(7,side*4.3,8,side*6)
   stroke(gill,'#b22b1555',.68)
   const whisker=new Path2D();whisker.moveTo(16.7,side*2.5)
   whisker.quadraticCurveTo(20,side*4,18,side*6)
   stroke(whisker,'#ffdda999',.68)
  }
  // Feathered ripples recede behind the nose as the fish surfaces.
  const lift=surface*max(0,sin(phase*.22))**2
  if(lift>0){
   g.globalAlpha=lift*.45
   for(const side of [-1,1]){
    const wake=new Path2D();wake.moveTo(19,side*4)
    wake.bezierCurveTo(15,side*10,6,side*14,-5,side*16)
    stroke(wake,'#cefffb',.84)
   }
  }
 }
 // A five-ball shower. A long arc and a quick low pass alternate
 // with two short holds. Only the small, reusable frog poses are cached.
 const puppet=luma3d,frames=[],hero=$('juggler').getContext('2d')
 let time=0,tick=-1,wasGold=false
 function animate(dt,force=false){
  updateSpring(dt,force)
  swim(dt,force)
  if(onMap)return
  if(!reduced)time=(time+dt)%20
  const frame=reduced?0:floor(time*30)
  if(!force&&frame===tick)return
  tick=frame
  const t=frame/30,beat=t/.5
  const stumble=!reduced&&look===0&&t>=12&&t<13.91
  const reaction=stumble?2:look>.72?1:look>.12?3:0
  if(wasGold!==special.equipped){frames.length=0;wasGold=special.equipped}
  const pose=frame%60+reaction*60
  if(!frames[pose]){
   const tile=document.createElement('canvas')
   tile.width=tile.height=288
   tile.getContext('2d').drawImage((wasGold?special.actor:puppet).draw((frame%60)/30,-4-reaction),0,0,288,288)
   frames[pose]=tile
  }
  hero.setTransform(3,0,0,3,0,0);hero.clearRect(0,0,194,214)
  hero.save()
  hero.translate(97,186);hero.scale(.79,.79);hero.translate(-160,-124)
  restPanel.lily(hero,t,frames[pose])
  hero.restore()
  // Use the very same pad transform as the teaching pose, including its bob.
  function hand(b,sign){
   const [x,y]=juggleWrist(b,sign),turn=.018*sin(b*PI/4)
   const u=x*176/224,v=(119+y)*176/224-161
   return [97+.79*(u*cos(turn)-v*sin(turn)),186+.79*(3*sin(b*PI/4)+u*sin(turn)+v*cos(turn))-15]
  }
  const saved=c
  try{
   c=hero
   if(!wasGold)daily.dress(t)
   for(let i=0;i<5;i++){
    const phase=(beat+i)%5,base=beat-phase
    let x,y
    if(phase<3.82||phase>=4.14&&phase<4.72){
     const high=phase<3.82,side=high?-1:1
     const a=base+(high?0:4.14),b=base+(high?3.82:4.72)
     const start=hand(a,side),end=hand(b+.00001,-side),f=(beat-a)/(b-a)
     x=mix(start[0],end[0],f)
     y=mix(start[1],end[1],f)-4*f*(1-f)*(high?118:4.2)
     // A short throw bounces off Luma's forehead before the catch.
     if(stumble&&high&&base===24){
      const tip=107
      y=f<.5?mix(start[1],tip,f*2)-32*4*f*2*(1-f*2):
       mix(tip,end[1],2*f-1)-53*4*(2*f-1)*(2-2*f)
     }
    }else [x,y]=hand(beat,phase<4.14?1:-1)
    if(wasGold)special.jewel([1,3,2,4,0][i],x,y,11,sphere.free(-.7,t*PI+i))
    else if(i!==0||!daily.jewel(x,y,11))marble([1,3,2,4,0][i],x,y,11,sphere.free(-.7,t*PI+i))
   }
  }finally{c=saved}
 }
 function refresh(){
  let sum=0
  buttons.forEach((b,i)=>{
   const n=i+1,count=best.get(n)||0,here=n===current
   sum+=count
   b.classList.toggle('here',here);b.classList.toggle('passed',best.has(n))
   if(here)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')
   b.setAttribute('aria-label',(here&&resume?'Resume level ':'Level ')+n+', '+names[i]+', '+worlds[floor(i/4)]+(best.has(n)?', '+count+' of 3 stars':''))
   b.innerHTML='<span class="jewel">'+String(n).padStart(2,'0')+'</span>'+
    (count?'<span class="earned" aria-hidden="true">'+'<canvas width="64" height="64"></canvas>'.repeat(count)+'</span>':
     here?'<span class="pointer" aria-hidden="true">&#xf577;</span>':'')
   for(const star of b.querySelectorAll('canvas'))star.getContext('2d').drawImage(medal,0,0,64,64)
  })
  $('starCount').querySelector('b').textContent=sum
  $('starCount').setAttribute('aria-label',sum+' stars earned')
  play.firstElementChild.textContent=resume?'Resume':'Play'
  play.lastElementChild.textContent='Level '+current
  paintWorldName(retreat.querySelector('.homeTitle'),worlds[floor((current-1)/4)])
  syncSidebar(current)
  play.setAttribute('aria-label',(resume?'Resume':'Play')+' level '+current)
 }
 function indicator(){
  if(!onMap)return
  waterView.scrollY=scroll.scrollTop*390/home.getBoundingClientRect().width
  waterView.dirty=true
  for(const [i,b] of buttons.entries()){
   const y=route[i].y-waterView.scrollY
   b.style.opacity=String(ease(62,104,y))
   b.style.pointerEvents=y<80?'none':''
  }
  const r=buttons[current-1].getBoundingClientRect(),origin=home.getBoundingClientRect().top
  const top=home.querySelector('header').offsetHeight*.86
  locate.hidden=r.top-origin>=top&&r.bottom-origin<=scroll.clientHeight-$('pondDock').offsetHeight
  noAds.hidden=true
  if(!locate.hidden)locate.style.top=r.top-origin<top?(top+12)+'px':'auto'
 }
 scroll.addEventListener('scroll',indicator,{passive:true})
 function find(smooth=false){
  fitWater()
  if(!onMap)return
  const y=route[current-1].y*home.clientWidth/390,offset=(scroll.clientHeight-$('pondDock').offsetHeight)*.6
  scroll.scrollTo({top:current===1?scroll.scrollHeight:y-offset,behavior:smooth&&!reduced?'smooth':'instant'})
  indicator()
 }
 function open(initial=false){
  resume=!initial&&!ended
  current=initial?1:ended&&victory.visible?min(names.length,level+1):level
  refitAfterResult=false
  dismiss();stopEffects();paused=true;active=true
  document.body.classList.add('mapping')
  canvas.inert=$('inputs').inert=true
  if(resume)fitPaused()
  drawTrim()
  refresh()
  selectPage(!initial)
  if(!initial)buttons[current-1].focus({preventScroll:true})
 }
 function choose(n,action='play'){
  active=false
  document.body.classList.remove('mapping')
  canvas.inert=$('inputs').inert=false
  dismiss()
  if(resume&&n===level&&action==='play'){
   fitPaused();board()
  }else{
   level=n;fit();board()
   if(action==='demo'){trick=.72;sync()}
   else lesson.open(true)
  }
  if(!modal.open)canvas.focus({preventScroll:true})
 }
 function record(n,count){
  best.set(n,max(count,best.get(n)||0))
 }
 return {special,open,choose,showTrail:()=>selectPage(true),find,record,drawTrim,animate,fitWater,daily,get resume(){return resume},get active(){return active},get current(){return current}}
})()

// Spin & Earn is isolated from the level engine and the native wallet.
function dew(x,y,r){
 c.save();c.translate(x,y)
 circle(0,.9,r+.5,'#00656a99')
 const bead=c.createRadialGradient(-r*.34,-r*.5,0,0,0,r)
 bead.addColorStop(0,'#ffffff');bead.addColorStop(.35,'#74fff8')
 bead.addColorStop(.73,'#06bbd2');bead.addColorStop(1,'#0c82ac')
 circle(0,0,r,bead)
 circle(-.28*r,-.4*r,r*.25,'white')
 line(-r*.3,r*.64,r*.25,r*.64,r*.16,'#d8ffff')
 c.restore()
}
function sprig(x,y,angle,size){
 c.save();c.translate(x,y);c.rotate(angle);c.scale(size,size)
 const leaf=new Path2D('M0 0Q-23 -22 -5 -48Q1 -57 2 -64C24 -45 24 -13 0 0Z')
 c.fillStyle=gradient(-64,64,['#e9ff70','#acec18','#51c600','#12854d'])
 c.fill(leaf);trim(leaf,'#358d21',1.6)
 c.fillStyle=gradient(-60,58,['#a7e915','#4ac811','#008d47'])
 c.fill(new Path2D('M0 0Q9 -34 2 -64C24 -45 24 -13 0 0Z'))
 trim(new Path2D('M0 -3Q9 -34 2 -60'),'#eaff7c',1.7)
 trim(new Path2D('M-11 -27Q-11 -39 -4 -46'),'#ffffa7',2.6)
 dew(9,-32,4.2);dew(9,-23,2)
 c.restore()
}

function createPondSpin(coin,gem){
 const sheet=$('pondSpin'),disc=$('prizeDisc'),hub=$('spinHub'),cta=$('spinAction')
 const status=$('spinStatus'),note=$('spinNote'),ad=$('rewardVideo'),video=ad.querySelector('video')
 const tab=document.querySelector('.pondLink[data-illustration="2"]')
 tab.setAttribute('aria-label','Spin and earn')
 // The preview allows back-to-back testing. Keep the original save format.
 const testSpins=true
 const key='luma.pond.preview.spin.v1',interval=testSpins?0:5*60*60*1000
 const prizes=[['coins',50],['gems',2],['coins',100],['gems',3],['coins',25],['gems',5],['coins',200],['gems',1]]
 const sector=tau/prizes.length
 const valid=n=>Number.isSafeInteger(n)&&n>=0
 let state={coins:0,gems:0,ticket:false,next:0,receipt:null}
 let local=true,drawn=false,rolling=false,watching=false,timer,angle=0,error=''
 const icons=$('wheelPrizes').getContext('2d'),badges=[]
 const treasure=createSpinTreasure(sheet,coin,gem,act)
 function load(){
  if(!local)return
  try{
   const s=JSON.parse(localStorage.getItem(key))
   if(s&&valid(s.coins)&&valid(s.gems)&&valid(s.next)&&typeof s.ticket==='boolean'&&
      (s.receipt===null||valid(s.receipt)&&s.receipt<prizes.length)){
    state=s
    if(!interval&&state.next){state.next=0;save()}
   }
  }catch{local=false}
 }
 function save(){
  try{localStorage.setItem(key,JSON.stringify(state))}catch{local=false}
 }
 function wallet(){
  for(const [id,k] of [['coin','coins'],['gem','gems']]){
   const n=state[k],node=$(id+'Count'),num=node.querySelector('b')
   num.textContent=n<10000?String(n):Math.floor(n/1000)+'k'
   num.style.fontSize=num.textContent.length>=4?'3.6cqw':''
   node.setAttribute('aria-label',n+' '+k)
   const total=$(k==='coins'?'spinCoins':'spinGems')
   total.textContent=n.toLocaleString('en-US')
   total.parentNode.setAttribute('aria-label',n+' '+k)
  }
 }
 load();wallet()
 function face(el,draw){
  const saved=c
  try{
   c=el.getContext('2d')
   c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,el.width,el.height)
   const s=el.width/360
   c.setTransform(s,0,0,s,el.width/2,el.height/2)
   c.lineJoin=c.lineCap='round'
   draw()
  }finally{c=saved}
 }
 function prize(k,n){
  const draw=k==='coins'?coin:gem
  if(n>=100||k==='gems'&&n>=3){
   c.save();c.scale(.73,.73)
   draw(-17,-8);draw(17,-8);c.restore()
   c.save();c.translate(0,5);c.scale(.92,.92);draw(0,0);c.restore()
  }else{
   c.save();c.scale(1.19,1.19);draw(0,0);c.restore()
  }
 }
 // An upright star with a shallow bevel sits inside a domed blue jewel.
 // The gold socket and leaves are fixed to the frame, not the prize disc.
 function starJewel(){
  c.scale(4.25,4.25)
  circle(0,0,42,gradient(-42,84,['#d7fffe','#3dedff','#0475c4','#12ece3']))
  const glass=c.createRadialGradient(-6,-15,1,0,0,40)
  glass.addColorStop(0,'#41f5ff');glass.addColorStop(.44,'#0ab4ee')
  glass.addColorStop(.83,'#0065bd');glass.addColorStop(1,'#033375')
  circle(0,0,39,glass)
  c.save();c.beginPath();c.arc(0,0,39,0,tau);c.clip()
  light(0,40,32,'#00edff',.93)
  c.fillStyle=gradient(-39,33,['#ffffffed','#c5ffff80','#c5ffff00'])
  c.beginPath();c.ellipse(0,-23,36,18,0,0,tau);c.fill()
  c.restore()
  const star=new Path2D(),pts=[]
  for(let i=0;i<10;i++){
   const a=i*PI/5,r=i%2?16:29
   const p=[sin(a)*r,1-cos(a)*r]
   pts.push(p);star.lineTo(...p)
  }
  star.closePath()
  c.save();c.translate(0,2.8);trim(star,'#ae5208',6);c.restore()
  trim(star,gradient(-27,55,['#fffecb','#ffe855','#ff980e']),5.5)
  const colors=['#fff47c','#ffb31b','#f7820b','#ffdb2a','#ffa20d','#ffe341','#ffbd13','#fff17b','#ffcf26','#fffbc1']
  for(let i=0;i<10;i++){
   c.beginPath();c.moveTo(0,-2);c.lineTo(...pts[i]);c.lineTo(...pts[(i+1)%10]);c.closePath()
   c.fillStyle=c.strokeStyle=colors[i];c.lineWidth=.7;c.fill();c.stroke()
  }
  light(-6,-8,20,'#ffdf61',.55)
  trim(new Path2D('M-31 -15Q-28 -23 -20 -27'),'#ffffffdc',4)
  glint(-20,-27,5);glint(25,14,3)
 }
 function paint(){
  const gold=['#fffbaa','#ffe765','#ffa018','#ea780c','#ffc020','#fff9a0']
  const {ivory,cherry}=pondColors
  face(disc,()=>{
   for(let i=0;i<prizes.length;i++){
    c.save();c.rotate(i*sector)
    const wedge=new Path2D();wedge.moveTo(0,0);wedge.arc(0,0,155,-PI/2-sector/2,-PI/2+sector/2);wedge.closePath()
    c.fillStyle=['#fff3ba','#ffe1f3','#d7faff','#e9dcff','#fff6c9','#dbffe2','#ffe3d2',ivory][i%8];c.fill(wedge);c.clip(wedge)
    trim(wedge,'#d485281e',16);trim(wedge,'#a8521728',10)
    trim(wedge,'#b05a16',5);trim(wedge,'#ffbc1a',3.7);trim(wedge,'#fff893',1.6)
    const gloss=new Path2D('M-49 -132Q0 -158 49 -132Q26 -104 -48 -111Z')
    c.fillStyle=gradient(-149,38,['white','#ffffff00']);c.fill(gloss)
    c.restore()
   }
   circle(0,0,53,'#571d0b77')
  })
  face($('spinJewel'),starJewel)
  face($('prizeRim'),()=>{
   for(const side of [-1,1]){
    c.save();c.scale(side,1)
    sprig(103,-120,.18,.87);sprig(107,-117,.79,1.05);sprig(119,-103,1.26,.88)
    sprig(117,107,1.86,.89);sprig(110,119,2.4,.84)
    c.restore()
   }
   const ring=(r,w,colors)=>circle(0,0,r,gradient(-174,348,colors),w)
   // Cherry lacquer on a turned wood base. The centre of the bevel keeps
   // the requested pigment while the lips reflect gold and warm sky light.
   ring(161,32,['#fff9a9','#e78c0e','#83380b'])
   ring(161,29,['#ff91db','#a520b3','#5b0d75'])
   circle(0,0,161,cherry,26)
   for(let j=0;j<22;j++){
    const grain=new Path2D()
    for(let k=0;k<=256;k++){
     const a=k*tau/256,r=149+j*1.13+.7*sin(8*a+j*.23)+.42*sin(19*a+j*.4)
     grain.lineTo(r*cos(a),r*sin(a))
    }
    trim(grain,j%3?'#ffd2ed21':'#7a006423',.75)
   }
   ring(173,2,['#ffeaf4','#ff509e','#ff93cf'])
   ring(149,4,['#772005','#611104','#fd7329'])
   ring(146,3,gold)
   ring(175,1.3,['#fff9d6','#ffb626','#ffe16d'])
   for(let j=0;j<4;j++){
    c.beginPath();c.arc(0,0,171,j*PI/2+.21,j*PI/2+.91)
    c.strokeStyle='#ffcf9161';c.lineWidth=1.5;c.stroke()
   }
   for(let i=0;i<32;i++){
    const a=i*tau/32,x=161*cos(a),y=161*sin(a)
    if(i%4===2){
     circle(x,y,10,'#d47c15');circle(x,y,9,gradient(y-9,18,gold))
     dew(x,y,6.5)
     glint(x-2,y-2,3)
    }else{
     circle(x,y,6.3,'#602605');circle(x,y,5.5,gradient(y-5,10,gold));circle(x,y,4.2,'#fff58c')
     circle(x,y-.6,3.7,'#fffffc');light(x,y,10,'#ffed73',.48)
    }
   }
   circle(0,2,52,'#08495c88');circle(0,0,50,'#cd6811');circle(0,0,49,gradient(-48,96,gold))
   circle(0,0,44,'#b3610d');circle(0,0,43,'#fff29d')
  })
  for(const [kind,n] of prizes){
   const el=document.createElement('canvas')
   el.width=el.height=216
   face(el,()=>{
    c.scale(5,5);c.shadowColor='#9850188c';c.shadowBlur=6;c.shadowOffsetY=5
    c.save();c.translate(0,-8);c.scale(.91,.91);prize(kind,n);c.restore()
    c.shadowBlur=0;c.shadowOffsetY=0
    label('+'+n,0,21,22,'#6a260e','#fffdf5',3.2)
   })
   badges.push(el)
  }
  sheet.querySelectorAll('#spinWallet canvas').forEach((el,i)=>face(el,()=>{
   c.scale(8.7,8.7);(i?gem:coin)(0,0)
  }))
  // Sample the art once. The eye shader rotates this small copy with the disc.
  const mirror=document.createElement('canvas')
  mirror.width=mirror.height=96
  const sampler=mirror.getContext('2d')
  sampler.imageSmoothingQuality='high'
  sampler.drawImage(disc,0,0,96,96)
  reflection=sampler.getImageData(0,0,96,96).data
  drawn=true
 }
 function fit(){
  const b=$('pondHome').getBoundingClientRect()
  Object.assign(sheet.style,{top:b.top+'px',left:b.left+'px',width:b.width+'px',height:b.height+'px'})
 }
 new ResizeObserver(()=>{if(sheet.open)fit()}).observe($('pondHome'))
 window.addEventListener('resize',()=>{if(sheet.open)fit()})
 function remaining(){
  const seconds=Math.max(0,Math.ceil((state.next-Date.now())/1000))
  return [floor(seconds/3600),floor(seconds%3600/60),seconds%60].map(n=>String(n).padStart(2,'0')).join(':')
 }
 function refresh(){
  if(!rolling)wallet()
  const result=state.receipt!==null,waiting=state.next>Date.now()
  const readyToSpin=testSpins||state.ticket
  hub.disabled=rolling||(result&&!testSpins)||waiting||watching
  cta.disabled=rolling||watching||(!result&&waiting)
  sheet.classList.toggle('won',result&&!rolling)
  sheet.classList.toggle('rolling',rolling)
  hub.setAttribute('aria-label',rolling?'Spinning':result?(testSpins?'Spin again':'Prize won'):waiting?'Waiting for next spin':readyToSpin?'Spin now':'Watch a demo ad for a spin')
  if(rolling){
   status.textContent='Good luck!'
   cta.textContent='Spinning'
  }else if(result){
   const [kind,n]=prizes[state.receipt]
   status.textContent='You won '+n+' '+(n===1?'gem':kind)+'!'
   cta.textContent=testSpins?'Spin again':'Continue'
  }else if(waiting){
   status.textContent='Next spin in'
   cta.textContent=remaining()
  }else{
   status.textContent=error||(readyToSpin?'Your spin is ready!':'One spin every 5 hours')
   cta.textContent=readyToSpin?'Spin now':'Watch demo ad'
  }
  note.textContent=!local?'Session only • Storage unavailable':result&&!rolling?'Added to your balance':waiting?'One spin every 5 hours':'Each slot has a 12.5% chance'
 }
 function open(){
  if(sheet.open)return
  load();error='';fit()
  if(!drawn)paint()
  angle=state.receipt===null?0:-state.receipt*sector
  renderWheel(-1)
  refresh();sheet.showModal()
  if(interval)timer=setInterval(()=>{
   if(rolling||watching||state.receipt!==null||state.ticket||!state.next)return
   if(Date.now()>=state.next){if(cta.disabled)refresh()}
   else cta.textContent=remaining()
  },500)
 }
 function close(){
  treasure.close()
  watching=false;video.pause();ad.hidden=true;clearInterval(timer)
  cancelAnimationFrame(raf);run=null
  rolling=false;sheet.close();wallet()
 }
 function stopVideo(){
  video.pause();ad.hidden=true;watching=false
 }
 function failVideo(){
  if(!watching)return
  stopVideo();error='Video unavailable. Try again.';refresh()
 }
 function watch(){
  watching=true;error='';ad.hidden=false
  $('videoLeft').textContent='Watch to unlock a spin'
  ad.querySelector('progress').value=0
  if(!video.hasAttribute('src'))video.src='data:video/mp4;base64,'+$('localPromo').textContent.trim()
  video.currentTime=0;refresh();$('spinClose').focus()
  video.play().catch(failVideo)
 }
 video.onerror=failVideo
 video.ontimeupdate=()=>{
  if(!watching||!isFinite(video.duration))return
  ad.querySelector('progress').value=video.currentTime/video.duration
  $('videoLeft').textContent=Math.ceil(video.duration-video.currentTime)+'s remaining'
 }
 video.onended=()=>{
  if(!watching||!video.ended||!sheet.open)return
  stopVideo();load()
  if(Date.now()>=state.next&&state.receipt===null){state.ticket=true;save()}
  refresh();cta.focus()
 }
 document.addEventListener('visibilitychange',()=>{
  if(!watching)return
  if(document.hidden)video.pause()
  else video.play().catch(failVideo)
 })
 // One independent byte selects the prize. Eight equal slices divide the
 // 256 byte values exactly. A second byte moves the landing within the slice.
 function drawPrize(){
  const bytes=crypto.getRandomValues(new Uint8Array(2))
  return {index:bytes[0]%8,offset:(bytes[1]/255-.5)*sector*.57}
 }
 const host=$('wheelHost').getContext('2d'),fx=$('wheelEffects').getContext('2d')
 let poseRig,run=null,lastPose=-1,pose,raf,seenPin=-1,hitAt=-1,lastSound=-1
 // Keep both hands inside the model tile even at maximum reach.
 const startGrip=.335,release=.56,coast=.80,stop=4.38
 const hostScale=.82,hostY=-217
 const hostRect=[-112*hostScale,hostY-119*hostScale,224*hostScale,224*hostScale]
 let reflection
 function easeInOut(t){const k=clamp(t);return k*k*(3-2*k)}
 function travel(t,distance){
  if(t<.36)return -.126*easeInOut(t/.36)
  if(t<release)return -.126+.252*((t-.36)/.20)**2
  // Accelerate into the free spin, then coast with continuous velocity.
  const span=stop-coast,ramp=coast-release,initial=2.52
  const peak=(distance-.126-.5*initial*ramp)/(span/2.62+ramp*.5)
  if(t<coast){
   const dt=t-release
   return .126+dt*(initial+.5*(peak-initial)*dt/ramp)
  }
  return distance-peak*span/2.62*(1-clamp((t-coast)/span))**2.62
 }
 function clickNote(t){
  if(t-lastSound<.085||!ac||!effectsAllowed())return
  lastSound=t
  const o=ac.createOscillator(),g=ac.createGain(),now=ac.currentTime
  o.frequency.setValueAtTime(590,now);o.frequency.exponentialRampToValueAtTime(245,now+.05)
  g.gain.setValueAtTime(0,now);g.gain.linearRampToValueAtTime(.042,now+.004);g.gain.exponentialRampToValueAtTime(.0001,now+.068)
  o.connect(g).connect(ac.destination);notes.add(o);o.onended=()=>notes.delete(o);o.start();o.stop(now+.075)
 }
 function actor(t,d,win,phase){
  const drive=t>=0&&t<=release,air=clamp((t-release)/.26)
  const settle=easeInOut((win-.73)/.52)
  const look=t<0?0:t<release?d*5:t<stop?sin((t-release)*6)*.65:0
  const bounce=win>0?sin(PI*clamp(win/.54))**2:0
  const pull=t<0?0:t<release?d/.126:(1-easeInOut(air))
  const sway=18*pull,bob=drive?7*sin(PI*t/release):2*sin((t-release)*3)*air*(1-settle)-16*bounce
  const wrists=[-1,1].map(side=>{
   const a=side*startGrip+(drive?d:0)
   const releaseAngle=side*startGrip+.126*(1-easeInOut(air))
   const grip=t<0||drive?a:releaseAngle
   const x=169*sin(grip),y=-169*cos(grip)
   const lift=air*(1-settle)*(42+5*cos(6*t)+55*bounce)
   return [x/hostScale,(y-hostY-lift)/hostScale,grip]
  })
  const eyes=t<0?0:sin(PI*clamp((t-.52)/.15))+sin(PI*clamp((t-2.7)/.14))+bounce*.85
  poseRig??=createPondModel(1.5)
  const model=poseRig.wheelPose({sway,bob,turn:.14*pull+.055*look,watch:look,eyes,smile:21-6*max(0,-pull)+bounce*8,wrists,reflection,phase})
  host.setTransform(2,0,0,2,360,576);host.clearRect(-180,-288,360,160)
  host.drawImage(model.img,...hostRect)
  return model
 }
 function jewelLight(phase,t,win){
  // Use the actual disc angle for the comet tails, including deceleration.
  const intensity=easeInOut(t/.43)*(1-easeInOut(win/.38))
  c.save();c.globalAlpha=intensity;c.globalCompositeOperation='lighter'
  for(let i=0;i<2;i++){
   const tip=phase*.48+i*PI
   for(let j=0;j<24;j++){
    const a=tip-j*.065
    c.beginPath();c.arc(0,0,46,a-.07,a)
    c.lineWidth=1+3*(1-j/24);c.strokeStyle='rgba(255,241,158,'+(.84*(1-j/24))+')';c.stroke()
   }
   const x=46*cos(tip),y=46*sin(tip)
   light(x,y,13,'#fff288',.82);glint(x,y,5)
  }
  c.restore()
  if(win<0)return
  // A pair of short arcs leaves the star and meets the winning jewel.
  // Keep the number at the centre of the wedge readable.
  const target=phase+state.receipt*sector
  for(let i=0;i<18;i++){
   const f=clamp((win-.014*(i>>1))/.43)
   if(f===0||f===1)continue
   const arc=(i%2?1:-1)*(.28+.17*sin(f*PI))*(1-f*f)
   const a=target+arc,r=42+79*(1-(1-f)**2)
   const x=r*sin(a),y=-r*cos(a)
   glint(x,y,(i<2?7:4)*sin(PI*f))
  }
 }
 function renderWheel(t){
  const moving=!!run&&t>=0
  const d=moving?travel(t,run.to-run.from):0
  const phase=moving?run.from+d:angle
  const win=moving?t-stop:-1
  disc.style.transform='rotate('+phase+'rad)'
  icons.setTransform(2,0,0,2,360,360);icons.clearRect(-180,-180,360,360)
  for(let i=0;i<badges.length;i++){
   const a=phase+i*sector
   icons.drawImage(badges[i],106*sin(a)-36,-106*cos(a)-36,72,72)
  }
  const frame=floor(t*30)
  if(!pose||lastPose!==frame||t<release){
   pose=actor(t,d,win,phase);lastPose=frame
  }
  const saved=c
  try{
   c=fx;c.setTransform(2,0,0,2,360,576);c.clearRect(-180,-288,360,468)
   if(moving){
    jewelLight(phase,t,win)
    const pin=floor(phase/sector+.5)
    if(seenPin!==pin&&t>release&&t<stop){
     if(seenPin>=0){hitAt=t;clickNote(t)}
     seenPin=pin
    }
    for(let i=0;i<32;i++){
     const a=i*tau/32
     const lightUp=win<0?max(0,cos(3*(a-phase*.38)))**3:.55+.45*cos(win*9+i*PI)
     if(lightUp>.05)light(161*sin(a),-161*cos(a),16,'#ffea57',lightUp*.87)
    }
    if(t>release&&t<coast+1.4){
     for(let j=0;j<46;j++){
      const f=clamp((t-release-j*.004)/1.42)
      const a=phase*.4+j*2.4,r=149+26*sin(f*PI)
      if(f>0&&f<1)glint(r*sin(a),-r*cos(a),sin(f*PI)*(1+j%4))
     }
    }
    if(win>0&&win<1.55){
     for(let i=0;i<56;i++){
      const a=i*2.39996,k=(win-i%7*.029)/1.3
      if(k<=0||k>=1)continue
      const x=sin(a)*k*(118+i%10*21),y=-133-k*(160+125*cos(a))+400*k*k
      c.save();c.translate(x,y);c.rotate(k*12+a);c.globalAlpha=1-k*k
      if(i%3===0)glint(0,0,5)
      else box(-2,-4,4,8,1,['#ffce18','#fff49e','#ff70af','#49ffe1'][i%4])
      c.restore()
     }
    }
   }
   c.save();c.translate(0,-164)
   if(moving&&hitAt>=0)c.rotate(-.32*sin(PI*clamp((t-hitAt)/.104)))
   c.translate(0,164)
   const pointer=new Path2D('M-17 -155A18 18 0 1 1 17 -155L3 -130Q0 -126 -3 -130Z')
   cast(pointer,gradient(-179,52,['#ffedf0','#ff595a','#d60439','#9c0015']),6)
   trim(pointer,'#6d2606',5);trim(pointer,'#fff294',3)
   glint(-6,-168,5);c.restore()
   // The contact shadow lands only on the wheel. Draw the full fingers
   // above the rim lights, with no circular cutout or moving clip boundary.
   c.save()
   c.beginPath();c.arc(0,0,175,0,tau);c.clip()
   c.shadowColor='#391400ed';c.shadowBlur=5;c.shadowOffsetY=6
   c.drawImage(pose.hands,...hostRect);c.restore()
   c.save();c.shadowColor='#083118d9';c.shadowBlur=3;c.shadowOffsetY=2
   c.drawImage(pose.hands,...hostRect);c.restore()
  }finally{c=saved}
 }
 function motion(now){
  if(!sheet.open||!run)return
  const t=(now-run.start)/1000
  renderWheel(t)
  if(t>=stop&&rolling){
   rolling=false;refresh();cta.focus()
   if(!document.hidden)audio('win',1.12)
  }
  if(t<stop+.61)raf=requestAnimationFrame(motion)
  else{
   run=null;renderWheel(-1)
   if(state.receipt!==null)celebrate()
  }
 }
 function celebrate(){
  const [kind,n]=prizes[state.receipt]
  treasure.open(kind,n,state[kind])
 }
 function spin(){
  if(!testSpins&&(!state.ticket||state.next>Date.now()||state.receipt!==null))return
  cancelAnimationFrame(raf);run=null
  const {index:i,offset}=drawPrize(),[kind,n]=prizes[i]
  // Award and deadline form one record. A close or reload restores the
  // same receipt, so a second tap cannot collect another prize.
  state.ticket=false;state.receipt=i;state.next=interval?Date.now()+interval:0;state[kind]+=n
  save()
  const from=angle%tau
  angle=from+tau*6-((from+i*sector)%tau)+offset
  if(reduced){renderWheel(-1);refresh();celebrate();audio('win',1.12);return}
  rolling=true;refresh()
  seenPin=hitAt=lastSound=-1
  run={from,to:angle,start:performance.now()}
  motion(run.start)
 }
 function act(){
  if(!sheet.open||rolling||watching)return
  treasure.close()
  unlock()
  const seen=state.receipt,hadTicket=state.ticket
  load()
  if(seen!==state.receipt||hadTicket!==state.ticket){refresh();return}
  if(testSpins){spin();return}
  if(state.receipt!==null){
   cancelAnimationFrame(raf);run=null;renderWheel(-1)
   state.receipt=null;save();refresh();return
  }
  if(state.next>Date.now()){refresh();return}
  if(state.ticket)spin()
  else watch()
 }
 hub.onclick=cta.onclick=act
 $('spinClose').onclick=close
 sheet.oncancel=e=>{e.preventDefault();close()}
 window.addEventListener('storage',e=>{
  if(e.key===key&&!rolling){load();refresh()}
 })
 // Daily gifts and their claim date are part of the same wallet write.
 // Loading an existing Spin balance never requires a migration or reset.
 function updateDaily(change){
  load()
  if(change(state)){save();wallet();return true}
  return false
 }
 return {open,updateDaily,get balances(){return state},get persistent(){return local},reload:load}
}

// Sunlit treasure. Only the presentation depends on the clock. The wallet
// already contains the selected prize when this scene starts.
// Orthographic treasure model. Coordinates are in the same space as Luma.
// The two shells turn together. Only the roof rotates around the rear hinge.
function makePondChest(){
 const scale=2,W=264*scale,H=252*scale
 const tile=document.createElement('canvas');tile.width=W;tile.height=H
 const g=tile.getContext('2d'),frame=g.createImageData(W,H)
 const rgba=new Uint32Array(frame.data.buffer),depth=new Float32Array(W*H)
 const faces=[],pos=[],materials=[]
 // A soft studio ceiling, two long side lights and warm light from the pond.
 // Sample these environments with the view-space surface normal.
 const gold=0,ruby=1,aqua=2,amber=3,velvet=4,lemon=5
 for(const stops of [
  [[189,78,11],[248,143,16],[255,197,45],[255,247,155]],
  [[184,15,43],[231,16,38],[255,55,33],[255,134,82]],
  [[0,81,165],[0,132,209],[2,204,243],[149,255,255]],
  [[179,76,18],[233,119,17],[255,176,26],[255,233,104]],
  [[10,121,131],[6,166,169],[58,219,206],[192,255,226]],
  [[236,148,11],[255,212,39],[255,241,103],[255,255,213]]
 ]){
  const map=new Uint32Array(128*128)
  const metal=materials.length===gold||materials.length===amber
  for(let j=0;j<128;j++)for(let i=0;i<128;i++){
   const x=(i-63.5)/63.5,y=(j-63.5)/63.5,z=sqrt(max(0,1-x*x-y*y))
   const key=clamp(.67*z-.45*x-.67*y)
   const bounce=clamp(.8*y+.3*x)
   const band=metal?.33*sin(10*y+1.8*x+.4)+.09*cos(14*x):.07*cos(7*y)
   const h=clamp(.085+.56*key+.36*bounce+band+.09*(1-z))*2.999
   const a=floor(h),f=h-a
   const gloss=clamp(.88*z-.29*x-.376*y)**65
   const strip=Math.exp(-((y+.31+x*.14)**2)*190)*clamp(.92+x*.23)
   const rim=clamp(1-z)**2
   const sparkle=gloss*169+strip*(metal?99:69)+rim*37+
      Math.exp(-((x-.72)**2)*220)*clamp(.58-y)*90
   const ch=n=>min(255,round(mix(stops[a][n],stops[a+1][n],f)+sparkle))
   map[j*128+i]=0xff000000|ch(2)<<16|ch(1)<<8|ch(0)
  }
  materials.push(map)
 }
 let lid=false
 function vertex(x,y,z,nx,ny,nz){
  const index=pos.length/7;pos.push(x,y,z,nx,ny,nz,lid?1:0);return index
 }
 function quad(a,b,d,e,m){faces.push(a,b,d,m,a,d,e,m)}
 // A rounded profile in the front plane, swept across a bevel. The roof
 // uses the same tool sideways, with a tall arch and a flat hinge edge.
 function solid(X,Y,Z,w,h,thick,r,b,m,arch=false){
  function v(x,y,z,a,b,d){
   return arch?vertex(X+z,Y+y,Z+x,d,b,a):vertex(X+x,Y+y,Z+z,a,b,d)
  }
  function ring(z,angle){
   const ids=[],inset=b*(1-cos(angle))
   for(let i=0;i<4;i++){
    const sx=i===0||i===3?1:-1,sy=i<2?1:-1
    const R=arch&&sy>0?b+.2:r
    const n=arch&&sy<0?12:5
    for(let k=0;k<=n;k++){
     const t=(i+k/n)*PI/2,u=cos(t),p=sin(t)
     ids.push(v(sx*(w/2-R)+u*(R-inset),sy*(h/2-R)+p*(R-inset),z,
       u*cos(angle),p*cos(angle),sin(angle)))
    }
   }
   return ids
  }
  let prev
  for(const sign of [-1,1]){
   for(let j=0;j<=4;j++){
    const t=sign*PI/8*(sign<0?4-j:j)
    const ids=ring(sign*(thick/2-b)+b*sin(t),t)
    if(prev)for(let i=0;i<ids.length;i++){
     const q=(i+1)%ids.length
     quad(prev[i],prev[q],ids[q],ids[i],m)
    }
    if(abs(t)>1.55){
     const mid=v(0,0,sign*thick/2,0,0,sign)
     for(let i=0;i<ids.length;i++)faces.push(mid,ids[i],ids[(i+1)%ids.length],m)
    }
    prev=ids
   }
  }
 }
 function badge(X,Y,Z,r,m,star=false){
  const n=star?10:12,levels=star?[[1,0,.9],[.74,3,.38],[.01,4,0]]:[[1,0,.95],[.91,r*.16,.74],[.69,r*.23,.48],[.01,r*.31,.01]]
  for(let i=0;i<n;i++){
   const t=i*tau/n-PI/2,q=t+tau/n
   for(let j=1;j<levels.length;j++){
    const a=(q+t)/2+(star?(i%2?-.76:.76):0)
    const k=levels[j-1][2]
    const point=(angle,index,lev)=>{
     const d=r*lev[0]*(star&&index%2?.53:1)
     return vertex(X+d*cos(angle),Y+d*sin(angle),Z+lev[1],cos(a)*k,sin(a)*k,sqrt(1-k*k))
    }
    quad(point(t,i,levels[j-1]),point(q,i+1,levels[j-1]),point(q,i+1,levels[j]),point(t,i,levels[j]),m)
   }
  }
 }
 // Broad, continuous enamel panels between solid gold corner guards.
 solid(0,32,0,177,62,96,13,8,ruby)
 solid(0,58,0,180,13,100,6,5,amber)
 solid(0,55,0,182,11,102,5,4,gold)
 for(const s of [-1,1]){
  solid(73*s,33,0,23,63,105,10,5,gold)
  solid(73*s,58,0,33,23,111,8,5,gold)
  solid(73*s,59,56,16,15,4,6,2,amber)
  badge(73*s,59,58,6.9,aqua)
  for(const z of [-40,40])solid(88*s,30,z,10,50,13,6,4,gold)
  solid(58*s,32,50,4,42,5,2,1.8,lemon)
 }
 solid(0,7,0,191,18,111,8,5,amber)
 solid(0,5,0,193,15,112,7,5,gold)
 solid(0,11,56,178,2.8,3,1.4,1,lemon)
 // The blue enamel star clasp mirrors the Airdrop chest on Home.
 solid(0,18,56,60,53,14,20,6,amber)
 solid(0,16,61,58,52,12,20,5,gold)
 badge(0,16,67,22.8,aqua)
 badge(0,16,74,17.7,lemon,true)
 lid=true
 solid(0,-33,0,98,63,174,47,5,ruby,true)
 for(const s of [-1,1]){
  solid(73*s,-35,0,109,68,26,52,5,gold,true)
  solid(56*s,-34,0,102,64,4,49,1.9,lemon,true)
  solid(86*s,-32,0,84,54,6,40,2.5,amber,true)
  solid(88*s,-31,0,74,46,6,35,2.5,ruby,true)
 }
 solid(0,-8,0,191,16,111,7,5,gold)
 solid(0,.6,0,172,3,95,1.5,1.3,velvet)
 solid(0,1.7,0,155,4,79,2,1.8,aqua)
 const data=new Float32Array(pos),index=new Uint32Array(faces),p=new Float32Array(pos.length)
 function triangle(a,b,d,table){
  const x=p[a],y=p[a+1],A=p[b]-x,B=p[b+1]-y,C=p[d]-x,E=p[d+1]-y
  const det=A*E-B*C
  if(abs(det)<.01)return
  const l=max(0,Math.ceil(x+min(0,A,C))),r=min(W-1,floor(x+max(0,A,C)))
  const top=max(0,Math.ceil(y+min(0,B,E))),bot=min(H-1,floor(y+max(0,B,E)))
  const du=E/det,dv=-B/det,z=p[a+2],za=p[b+2]-z,zb=p[d+2]-z
  for(let j=top;j<=bot;j++){
   let u=(l-x)*du-(j-y)*C/det,v=(l-x)*dv+(j-y)*A/det
   for(let i=l;i<=r;i++,u+=du,v+=dv){
    if(u<-.0001||v<-.0001||u+v>1.0001)continue
    const k=j*W+i,t=z+u*za+v*zb
    if(depth[k]>t)continue
    depth[k]=t
    const q=1-u-v
    const nx=q*p[a+3]+u*p[b+3]+v*p[d+3],ny=q*p[a+4]+u*p[b+4]+v*p[d+4]
    rgba[k]=table[((ny+64)|0)*128+((nx+64)|0)]
   }
  }
 }
 let cached=false
 function draw(yaw,open,hero){
  const co=cos(yaw),si=sin(yaw),pitch=.18-.074*open
  const cp=cos(pitch),sp=sin(pitch),ch=cos(open*1.88),sh=sin(open*1.88)
  if(!cached){
   depth.fill(-500);rgba.fill(0)
   for(let k=0;k<data.length;k+=7){
    const x=data[k],y=data[k+1],z=data[k+2],u=data[k+3],v=data[k+4],n=data[k+5],roof=data[k+6]
    const Y=roof?y*ch-(z+51)*sh:y,Z=roof?y*sh+(z+51)*ch-51:z
    const V=roof?v*ch-n*sh:v,N=roof?v*sh+n*ch:n
    const front=Z*co-x*si
    p[k]=(132+x*co+Z*si)*scale
    p[k+1]=(154+Y*cp+front*sp)*scale
    p[k+2]=front*cp-Y*sp
    p[k+3]=63.45*(u*co+N*si)
    p[k+4]=63.45*(V*cp+(N*co-u*si)*sp)
   }
   for(let k=0;k<index.length;k+=4)triangle(index[k]*7,index[k+1]*7,index[k+2]*7,materials[index[k+3]])
   // Narrow reflected amber just under the raised bands, with a soft
   // travelling light across the lacquer. Leave the surrounding pond clear.
   for(let y=10;y<H;y++)for(let x=9;x<W-9;x++){
    const k=y*W+x,z=depth[k]
    if(z< -450)continue
    const edge=min(1,max(0,depth[k-8*W]-z,depth[k-7]-z,depth[k+7]-z)*.095)
    const spec=.5+.5*cos((x+.35*y)*.028+4*yaw)
    const a=.90+.10*spec-.16*edge,b=4*k
    frame.data[b]*=a
    frame.data[b+1]*=a-.15*edge
    frame.data[b+2]*=a-.16*edge
    if(frame.data[b]>155&&frame.data[b+1]<87){
     const gleam=max(0,1-abs(y-365+x*.115)/13)
     frame.data[b+1]+=gleam*29
     frame.data[b+2]+=gleam*24
    }
   }
   g.putImageData(frame,0,0)
   cached=open===1&&yaw===0
  }
  c.drawImage(tile,-132,-154,264,252)
  if(open>.15){
   light(0,-50,83,'#ffed77',open*.28)
   c.save();c.beginPath()
   c.moveTo(-132,-154);c.lineTo(132,-154);c.lineTo(132,0);c.lineTo(28,0)
   c.quadraticCurveTo(22,-8,10,-8);c.lineTo(-10,-8);c.quadraticCurveTo(-22,-8,-28,0)
   c.lineTo(-132,0);c.closePath();c.clip()
   hero();c.restore()
  }
 }
 function reflection(y,size,t){
  // A shallow broken reflection follows the actual rendered silhouette.
  c.save();c.translate(0,y);c.scale(size,.29)
  for(let j=0;j<24;j++){
   c.globalAlpha=.24*(1-j/24)**2
   const offset=3.5*sin(j*2.83+t*4)
   c.drawImage(tile,0,(228-6*(j+1))*scale,W,6*scale,-132+offset,6*j,264,5)
  }
  c.restore()
 }
 return {draw,reflection,reset(){cached=false}}
}


function createSpinTreasure(sheet,coin,gem,again,weekly=null){
 const stage=$(weekly?'dailyReveal':'treasureStage'),canvas=$(weekly?'dailyScene':'treasureScene')
 const button=$(weekly?'dailyContinue':'treasureAction'),total=$(weekly?'dailyTotal':'treasureTotal')
 const ctx=canvas.getContext('2d')
 let kind,count,amount,start,raf,last,rig,done=false,nextNote=0,pausedAt=null
 const smooth=t=>{t=clamp(t);return t*t*(3-2*t)}
 const pop=t=>{t=clamp(t)-1;return 1+2.7*t*t*t+1.7*t*t}
 function poly(p,fill,edge,width=1){
  const path=new Path2D()
  path.moveTo(...p[0]);for(let j=1;j<p.length;j++)path.lineTo(...p[j])
  path.closePath();c.fillStyle=fill;c.fill(path);if(edge)trim(path,edge,width)
 }
 function oval(x,y,w,h,col){
  c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,0,0,tau);c.fill()
 }
 let chest
 function background(w,h,t,burst){
  c.clearRect(-w/2-1,-h/2-1,w+2,h+2)
  const r=max(w,h),wide=w/h>.94
  c.fillStyle=gradient(-h/2,h,['#1ca9a723','#7efae442','#05888036','#00423670'])
  c.fillRect(-w/2,-h/2,w,h)
  c.save();c.translate(wide?-w*.23:0,-32)
  const sun=c.createRadialGradient(0,0,10,0,0,325)
  sun.addColorStop(0,'#fffee7');sun.addColorStop(.36,'#ffe782de');sun.addColorStop(.74,'#ffdf5e44');sun.addColorStop(1,'#cafffd00')
  circle(0,0,325,sun)
  c.save();c.rotate(t*.105)
  const ray=c.createRadialGradient(0,0,14,0,0,330)
  ray.addColorStop(0,'#fffdec90');ray.addColorStop(.62,'#ffef8840');ray.addColorStop(1,'#fff5b800')
  for(let i=0;i<20;i++){
   c.rotate(PI/10)
   poly([[0,0],[-16,330],[10+8*(i%3),330]],ray)
  }
  c.restore()
  if(burst>0)light(0,-36,245,'#fff987',burst*.8)
  c.restore()
  for(let i=0;i<32;i++){
   const k=(i*.618+t*(.09+i%5*.014))%1,x=sin(i*17.3+t*.45)*w*.55,y=h*(.5-k)
   const a=sin(PI*k)
   if(i%3)oval(x,y,2*a,2*a,'#fffacd')
   else glint(x,y,a*(4+i%6))
  }
 }

 function render(t){
  const rect=stage.getBoundingClientRect()
  if(rect.width<1||rect.height<1)return
  const wide=rect.width/rect.height>(weekly ? .86 : .94)
  const u=wide?min(rect.width/650,rect.height/450):min(rect.width/390,rect.height/680)
  const w=rect.width/u,h=rect.height/u,dpr=min(2,devicePixelRatio||1,1760/max(rect.width,rect.height))
  const W=round(rect.width*dpr),H=round(rect.height*dpr)
  if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
  const saved=c
  try{
   c=ctx;c.setTransform(W/w,0,0,H/h,W/2,H/2);c.lineJoin=c.lineCap='round'
   const wind=smooth(t/1.04),opening=smooth((t-1.04)/.34),show=clamp((t-1.17)/.44)
   const burst=sin(PI*clamp((t-.99)/.67))
   background(w,h,t,burst)
   const left=wide?-w*.23:0,top=wide?96:79
   const leap=pop((t-1.13)/.43),idle=smooth((t-1.85)/.8)
   const bob=sin(t*3.5)*(3-idle)
   const y=mix(-34+sin(wind*PI)*8,top,opening)+bob
   const size=mix(.68,1.24,pop(t/.42))-.20*opening+.09*burst
   c.save();c.translate(left,0)
   c.save();c.translate(0,top+92);c.scale(1,.14)
   const soft=c.createRadialGradient(0,0,0,0,0,114)
   soft.addColorStop(0,'#008a8266');soft.addColorStop(1,'#00a98500')
   circle(0,0,114,soft);c.restore()
   for(let i=0;i<3;i++){
    const f=(t*.52+i/3)%1
    c.save();c.translate(0,top+88);c.scale(1,.12)
    c.globalAlpha=.72*(1-f);circle(0,0,65+f*124,'#fffbd1',3);c.restore()
   }
   if(opening){
    c.save();c.translate(0,y)
    c.globalAlpha=opening
    const beam=gradient(-335,365,['#fff8c300','#fff9c495','#ffffe8'])
    for(let i=-3;i<=3;i++){
     const x=70*i+22*sin(3*t+i)
     poly([[-45,0],[x-38,-333],[x+45,-333],[45,0]],beam)
    }
    c.restore()
   }
   c.save();c.translate(0,y);c.scale(size,size)
   c.rotate(.045*sin(PI*wind*3)*(1-opening))
   const yaw=(-.495-.15*cos(PI*wind*2)+.60*smooth((wind-.77)/.23))*(1-opening)
   chest.draw(yaw,opening,()=>{
    if(leap<=0)return
    rig??=createPondModel(1.5)
    const blink=sin(PI*clamp(((t-1.77)%3.82)/.16))
    const lift=sin(PI*clamp((t-1.19)/.56))
    const beat=(t-2.6)%5.2,cheer=idle*sin(PI*clamp(beat/1.48))**2
    const wave=cheer*sin(beat*12),breath=idle*sin(2.8*t)
    const image=rig.wheelPose({sway:3*breath,bob:-2*breath-3*cheer,turn:(.10-.044*idle)*sin(t*4)-.055*cheer,
     watch:.36*idle*sin(1.68*t),eyes:blink,smile:29+2*breath+4*cheer,
     wrists:[[-85,-7-38*lift+3*breath,-.28],[85+6*wave,-7-38*lift-29*cheer-3*breath,.28+.32*wave]],phase:0}).img
    const s=.91*leap
    c.drawImage(image,-112*s,-(119+54)*s,224*s,224*s)
   })
   const spark=sin(PI*clamp((t-.25)/.75))
   if(spark>0){
    glint(72*cos(yaw)+52*sin(yaw),-35,10*spark)
    glint(-12*cos(yaw)+76*sin(yaw),4,6*spark)
   }
   c.restore()
   chest.reflection(top+91,size,t)
   const prizeY=wide?-112:-147
   if(show>0){
    const py=mix(y-101,prizeY,pop(show))+bob+idle*3*sin(2.35*t)
    c.save();c.translate(0,py);c.rotate(.095*sin(3*t));c.scale(pop(show),pop(show))
    light(0,0,116,'#fff589',.86)
    c.save();c.scale(3.35,3.35)
    c.shadowBlur=10;c.shadowColor='#f5aa2d44';c.shadowOffsetY=3
    if(weekly){
     weekly.marble()
     c.save();c.translate(13,8);c.scale(.54,.54);gem(0,0);c.restore()
    }else if(kind==='coins'){
     c.save();c.scale(.76,.76);coin(-15,0);coin(15,0);c.restore()
     coin(0,1)
    }else gem(0,0)
    c.restore()
    glint(-31,-31,10+4*cos(t*6));glint(39,6,8)
    c.restore()
   }
   c.restore()
   if(t<1.25){
    light(left,y-4,166,'#fff788',.085*wind)
    for(let i=0;i<16;i++){
     const a=i*2.4+t*5,k=1-wind*.6
     glint(left+148*k*cos(a),y+102*k*sin(a),3+3*cos(3*a))
    }
   }
   if(t>1.12&&t<3){
    for(let i=0;i<78;i++){
     const f=(t-1.12-i%13*.026)/1.56
     if(f<0||f>1)continue
     const side=i%2?1:-1,vx=side*(60+90*sin(i*2.4)),vy=540+235*cos(i*3.3)
     const x=left+side*102+vx*f,z=top-vy*f+780*f*f
     c.save();c.translate(x,z);c.rotate(i+f*13)
     c.globalAlpha=1-f*f
     if(i%4===0)glint(0,0,7)
     else box(-3,-6,6,12,1,['#00f9d6','#ff5086','#fffe93','#ffffff','#80de23'][i%5])
     c.restore()
    }
   }
   if(show>0){
    const x=wide?w*.24:0
    const titleY=wide?-h*.235:-248,amountY=wide?-h*.025:-64
    c.save();c.translate(x,titleY);c.scale(pop(show),pop(show))
    label(weekly?'Day 7 treasure!':'You won!',0,4,weekly?42:51,pondColors.ink,pondColors.ink,8)
    label(weekly?'Day 7 treasure!':'You won!',0,0,weekly?42:51,pondColors.cream,pondColors.ink,8)
    c.restore()
    c.save();c.translate(x,amountY)
    const f=pop((t-1.4)/.3)
    if(f>.001){
     c.scale(f,f)
     label('+'+count+' '+(count===1?'gem':kind),0,2,wide?44:35,pondColors.cream,pondColors.ink,6)
    }
    c.restore()
   }
  }finally{c=saved}
 }
 // A short rising chime follows the lid release. Respect the preview's
 // mute and background handling, and keep notes in its existing registry.
 function chime(t){
  const sequence=[[.95,523],[1.17,659],[1.29,784],[1.43,1047],[1.63,1319]]
  while(nextNote<sequence.length&&t>=sequence[nextNote][0]){
   const [at,freq]=sequence[nextNote++]
   if(t-at>.13||!ac||!effectsAllowed()||reduced)continue
   const o=ac.createOscillator(),g=ac.createGain(),now=ac.currentTime
   o.frequency.value=freq
   g.gain.setValueAtTime(0,now);g.gain.linearRampToValueAtTime(.05,now+.015)
   g.gain.exponentialRampToValueAtTime(.0001,now+.42)
   o.connect(g).connect(ac.destination);notes.add(o);o.onended=()=>notes.delete(o);o.start();o.stop(now+.45)
  }
 }
 function ready(){
  done=true
  if(weekly){
   total.textContent=weekly()
   button.textContent='Continue'
   button.setAttribute('aria-label','10 gems and '+total.textContent+'. Continue')
   return
  }
  total.textContent='Balance  ·  '+amount.toLocaleString('en-US')+' '+(kind==='gems'&&amount===1?'gem':kind)
  button.textContent='Spin again'
  button.setAttribute('aria-label','You won '+count+' '+(count===1?'gem':kind)+'. Spin again')
 }
 // The reveal and its chime run once. Only the ambient motion continues
 // while the result is visible, including after a manual reveal.
 const settled=3.4
 function present(now){
  if(stage.hidden||document.hidden||pausedAt!==null||reduced)return
  const t=max(0,(now-start)/1000)
  if(t>=1.59&&!done)ready()
  if(t<2)chime(t)
  if(t-last>=.032){last=t;render(t)}
  raf=requestAnimationFrame(present)
 }
 function open(k,n,value){
  chest??=makePondChest();chest.reset();kind=k;count=n;amount=value;done=false;nextNote=0
  stage.hidden=false;start=performance.now();last=-1;pausedAt=document.hidden?start:null
  total.textContent='';button.textContent='Reveal now';button.removeAttribute('aria-label')
  if(reduced){ready();last=settled;render(last)}
  else present(start)
  button.focus({preventScroll:true})
 }
 function close(){cancelAnimationFrame(raf);stage.hidden=true;pausedAt=null}
 button.onclick=()=>{
  if(!done){
   ready();last=settled;start=(pausedAt??performance.now())-settled*1000
   render(last);return
  }
  again()
 }
 document.addEventListener('visibilitychange',()=>{
  if(stage.hidden||reduced)return
  if(document.hidden){
   pausedAt=performance.now();cancelAnimationFrame(raf)
  }else if(pausedAt!==null){
   start+=performance.now()-pausedAt;pausedAt=null
   raf=requestAnimationFrame(present)
  }
 })
 new ResizeObserver(()=>{if(!stage.hidden)render(max(0,last))}).observe(stage)
 return {open,close}
}

// Optional Daily Treasure uses local calendar days and the existing preview wallet.
// A date gap never removes an earned day. The weekly cycle and album are independent.
function createDailyTreasure(coin,gem,wallet,dragon){
 const sheet=$('pondDaily'),tab=document.querySelector('.pondLink[data-illustration="1"]')
 const grid=$('dailyCards'),book=$('dailyCollection'),msg=$('dailyMessage'),claim=$('dailyClaim')
 const toggle=$('dailyBook'),host=$('dailyHost'),fx=$('dailyFlight'),closeButton=$('dailyClose')
 const gifts=['100 coins','2 gems','1 Surge','250 coins','5 gems','Echo + Storm','10 gems']
 const names=['Sunburst','Dewdrop','Starberry','Moonbeam','Honeybee','Watermint']
 const tints=[['#fff475','#ff9820','#db3703'],['#93ffff','#00bfeb','#1744b5'],['#ffd3ee','#ff53af','#ad0762'],['#fee2ff','#ae70ff','#6437cc'],['#fffe80','#efd200','#d87504'],['#dbff90','#03dba6','#008775']]
 const milestones=[7,14,21,30],titles=['Jewel marble','Sun hat','Dart, the dragonfly','Royal Luma']
 const metal=['#fffcc4','#ffdb38','#f58c0a','#ffc427']
 let album=false,weekName='',chest,raf,last=-1,claimAt=-1,from=-1
 const weeklyGift=()=>weekName
 weeklyGift.marble=()=>orb(max(0,data().marble),-2,-1,16)
 const weekly=createSpinTreasure(sheet,coin,gem,()=>{weekly.close();refresh();claim.focus();startMotion()},weeklyGift)
 const defaults=()=>({days:0,last:0,bonus:[0,0,0],marble:-1,hat:false,friend:false,royal:false})
 const empty=defaults()
 const data=()=>wallet.balances.daily||empty
 function today(){
  const d=new Date(Date.now())
  return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()
 }
 const available=()=>today()>data().last
 const index=()=>max(0,data().days-(available()?0:1))%7
 const reserve=i=>data().bonus[i]
 function spend(i){
  return wallet.updateDaily(s=>{
   if(!s.daily?.bonus[i])return false
   s.daily.bonus[i]--;return true
  })
 }
 function badge(){
  const can=available()
  tab.classList.toggle('dailyReady',can)
  tab.setAttribute('aria-label',can?'Daily rewards, gift ready':'Daily rewards, claimed today')
 }
 function withCanvas(el,width,draw){
  const saved=c
  try{
   c=el.getContext('2d');c.save()
   const k=el.width/width
   c.setTransform(k,0,0,k,el.width/2,el.height/2)
   c.clearRect(-width/2,-el.height/(2*k),width,el.height/k)
   c.lineCap=c.lineJoin='round';draw()
  }finally{c.restore();c=saved}
 }
 function orb(i,x,y,r){
  c.save();c.translate(x,y);c.scale(r/22,r/22)
  const [a,b,d]=tints[i%names.length]
  const glass=c.createRadialGradient(-7,-10,0,0,1,22)
  glass.addColorStop(0,a);glass.addColorStop(.48,b);glass.addColorStop(.86,d);glass.addColorStop(1,b)
  circle(0,1,22.6,d);circle(0,0,22,glass)
  label('star',0,1,29,'#fff292','#e58013',1.4,'Material')
  trim(new Path2D('M-17 -6Q-14 -17 -4 -18'),'#fffff2',3)
  glint(10,12,5);c.restore()
 }
 function jewel(x,y,r){
  const m=data().marble
  if(m<0)return false
  orb(m,x,y,r);return true
 }
 function accessory(i,x,y,s,t){
  c.save();c.translate(x,y);c.scale(s,s);c.lineJoin='round'
  if(i===1){
   c.rotate(-.13)
   box(-18,-16,36,22,10,gradient(-16,22,metal))
   box(-18,-4,36,8,3,'#f74c49')
   box(-28,2,56,8,4,'#bd6114');box(-28,0,56,8,4,gradient(0,8,metal))
   circle(12,-2,4,'#fff287');circle(12,-2,3,'#0fe0c9')
  }else if(i===2)dragon(0,1,t,.06*sin(3*t))
  else if(i===3){
   const cape=new Path2D('M-16 -6Q-19 10 -28 20Q0 28 28 20Q18 9 16 -6Z')
   c.fillStyle=gradient(-5,30,['#ff9771','#ff233b','#bc0a30']);c.fill(cape);trim(cape,'#ffe266',3)
   const crown=new Path2D('M-18 -22L-7 -13L0 -27L8 -13L18 -22L14 0H-14Z')
   c.fillStyle=gradient(-26,26,metal);c.fill(crown);trim(crown,'#c16008',1.6)
   circle(0,-9,5,'#00ccec');glint(-2,-12,4);label('star',0,11,20,'#fff96e','#ba5307',1,'Material')
  }
  c.restore()
 }
 function dress(t){
  const d=data()
  if(!d.hat&&!d.friend&&!d.royal)return
  c.save();c.translate(97,186+2.37*sin(t*PI/2));c.rotate(.018*sin(t*PI/2))
  if(d.friend)accessory(2,66+5*sin(3*t),-87+7*cos(4*t),.83,t)
  if(d.hat)accessory(1,-1,-88,.84,t)
  if(d.royal){
   c.save();c.translate(0,-88);c.beginPath();c.rect(-30,-35,60,36);c.clip()
   accessory(3,0,0,.88,t);c.restore()
   const scarf=new Path2D('M-26 -30Q0 -19 26 -30L23 -21Q0 -9 -23 -21Z')
   c.fillStyle=gradient(-30,14,['#ff8080','#f00e39','#c00f43']);c.fill(scarf);trim(scarf,'#ffdd55',1.8)
   circle(0,-20,7,'#ffdf42');circle(0,-20,5,'#00bfe9');glint(2,-23,3)
  }
  c.restore()
 }
 // Day 3 and Day 6 share the live glass materials used by the shooter.
 // Keep the shell round. The fire, spectrum and lightning move independently.
 function dailySurge(r,t){
  // Contain the entire Surge pass, including the power atlas's outer glow.
  c.save()
  c.beginPath();c.arc(0,0,r,0,tau);c.clip()
  energy.draw(c,0,0,0,r,t)
  c.restore()
 }
 function powerGift(k,x,y,r,t){
  if(k===0){dailySurge(r,t*1.55);return}
  const beat=sin(t*2.8+k*2),charge=reduced?0:.27+.14*beat
  const cy=y+(reduced?0:1.25*beat)
  c.save();c.translate(x,cy)
  energy.draw(c,k,0,0,r,t*1.55+k*.68,charge)
  if(!reduced){
   c.save();c.scale(r/20,r/20)
   if(k===1){
    for(let j=0;j<3;j++){
     const angle=t*2.15-j*.27
     const u=cos(angle)*17,v=sin(angle)*13
     glint(u,v,3.7-j*.8)
    }
   }else{
    const f=(t*.76)%1,bolt=new Path2D()
    bolt.moveTo(2,-16);bolt.lineTo(-6,1);bolt.lineTo(3,-2);bolt.lineTo(-4,15)
    c.globalAlpha=.62*sin(PI*f)**8
    trim(bolt,'#a287ff',3.4);trim(bolt,'#faffff',1.65)
   }
   c.restore()
  }
  c.restore()
 }
 function gift(i,t=0){
  if(i===0||i===3){
   const n=i===0?2:4
   for(let j=0;j<n;j++){
    c.save();c.translate(-10,10-j*6);c.scale(1,.48);coin(0,0);c.restore()
   }
   coin(10,2)
  }else if(i===1||i===4){
   if(i===4){gem(-13,-4);gem(13,-4)}
   gem(0,i===4?6:0)
  }else if(i===2)powerGift(0,0,0,21,t)
  else if(i===5){powerGift(1,-15,-2.6,17.5,t);powerGift(2,15,2.6,17.5,t)}
  else{
   chest??=makePondChest()
   c.save();c.scale(.34,.34);chest.draw(-.42,0,()=>{});c.restore()
  }
 }
 // Bound calendar. Share Spin's lacquer, foliage, bulbs and jewel fittings.
 // Draw the stationary case on resize. Only Luma and the specular glint move.
 const panel=$('dailyPanel'),frame=$('dailyFrame')
 let horizontal=false,keeper
 const brass=['#fffbd9','#ffec61','#ffc318','#ef8605','#b6560b','#ffad0d','#fff277']
 function cabochon(x,y,r){
  circle(x,y+1,r+2,'#894409');circle(x,y,r+1.6,gradient(y-r,2*r,brass))
  const g=c.createRadialGradient(x-r*.3,y-r*.46,0,x,y,r)
  g.addColorStop(0,'#caffff');g.addColorStop(.26,'#1cedfa');g.addColorStop(.83,'#0073bf');g.addColorStop(1,'#00386d')
  circle(x,y,r,g);circle(x-r*.27,y-r*.43,r*.26,'#fff')
 }
 function drawFrame(){
  if(!sheet.open||!panel.clientWidth)return
  const W=400,H=400*panel.clientHeight/panel.clientWidth
  horizontal=sheet.clientWidth/sheet.clientHeight>.86
  frame.width=1000;frame.height=round(2.5*H)
  withCanvas(frame,W,()=>{
   c.translate(-200,-H/2)

   const x=horizontal?8:11,span=400-2*x,top=horizontal?59:148,b=horizontal?13:19
   const h=H-top-6
   for(const side of [-1,1]){
    c.save();c.translate(200,top);c.scale(side,1)
    if(side>0||horizontal){
     sprig(105,12,.13,.86);sprig(123,14,.61,1.02);sprig(138,17,1.03,.88)
    }
    if(!horizontal){
     sprig(157,h-3,1.62,.57);sprig(181,h-9,2.02,.24)
    }
    c.restore()
   }
   const rim=new Path2D();rim.roundRect(x,top,span,h,31)
   trim(rim,'#62200c',9);trim(rim,gradient(top,h,brass),7)
   c.save();c.clip(rim);c.fillStyle=pondColors.cherry;c.fill(rim)
   for(let j=0;j<21;j++){
    const u=j*b/21,p=new Path2D()
    p.roundRect(x+u,top+u,span-u*2,h-u*2,31-u*.74)
    trim(p,j%3?'#ffd2ed21':'#7a006423',.74)
   }
   trim(rim,gradient(top,h,['#ffe4fb','#ff59ce','#930776']),4)
   c.restore()
   const inset=new Path2D();inset.roundRect(x+b,top+b,span-2*b,h-2*b,15)
   trim(inset,'#5c1004',7);trim(inset,gradient(top,h,brass),5)
   c.fillStyle='#ffca44';c.fill(inset)
   function bulb(X,Y){
    const r=horizontal?3:4.3
    circle(X,Y,r+1.7,'#702106');circle(X,Y,r+1,gradient(Y-r,r*2,brass))
    circle(X,Y,r*.85,'#fffef1');light(X,Y,2*r,'#ffec65',.43)
   }
   for(const side of [-1,1]){
    const X=200+side*(200-x-b/2)
    for(let j=0;j<9;j++){
     const Y=top+38+j*(h-76)/8
     if(j%4===0)cabochon(X,Y,horizontal?3.7:5.7)
     else bulb(X,Y)
    }
    for(const offset of [96,140]){
     const u=200+side*offset
     circle(u,top+9,8,'#5b1405')
     line(u,top-13,u,top+8,12,'#a24c08')
     line(u,top-13,u,top+7,10,gradient(top-17,29,brass))
     line(u-2,top-13,u-2,top+2,1.6,'#fffdc0')
    }
   }
   for(let j=-5;j<=5;j++)bulb(200+j*29,top+h-b*.5)
   if(!horizontal){
    for(const side of [-1,1]){
     c.save();c.translate(200+side*172,top+h-5);c.scale(.7,.7)
     lotus(0,0,.92);c.restore()
    }
   }
  })
  drawTitle(0)
 }
 function drawTitle(t){
  const jump=claimAt<0?0:sin(PI*clamp((performance.now()-claimAt)/690))**2
  const h=horizontal?92:188,y=horizontal?40:113,k=horizontal?.45:.88
  if(host.height!==round(h*2.5))host.height=round(h*2.5)
  keeper??=createPondModel(1.5)
  withCanvas(host,400,()=>{
   c.translate(horizontal?-133:0,y-h/2);c.scale(k,k)
   const wave=sin(PI*clamp((t%5.6-.35)/1.3))**2
   const blink=sin(PI*clamp((t%3.85-2.87)/.16))
   const pose=keeper.wheelPose({sway:1.8*sin(2*t),bob:2*sin(2*t)-11*jump,turn:.075*sin(1.9*t),watch:.46*sin(t*1.4),eyes:blink,smile:25+7*jump,
    wrists:[[-72-7*wave*sin(11*t),47-62*wave-28*jump,-.19+.44*wave*sin(t*11)],[72,47-28*jump,.19]],phase:0})
   c.save();c.beginPath();c.rect(-115,-119,230,119+(horizontal?19:35)/k);c.clip()
   c.drawImage(pose.img,-112,-119,224,224);c.restore()
   c.drawImage(pose.hands,-112,-119,224,224)
  })
 }
 new ResizeObserver(drawFrame).observe(panel)
 function showCollection(){
  const d=data(),n=min(names.length,floor(d.days/7))
  book.replaceChildren()
  for(let i=0;i<4;i++){
   const row=document.createElement('button'),unlocked=d.days>=milestones[i]
   const equipped=[d.marble>=0,d.hat,d.friend,d.royal][i]
   const selected=i===0&&equipped?d.marble:0
   const name=i===0&&unlocked?names[selected]+' marble':titles[i]
   row.innerHTML='<canvas width="180" height="150"></canvas><div><strong>'+name+'</strong><small>'+(unlocked?(i===0?n+' collected':'Unlocked'):'Day '+milestones[i])+'</small></div><b>'+(unlocked?(equipped?(i===0&&selected+1<n?'Next':'Remove'):'Use'):milestones[i]-d.days+' left')+'</b>'
   row.disabled=!unlocked
   row.onclick=()=>{
    wallet.updateDaily(s=>{
     const v=s.daily
     if(!v||v.days<milestones[i])return false
     if(i===0)v.marble=v.marble+1<n?v.marble+1:-1
     if(i===1){v.hat=!v.hat;v.royal=false}
     if(i===2)v.friend=!v.friend
     if(i===3){v.royal=!v.royal;v.hat=false}
     return true
    })
    showCollection();book.children[i].focus()
   }
   book.append(row)
   withCanvas(row.firstChild,76,()=>i===0?orb(selected,0,0,23):accessory(i,0,3,1,0))
  }
 }
 function refresh(){
  const d=data(),i=index(),can=available()
  badge()
  $('dailyTitle').setAttribute('aria-label',album?'My collection':'Daily rewards')
  $('dailyTitle').firstElementChild.textContent=album?'Collection':'Daily Rewards'
  grid.hidden=album;book.hidden=!album
  const n=i+(can?0:1)
  $('weekCount').textContent=n+'/7'
  $('dailyWeek').setAttribute('aria-label',n+' of 7 gifts collected this week')
  drawFrame()
  if(album)showCollection()
  else{
   grid.replaceChildren()
   for(let k=0;k<7;k++){
    const card=document.createElement('div'),got=k<i||k===i&&!can,next=!can&&k===i+1,hot=k===i&&can,grand=k===6
    card.className='dailyCard'+(hot?' today':got?' collected':next?' next':'')
    if(grand)card.id='dailyJackpot'
    const state=hot?'Today':got?'Claimed':next?'Tomorrow':grand?'Big reward!':'Locked'
    const value=grand?'10 gems + marble':gifts[k]
    const day=hot?'Today':next?'Tomorrow':'Day '+(k+1)
    const mark=got?'<i class="icon" aria-hidden="true">&#xf636;</i>':''
    card.innerHTML='<span>'+day+'</span><canvas aria-hidden="true" width="360" height="246"></canvas><b>'+value+'</b>'+mark
    card.setAttribute('role','img')
    card.setAttribute('aria-label','Day '+(k+1)+', '+value+', '+state)
    grid.append(card)
    withCanvas(card.querySelector('canvas'),grand?87:70,()=>gift(k))
   }
  }
  const tomorrow=(i+1)%7
  msg.textContent=album?d.days+(d.days===1?' day collected':' days collected'):can?'A free gift every day!':'Tomorrow  \u00b7  '+(tomorrow===6?'10 gems + marble':gifts[tomorrow])
  if(!wallet.persistent)msg.textContent='Session only'
  claim.hidden=album;claim.textContent=can?'Claim':'Done'
  claim.setAttribute('aria-label',can?'Claim '+(i===6?'10 gems and a marble':gifts[i]):'Done')
  toggle.textContent=album?'Back to gifts':'My collection  ·  '+min(30,d.days)+'/30'
  startMotion()
 }
 // Project the rim of the spinning coin and the facets of the cut gem.
 function toss(k,angle){
  const co=cos(angle),si=sin(angle)
  if(k===0||k===3){
   for(let j=-5;j<=5;j++){
    c.save();c.translate(j*.55*si,0);c.scale(max(.02,abs(co)),1)
    circle(0,0,17,gradient(-17,34,['#ffef72','#ffb105','#a14a00','#ffdb38']))
    if(j===5)coin(0,0)
    c.restore()
   }
  }else if(k===1||k===4){
   const facets=[]
   function vertex(j,r,y){
    const a=angle+j*PI/4
    return [r*sin(a),y+r*cos(a)*.15,r*cos(a)]
   }
   for(let j=0;j<8;j++){
    const A=vertex(j,18,-3),B=vertex(j+1,18,-3)
    const C=vertex(j+1,11,-12),D=vertex(j,11,-12)
    if(A[2]+B[2]<0)continue
    const shine=cos(angle+j*PI/4+1)
    facets.push([[A,B,[0,16]],'hsl(330,99%,'+(52+shine*18)+'%)'],
     [[A,B,C,D],'hsl(329,100%,'+(72+shine*14)+'%)'])
   }
   for(const [pts,col] of facets){
    const side=new Path2D()
    for(const [x,y] of pts)side.lineTo(x,y)
    side.closePath();c.fillStyle=col;c.fill(side);trim(side,'#ffd4ec',.8)
   }
   glint(-8,-9,3+2*co)
  }else if(k===2)dailySurge(19,angle)
  else{
   for(const side of (si>0?[-1,1]:[1,-1]))
    energy.draw(c,side===1?1:2,side*12*co,-3*side*si,14+3*si*side,angle)
  }
 }
 function flight(t){
  const box=sheet.getBoundingClientRect(),a=grid.children[from]?.getBoundingClientRect()
  if(!a)return
  const dest=$(horizontal?'dailyMessage':'dailyWeek').getBoundingClientRect()
  const w=round(box.width*2),h=round(box.height*2)
  if(fx.width!==w||fx.height!==h){fx.width=w;fx.height=h}
  withCanvas(fx,box.width,()=>{
   c.translate(-box.left-box.width/2,-box.top-box.height/2)
   const sx=a.left+a.width/2,sy=a.top+a.height/2
   const tx=dest.left+dest.width/2,ty=dest.top+dest.height/2
   if(t<.6){
    const p=t/.6,turn=p*PI*2,w=76+42*sin(p*PI)
    c.save();c.translate(sx,sy-6-53*sin(p*PI*.66));c.rotate(-.15*sin(turn))
    c.globalAlpha=clamp((1-p)*4)
    light(0,0,67,'#ffd84a',.68)
    c.scale(w/66,w/66);toss(from,turn);c.restore()
   }
   for(let j=0;j<22;j++){
    const k=clamp(t/.76),r=74*k
    const x=sx+cos(j*2.4)*r,y=sy+sin(j*2.4)*r+42*k*k-30*k
    if(j%3)glint(x,y,6*sin(k*PI))
    else{circle(x,y,5*sin(k*PI),'#66edff');circle(x-1,y-1,2*sin(k*PI),'white')}
   }
   for(let j=0;j<7;j++){
    const k=clamp((t-.29-.045*j)/.71)
    if(k<=0||k>=1)continue
    const p=k*k*(3-2*k),arc=sin(p*PI)
    const x=mix(sx,tx,p)+arc*((j-3)*9+(sx<box.left+box.width/2?-36:36)),y=mix(sy,ty,p)-42*arc
    c.save();c.translate(x,y);c.scale(.68+.42*arc,.68+.42*arc)
    if(from===0||from===3)coin(0,0)
    else if(from===1||from===4)gem(0,0)
    else if(from===2)dailySurge(16,t)
    else energy.draw(c,1+j%2,0,0,16,t)
    c.restore()
   }
  })
 }
 function move(now){
  if(!sheet.open||document.hidden||!$('dailyReveal').hidden||reduced)return
  if(now-last>=30){
   const seconds=now/1000
   last=now;drawTitle(seconds)
   if(!album){
    for(const k of [2,5]){
     const tile=grid.children[k].querySelector('canvas')
     withCanvas(tile,70,()=>gift(k,seconds))
    }
   }
   if(claimAt>=0){
    const t=(now-claimAt)/1000
    if(t<1.3)flight(t)
    else{claimAt=-1;fx.width=1;claim.disabled=toggle.disabled=false}
   }
  }
  raf=requestAnimationFrame(move)
 }
 function startMotion(){
  cancelAnimationFrame(raf);last=-100
  if(!reduced)raf=requestAnimationFrame(move)
 }
 function grant(){
  const stamp=today(),i=index()
  if(!available()||album)return
  const ok=wallet.updateDaily(s=>{
   const d=s.daily??=defaults()
   if(d.last>=stamp||d.days%7!==i)return false
   d.last=stamp;d.days++
   if(i===0||i===3)s.coins+=i===0?100:250
   if(i===1||i===4||i===6)s.gems+=i===1?2:i===4?5:10
   if(i===2)d.bonus[0]++
   if(i===5){d.bonus[1]++;d.bonus[2]++}
   if(i===6)d.marble=(d.days/7-1)%names.length
   if(d.days===14)d.hat=true
   if(d.days===21)d.friend=true
   if(d.days===30){d.royal=true;d.hat=false}
   return true
  })
  refresh()
  if(!ok)return
  const d=data()
  if(i===2)msg.textContent='Surge added  ·  Tomorrow 250 coins'
  if(i===5)msg.textContent='Tomorrow  ·  10 gems + marble'
  if(d.days===30)msg.textContent='Royal Luma unlocked!'
  if(i===6){
   weekName=names[d.marble]+' marble'+(d.days===14?' + Sun hat':d.days===21?' + Dart':'')
   cancelAnimationFrame(raf);weekly.open('gems',10,wallet.balances.gems)
  }else if(!reduced){
   from=i;claimAt=performance.now();claim.disabled=toggle.disabled=true;startMotion()
  }
  audio('win',1.1)
  $('live').textContent='Collected '+gifts[i]+(i===6?' and '+weekName:'')
 }
 function fit(){
  const r=$('pondHome').getBoundingClientRect()
  sheet.style.setProperty('--daily-inset',(innerWidth-r.right+8)+'px')
  sheet.style.setProperty('--daily-top',(r.top+8)+'px')
  Object.assign(sheet.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'})
 }
 function open(){
  if(sheet.open)return
  wallet.reload();album=false;fit();sheet.showModal();refresh();claim.focus();startMotion()
 }
 function close(){
  cancelAnimationFrame(raf);weekly.close();fx.width=1;claimAt=-1
  claim.disabled=toggle.disabled=false;sheet.close()
 }
 claim.onclick=()=>{
  if(!available()){close();return}
  unlock();grant()
 }
 toggle.onclick=()=>{album=!album;refresh()}
 closeButton.onclick=close
 sheet.oncancel=e=>{e.preventDefault();close()}
 new ResizeObserver(()=>{if(sheet.open)fit()}).observe($('pondHome'))
 window.addEventListener('resize',()=>{if(sheet.open)fit()})
 function update(){
  wallet.reload();badge()
  if(sheet.open&&$('dailyReveal').hidden&&claimAt<0)refresh()
 }
 window.addEventListener('storage',e=>{if(e.key==='luma.pond.preview.spin.v1')update()})
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden){cancelAnimationFrame(raf);return}
  update();if(sheet.open&&$('dailyReveal').hidden)startMotion()
 })
 function midnight(){
  const d=new Date(Date.now());d.setHours(24,0,0,30)
  setTimeout(()=>{update();midnight()},max(100,d.getTime()-Date.now()))
 }
 badge();midnight()
 return {open,dress,jewel,reserve,spend}
}




// This is an offer preview. Plan selection never touches the wallet or saved game.
function createQuietPond(coin){
 const sheet=$('quietPond'),home=$('pondHome')
 const plans=[...$('quietPlans').children],note=$('quietNote').querySelector('span')
 const gifts=[...$('quietGift').querySelectorAll('canvas')].map(el=>el.getContext('2d'))
 let frame,last
 function fit(){
  const r=home.getBoundingClientRect()
  Object.assign(sheet.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'})
 }
 function choose(index){
  plans.forEach((button,i)=>button.setAttribute('aria-pressed',i===index))
  note.textContent=index===0?'$1.99 per month. Renews until canceled.':
   index===1?'$12.99 once. Yours forever.':'Monthly plans renew until canceled.'
 }
 function paintGifts(now){
  if(!sheet.open||document.hidden)return
  if(now-last>=48){
   last=now
   for(let k=0;k<3;k++){
    const g=gifts[k+1]
    g.clearRect(0,0,192,144)
    energy.draw(g,k,96,72,61,now/1000+k*.72)
   }
  }
  if(!reduced)frame=requestAnimationFrame(paintGifts)
 }
 function start(){
  cancelAnimationFrame(frame)
  last=-Infinity
  paintGifts(performance.now())
 }
 function open(){
  if(sheet.open)return
  fit();choose(-1);sheet.showModal();sheet.scrollTop=0
  const saved=c
  try{
   c=gifts[0];c.clearRect(0,0,192,144)
   c.save();c.translate(96,74);c.scale(2.66,2.66)
   coin(-14,6);coin(14,6);coin(0,-7);c.restore()
  }finally{c=saved}
  start()
 }
 plans.forEach((button,i)=>button.onclick=()=>choose(i))
 $('quietClose').onclick=$('quietLater').onclick=()=>sheet.close()
 sheet.onclose=()=>{
  if(sheet.open)return
  cancelAnimationFrame(frame)
  pondMap.animate(0,true)
 }
 new ResizeObserver(()=>{if(sheet.open)fit()}).observe(home)
 window.addEventListener('resize',()=>{if(sheet.open)fit()})
 document.addEventListener('visibilitychange',()=>{if(sheet.open)start()})
 return open
}

// A cosmetic fitting room. The offer has no billing or wallet write path.
function createAirdrop(coin,gem,heart){
 const sheet=$('specialDrop'),scene=$('specialScene'),context=scene.getContext('2d')
 const preview=$('specialPreview'),tryOn=$('specialTry'),note=$('specialNote')
 const gold=['#fffbcf','#ffeb4d','#ffae09','#e27409','#ffb217','#fff59f']
 const red=['#ff99de','#ed2b91',pondColors.cherry,'#8f104e','#c81054','#ff5584']
 let mode,actor,start,last,raf,equipped=false,hiddenAt,played
 const smooth=u=>{u=clamp(u);return u*u*(3-2*u)}
 const pack='Premium Golden Luma costume and five gold-rimmed marble styles, 2,000 coins, 20 gems, one health refill and three each of Surge, Echo and Storm.'
 function fit(){
  const r=$('pondHome').getBoundingClientRect()
  Object.assign(sheet.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'})
 }
 function jewel(i,x,y,r,pose){
  circle(x,y+1,r+1,'#713000')
  circle(x,y,r,lacquer(x-r,y-r,1.5*r,1.5*r,brass))
  circle(x,y,r*.88,'#933309')
  sphere.draw(i,x,y,r*.84,pose)
  trim(new Path2D('M'+(x-r*.86)+' '+(y-r*.26)+' Q'+(x-r*.67)+' '+(y-r*.85)+' '+(x-r*.15)+' '+(y-r*.91)),'#fffac9',r*.09)
 }
 function mount(path,tone,y,h){
  const shape=new Path2D(path)
  trim(shape,'#632107',15);trim(shape,gradient(y,h,gold),12)
  trim(shape,'#8b3a09',3)
  c.fillStyle=gradient(y,h,tone);c.fill(shape)
 }
 function hero(t,y,celebrate){
  actor??=createPondModel(1.5,true)
  const u=celebrate?t%4.7:4.33+.63*sin(t*1.69-.55)
  const img=actor.draw(u,2)
  c.save();c.translate(0,y);c.scale(1.07,1.07)
  c.drawImage(img,-112,-119,224,224);c.restore()
 }
 function pile(t,lift){
  for(const side of [-1,1]){
   for(let j=0;j<8;j++){
    c.save()
    c.translate(side*(44+j*17),249+39*(1-smooth(lift*3))-abs(sin(j*1.2))*29*lift)
    c.rotate(.41*sin(j*5+t*.7));c.scale(1.28,1.28)
    if((j+(side+1)/2)%3===1)gem(0,0);else coin(0,0)
    c.restore()
   }
   c.save();c.translate(side*116,220+64*(1-smooth(lift*2.4))-lift*(74+6*sin(t*2+side)))
   c.rotate(side*.22+.09*sin(2*t));c.scale(1.45,1.45)
   if(side===1)gem(0,0);else coin(0,0)
   c.restore()
  }
  for(let i=-2;i<=2;i++){
   const f=smooth(lift*2-abs(i)*.39)
   const x=i*39,y=263+10*(1-f)-f*(42+abs(i)*7)+2*sin(i+t*2)
   jewel([3,4,1,2,0][i+2],x,y,22,sphere.free(-.42,t*1.2+i))
  }
 }
 // Pre-light the static trunk once. A rounded brass profile reflects the
 // bright ceiling, a dark horizon and the warm red case beneath it.
 let caseTile
 const brass=['#7c2603','#ffaf19','#fff8ab','#fffef0','#ffda58','#ffac15','#e77c04','#a13f04','#fc8f04','#ffed74','#8d3204']
 function fittingGem(x,y,r){
  const rim=c.createLinearGradient(x-r,y-r,x+r,y+r)
  brass.forEach((v,i)=>rim.addColorStop(i/10,v))
  circle(x,y+1,r+2,'#511600');circle(x,y,r+1,rim)
  circle(x,y,r*.83,'#753101');dew(x,y,r*.76)
  trim(new Path2D('M'+(x-r*.63)+' '+(y-r*.25)+'q1 -4 6 -5'),'#fff',1.2)
 }
 function rail(x,y,w,h){
  box(x,y+2,w,h,6,'#661d02')
  box(x,y,w,h,6,gradient(y,h,brass))
  box(x,y,w,h,6,lacquer(x,0,w,0,['#6a1705a8','#fffa9e44','#fff9be02','#8b240738','#fff6ab20','#fffa9e42','#6a1705ab']))
  line(x+8,y+h*.27,x+w*.52,y+h*.27,1.1,'#fffcd7da')
 }
 function woodwork(){
  if(caseTile)return caseTile
  const saved=c
  caseTile=document.createElement('canvas');caseTile.width=800;caseTile.height=535
  c=caseTile.getContext('2d');c.setTransform(2,0,0,2,400,-466)
  c.lineJoin='round'
  try{
   const body=new Path2D('M-183 250H183L165 450Q164 474 141 474H-141Q-164 474 -165 450Z')
   trim(body,'#501206',9);trim(body,gradient(250,224,brass),6)
   c.save();c.clip(body)
   box(-186,248,372,232,0,lacquer(-183,0,366,0,['#541000','#ce3a0c','#952405','#cc3910','#ad280b','#792007','#b6320b','#5d0e01']))
   // Flowing cherry grain with a broad satin reflection, kept low contrast
   // under the reward text. No dirt overlays or exposed fasteners.
   for(let i=0;i<265;i++){
    const y=253+i*.81,stroke=new Path2D()
    for(let x=-187;x<=192;x+=5){
     const v=y+sin(.029*x+.085*y)*1.1+sin(.01*x-.036*y)*2.1+.36*sin(.07*x+.29*y)
     stroke.lineTo(x,v)
    }
    trim(stroke,i%3===0?'#41060027':'#ffac6319',.65+.3*sin(i*1.4))
   }
   box(-184,250,368,220,0,gradient(255,214,['#2e0504da','#ff9f5033','#f33b0a00','#460c0524','#5b060420','#2e05047a']))
   for(const y of [328,387]){
    line(-165,y,165,y,2.3,'#4e0f047d')
    line(-165,y+1.6,165,y+1.6,1.2,'#ffae5980')
   }
   for(const side of [-1,1]){
    c.save();c.scale(side,1)
    c.translate(151,251);c.rotate(.083)
    box(-30,0,70,222,0,lacquer(-30,0,70,0,['#52060000','#300200a8','#3a0802','#601001','#7a1501','#21020000']))
    box(-17,0,34,220,5,'#661502')
    box(-16,0,32,220,5,lacquer(-16,0,32,0,brass))
    box(-13,0,26,220,3,lacquer(-13,0,26,0,['#9c3505','#ffb818','#fff398','#ffda40','#ffbc1a','#f18e04','#aa4200']))
    box(-13,0,26,219,3,gradient(254,213,['#742502d9','#ffda5220','#cf5e0095','#fff39e38','#fffeeacc','#fff79638','#812305aa','#72170133','#ffed7e60','#721a07c8']))
    box(-22,0,2.8,211,0,lacquer(-22,0,2.8,0,['#6d2101','#fff598','#fa8c05']))
    box(24,0,7,211,0,lacquer(24,0,7,0,brass))
    c.restore()
   }
   c.restore()
   rail(-166,452,332,23)
   for(const side of [-1,1]){
    c.save();c.scale(side,1)
    box(111,464,48,21,9,'#6b2300')
    box(112,464,46,19,9,lacquer(112,0,46,0,brass))
    const foot=new Path2D('M96 475L98 454Q119 452 123 423Q124 408 141 405L169 405L166 448Q165 474 145 475Z')
    trim(foot,'#641a03',6);trim(foot,'#ffed81',3)
    c.fillStyle=lacquer(102,406,64,27,brass);c.fill(foot)
    c.save();c.clip(foot)
    box(90,405,83,72,0,gradient(405,70,['#fff9b6de','#fffdea14','#d55c0166','#872b019e','#fda60010','#fff79895']))
    c.restore()
    trim(new Path2D('M104 458Q124 453 128 421'),'#fffedd',1.8)
    fittingGem(144,433,14);c.restore()
   }
   rail(-192,239,384,24)
   for(const side of [-1,1]){
    const x=side*151
    box(x-24,238,48,28,6,'#722601')
    box(x-23,236,46,28,5,lacquer(x-23,0,46,0,brass))
    box(x-22,237,44,26,4,gradient(237,26,['#fff9acbd','#fffdef24','#ff880030','#932a037c']))
    box(x-21,241,42,2,1,'#ffffcc')
   }
   return caseTile
  }finally{c=saved}
 }
 function front(t,lift){
  c.drawImage(woodwork(),-200,233,400,267.5)
  const glow=smooth((t-.74)/.38)
  if(glow){
   c.save();c.globalAlpha=(.66+.12*sin(t*2.6))*glow
   box(-186,239,372,10,4,gradient(239,10,['#ff34a7','#ffe2ed','#ffb9ba33','#ff149100']))
   for(const x of [-147,147])light(x,248,35,'#ff429b',.22)
   light(137*sin(t*tau/5.6),243,29,'#ff74c6',.28)
   c.restore()
  }
  const sweep=(t%5)/5
  if(!reduced&&sweep<.38)glint(-175+350*sweep/.38,246,7*sin(PI*sweep/.38))
  label('Golden Luma',0,285,33,'#77200b','#551103',5)

  label('Golden Luma',0,282,33,gradient(265,30,['#fffce6','#ffeb41','#ffb500']),'#671002',5)
  label('Premium costume + 5 marbles',0,310,17,'#fff9e6','#731905',3)
  line(-118,328,118,328,1.4,'#ffcd687f')
  if(lift<1){
   c.save();c.globalAlpha=1-smooth(lift*3.6)
   for(let j=0;j<12;j++){
    c.save();c.translate(0,386);c.rotate(j*PI/6)
    c.fillStyle=gradient(-56,56,['#ffa92c05','#f8942c99'])
    c.fill(new Path2D('M0 0L-11 -56H11Z'));c.restore()
   }
   circle(0,386,39,'#641204');circle(0,385,38,gradient(347,76,gold))
   circle(0,385,32,gradient(353,64,['#841504','#e3580a']))
   c.drawImage(medal,-28,357,56,56);c.restore()
  }
  const names=['2,000','20','1 refill','3 Surge','3 Echo','3 Storm']
  for(let i=0;i<6;i++){
   const p=smooth((lift-.23)*2.3-i*.145)
   if(!p)continue
   c.save();c.globalAlpha=p
   c.translate((i%3-1)*83,352+floor(i/3)*59+11*(1-p))
   if(i===0)coin(0,0)
   if(i===1)gem(0,0)
   if(i===2){c.save();c.translate(-24,-24);heart();c.restore()}
   if(i>2){
    c.save();c.beginPath();c.arc(0,0,18,0,tau);c.clip();energy.draw(c,i-3,0,0,18,t);c.restore()
   }
   label(names[i],0,25,17,'#ffffef','#711102',3)
   c.restore()
  }
 }
 function sparkle(t){
  for(let i=0;i<16;i++){
   const u=(t*.42+i*.618)%1
   glint((i%2?1:-1)*(85+86*abs(sin(14*i))),238-u*190,(3+i%6)*sin(PI*u)**2)
  }
 }
 // The lid is a rigid barrel vault. Local d runs from the two back hinges
 // to the front lip. h measures height above the plane of the velvet lining.
 // Camera depth changes with the lid angle, so the lip follows a circular arc.
 const pitch=.205,depth=178,hinge=198,focus=1180
 function shell(theta){
  const a=theta-pitch,co=cos(a),si=sin(a)
  function point(x,d,h=0){
   const k=focus/(focus-d*co+h*si)
   return [x*k,hinge-(d*si+h*co)*k]
  }
  function shape(pts,fill,rim,width){
   const p=new Path2D()
   for(const v of pts)p.lineTo(...v)
   p.closePath();c.fillStyle=fill;c.fill(p)
   if(rim)trim(p,rim,width)
   return p
  }
  // Render narrow curved staves with a sky highlight that rolls across
  // the vault. The gold straps and wood share the very same cross-section.
  const row=(x,u)=>point(x,depth*.5*(1-cos(u)),13+89*sin(u))
  const n=72,finish=row(0,PI)
  let j=0
  while(j<n&&row(0,j*PI/n)[1]>row(0,(j+1)*PI/n)[1])j++
  const top=row(0,j*PI/n)[1],bottom=finish[1]
  if(bottom>top+.01){
   const mat=gradient(top,bottom-top,['#ffba71','#ff6624','#e1320d','#a0220a','#771109','#c1360f'])
   const metal=gradient(top,bottom-top,['#fffacf','#ffd642','#fff5a2','#ffbf17','#dd7604','#ffb70d','#a04202','#f99802','#ffe363'])
   const straps=[[-159,159,mat],[-159,-151,metal],[151,159,metal],[-141,-117,metal],[117,141,metal],[-112,-109,metal],[109,112,metal]]
   for(const [l,r,paint] of straps){
    const vertices=[]
    for(let i=j;i<=n;i++)vertices.push(row(l,i*PI/n))
    for(let i=n;i>=j;i--)vertices.push(row(r,i*PI/n))
    const strip=shape(vertices,paint,'#762306',1.4)
    c.save();c.clip(strip)
    if(paint===metal){
     for(let i=j;i<n;i++){
      const a=row(l,i*PI/n),b=row(r,i*PI/n),end=row(l,(i+1)*PI/n)
      const colors=['#7021019e','#ffffdcde','#fffef744','#ffa90820','#87300086','#ac4605bf','#fffad2de']
      box(a[0]-1,a[1],b[0]-a[0]+2,end[1]-a[1]+.6,0,lacquer(a[0],0,b[0]-a[0],0,colors))
     }
    }else{
     box(-190,top,380,bottom-top,0,lacquer(-190,0,380,0,['#3a0805a8','#ff7c2551','#ffebad30','#95110540','#75060188']))
    }
    c.restore()
   }
   for(let i=j+1;i<n;i++){
    const u=i*PI/n
    const [x,y]=row(108,u)
    line(-x,y,x,y,i%12===0?1.35:.66,i%12===0?'#6a12066e':'#ffb26733')
   }
   const y=top+.24*(bottom-top)
   line(-136,y,136,y,1.6,'#ffedbb77')
   // A domed enamel clasp is mounted on the front of the barrel.
   const [x,b]=row(0,PI-.34),k=clamp(cos(a+.34))
   if(k>.03){
    c.save();c.beginPath();c.rect(-42,top,84,bottom-top);c.clip();c.translate(x,b);c.scale(1,k)
    circle(0,2,34,'#702206');circle(0,0,33,gradient(-33,66,gold))
    circle(0,0,28,'#a24c00');circle(0,0,26,gradient(-26,52,['#62faff','#00afe2','#0449a6','#22cafa']))
    c.drawImage(medal,-24,-24,48,48);glint(-20,-21,5);c.restore()
   }
  }
  if(si>0){
   const quad=(x,d,e,h=0)=>[point(-x,d,h),point(-x,e,h),point(x,e,h),point(x,d,h)]
   const y=point(0,depth)[1],height=max(.1,hinge-y)
   const shade=colors=>gradient(y,height,colors)
   const frame=shape(quad(159,0,depth),shade(brass),'#71260b',3)
   c.save();c.clip(frame)
   box(-190,y,380,height,0,lacquer(-174,y,348,height*.13,['#7c20039e','#fff280ba','#fffadd55','#b448039c','#fff6a596','#a048009a']))
   c.restore()
   shape(quad(156,2,depth-2),shade(['#fff9bb','#ffb00a','#ffd56a','#9c3903','#ffba15']),'#fffeb8',1.4)
   shape(quad(150,6,depth-8),shade(red),'#8e2f08',1.7)
   shape(quad(143,11,depth-14),shade(brass))
   const lining=shape(quad(138,15,depth-19),shade(['#360d38','#611251','#9e205f','#580c42']),'#601737',1.7)
   c.save();c.clip(lining)
   for(let i=-20;i<=20;i++){
    for(const sign of [-1,1]){
     const u=point(27*i,0),v=point(27*i+sign*depth,depth)
     line(...u,...v,2,'#3b03334d');line(u[0]+1,u[1],v[0]+1,v[1],.8,'#ff9cfc66')
    }
   }
   trim(lining,'#30002363',18);trim(lining,'#34051d95',7)
   light(0,hinge,154,'#ff4d9d',.1)
   c.restore()
   for(const side of [-1,1]){
    for(const edge of [0,1]){
     const d=edge?depth:0,q=edge?-1:1
     shape([point(side*159,d),point(side*117,d),point(side*121,d+q*10),point(side*147,d+q*35),point(side*159,d+q*37)],lacquer(120*side,y,38*side,12,brass),'#9a4309',1)
    }
    for(const d of [27,depth-28]){
     const [x,y]=point(146*side,d)
     fittingGem(x,y,6)
    }
   }
  }
  const [x,y]=point(160,depth,0),[X,Y]=point(160,depth,14)
  if(co>0)shape([[-x,y],[x,y],[X,Y],[-X,Y]],gradient(Y,max(.1,y-Y),brass),'#793406',1.6)
 }
 function hinges(){
  for(const side of [-1,1]){
   const x=side*104
   box(x-29,188,58,19,5,'#5e1900')
   box(x-28,189,56,16,4,gradient(189,16,gold))
   for(const j of [-15,15])line(x+j,189,x+j,204,2,'#85360c')
  }
 }
 function clasps(unlock){
  // A hinged latch folds down out of the lip before the vault can lift.
  for(const side of [-1,1]){
   const x=151*side,angle=PI*unlock
   const tip=278-58*cos(angle)+10*sin(angle)
   const y=min(278,tip),h=max(2,abs(278-tip))
   box(x-13,y,28,h+10,6,'#46100077')
   box(x-12,y-2,24,h+6,5,'#6d2604')
   box(x-10,y,20,h,4,lacquer(x-10,0,20,0,brass))
   box(x-13,tip-4,26,9,3,'#7e2a04')
   box(x-12,tip-4,24,7,3,gradient(tip-4,7,gold))
   fittingGem(x,278,12)
  }
 }
 function impact(frequency,volume,duration){
  if(!ac||!effectsAllowed()||reduced)return
  const o=ac.createOscillator(),g=ac.createGain(),at=ac.currentTime
  o.type='sine';o.frequency.value=frequency
  o.frequency.exponentialRampToValueAtTime(frequency*.66,at+duration)
  g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(volume,at+.006)
  g.gain.exponentialRampToValueAtTime(.0001,at+duration)
  o.connect(g).connect(ac.destination);notes.add(o);o.onended=()=>notes.delete(o)
  o.start();o.stop(at+duration+.01)
 }
 // A narrow strip of reflected light spreads from the opening onto the
 // velvet. Keep the light behind the silhouette and off the value labels.
 function radiance(x,y,w,h,alpha){
  c.save();c.translate(x,y);c.scale(w,h);c.globalAlpha*=alpha
  const pink=c.createRadialGradient(0,0,0,0,0,1)
  for(const [p,col] of [[0,'#fff4ff'],[.22,'#ffb4f3'],[.46,'#ff42c7'],[.68,'#ff0097c4'],[.87,'#ff008547'],[1,'#ff008500']])pink.addColorStop(p,col)
  circle(0,0,1,pink);c.restore()
 }
 function offer(t){
  const flight=clamp(t/.39),bounce=clamp((t-.39)/.17)
  const up=76*(1-flight*flight)+4*bounce*(1-bounce)*10
  const unlock=smooth((t-.56)/.29)
  const swing=smooth((t-.87)/.81),over=max(0,t-1.68)
  const angle=1.855*swing-.092*Math.exp(-over*8)*sin(over*19)
  const rise=smooth((t-1.3)/.62),lightUp=smooth((t-.86)/.62)
  const zoom=.7+.3*(1-(1-flight)**2)
  c.save();c.translate(0,482);c.scale(1,.079)
  const sh=c.createRadialGradient(0,0,0,0,0,198)
  sh.addColorStop(0,'#001b1ed9');sh.addColorStop(.68,'#001b1e90');sh.addColorStop(1,'#001b1e00')
  circle(0,0,198,sh);c.restore()
  c.save();c.translate(0,470-up);c.scale(zoom,zoom);c.translate(0,-470)
  if(swing>.52){
   const f=smooth((swing-.52)/.48)
   for(const side of [-1,1]){
    c.save();c.scale(side,1);sprig(134,98,.54,1.22*f);sprig(141,130,1,.86*f);c.restore()
   }
  }
  // The mouth, inner shadows and hinge pins belong to the fixed base.
  mount('M-157 198H157L182 244H-182Z',['#480c25','#24071b','#6c154e'],198,45)
  shell(angle)
  if(angle>pitch){
   c.save();c.globalAlpha=smooth((angle-pitch)/.14);hinges();c.restore()
  }
  const seam=smooth((t-.68)/.25)*(1-smooth((t-1.07)/.44))
  const flare=sin(PI*clamp((t-1.02)/1.03))**2
  const phase=reduced?0:t*tau/5.6
  const glow=reduced?.85:.79+.21*sin(phase)
  const backgroundOpacity=.20
  if(seam>0){
   const h=5+40*lightUp
   radiance(0,239-h*.38,211,h*2,seam*.88)
   c.save();c.globalAlpha=seam
   line(-173,239,173,239,2.6,'#fff2ff');c.restore()
  }
  if(lightUp>0){
   c.save();c.globalAlpha=lightUp*backgroundOpacity
   radiance(29*sin(phase),203-67*swing+11*cos(phase),195+14*glow+22*flare,148+52*flare,.86*glow)
   for(const side of [-1,1]){
    const wave=sin(phase+side*1.35)
    radiance(side*(99+13*wave),128+38*wave,93,108,.45+.25*wave)
    light(side*113,119+39*wave,96,'#ff22a6',.37+.2*wave+.2*flare)
   }
   radiance(0,217,206,45,.9*glow)
   light(0,196,171,'#ff50bc',.59+.32*flare)
   for(let j=-6;j<=6;j++){
    c.save();c.translate(0,237);c.rotate(j*.17+sin(phase)*.14)
    c.fillStyle=gradient(-207,204,['#ffcfff00','#ffdcfa70','#fff7fcbf'])
    c.fill(new Path2D('M0 0L-14 -207H12Z'));c.restore()
   }
   c.restore()
  }
  if(rise>0){
   c.save();c.beginPath();c.rect(-190,0,380,246);c.clip()
   hero(t,147+245*(1-rise)-8*sin(PI*rise),false)
   pile(t,rise);c.restore()
   radiance(0,241,176,20,(.08+flare*.1)*rise)
  }
  front(t,smooth((t-1.34)/.79));clasps(unlock)
  if(lightUp>0){
   c.save();c.globalAlpha=lightUp
   for(const side of [-1,1]){
    light(side*153,120+57*sin(phase+side),46,'#ff2494',backgroundOpacity*(.3+.38*flare))
    const edge=75+64*sin(phase+side*1.6)
    light(side*145,edge+14,26,'#ff48bc',.17*glow)
    for(let j=0;j<6;j++){
     const f=(j*.618+t*.34)%1,x=side*(83+57*abs(sin(j*22+side+t*.72))),y=200-160*f
     const r=sin(f*PI)*(1.7+j%3)
     light(x,y,4*r,'#ff49cb',.71);circle(x,y,r*.61,'#ffe6fc')
    }
   }
   sparkle(t);c.restore()
  }
  c.restore()
 }
 function fitting(t,royal){
  const s=sin(t*1.5),y=370
  light(0,132,150,royal?'#ffaf30':'#52fcab',.38)
  if(royal)hero(t,117,false)
  else c.drawImage(luma3d.draw(3.95+.63*sin(t*2),2),-120,-10,240,240)
  const lane=new Path2D('M-250 207Q0 284 250 207')
  trim(lane,'#004043',67);trim(lane,gradient(210,65,gold),62);trim(lane,'#00636c',52)
  const ball=royal?jewel:marble
  for(let i=-5;i<=5;i++){
   const u=i*44+20*s
   ball((i+5)%5,u,245.5-u*u*.0006125,21,sphere.free(.33,t*.84+i))
  }
  const aimX=88*sin(t*.93),a=Math.atan2(246-y,aimX)
  leaf(0,y,79,-.1)
  const pad=shooter3d.shooter(a,t,0,royal,true,reduced,royal)
  c.drawImage(pad,-86,y-91,172,172)
  const f=reduced?0:clamp((t%1.8-1.18)/.42)
  for(let i=0;i<4;i++)circle(cos(a)*(71+i*9),y+sin(a)*(71+i*9),2,'#fffbde')
  ball(2,mix(cos(a)*52,aimX,f),mix(y+sin(a)*52,248,f),20,sphere.free(a,4*f))
  ball(3,-cos(a)*25,y-sin(a)*25,14,sphere.identity)
  if(f===1)glint(aimX,247,12)
  label(royal?'Golden Luma · Premium':'Original Luma',0,475,29,'#fffddc',pondColors.ink,6)
 }
 function celebrate(t){
  light(0,179,190,'#ffbc35',.41)
  hero(t,167,true);sparkle(t)
  for(let i=-2;i<=2;i++)jewel(i+2,i*61,287+4*sin(t*3+i),28,sphere.free(-.48,t*1.4+i))
  label('Golden Luma',0,361,40,'#ffea43','#6c2101',6)
  label('Try the look on Home',0,410,26,'#fffdef',pondColors.ink,5)
  label('and in your next game',0,442,26,'#fffdef',pondColors.ink,5)
 }
 function render(t){
  const save=c;c=context;c.save()
  try{
   c.setTransform(2,0,0,2,400,0);c.clearRect(-200,0,400,505);c.lineJoin='round'
   if(mode==='offer')offer(t)
   else if(mode==='celebrate')celebrate(t)
   else fitting(t,mode==='gold')
  }finally{c.restore();c=save}
 }
 function stepOffer(now){
  if(!sheet.open||document.hidden)return
  if(now-last>=32){
   last=now
   const t=(now-start)/1000
   if(mode==='offer'){
    const cues=[[.39,126,.17,.17],[.61,960,.04,.068],[.84,710,.045,.082],[1.68,190,.08,.12],[1.77]]
    while(played<cues.length&&t>=cues[played][0]){
     const [at,hz,v,d]=cues[played++]
     if(t-at<.16){if(hz)impact(hz,v,d);else bell(2)}
    }
   }
   render(t)
  }
  raf=requestAnimationFrame(stepOffer)
 }
 function show(next){
  cancelAnimationFrame(raf);mode=next;played=0
  const offer=mode==='offer',won=mode==='celebrate',golden=mode==='gold'
  $('specialTitle').textContent=offer?'Special Airdrop':won?'Pack preview':'Try the look'
  $('specialDetails').textContent=offer?pack:won?'Preview Golden Luma for this session. No items credited.':golden?'Golden Luma with gold-rimmed marbles':'Original Luma and marbles'
  tryOn.textContent=offer?'Try it':won?'Back':golden?'Original':'Golden'
  preview.textContent=offer?'Preview · $1.99':won?(equipped?'Remove look':'Wear for now'):'Back to pack'
  note.textContent=offer?'Demo only · No real purchases':won?'Session only · No charge or rewards':'Style preview · Same game rules'
  start=performance.now();last=start;render(reduced?2.3:0)
  if(!reduced)raf=requestAnimationFrame(stepOffer)
 }
 function open(){
  if(sheet.open)return
  unlock();fit();sheet.showModal();show('offer');$('specialClose').focus()
 }
 function close(){
  cancelAnimationFrame(raf);sheet.close();hiddenAt=null;pondMap.animate(0,true)
 }
 tryOn.onclick=()=>show(mode==='offer'?'gold':mode==='gold'?'original':mode==='original'?'gold':'offer')
 preview.onclick=()=>{
  if(mode==='celebrate'){equipped=!equipped;pondMap.drawTrim();close()}
  else if(mode==='offer'){show('celebrate');if(!reduced)bell(3)}
  else show('offer')
 }
 $('specialClose').onclick=close
 sheet.oncancel=e=>{e.preventDefault();close()}
 new ResizeObserver(()=>{if(sheet.open)fit()}).observe($('pondHome'))
 window.addEventListener('resize',()=>{if(sheet.open)fit()})
 document.addEventListener('visibilitychange',()=>{
  if(!sheet.open||reduced)return
  if(document.hidden){hiddenAt=performance.now();cancelAnimationFrame(raf)}
  else if(hiddenAt!=null){
   start+=performance.now()-hiddenAt;hiddenAt=null;raf=requestAnimationFrame(stepOffer)
  }
 })
 return {open,jewel,get actor(){return actor??=createPondModel(1.5,true)},get equipped(){return equipped}}
}

// One transparent wordmark per world. The name stays readable to assistive
// technology and the entire wordmark is scaled uniformly by its container.
function paintWorldName(parent,name){
 if(parent.getAttribute('aria-label')===name)return
 const logo=document.createElement('canvas')
 logo.width=1014;logo.height=168
 logo.setAttribute('aria-hidden','true')
 const g=logo.getContext('2d')
 g.setTransform(3,0,0,3,507,0)
 g.lineJoin='round';g.font='670 44px Fredoka'
 const ink=[
  ['#ff9487','#ff292b','#d10010'],['#ffce58','#ff8211','#df4606'],
  ['#ffff95','#ffdf00','#ea8a00'],['#caff46','#50eb07','#249900'],
  ['#72fffc','#04c4f5','#036db6'],['#49caff','#1482ff','#1943bd'],
  ['#d084ff','#9224ed','#6813ac'],['#ff93df','#f21acd','#971097']
 ]
 const letters=[...name].map(ch=>({ch,w:g.measureText(ch).width}))
 const width=letters.reduce((a,l)=>a+l.w,0),k=Math.min(1,315/width)
 g.translate(0,26);g.scale(k,k)
 let x=-width/2
 for(const l of letters){l.x=x;l.y=10+5*((x+l.w/2)/width*2)**2;x+=l.w}
 // Draw all outlines behind every face so adjacent glyphs cannot cover each other.
 for(const [dy,weight,color] of [[4.9,11.2,'#510987'],[3,10,'#a833fc'],[0,9,'#fff'],[0,2,'#fff3ff']]){
  g.lineWidth=weight;g.strokeStyle=color
  for(const l of letters)g.strokeText(l.ch,l.x,l.y+dy)
 }
 const symbols=letters.filter(l=>l.ch!==' ')
 symbols.forEach(({ch,x,y},i)=>{
  const ramp=ink[Math.round(i*(ink.length-1)/(symbols.length-1))]
  const face=g.createLinearGradient(0,y-30,0,y)
  face.addColorStop(0,ramp[0]);face.addColorStop(.42,ramp[1]);face.addColorStop(1,ramp[2])
  g.strokeStyle=ramp[2];g.lineWidth=1.55;g.strokeText(ch,x,y+.5)
  g.fillStyle=face;g.fillText(ch,x,y)
 })
 parent.setAttribute('role','img');parent.setAttribute('aria-label',name)
 parent.replaceChildren(logo)
}
