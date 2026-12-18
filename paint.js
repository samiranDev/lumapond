// Cached scenery, carved track and glass sprites. All geometry is in board units.
let c=ctx,art={},glass=[],goldFrog,contactShadow
const gold=['#fffddd','#ffde58','#ffa820','#b4530a','#ffd336']
const timber=['#f9ab47','#cb6d24','#a34815','#843810','#ac5218']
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
 circle(x,y+3,r+1,'#42200c');circle(x,y,r+1,'#763f10')
 circle(x,y,r,gradient(y-r,2*r,gold));circle(x,y,r-3,'#824412')
 circle(x,y,r-4.5,gradient(y-r+4,2*r-8,colors));glint(x-r*.53,y-r*.79,r*.16)
}
function wood(x,y,w,h,r){
 box(x-1,y+4,w+2,h,r,'#24160999');box(x-1,y-1,w+2,h+3,r,'#713107')
 box(x,y,w,h,r,gradient(y,h,gold));box(x+3,y+3,w-6,h-6,r-3,'#693007')
 box(x+4,y+4,w-8,h-8,r-4,gradient(y,h,timber))
 box(x+9,y+5,w-18,3,2,'#ffca6a68')
}
function prepare(){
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
 const im=art['frog-shooter-top']
 goldFrog=layer(140,128);c.filter='hue-rotate(-37deg) saturate(1.65) brightness(1.12)'
 c.drawImage(im,0,0,140,128);c=ctx
}
function marble(i,x,y,r=R){
 if(r<=0)return
 circle(x,y+2.5,r+.6,'#03181777');circle(x,y+.6,r+.5,'#132a2d')
 c.drawImage(glass[i],x-r,y-r,r*2,r*2)
}
function leaf(x,y,r,a){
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
 const t=animTime
 c.drawImage(base,0,0,W,H)
 scenery(t)
 if(!reduced)for(let i=0;i<10;i++){
  let x=(31+i*137)%W,y=(7+i*93)%H,phase=t*.8+i*18
  let r=2.8*max(0,sin(phase))**5
  if(r>.3)glint(x,y,r)
 }
 funnel()
 if(join)attraction()
 const guide=!plunge&&!shot&&!join&&!entry&&!wait&&(aim||!started||arm>=0)
 let hit=guide?target(angle):null,lit=guide?affected(hit.b,arm):[]
 if(guide){
  let d=min(hit.t,hypot(W,H)),a=angle
  c.save();c.beginPath();c.rect(wide?82:0,wide?0:80,wide?W-162:W,wide?H:H-200);c.clip()
  for(let j=64+(reduced?0:clock*23%14);j<d-7;j+=14){
   let {x,y}=origin(a,j);circle(x,y,3.1,'#00343987');circle(x,y,2.35,'#fffee3')
  }
  c.restore()
 }
 // An insertion can push the head beyond the lip in one step. Start the
 // presentation at contact without moving the simulation or compressing gaps.
 const overrun=plunge?max(0,balls.at(-1).s-lengthPx):0
 const progress=plunge?1-plunge/sinkTime:0
 for(const b of balls){
  if(b.s<=-R-9)continue
  if(b.s<R+4){emerge(b);continue}
  const s=b.s-overrun+D*2*progress*(.45+.55*progress)
  if(plunge&&s>=lengthPx){plungeBall(b,s);continue}
  const {x,y}=point(s)
  c.drawImage(contactShadow,x-R-6,y-R-4,D+14,D+14)
  if(lit.includes(b)){light(x,y,28,'#ffce33');circle(x,y,R+2+sin(t*4)*.55,'#fffcd4',2.4)}
  marble(b.c,x,y)
  c.globalAlpha=1
  if(b.ice){circle(x,y,R,'#a3ffff88');circle(x,y,R,'#e9ffff',2);label('ac_unit',x,y,21,'white','#2466a1',2,'Material')}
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
 let muzzle=origin(angle,37-kick),h=(37/.36)*(1+.012*sin(t*3)),w=h*1312/1199
 c.save();c.translate(muzzle.x,muzzle.y);c.rotate(angle+PI/2)
 if(glow<1)c.drawImage(art['frog-shooter-top'],-w/2,-h*.14,w,h)
 if(glow>0){c.globalAlpha=glow;c.drawImage(goldFrog,-w/2,-h*.14,w,h)}
 c.restore()
 if(arm>=0){
  if(!fever&&!reduced&&!aim)for(let j=0;j<5;j++){
   let u=(t*1.3+j*.2)%1,d=37-u*21
   light(muzzle.x+cos(j*1.26+t)*d,muzzle.y+sin(j*1.26+t)*d,4,energy.tints[arm],sin(PI*u))
  }
  energy.draw(c,arm,muzzle.x,muzzle.y,17,t,72)
 }
 else if(!swapAnim)marble(loaded,muzzle.x,muzzle.y,R*(1-recoil/.19))
 if(shot)flight()
 for(const f of fx)if(f.kind!=='rail')particles(f)
 // The spare sits on the back of the frog, behind the firing axis at every angle.
 const p=origin(angle,-29-kick)
 coin(p.x,p.y,14,['#155145','#002730','#0b4c39'])
 if(!swapAnim){
  if(fever>1)energy.draw(c,[1,2,0][3-fever],p.x,p.y,10.5,animTime,72)
  else marble(arm>=0?loaded:next,p.x,p.y,10.5)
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
}
function attraction(){
 const {l,r,delay,gap}=join
 if(delay>0){
  const f=1-delay/.4
  for(const b of [l,r]){
   const p=point(b.s);light(p.x,p.y,30+f*10,'#ffae19')
   if(powerChain)circle(p.x,p.y,17+f*2,'#ffeb8c',2)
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
function flight(){
 const {a,i,t}=shot,p=origin(a,t)
 if(!reduced){
  const start=origin(a,max(37,t-(i===-1?45:112)))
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
 if(i>=0)energy.draw(c,i,p.x,p.y,17,animTime,72)
 else marble(shot.c,p.x,p.y)
}
function particles(f){
 let {x,y,kind,src}=f,t=f.age/f.life,u=1-(1-t)**3
 c.save();c.globalAlpha=clamp((1-t)*2)
 if(kind==='score'||kind==='fever'){
  const goldText=kind==='fever'||f.text.startsWith('×')
  let shift=kind==='fever'?76:32
  const textY=y<165&&kind==='score'?y+39+(reduced?0:u*16):y-shift-(reduced?0:u*17)
  label(f.text,clamp(x,wide?136:70,W-(wide?136:70)),clamp(textY,wide?20:104,H-(wide?25:151)),goldText?25:20,goldText?'#fff373':'#fcffec','#71420d',4)
 }else if(kind==='rescue'){
  if(!reduced)y-=u*90
  light(x,y,30,'#ffff0c');c.drawImage(art.reward,x-25,y-17,50,34)
 }else if(kind==='splash'||kind==='spark'){
  matchSplash(f,t)
 }else if(reduced){
  circle(x,y,17,'#fff9bf',2)
 }else if(kind==='magic'){
  if(f.c===2){if(t<.63)for(const p of src)bolt({x,y},p,clock)}
  else if(f.c===1)rainbow.forEach((v,j)=>circle(x,y,10+j*3+u*47,v,2.5))
  else{light(x,y,90*u,'#ff8612');circle(x,y,75*u,'#ffea61',5*(1-t));circle(x,y,90*u,'#ff8805',2)}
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
function hud(){
 let {pause,levelBtn,pads,watch}=layout
 const left=total-cleared
 if(wide){
  wood(7,14,71,H-28,29);label('Score',42,114,15);label(score,42,140,19)
  label('Wave',42,175,16);label(stage+' / 2',42,199,18)
  label(left+' left',42,235,15)
  wood(W-77,30,70,H-60,29)
 }else{
  wood(18,14,W-36,57,22)
  label('Score',123,31,15,'#fff299');label(score.toLocaleString('en-US'),123,52,24)
  line(175,24,175,60,2,'#74320d');line(177,24,177,60,1,'#ffb961')
  label('Wave '+stage+'/2',223,33,16);label(left+' left',289,33,14,'#fff299')
  box(193,46,116,13,6,'#f8b84e');box(194,45,114,12,6,'#522307')
  box(196,47,max(5,110*cleared/total),8,4,gradient(47,8,green))
  wood(58,H-89,274,65,24)
 }
 coin(levelBtn.x,levelBtn.y,31,['#fffb91','#ffbb23','#ff8412'])
 label('Level',levelBtn.x,levelBtn.y-10,13,'#7b3406','#ffed9a',1.5)
 label(level,levelBtn.x,levelBtn.y+9,24,'#ffffff','#913809',3.5)
 coin(pause.x,pause.y,28);label('pause',pause.x,pause.y,30,'white','#336407',2,'Material')

 for(let i=0;i<3;i++){
  const p=pads[i],x=p.x,y=p.y,on=i===arm
  if(on)light(x,y,46,'#fff70b')
  coin(x,y,29,['#552109','#130e24','#522b0a'])
  if(on)circle(x,y,30,'#fff9ad',3)
  c.save();if(!stock[i]&&!fever)c.globalAlpha=.5
  energy.draw(c,i,x,y,on?24:22,reduced?0:floor(animTime*18)/18,72);c.restore()
  circle(x+20,y+12,11,'#ffda52');circle(x+20,y+12,9,on?'#349603':'#683314')
  label(on?'check':fever?fever:stock[i],x+20,y+12,14,'#ffffed','#4c2608',1,on?'Material':'Fredoka')
  label(powers[i],x,y+33,15,'#fffbe5','#522909',3.5)
 }
 let info=entry?'Wave '+stage+'  ·  Get ready':fever?'Frog Fever  ·  '+fever+' free':arm>=0?intro[arm]:wait>0?(remaining?'Wave clear!':'Beautiful!'):!started?(level===2&&loaded!==2?'Tap the frog to swap':stage===2?'Wave 2  ·  Shoot when ready':loaded===2?'Aim at the red pair':'Tap the frog to swap'):mode==='Think'?'Think  ·  Take your time':mode==='Frenzy'?'Frenzy  ·  No loss':join?'Chain reaction!':'Tap the frog to swap'
 if(!wide){
  if(aim&&arm===-1)info='Release to shoot'
  if(arm>=0&&!fever)info=powers[arm]+'  ·  '+intro[arm]
  if(danger()>.04&&!aim&&!wait&&!entry)info=plunge?'Into the whirlpool!':'Watch the whirlpool!'
  label(info,195,H-116,16.5,'#fffde9','#003a39',4)
  if(!started&&!entry&&stage===1&&!trick&&!fever&&arm<0&&level===6){
   coin(watch.x,watch.y,18);label('play_arrow',watch.x,watch.y,22,'#ffffed','#166609',1,'Material')
  }
  if(level===3||level===11){
   marble(3,100,83,9);label(min(3,hunt)+'/3',126,83,14,'#fffde0','#053c3e',3)
  }
  if(!fever){
   label('Fever',168,83,14,'#fffbb1','#003739',3)
   for(let j=0;j<3;j++){
    const x=195+25*j
    box(x,79,23,9,4,'#0a3941');box(x+1,80,21,6,3,j<charge?gradient(80,6,gold):'#388082')
   }
  }else label('Frog Fever',195,84,16,'#fff892','#824308',3)
 }else{
  label(fever?'Free '+fever:charge+'/3',42,H-107,15,'#ffed6c')
  label('Fever',42,H-126,13)
 }
}
