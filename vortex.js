// One cached spiral current for every pond. Material, opening angle and outer
// radius come from the actual endpoint, including on mirrored/compact routes.
let currentTile,pool,plunge=0
const sinkTime=.82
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
 const t=clamp((s-lengthPx)/D)
 if(t>=1)return
 const {x,y,r,a}=pool
 const radius=R*(1-t*t*(3-2*t)),orbit=sin(t*PI)*r*.32
 c.save();c.translate(x,y)
 // Enter pointing along the tangent. Let the water cover the glass as it sinks.
 const theta=a+PI-t*5,X=orbit*cos(theta),Y=orbit*sin(theta)
 c.globalAlpha=1-t**3
 marble(b.c,X,Y,radius)
 circle(X,Y,radius,'rgba(0,63,99,'+(.78*t)+')')
 c.globalAlpha=sin(PI*t)
 for(let j=0;j<14;j++){
  const theta=j*2.4-t*2.1,dist=r*(.25+sin(PI*t)*(.5+j%3*.2))
  circle(cos(theta)*dist,sin(theta)*dist-8*sin(PI*t),1+j%3*.64,'#d8ffff')
 }
 c.restore()
}
