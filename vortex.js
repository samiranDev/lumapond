// One cached spiral current for every pond. Material, opening angle and outer
// radius come from the actual endpoint, including on mirrored/compact routes.
let currentTile,pool,plunge=0
// Once the front crosses the lip, the pool draws the entire line in.
let sinkTime=0,drainSpan=0,drainGap=0,drainLast=0
function startDrain(){
 const n=balls.length,head=balls[n-1].s
 drainGap=max(0,head-balls[0].s-(n-1)*D)
 drainSpan=.32+min(1.8,(n-1)*.065)+min(.85,drainGap/1290)
 plunge=sinkTime=drainSpan+.45
 drainLast=0
}
function drainPosition(i){
 const elapsed=sinkTime-plunge,head=balls.at(-1).s
 const u=clamp(elapsed/drainSpan)
 const close=1-(1-u)**3
 const start=balls[i].s-(head-lengthPx),packed=lengthPx-(balls.length-1-i)*D
 // Gaps close progressively. Keep one diameter between connected centers.
 const travel=((balls.length-1)*D+1.6*D)*u*(.38+u*.62)
 return mix(start,packed,close)+travel
}
function drainSound(){
 if(!sound||!ac||film||document.hidden)return
 const n=floor((sinkTime-plunge)/.106)
 if(n<=drainLast||sinkTime-plunge>drainSpan)return
 drainLast=n
 const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime
 const f=330+230*plunge/sinkTime+40*sin(n*2.5)
 o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*.47,t+.095)
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.045,t+.007);g.gain.exponentialRampToValueAtTime(.0001,t+.134)
 o.connect(g);g.connect(ac.destination);notes.add(o);o.onended=()=>notes.delete(o);o.start();o.stop(t+.14)
}
function drainWater(){
 const t=sinkTime-plunge,{x,y,r}=pool
 const force=clamp(t/.23)*clamp(plunge/.35)
 c.save();c.globalAlpha=force;c.lineCap='round'
 for(const sign of [-1,1]){
  const lip=section(max(0,lengthPx-365),lengthPx-15,sign*seam)
  pathStroke(lip,'#07ceff8a',4);pathStroke(lip,'#98faffeb',1.2)
 }
 for(let k=0;k<16;k++){
  const u=(k*.618+t*1.67)%1,a=lengthPx-300*(1-u*u),z=sin(k*61)*D*.42
  const q=edge(a,z),p=edge(min(lengthPx,a+14*u),z)
  c.globalAlpha=force*sin(u*PI)
  line(q.x,q.y,p.x,p.y,1.6,'#d5fffb')
 }
 c.translate(x,y)
 for(let j=0;j<3;j++){
  const a=-t*6.5+j*tau/3
  c.beginPath()
  for(let k=0;k<=30;k++){
   const u=k/30,d=r*(1.62-1.46*u),angle=a-u*3.6
   c.lineTo(d*cos(angle),d*sin(angle))
  }
  c.globalAlpha=.78*force;c.strokeStyle='#48e6ff88';c.lineWidth=5;c.stroke()
  c.strokeStyle='#e6ffff';c.lineWidth=1.4;c.stroke()
 }
 const u=clamp((t-drainSpan)/.45)
 if(u>0){
  c.globalAlpha=sin(PI*u)
  for(let i=0;i<2;i++)circle(0,0,r*.6+u*(35+16*i),'#b2fffa',1.6)
  for(let j=0;j<17;j++){
   const a=tau*j/17,d=(28+j%5*8)*u
   circle(cos(a)*d,sin(a)*d+35*u*(u-1),1.5+j%3*.5,'#f1ffff')
  }
 }
 c.restore()
}
function waterSpiral(){
 const n=192,tile=document.createElement('canvas')
 tile.width=tile.height=n
 const g=tile.getContext('2d'),data=g.createImageData(n,n)
 const stops=[[0,1,7,24],[.21,1,13,39],[.34,0,46,88],[.52,0,143,178],[.73,9,211,208],[.91,4,105,149],[1,3,45,76]]
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const u=(x+.5)*2/n-1,v=(y+.5)*2/n-1,r=hypot(u,v)
  if(r>=1)continue
  const a=atan2(v,u),q=a-3.6*r-.8*Math.log(.13+r)
  const w=sin(6*q+4*r)+.41*sin(13*q-9*r)+.22*sin(24*q+8*r)
  const rr=clamp(r+.019*w)
  let j=1
  while(j<stops.length-1&&stops[j][0]<rr)j++
  const lo=stops[j-1],hi=stops[j],t=(rr-lo[0])/(hi[0]-lo[0])
  const surf=clamp((r-.25)*6)*clamp((1-r)*8)
  const band=.5+.5*cos(5*q+.3*w+sin(3*q+4*r))
  const mist=.5+.5*sin(q*17+.6*w)
  const foam=surf*(.67*band**10+.23*mist**7+.32*(.5+.5*cos(9*q+6*r))**18)
  const shimmer=surf*(.11*w+.08*cos(37*q+.6*w))
  const off=(y*n+x)*4
  for(let k=0;k<3;k++){
   const bed=mix(lo[k+1],hi[k+1],t)*(1+shimmer)
   data.data[off+k]=mix(bed,255,clamp(foam))
  }
  data.data[off+3]=255*clamp((1-r)*96)
 }
 g.putImageData(data,0,0)
 return tile
}
function outlet(){
 currentTile??=waterSpiral()
 const p=point(lengthPx),back=point(lengthPx-19)
 let clearance=100
 for(let s=0;s<lengthPx-78;s+=3){
  const q=point(s);clearance=min(clearance,hypot(p.x-q.x,p.y-q.y))
 }
 const r=clamp(min(clearance-R-7,p.x-6,W-p.x-6,p.y-6,H-p.y-6,
   hypot(p.x-anchor.x,p.y-anchor.y)-63,wide?W-p.x-85:H-p.y-126),R+3,26)
 const a=atan2(back.y-p.y,back.x-p.x),gap=Math.asin(min(.9,(R+1)/r))
 pool={...p,r,a,gap}
 const [deep,dark,mid,pale,hi,types]=banks[world]
 c.save();c.translate(p.x,p.y);c.rotate(a)
 function rim(rad,w,col,dy=0){
  c.save();c.translate(dy*sin(a),dy*cos(a));c.beginPath()
  c.arc(0,0,rad,gap,tau-gap)
  c.lineCap='round';c.lineWidth=w;c.strokeStyle=col;c.stroke();c.restore()
 }
 rim(r+4,13,'#041b2b80',6);rim(r+4,12,deep,3);rim(r+4,11,dark)
 const step=(tau-2*gap)/11
 for(let j=0;j<11;j++){
  const lo=gap+j*step+.013,up=lo+step-.023,m=(lo+up)/2
  const radial=c.createRadialGradient(0,0,r-1,0,0,r+10)
  const sun=sin(m+a+.5)<0
  ;[deep,mid,hi,sun?pale:mid,dark].forEach((v,k)=>radial.addColorStop([0,.16,.38,.78,1][k],v))
  c.beginPath();c.arc(0,0,r+10,lo,up);c.arc(0,0,r-1,up,lo,true)
  c.fillStyle=radial;c.fill()
 }
 rim(r+.5,2.6,'#432919');rim(r+1.1,1.45,'#ffd772')
 for(const sign of [-1,1]){
  const b=sign*gap
  prop(types[0],(r+7)*cos(b),(r+7)*sin(b),17,-a)
 }
 c.restore()
}
function danger(){
 if(!balls.length||mode==='Frenzy')return 0
 return clamp(1-(lengthPx-balls.at(-1).s)/(5*D))
}
function funnel(){
 const {x,y,r,a,gap}=pool,t=animTime,heat=danger()
 c.save();c.translate(x,y)
 // Pull the surface color out into the trough so the whirlpool has an inlet.
 c.save();c.rotate(a)
 const lip=c.createLinearGradient(r*.45,0,r+12,0)
 lip.addColorStop(0,'#01c0ca');lip.addColorStop(.5,'#067fa8');lip.addColorStop(1,'#067fa800')
 c.fillStyle=lip;c.fillRect(0,-R,r+12,D)
 for(let j=-2;j<=2;j++){
  const f=(t*.85+j*.38+1)%1
  const d=r+8-15*f,v=j*R*.36
  c.globalAlpha=.72*sin(f*PI)
  line(d,v,d-6,v+1,1.1,'#e5fffb')
 }
 c.restore()
 c.save();c.rotate(-t*1.18)
 c.drawImage(currentTile,-r,-r,2*r,2*r);c.restore()
 const depth=c.createLinearGradient(0,-r,0,r)
 depth.addColorStop(0,'#00152e92');depth.addColorStop(.54,'#001a3100');depth.addColorStop(1,'#bdfafa42')
 circle(0,0,r,depth)
 for(let i=0;i<26;i++){
  const f=(t*.37+i*.618)%1,u=i*2.4-f*(3.5+f*2.4),d=r*(.94-.67*f)
  c.globalAlpha=.89*sin(PI*f)
  if(i%4)circle(d*cos(u),d*sin(u),.52+i%3*.26,'#f1ffff')
  else{
   c.beginPath();c.arc(0,0,d,u,u+.22);c.lineWidth=1.45;c.strokeStyle='#c5ffff';c.stroke()
  }
 }
 c.globalAlpha=1
 for(const angle of [a+gap+.19,a+PI,a-gap-.19]){
  const X=(r+5.5)*cos(angle),Y=(r+5.5)*sin(angle)
  circle(X,Y,3.8,'#52311b');circle(X,Y,3.15,'#ffdc80')
  circle(X,Y,2.28,heat>.04?'#ff5815':'#00a9b1')
  circle(X-.66,Y-.92,.96,'#ffffff')
  if(heat>0)light(X,Y,9+heat*8,'#ff6015',heat*.9)
 }
 if(heat>0){
  const glow=reduced?1:.86+.14*sin(t*4)
  c.shadowBlur=10*heat;c.shadowColor='#ff5514'
  c.beginPath();c.arc(0,0,r+.6,a+gap,a+tau-gap)
  c.strokeStyle='#ff6814';c.globalAlpha=(.35+heat*.65)*glow;c.lineWidth=3.5;c.stroke()
  c.strokeStyle='#fff59a';c.lineWidth=1.3;c.stroke()
 }
 c.restore()
}
function plungeBall(b,s){
 const t=clamp((s-lengthPx)/(D*1.55))
 if(t>=1)return
 const {x,y,r,a}=pool
 const radius=R*(1-t*t*(3-2*t)),orbit=sin(t*PI)*r*.47
 c.save();c.translate(x,y)
 // Enter pointing along the tangent. Let the water cover the glass as it sinks.
 const theta=a+PI-t*6.2,X=orbit*cos(theta),Y=orbit*sin(theta)
 c.globalAlpha=1-t**3
 marble(b.c,X,Y,radius,sphere.lane(b,s))
 circle(X,Y,radius,'rgba(0,63,99,'+(.78*t)+')')
 c.globalAlpha=sin(PI*t)
 for(let j=0;j<14;j++){
  const theta=j*2.4-t*2.1,dist=r*(.25+sin(PI*t)*(.5+j%3*.2))
  circle(cos(theta)*dist,sin(theta)*dist-8*sin(PI*t),1+j%3*.64,'#d8ffff')
 }
 c.restore()
}