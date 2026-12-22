// Cached scenery, carved track and glass sprites. All geometry is in board units.
let c=ctx,art={},glass=[],contactShadow
const green=['#d5ff8b','#9ce829','#55bc08','#178200','#91d707']
function layer(w,h){let e=document.createElement('canvas');e.width=w*2;e.height=h*2;c=e.getContext('2d');c.scale(2,2);return e}
function gradient(y,h,colors){
 const g=c.createLinearGradient(0,y,0,y+h)
 colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g
}
function circle(x,y,r,col,w=0){
 if(r<=0)return
 c.beginPath();c.arc(x,y,r,0,tau)
 if(w){c.strokeStyle=col;c.lineWidth=w;c.stroke()}else{c.fillStyle=col;c.fill()}
}
function box(x,y,w,h,r,col){c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
function line(x,y,X,Y,w,col){
 c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()
}
function light(x,y,r,tint,a=.65){
 if(r<.01)return
 c.save();c.globalAlpha*=a;c.globalCompositeOperation='lighter'
 let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,tint);g.addColorStop(1,tint+'00')
 circle(x,y,r,g);c.restore()
}
function glint(x,y,r){
 light(x,y,r*1.7,'#ffa921')
 c.beginPath()
 for(let i=0;i<8;i++){let a=i*PI/4,s=i%2?r*.18:r;c.lineTo(x+cos(a)*s,y+sin(a)*s)}
 c.fillStyle='#fffee0';c.fill()
}
function label(text,x,y,size,fill='#fff9de',edge='#63300b',width=3,font='Fredoka'){
 if(font==='Material')text=({pause:'\u{f0056}',play_arrow:'\u{f00a0}',check:'\uf636',star:'\u{f01d4}',ac_unit:'\uf516'})[text]
 c.font=(font==='Fredoka'?'625 ':'')+size+'px '+font;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round'
 if(width){c.strokeStyle=edge;c.lineWidth=width;c.strokeText(text,x,y+.8)}
 c.fillStyle=fill;c.fillText(text,x,y)
}
function coin(x,y,r,colors=green){
 circle(x,y+3,r+1,'#032325');circle(x,y,r+1,'#065d35')
 circle(x,y,r,gradient(y-r,2*r,['#f9ffdf','#92f451','#309519','#146836']));circle(x,y,r-3,'#0d483d')
 circle(x,y,r-4.5,gradient(y-r+4,2*r-8,colors));glint(x-r*.53,y-r*.79,r*.16)
}
function prepare(){
 energy.prepare()
 sphere.prepare()
 victory.prepare()
 pondFinish.prepare()
 prepareSplash()
 contactShadow=layer(44,44)
 const occlusion=c.createRadialGradient(22,22,9,22,22,22)
 occlusion.addColorStop(0,'#000b20c9');occlusion.addColorStop(.45,'#000b2085');occlusion.addColorStop(1,'#000b2000')
 circle(22,22,22,occlusion)
 for(const [u,v] of [[275,251],[765,251],[1260,251],[275,751],[765,751]]){
  let el=layer(64,64)
  circle(32,32,32,'#092823');c.clip()
  c.drawImage(art['sunlit-marbles'],u-199,v-199,398,398,0,0,64,64)
  glass.push(el)
 }
 c=ctx
}
let rollingGlass=true
function marble(i,x,y,r=R,pose=sphere.identity){
 if(r<=0)return
 if(c===ctx&&pondMap.special.equipped)return pondMap.special.jewel(i,x,y,r,reduced?sphere.identity:pose)
 circle(x,y+2.5,r+.6,'#03181777');circle(x,y+.6,r+.5,'#132a2d')
 if(c===ctx&&pondMap.vault.set){
  const turn=reduced||!rollingGlass?0:pose[2]+pose[5]*.65
  return drawSetMarble(c,pondMap.vault.set.i,i,x,y,r,turn)
 }
 if(rollingGlass)sphere.draw(i,x,y,r,reduced?sphere.identity:pose)
 else c.drawImage(glass[i],x-r,y-r,r*2,r*2)
}
function leaf(x,y,r,a){
 if(art.paradise){
  c.save();c.shadowColor='#002c345c';c.shadowBlur=8;c.shadowOffsetY=5
  paradiseProp(0,x,y,r*2,a);c.restore();return
 }
 c.save();c.translate(x,y);c.rotate(a)
 for(let j=0;j<3;j++){
  c.beginPath();c.arc(0,j===0?3:0,r-j*.65,.14,tau-.14);c.lineTo(r*.22,0);c.closePath()
  c.fillStyle=j===0?'#002c2caa':j===1?'#e2fa50':gradient(-r,2*r,['#afd924','#58a20a','#18702e']);c.fill()
 }
 for(let k=1;k<13;k++)line(2,0,r*.9*cos(k*.45),r*.9*sin(k*.45),.9,'#eaff8244')
 c.restore()
}
function ripple(x,y,r,a){
 c.save();c.translate(x,y);c.scale(1,.85);c.globalAlpha=a
 for(let j=0;j<3;j++){
  c.beginPath();c.arc(0,0,r+j*3,j*1.8+.8,j*1.8+2.1)
  c.strokeStyle='#c8fff3';c.lineWidth=1.5-j*.3;c.stroke()
 }
 c.restore()
}
function board(){
 firstSteps.orient()
 const t=animTime
 if(pondBed){
  c.drawImage(pondBed,0,0,W,H)
  if(!reduced)pondLight.paint(t)
 }
 c.drawImage(base,0,0,W,H)
 scenery(t)
 if(!reduced)for(let i=0;i<10;i++){
  let x=(31+i*137)%W,y=(7+i*93)%H,phase=t*.8+i*18
  let r=2.8*max(0,sin(phase))**5
  if(r>.3)glint(x,y,r)
 }
 if(level!==10)funnel()
 riverShow()
 if(mode==='Rescue')rescue.paint()
 if(join)attraction()
 const guide=!ended&&!plunge&&!rescue.failing&&!shot&&!join&&!entry&&!wait&&(aim||!started||arm>=0)
 const hit=guide?target(angle):null
 if(guide){
  let d=min(hit.t,hypot(W,H)),a=angle
  c.save();c.beginPath();c.rect(wide?82:0,wide?0:80,wide?W-162:W,wide?H:H-200);c.clip()
  for(let j=64+(reduced?0:clock*23%14);j<d-7;j+=14){
   let {x,y}=origin(a,j);circle(x,y,3.45,'#003439c4');circle(x,y,2.35,'#fffee3')
  }
  c.restore()
 }
 // Drain along the original track. Score and marble positions stay frozen.
 const sinking=plunge>0
 if(sinking)drainWater()
 for(let j=0;j<balls.length;j++){
  if(ended&&mode!=='Frenzy')break
  const b=balls[j]
  if(b.s<=-R-9)continue
  if(b.s<R+4){emerge(b);continue}
  const s=sinking?drainPosition(j):b.s
  if(sinking&&s>=lengthPx){plungeBall(b,s);continue}
  const {x,y}=point(s)
  c.drawImage(contactShadow,x-R-6,y-R-4,D+14,D+14)
  marble(b.c,x,y,R,sphere.lane(b,s))
  c.globalAlpha=1
  if(b.ice){circle(x,y,R,'#a3ffff88');circle(x,y,R,'#e9ffff',2);label('ac_unit',x,y,21,'white','#2466a1',2,'Material')}
  if(b.buoy||b.key)rescue.marker(x,y,R,b.key)
  if(b.fly){light(x+7,y-8,13,'#ffdb13');label('star',x+7,y-8,18,'#fff883','#99500d',2,'Material')}
 }
 const {x,y}=anchor
 if(!reduced&&!fever){let u=t*.45%1;ripple(x,y+5,58+u*24,.35*(1-u))}
 const glow=feverGlow()
 if(fever){
  // One soft amber halo. Keep the frog and the two ammo colors unobstructed.
  c.save();c.globalAlpha=glow
  light(x,y+2,80,'#ffb013',.57)
  circle(x,y+3,54,'#ffbc2466',6)
  circle(x,y+3,54,'#fff090',1.65)
  c.restore()
 }
 let kick=reduced?0:sin(recoil/.19*PI)*6
 const load=reduced?1:clamp((.15-recoil)/.115)
 const seated=load*load*(3-2*load)
 const muzzle=origin(angle,37-kick-7*(1-seated))
 const specialLook=fever>0||pondMap.special.equipped
 const pose=shooter3d.shooter(angle,t,kick,specialLook,!!aim,reduced,pondMap.special.equipped&&!fever,
  specialLook?null:pondMap.vault.outfit)
 c.save()
 c.shadowColor='#002029b0';c.shadowOffsetY=7;c.shadowBlur=9
 c.drawImage(pose,x-112*.55,y-119*.55,224*.55,224*.55)
 c.restore()
 if(arm>=0)energy.held(c,arm,muzzle.x,muzzle.y,17*seated,clock,angle)
 else if(!swapAnim&&seated>0)marble(loaded,muzzle.x,muzzle.y,R*(.26+.74*seated),sphere.free(-PI/2,clock*2.35-(1-seated)*1.2))
 if(shot)flight()
 let award
 for(const f of fx){
  if(f.kind==='score')award=f
  else if(f.kind!=='rail')particles(f)
 }
 if(award){
  for(const f of fx)if(f.kind==='score'&&f!==award&&!reduced)drawAward(f,award.age)
  drawAward(award)
 }
 // The spare sits on the back of the frog, behind the firing axis at every angle.
 const p=origin(angle,-29-kick)
 coin(p.x,p.y,14,['#155145','#002730','#0b4c39'])
 if(!swapAnim){
  if(fever>1)energy.draw(c,[1,2,0][3-fever],p.x,p.y,10.5,clock)
  else marble(arm>=0?loaded:next,p.x,p.y,10.5,sphere.free(.35,clock*1.35))
 }
 hud()
 if(swapAnim){
  const q=swapAnim.age/.26
  for(let i=0;i<2;i++){
   let u=i?q:1-q
   const bend=sin(q*PI)*(i?-21:21)
   marble(i?next:loaded,mix(muzzle.x,p.x,u)+sin(angle)*bend,mix(muzzle.y,p.y,u)-cos(angle)*bend,mix(R,10.5,u))
  }
 }
 firstSteps.draw()
}
function attraction(){
 const {l,r,delay,gap}=join
 if(delay>0){
  const f=1-delay/.4
  for(const b of [l,r]){
   const p=point(b.s);light(p.x,p.y,30+f*10,'#ffae19')
   if(chainPower===2)circle(p.x,p.y,17+f*2,'#ffeb8c',2)
  }
  if(!reduced)for(let i=0;i<6;i++){
   let p=point(mix(l.s,r.s,(i+f*2)/8));glint(p.x,p.y+sin(i*7+f*6)*5,2+f*3)
  }
 }else if(!reduced){
  const d=min(gap,100)
  for(let j=0;j<3;j++){
   c.beginPath()
   for(let k=0;k<=d;k+=2){
    let p=point(r.s+k),q=point(r.s+k+1),a=atan2(q.y-p.y,q.x-p.x)
    let offset=(j-1)*(16+k*.04)+sin(k*.13+clock*45)*k*.05
    c.lineTo(p.x-sin(a)*offset,p.y+cos(a)*offset)
   }
   for(const [w,col] of [[16,'#ff640444'],[9,'#ff5500bb'],[5,'#ffb400'],[2,'#fffbc5']]){
    c.strokeStyle=col;c.lineWidth=w;c.stroke()
   }
  }
  let p=point(r.s);light(p.x,p.y,40,'#ff7a00')
 }
}
function bolt(p,q,t){
 let a=atan2(q.y-p.y,q.x-p.x)
 c.beginPath();c.moveTo(p.x,p.y)
 for(let j=1;j<12;j++){
  let d=sin(j*343+floor(t*24)*35)*7
  c.lineTo(mix(p.x,q.x,j/12)+d*sin(a),mix(p.y,q.y,j/12)-d*cos(a))
 }
 c.lineTo(q.x,q.y)
 for(const [w,col] of [[11,'#9c19ff72'],[5,'#db62ff'],[2,'#ffffff']]){c.strokeStyle=col;c.lineWidth=w;c.stroke()}
}
const rainbow=['#ff3a4b','#ff922c','#fef344','#60fa73','#32dbff','#9072ff','#fa89ff']
// A tapered, forked bolt. Continuous bends keep the white core connected
// to both ends without re-rolling the shape or touching gameplay randomness.
function echoArc(p,q,time,seed,strength){
 const dx=q.x-p.x,dy=q.y-p.y,d=hypot(dx,dy)
 if(d<1||strength<=0)return
 const nx=-dy/d,ny=dx/d,phase=seed*5+time*39
 const amp=min(7,d*.19),path=new Path2D()
 path.moveTo(p.x,p.y)
 const steps=d>40?11:7
 for(let k=1;k<=steps;k++){
  const u=k===steps?1:(k+.38*sin(k*4+seed))/steps
  const v=amp*sin(PI*u)*(.78*sin(phase+2.36*k)+.46*cos(.64*phase+1.1*k*k))
  const x=p.x+dx*u+nx*v,y=p.y+dy*u+ny*v
  path.lineTo(x,y)
  if(k===floor(steps*.46)){
   const bend=amp*(v<0?-1:1)
   path.lineTo(x+dx*.14+nx*bend,y+dy*.14+ny*bend)
   path.lineTo(x+dx*.11+nx*bend*1.3,y+dy*.11+ny*bend*1.3)
   path.lineTo(x+dx*.32+nx*bend*2,y+dy*.32+ny*bend*2)
   path.moveTo(x,y)
  }
 }
 c.save();c.globalAlpha=strength;c.lineJoin=c.lineCap='round'
 // Stack the same spectrum as the flight trail across each fork. Keep
 // its order consistent on both sides of the strike.
 const spacing=min(d/14,1.95)*(.58+.42*strength)*(seed&&dx<0?-1:1)
 c.lineWidth=19;c.strokeStyle='#6b35ff45';c.stroke(path)
 rainbow.forEach((col,k)=>{
  const offset=(k-3)*spacing
  c.save();c.translate(nx*offset,ny*offset)
  c.lineWidth=abs(spacing)+1.15;c.strokeStyle=col;c.stroke(path);c.restore()
 })
 c.lineWidth=1.45;c.strokeStyle='#ffffff';c.stroke(path)
 c.restore()
}
function surgeJet(p,q,time,seed,strength){
 const dx=q.x-p.x,dy=q.y-p.y,d=hypot(dx,dy)
 if(d<1||strength<=0)return
 c.save();c.translate(p.x,p.y);c.rotate(atan2(dy,dx))
 c.lineCap='round';c.lineJoin='round'
 const phase=seed*7+time*35
 for(const side of [-1,1,0]){
  const bend=side*min(13,d*.44)+sin(phase+side)*3
  c.beginPath();c.moveTo(0,0)
  if(side){
   // Each tongue trails off independently instead of closing on the spine.
   const tip=d*(side>0?.81:.64)
   c.bezierCurveTo(tip*.45,-bend*.18,tip*.56,bend*.97,tip,bend*.73)
  }else c.bezierCurveTo(d*.34,bend*1.65,d*.58,-bend*.52,d,0)
  c.globalAlpha=strength*(side ? .79 : 1)
  for(const [w,col] of [[16,'#ff3a003b'],[9,'#ff4a02'],[5,'#ffbb00'],[2.3,'#fffbd0']]){
   c.lineWidth=w*(side ? .53 : 1)*strength;c.strokeStyle=col;c.stroke()
  }
 }
 c.restore()
}
function powerImpact(f,t){
 const {nodes,pivot,from}=f.src,solar=f.kind==='surge'
 const connect=solar?surgeJet:echoArc
 if(reduced){
  nodes.forEach((p,j)=>light(p.x,p.y,22,solar?'#ff9c19':rainbow[j*3%7],.48*(1-t)))
  return
 }
 // The flight contracts into the hit. Both branches fade before pullback.
 const tail=clamp(t/.58)**2
 connect({x:mix(from.x,f.x,tail),y:mix(from.y,f.y,tail)},f,f.age,0,1-tail)
 const stagger=.29/max(pivot,nodes.length-1-pivot,1)
 for(let j=0;j<nodes.length;j++){
  const p=nodes[j],lag=abs(j-pivot)*stagger,u=clamp((t-lag)/(1-lag))
  if(p.pops&&u<.21){
   const r=R*(1-(u/.21)**2)
   c.drawImage(glass[p.c],p.x-r,p.y-r,2*r,2*r)
  }
  if(j!==pivot){
   const prev=nodes[j+Math.sign(pivot-j)],reach=clamp(1+(t-lag)/stagger)
   const end={x:mix(prev.x,p.x,reach),y:mix(prev.y,p.y,reach)}
   connect(prev,end,f.age,j+1,clamp((.84-t)/.44))
  }
  if(t<lag)continue
  const hot=(1-u)**2
  light(p.x,p.y,30,solar?'#ff6000':rainbow[j*3%7],hot)
  light(p.x,p.y,15,solar?'#ffcc24':'#59eaff',hot*(solar ? .85 : .45))
  c.save();c.globalAlpha=hot
  glint(p.x,p.y,12*hot)
  c.restore()
  for(let k=0;k<4;k++){
   const a=j*2.1+k*2.4,dist=(15+9*sin(a*4))*(1-hot)
   const x=p.x+cos(a)*dist,y=p.y+sin(a)*dist+9*u*u
   const r=(k%2?2:3)*sin(PI*sqrt(u))
   if(solar){
    c.save();c.translate(x,y);c.rotate(a);c.globalAlpha=1-u*u
    c.drawImage(splashes[k%2?1:2].flame,-6*r,-1.5*r,7*r,3*r);c.restore()
   }else{
    const col=rainbow[(j*4+k)%7]
    c.save();c.translate(x,y);c.rotate(a+u*3)
    box(-r,-r,2*r,2*r,r*.35,col);box(-r*.7,-r*.7,r,r,r*.2,'#ffffffbb');c.restore()
   }
  }
 }
}
function flight(){
 const {a,i,t}=shot,p=origin(a,t)
 if(!reduced){
  const start=origin(a,max(37,t-(i===-1?45:112)))
  if(i===-1&&pondMap.pass.wearing('trail')){
   for(let k=0;k<4;k++)glint(mix(start.x,p.x,k/5),mix(start.y,p.y,k/5)+sin(clock*32+k)*5,3+k)
  }
  if(i===2)bolt(start,p,clock)
  else if(i===1){
   rainbow.forEach((v,k)=>{let x=(k-3)*sin(a)*3,y=-(k-3)*cos(a)*3;line(start.x+x,start.y+y,p.x+x,p.y+y,3.5,v)})
  }else{
   let col=i===0?'#ff6704':color[shot.c]
   for(let k=1;k<=18;k++){
    let f=k/18,x=mix(start.x,p.x,f),y=mix(start.y,p.y,f)
    circle(x,y,13*f,col+'60');if(i===0)light(x,y,17*f,'#ffb007',.55)
   }
  }
 }
 if(i>=0)energy.draw(c,i,p.x,p.y,17,shot.spin+2*(clock-shot.spin),1)
 else marble(shot.c,p.x,p.y,R,sphere.shotPose(a,shot.spin,t-37))
}
// Pick one nearby clear patch per impact. Keep the points anchored there
// while the remaining marbles move and the next cascade forms.
const awardPositions=new WeakMap()
function awardPosition(f){
 if(awardPositions.has(f))return awardPositions.get(f)
 const left=wide?88:6,top=wide?7:76,bottom=H-(wide?36:132)
 const pieces=balls.filter(b=>b.s>0).map(b=>point(b.s))
 const dx=anchor.x-f.x,dy=anchor.y-f.y,dir=atan2(dy,dx)
 let best=Infinity,spot
 for(const d of [64,90,118]){
  for(let i=0;i<16;i++){
   const a=dir+i*PI/8
   const x=clamp(f.x+cos(a)*d,left+60,W-left-60)
   const y=clamp(f.y+sin(a)*d,top+54,bottom-30)
   const gap=(p)=>hypot(max(0,abs(p.x-x)-44),max(0,abs(p.y-y)-26))
   let cost=d+16*(1-cos(a-dir))+max(0,67-gap(anchor))*9+max(0,21-gap(f))*10
   for(const b of pieces)cost+=max(0,21-gap(b))*7
   if(cost<best){best=cost;spot={x,y}}
  }
 }
 awardPositions.set(f,spot)
 return spot
}
function particles(f){
 let {x,y,kind,src}=f,t=f.age/f.life,u=1-(1-t)**3
 c.save();c.globalAlpha=clamp((1-t)*2)
 if(kind==='fever'){
  c.translate(x,y-76-(reduced?0:u*17))
  awardText(f.text,0,0,22,'#fff373')
 }else if(kind==='rescue'){
  if(!reduced)y-=u*90
  light(x,y,30,'#ffff0c');c.drawImage(art.reward,x-25,y-17,50,34)
 }else if(kind==='splash'||kind==='spark'){
  matchSplash(f,t)
 }else if(kind==='echo'||kind==='surge'){
  powerImpact(f,t)
 }else if(kind==='fade'){
  light(x,y,15,color[f.c],.42*(1-t))
 }else if(reduced){
  circle(x,y,17,'#fff9bf',2)
 }else if(kind==='magic'){
  if(t<.63)for(const p of src)bolt({x,y},p,clock)
 }else{
  const burst=kind==='pop'||kind==='contact',seam=kind==='contact'
  const tint=seam?'#ffae1a':color[f.c]
  circle(x,y,10+u*(burst?27:12),'#cefaffbd',2*(1-t))
  if(burst){
   light(x,y,37*(1-t),tint,.85);glint(x,y,(seam?23:13)*(1-u))
   for(let j=0;j<(seam?18:10);j++){
    let a=2.4*j+x,d=(14+u*(19+(j*17)%29)),X=x+cos(a)*d,Y=y+sin(a)*d+23*t*t
    if(j%4===0)glint(X,Y,5*(1-t))
    else if(seam)line(X,Y,X-cos(a)*9,Y-sin(a)*9,2,'#fff899')
    else{circle(X,Y,3.6*(1-t),tint);circle(X-.6,Y-1,1.4*(1-t),'#ffffff')}
   }
  }
 }
 c.restore()
}
