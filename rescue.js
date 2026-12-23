// The two rescue stages share the clock and reward ledger. Positions are
// logical board coordinates, so the rescue never takes input away from aim.
const rescue=(()=>{
 let site,left,running,keys,escaped,bonusAt,flights,visible=false,rig
 const limit=n=>n===10?75:60
 function reset(){
  rig=level===10?createCrystalRig(site,kit,cord,winch):null
  left=limit(level);running=false;keys=0;escaped=null;bonusAt=-10;flights=[]
  mark()
 }
 function mark(){
  if(level===10){
   rig.wave()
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
  circle(0,3,r+3,'#481740')
  circle(0,2,r+1,'#aa5012')
  circle(0,0,r+1,gradient(-r,2*r,gold))
  circle(0,0,r*.86,'#79314b')
  circle(0,0,r*.77,gradient(-r,2*r,['#200c53','#a02c58','#4c123b']))
  c.save()
  c.rotate(a)
  for(let i=0;i<6;i++){
   c.rotate(PI/3)
   line(0,0,r*.74,0,r*.24,'#e37b0c')
   line(0,-r*.045,r*.74,-r*.045,r*.105,'#fff285')
   circle(.78*r,0,r*.12,'#cc680b')
   circle(.78*r,0,r*.08,i===0?'#13f8ed':'#fff8ab')
  }
  c.restore()
  circle(0,0,r*.42,gradient(-.4*r,.8*r,gold))
  circle(0,0,r*.26,gradient(-r*.25,r*.5,['#ffdadd','#fe265b','#910631']))
  circle(-.08*r,-.12*r,.074*r,'#fff4db')
  c.restore()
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
  if(level===10){
   rig.paint(since,escaped!==null)
   if(clock-bonusAt<1.1)label('+5s',x+46,point(lengthPx).y,19,'#fff864','#521561',4)
  }else{
   const bob=sin(t*3)*2
   c.save();c.translate(x,y+10);c.scale(1,.25)
   circle(0,0,s*.62,'#04467087');circle(0,0,s*.67,'#bcffffaf',2.3)
   c.restore()
   kit(3,x,y+bob,s*1.36)
   if(safe)light(x,y-s*.53,s,'#fcf54d',safe*.48)
   kit(safe>.32?1:0,x,y-.55*s+bob-jump*25,s)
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
   if(level===10&&!reduced&&t%3.2>.84&&t%3.2<1.59){
    c.drawImage(art['explorer-acting'],628,0,626,631,85,7,150,151)
   }else kit(0,160,82+2*sin(t*2),151)
   c=g;c.clearRect(0,0,300,116)
   box(0,0,300,116,14,gradient(0,116,['#342080','#057abe','#00dfeb']))
   const u=reduced?.36:clamp((t%3.2)/2.3),flood=level===20
   const x=217
   kit(3,x,96,98)
   if(!flood){
    // The short example uses the same motion direction as the loaded winch.
    const lift=clamp((u-.55)/.29),drop=clamp(u/.54)*(1-lift)
    const pivot=22+drop*9,cordPath=new Path2D()
    cordPath.moveTo(109,53);cordPath.lineTo(136,53);cordPath.lineTo(163,14)
    cordPath.lineTo(x,14);cordPath.lineTo(x,pivot)
    cord(cordPath,-drop*9);winch(x,14,11,drop*2.2)
    kit(2,x,pivot+10,26)
   }
   if(!flood&&u>.25&&u<.69)c.drawImage(art['explorer-acting'],628,0,626,631,x-19,54,38,38)
   else kit(u>.86?1:0,x,flood?69:73,flood?52:38)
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
  panel('Explorer','saved!',2,'<p>You saved me! This box is for you.</p>'+
   '<div class="riverCard chestCard"><canvas width="180" height="180"></canvas><b>Mystery box</b><small>'+(n===10?'3–5':'5–8')+' gems + '+box.coins+' gold</small></div>'+
   '<button class="rescueMain">Open now</button>')
  const hero=modal.querySelector('.rescueArt'),actor=hero.firstElementChild
  const button=modal.querySelector('.rescueMain')
  const gem=pondMap.pass.icon({kind:'gems',amount:5},false)
  modal.querySelector('.chestCard canvas').replaceWith(gem)
  let opened=false
  function reveal(){
   if(opened||!visible||!button.isConnected||!modal.open)return
   opened=true
   if(!pondMap.daily.collect(n)){next();return}
   // The player may return directly to the map after collecting via Events.
   if(pondMap.active)pondMap.refreshTrail()
   pondMap.openChest('gems',box.gems,'+'+box.coins+' gold'+(box.bonus<0?'':' · +1 '+powers[box.bonus]),next)
  }
  button.onclick=reveal
  if(reduced)return
  // Give the explorer a beat to smile, then lift the chest from his hands.
  const pose=actor.animate([{transform:'translateY(5%) scale(.94)'},{transform:'translateY(-2%) scale(1.02)'},{transform:'none'}],
   {duration:740,easing:'ease-out'})
  pose.onfinish=()=>{
   if(opened||!visible||!button.isConnected||!modal.open)return
   const gift=document.createElement('canvas')
   gift.width=gift.height=360;gift.className='handover'
   sprite(gift.getContext('2d'),3,180,180,360)
   hero.classList.add('handing');hero.append(gift)
   const g=actor.getContext('2d')
   g.clearRect(0,0,512,512);sprite(g,1,256,256,508)
   const src=gift.getBoundingClientRect(),area=modal.getBoundingClientRect()
   const x=area.left+area.width*.5-src.left-src.width/2
   const y=area.top+area.height*.46-src.top-src.height/2
   const hand=gift.animate([{transform:'none'},
    {transform:'translate('+x*.42+'px,'+(y*.42-27)+'px) scale(1.24) rotate(-5deg)',offset:.47},
    {transform:'translate('+x+'px,'+y+'px) scale(1.5)'}],
    {duration:730,easing:'ease-in-out',fill:'forwards'})
   hand.onfinish=()=>{if(!document.hidden)reveal()}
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
   rig?.step(dt,left,escaped!==null)
   if(flights.length)flights=flights.filter(f=>clock-f.start<.43)
  },
  fail(){rig.fail()},get failing(){return !!rig?.failing},get caught(){return !!rig?.done},
  get danger(){return rig?.danger||0},
  launch(){running=true},get running(){return running},get seconds(){return Math.ceil(left)},get visible(){return visible}}
})()

