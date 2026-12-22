// The two rescue stages share the clock and reward ledger. Positions are
// logical board coordinates, so the rescue never takes input away from aim.
const rescue=(()=>{
 let site,left,running,keys,escaped,bonusAt,flights,visible=false,spool=0
 const limit=n=>n===10?75:60
 function reset(){
  spool=0;left=limit(level);running=false;keys=0;escaped=null;bonusAt=-10;flights=[]
  mark()
 }
 function mark(){
  if(level===10){
   for(const i of stage===1?[3,balls.length-4]:[4])balls[i].buoy=true
  }else if(level===20){
   for(const i of [2,8,14])balls[i].key=true
  }
 }
 function tick(dt){
  const old=Math.ceil(left)
  left=max(0,left-dt)
  const now=Math.ceil(left)
  if(now!==old&&(now===30||now===10||now===5))$('live').textContent=now+' seconds to rescue the explorer'
  return left<=0
 }
 function collect(b){
  if(b.key){
   if(!reduced)flights.push({...point(b.s),start:clock,index:keys})
   keys++
   $('live').textContent=keys+' of 3 keys found'
  }else{
   left+=5;bonusAt=clock
   effect('spark',point(b.s),1,.4)
   $('live').textContent='Life ring! Five extra seconds.'
  }
 }
 const gold=['#fffbea','#ffdd54','#ffa008','#c95300','#ffd248']
 function key(x,y,r){
  c.save();c.translate(x,y);c.scale(r/14,r/14);c.rotate(-.76)
  for(const [w,col] of [[7,'#602316'],[4,'#ffbd00'],[2,'#fffba3']]){
   circle(-5,0,4,col,w)
   line(0,0,9,0,w,col);line(8,0,8,4,w,col)
  }
  c.restore()
 }
 function marker(x,y,r,isKey){
  if(isKey){
   circle(x,y,r,'#4e1852',4)
   circle(x,y,r,gradient(y-r,r*2,gold),2.7)
   key(x,y,r)
   return
  }
  c.save();c.lineCap='butt'
  circle(x,y,r-1,'#561345',4.8)
  circle(x,y,r-1,'#fffdf3',3.7)
  for(let k=0;k<4;k++){
   const a=k*PI/2
   c.beginPath();c.arc(x,y,r-1,a-.39,a+.39)
   c.strokeStyle='#ff1835';c.lineWidth=3.6;c.stroke()
  }
  c.restore()
 }
 function kit(i,x,y,size){
  const img=art['rescue-kit'],w=img.naturalWidth/2,h=img.naturalHeight
  const top=i<2?0:.52*h,sh=i<2?.515*h:.48*h
  c.drawImage(img,(i%2)*w,top,w,sh,x-size/2,y-size*sh/w/2,size,size*sh/w)
 }
 function cord(path,offset){
  c.save();c.lineCap='round';c.lineJoin='round'
  for(const [w,col] of [[8,'#592046'],[6,'#f99505'],[2.8,'#fff398']]){
   c.lineWidth=w;c.strokeStyle=col
   if(w<3){c.setLineDash([3,5]);c.lineDashOffset=offset}
   c.stroke(path)
  }
  c.restore()
 }
 function winch(x,y,r,a){
  c.save();c.translate(x,y)
  circle(0,3,r+2,'#50244a')
  circle(0,0,r,gradient(-r,2*r,gold))
  circle(0,0,r*.8,'#833543')
  circle(0,0,r*.68,'#471453')
  c.rotate(a)
  for(let i=0;i<6;i++){
   c.rotate(PI/3);line(0,0,r*.7,0,r*.19,'#ffa713')
   circle(.63*r,0,r*.085,'#fff8ab')
  }
  circle(0,0,r*.39,gradient(-.4*r,.8*r,gold))
  circle(0,0,r*.18,'#b53588')
  c.restore()
 }
 function drop(x,y,s,t,safe){
  const head=clamp((balls.at(-1)?.s??0)+R,0,lengthPx),end=point(lengthPx)
  const p=point(head),rope=new Path2D()
  if(balls.length)rope.moveTo(p.x,p.y)
  for(let d=head+6;balls.length&&d<lengthPx;d+=6){const q=point(d);rope.lineTo(q.x,q.y)}
  rope.lineTo(end.x,end.y)
  // Both the advancing chain and the deadline can lower the load. Pullback
  // rewinds the spool and a cleared wave releases it.
  const pressure=1-left/75
  const danger=clamp(1-(1-(reduced||(!running&&!entry)?head/lengthPx:spool))*(1-pressure))
  const size=s*.9
  const low=y-s*1.04-size*.44
  const cy=mix(end.y+size*.61,low,danger*(1-safe))
  rope.lineTo(x,cy-size*.4);cord(rope,reduced?0:head)
  if(balls.length&&head>1){
   circle(p.x,p.y,9,'#6c2641');circle(p.x,p.y,7,gradient(p.y-7,14,gold))
  }
  winch(end.x,end.y,24,reduced?0:cy/18)
  if(danger>.78&&!safe)light(x,cy,size*.78,'#ff4634',.55)
  c.save();c.translate(x,cy-size*.36);c.rotate(.045*sin(t*3))
  kit(2,0,size*.36,size);c.restore()
  if(clock-bonusAt<1.1)label('+5s',x+38,end.y,19,'#fff864','#521561',4)
 }
 function beam(x,y,w,h){
  box(x-1.7,y-1.5,w+3.4,h+3.4,5,'#612040')
  box(x,y,w,h,4,gradient(y,h,gold))
 }
 function gate(x,y,s,t,rise,open,count){
  c.save();c.translate(x,y);c.scale(s/100,s/100)
  // The flood is confined to the glass chamber, leaving all targets clear.
  c.save();c.beginPath();c.roundRect(-49,-111,98,119,13);c.clip()
  const surface=1-rise*93
  c.beginPath();c.moveTo(-55,12)
  for(let i=-55;i<=55;i+=2)c.lineTo(i,surface+2*sin(i*.14+t*3))
  c.lineTo(55,12);c.closePath()
  c.fillStyle=gradient(surface,105,['#35ffff8a','#006cf4de']);c.fill()
  c.strokeStyle='#d5ffff';c.lineWidth=2;c.stroke()
  for(let j=0;j<8;j++){
   const y=8-((t*.45+.38*j)%1)*100
   if(y>surface+3)circle(-41+(j*53)%84,y,1+j%3,'#d9ffffae',1.2)
  }
  c.restore()
  c.save()
  c.globalAlpha*=1-open
  for(const sign of [-1,1]){
   const x=sign*47
   beam(x-5,-108,10,110)
   line(x-2,-102,x-2,-8,2,'#fff3b9')
   for(const n of [21,35]){
    const u=sign*mix(n,47,open)
    line(u,-106,u,0,6,'#4d215c');line(u,-106,u,0,3.5,'#ffbd28')
    line(u-1,-106,u-1,0,1,'#fffccc')
   }
  }
  c.restore()
  beam(-54,-5,108,12)
  c.translate(0,-open*42)
  c.globalAlpha*=1-clamp((open-.42)*2)
  beam(-55,-118,110,15)
  for(let i=0;i<3;i++){
   const x=(i-1)*30
   circle(x,-111,15,'#64244a')
   circle(x,-111,13,gradient(-124,26,gold))
   circle(x,-111,10.5,i<count?'#55b600':'#4c185c')
   if(i<count){
    line(x-5,-111,x-1,-107,3,'white');line(x-1,-107,x+6,-115,3,'white')
   }else key(x,-111,10)
  }
  c.restore()
 }
 function paint(){
  const {x,y,size:s}=site,t=reduced?0:clock
  const since=escaped===null?0:clock-escaped
  const safe=reduced?Number(escaped!==null):clamp((since-.35)*1.65)
  const jump=reduced?0:sin(PI*clamp((since-.56)/.72))
  const flood=level===20
  if(!flood)drop(x,y,s,t,safe)
  const bob=sin(t*3)*2
  c.save();c.translate(x,y+10);c.scale(1,.25)
  circle(0,0,s*.62,'#04467087');circle(0,0,s*.67,'#bcffffaf',2.3)
  c.restore()
  kit(3,x,y+bob,s*1.36)
  if(safe)light(x,y-s*.53,s,'#fcf54d',safe*.48)
  kit(safe>.32?1:0,x,y-.55*s+bob-jump*25,s)
  if(flood){
   gate(x,y,s,t,(.08+.92*clamp(1-left/60))*(1-safe),safe,keys-flights.length)
   for(const f of flights){
    const u=clamp((clock-f.start)/.43)
    const X=mix(f.x,x+s*(f.index-1)*.3,u),Y=mix(f.y,y-s*1.11,u)-38*sin(PI*u)
    light(X,Y,25,'#ffd834');key(X,Y,15)
   }
  }
  if(safe&&!reduced)for(let i=0;i<8;i++){
   const a=i*PI/4+t*.65
   glint(x+s*.56*cos(a),y-s*.54+s*.61*sin(a),safe*(4+2*sin(i+t*6)))
  }
 }
 function illustration(hero,g,t){
  const prev=c
  try{
   c=hero;light(160,92,95,'#ffe436',.42)
   kit(0,160,82+2*sin(t*2),151)
   c=g;c.clearRect(0,0,300,116)
   box(0,0,300,116,14,gradient(0,116,['#342080','#057abe','#00dfeb']))
   const u=reduced?.36:clamp((t%3.2)/2.3),flood=level===20
   const x=217
   kit(3,x,96,98)
   if(!flood){
    const cordPath=new Path2D()
    cordPath.moveTo(35,53);cordPath.lineTo(136,53);cordPath.lineTo(162,11)
    cordPath.lineTo(x,11);cordPath.lineTo(x,35-u*23)
    cord(cordPath,t*18);winch(162,13,11,t)
    kit(2,x,36-u*22,42)
   }
   kit(u>.86?1:0,x,69,52)
   if(flood)gate(x,98,65,t,.44*(1-u),clamp((u-.75)*4),floor(u*3))
   for(let i=0;i<3;i++){
    const X=36+i*36,Y=54+(i===0?32*max(0,1-u*4):0)
    if(u<.55){marble(3,X,Y,18);if(i===1)marker(X,Y,18,flood)}
    else glint(X,Y,8*sin(PI*(u-.55)/.45))
   }
   if(flood&&u>=.55)key(mix(72,x,clamp((u-.55)/.38)),mix(54,26,u),16)
  }finally{c=prev}
 }
 function sprite(g,index,x,y,size){
  const img=art.explorer,w=img.naturalWidth/2,h=img.naturalHeight/2
  const k=size/max(w,h),a=index%2*w,b=floor(index/2)*h
  g.drawImage(img,a,b,w,h,x-w*k/2,y-h*k/2,w*k,h*k)
 }
 const panel=(title,accent,pose,content)=>{
  show('<section class="rescuePage"><div class="rescueLead"><h2>'+title+' <em>'+accent+'</em></h2>'+
   '<div class="rescueArt"><canvas width="512" height="512" aria-hidden="true"></canvas></div></div>'+
   '<div class="rescueOptions">'+content+'</div></section>',false)
  visible=true
  modal.classList.add('celebrate','rescuing')
  modal.setAttribute('aria-label',title+' '+accent)
  sprite(modal.querySelector('canvas').getContext('2d'),pose,256,256,508)
  modal.querySelector('button').focus({preventScroll:true})
  $('live').textContent=title+' '+accent
 }
 function close(){
  if(!visible)return
  visible=false;modal.classList.remove('rescuing','celebrate');modal.removeAttribute('aria-label')
 }
 function events(){
  const cards=[10,20].map(n=>{
   const box=pondMap.daily.rewardAt(n)
   const status=box&&!box.claimed?'Open your free box':box?'Saved · Play again':n===10?'Clear 2 waves · 75s':'Collect 3 keys · 60s'
   return '<button class="riverCard" data-rescue="'+n+'"><span>'+n+'</span><b>'+names[n-1]+'</b><small>'+status+'</small></button>'
  }).join('')
  panel('Save the','explorer',0,cards+btn('back','Back','rescueLink'))
  modal.querySelectorAll('[data-rescue]').forEach(button=>button.onclick=()=>{
   const n=Number(button.dataset.rescue),box=pondMap.daily.rewardAt(n)
   unlock()
   if(box&&!box.claimed)offer(n,true)
   else pondMap.choose(n,'rescue')
  })
 }
 function offer(n,fromEvents){
  const box=pondMap.daily.rewardAt(n)
  const next=()=>{
   if(fromEvents)events()
   else victory.open()
  }
  if(box.claimed){
   panel('Explorer','saved!',1,'<p>You already collected this rescue gift.</p><button class="rescueMain">See results</button>')
   modal.querySelector('.rescueMain').onclick=next
   return
  }
  panel('Explorer','saved!',2,'<p>“'+(n===10?'You stopped the crystal!':'You unlocked the gate!')+'”</p>'+
   '<div class="riverCard chestCard"><canvas width="180" height="180"></canvas><b>Mystery box</b><small>'+(n===10?'Wood · 3–5':'Silver · 5–8')+' gems</small></div>'+
   '<button class="rescueMain">Open for free</button>')
  const chest=modal.querySelector('.chestCard canvas')
  sprite(chest.getContext('2d'),3,90,90,175)
  if(n===20)chest.classList.add('silver')
  modal.querySelector('.rescueMain').onclick=()=>{
   const granted=pondMap.daily.collect(n)
   if(!granted){next();return}
   bell(3)
   const extra=box.bonus<0?'':'<span><canvas width="120" height="120"></canvas>1 '+powers[box.bonus]+'</span>'
   panel('Your','treasure',2,'<div class="rescuedLoot"><span><canvas width="120" height="120"></canvas>'+box.gems+' gems</span>'+
    '<span><canvas width="120" height="120"></canvas>'+box.coins+' coins</span>'+extra+'</div>'+
    '<p role="status">'+(pondMap.daily.persistent?'Added to your balance':'Available this session')+'</p><button class="rescueMain">'+(fromEvents?'Back to events':'See results')+'</button>')
   const prev=c
   try{
    modal.querySelectorAll('.rescuedLoot canvas').forEach((el,i)=>{
     c=el.getContext('2d');c.translate(60,60);c.scale(2.6,2.6)
     if(i===0)pondMap.gemstone(0,0)
     else if(i===1)pondMap.coin(0,0)
     else energy.draw(c,box.bonus,0,0,20,0)
    })
   }finally{c=prev}
   modal.querySelector('.rescueMain').onclick=next
  }
 }
 function result(win){
  if(!win){
   const tip=level===10?'Pop life rings for 5 extra seconds.':'Match the color of each key marble.'
   const why=left<=0?'Time ran out.':level===10?'The crystal came down.':'The chain reached the whirlpool.'
   const count=level===10?cleared+' of '+total+' marbles cleared':keys+' of 3 keys collected'
   panel('Try','again',0,'<p>'+why+'<br>'+count+'</p><p>'+tip+'</p>'+btn('reset','Retry rescue','rescueMain')+btn('levels','Levels','rescueLink'))
   return
  }
  pondMap.daily.earn(level)
  offer(level,false)
 }
 return {reset,mark,tick,collect,marker,paint,illustration,events,close,result,
  place(p){site=p},get keys(){return keys},escape(){escaped=clock},
  advance(dt){
   if(level===10){
    const head=clamp(((balls.at(-1)?.s??0)+R)/lengthPx)
    spool=mix(spool,head,1-Math.exp(-8*dt))
   }
   if(flights.length)flights=flights.filter(f=>clock-f.start<.43)
  },
  launch(){running=true},get running(){return running},get seconds(){return Math.ceil(left)},get visible(){return visible}}
})()

