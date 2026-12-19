// Terrain follows the distance samples used for collision. These five palettes
// and twelve small scenery sprites are shared across all route seeds.
const banks=[
 ['#063536','#135542','#4a997a','#87d5a3','#eaffbd',[8,8,4,3]],
 ['#072f32','#39483e','#948869','#cfbe92','#fff7cb',[0,2,1,3]],
 ['#121545','#213377','#4967b1','#6ebdf8','#e1fcff',[9,5,9,5]],
 ['#321c46','#6b405f','#b66f8b','#eaa9b8','#fff2ce',[10,6,10,6]],
 ['#382714','#7b461c','#be7927','#efb54f','#fff19c',[11,7,11,1]]
]
let mouthAngle=0,fall=null
// The four original props share one square atlas. Uniform destination sizes
// preserve every silhouette; none is a stretched full-board image.
function paradiseProp(i,x,y,size,turn=0){
 const img=art.paradise,w=img.width/2,h=img.height/2
 c.save();c.translate(x,y);c.rotate(turn)
 c.drawImage(img,(i%2)*w,floor(i/2)*h,w,h,-size/2,-size/2,size,size)
 c.restore()
}
function prop(i,x,y,size,turn=0){
 const img=art['bank-props'],w=img.width/4,h=img.height/3
 c.save();c.translate(x,y);c.rotate(turn)
 c.drawImage(img,(i%4)*w+3,floor(i/4)*h+3,w-6,h-6,-size/2,-size/2,size,size)
 c.restore()
}
function centerDistance(x,y){
 let d=1e9
 for(let i=0;i<path.length;i+=5){
  let p=path[i],a=p.x-x,b=p.y-y
  d=min(d,a*a+b*b)
 }
 return sqrt(d)
}
function ledge(a,b,inner,outer,side){
 const p=new Path2D()
 for(let i=0;i<=8;i++){
  const q=edge(mix(a,b,i/8),side*inner);p.lineTo(q.x,q.y)
 }
 for(let i=8;i>=0;i--){
  const q=edge(mix(a,b,i/8),side*(outer+sin(i*PI/8)*.9))
  p.lineTo(q.x,q.y)
 }
 p.closePath();return p
}
function sculptBanks(){
 const [deep,dark,mid,pale,gloss]=banks[world],rng=randomStream(level+229)
 const rail=section(0,lengthPx,0)
 c.save();c.lineCap=c.lineJoin='round'
 c.shadowColor='#00192f99';c.shadowBlur=14
 pathStroke(rail,'#00121fc4',D+24,6)
 c.shadowBlur=0
 pathStroke(rail,deep,D+23,4)
 pathStroke(rail,dark,D+21,2)
 pathStroke(rail,mid,D+19)
 pathStroke(rail,pale,D+14)
 pathStroke(rail,deep,D+6)
 for(const side of [-1,1]){
  let a=0
  while(a<lengthPx){
   const b=min(lengthPx,a+14+24*rng()),s=(a+b)/2
   const outer=R+8+.9*sin(s*.048+side)
   const p=edge(s,side*seam),q=edge(s,side*outer)
   const sun=(p.x-q.x)*.45+(p.y-q.y)*.89>0
   const g=c.createLinearGradient(p.x,p.y,q.x,q.y)
   ;[dark,sun?pale:gloss,pale,sun?pale:mid,sun?mid:dark].forEach((v,j)=>g.addColorStop([0,.14,.31,.74,1][j],v))
   const slab=ledge(a,b+.55,seam-.35,outer,side)
   c.save();c.fillStyle=g;c.fill(slab);c.clip(slab)
   c.fillStyle=rng()>.45?'#43313320':'#ffefab1d';c.fill(slab)
   const o=edge(a,side*seam),e=edge(a+2+rng()*3,side*(outer+2))
   line(o.x,o.y,e.x,e.y,1.1,'#19263533')
   line(o.x+1,o.y+.4,e.x+1,e.y+.4,.8,'#ffffc040')
   if(world===2){
    c.beginPath();c.moveTo(o.x,o.y);c.lineTo(q.x,q.y);const v=edge(b,seam*side)
    c.lineTo(v.x,v.y);c.fillStyle='#4afaff57';c.fill()
   }
   c.restore()
   a=b
  }
  pathStroke(section(0,lengthPx,side*(seam+.95)),gloss+'ac',.8)
 }
 c.restore()
}
function dressBanks(){
 const rng=randomStream(1369+level),types=banks[world][5]
 fall=world===1?findFall():null
 for(const side of [-1,1]){
  if(world<=1){
   // Irregular moss grows on the cap, leaving the water-facing bevel intact.
   for(let s=2;s<lengthPx-10;s+=2.5){
    const cover=.55*sin(s*.084+side)+.3*cos(.137*s+level)+.21*sin(s*.235)
    if(cover<.06||fall&&fall.side===side&&abs(s-fall.s)<14)continue
    const p=edge(s,side*(R+6.5+rng()*2))
    const r=.9+cover*2.3
    if(centerDistance(p.x,p.y)<R+r+.5)continue
    circle(p.x,p.y+1,r,'#33480f')
    for(let j=0;j<6;j++){
     const x=p.x+(rng()-.5)*r,y=p.y+(rng()-.5)*r
     circle(x,y,r*.64,world?'#65870d':'#147651')
     circle(x-.5,y-.9,r*.45,world?'#94b413':'#51ac48')
     circle(x-.9,y-1.2,r*.18,world?'#dcf337':'#a9ed66')
    }
   }
  }
  for(let s=25+rng()*47;s<lengthPx-36;s+=90+160*rng()){
   if(fall&&abs(fall.s-s)<38&&side===fall.side)continue
   const size=23+rng()*22,idx=types[floor(rng()*types.length)]
   const p=edge(s,side*(R+size*.40+2))
   if(centerDistance(p.x,p.y)<R+size*.35||hypot(p.x-anchor.x,p.y-anchor.y)<77+size/2)continue
   if(hypot(p.x-point(focus).x,p.y-point(focus).y)<56)continue
   if(wide?(p.x<103||p.x>W-103):(p.y<105||p.y>H-142))continue
   c.save();c.shadowColor='#001b2190';c.shadowOffsetY=4;c.shadowBlur=5
   prop(idx,p.x,p.y,size,rng()*.86-.43)
   c.restore()
  }
 }
 if(fall)drawFall(0,true)
}
function entranceSpace(){
 const p=path[0];c.translate(p.x,p.y);c.rotate(mouthAngle)
}
function drawEntrance(){
 const p=path[0],q=point(5)
 mouthAngle=atan2(q.y-p.y,q.x-p.x)
 const [deep,dark,mid,pale,gloss,types]=banks[world]
 c.save();entranceSpace()
 // A dark recess with a curved stone cap behind the mouth, open on the
 // forward side. The same tangent plane clips each incoming sphere.
 const r=R+2
 c.beginPath();c.arc(0,0,r,PI/2,PI*1.5)
 c.lineTo(19,-r);c.lineTo(19,r);c.closePath()
 const shade=c.createLinearGradient(-r,0,19,0)
 shade.addColorStop(0,'#01050d');shade.addColorStop(.51,'#001219');shade.addColorStop(1,'#00242600')
 c.fillStyle=shade;c.fill()
 for(let i=0;i<9;i++){
  const a=PI*(.5+i/9),b=a+PI/9+.006
  c.beginPath();c.arc(0,0,r+10,a,b);c.arc(0,0,r,b,a,true);c.closePath()
  const u=cos((a+b)/2),v=sin((a+b)/2)
  const g=c.createLinearGradient(u*r,v*r,u*(r+10),v*(r+10))
  ;[deep,mid,gloss,pale,dark].forEach((col,k)=>g.addColorStop([0,.28,.49,.73,1][k],col))
  c.fillStyle=g;c.fill();c.strokeStyle=dark;c.lineWidth=.6;c.stroke()
 }
 prop(types[0],-R-9,12,32,-mouthAngle)
 prop(types[1],-R-7,-13,24,-mouthAngle)
 // Match the cutout in emerge() to the curved lip of the arch.
 for(const [inset,stroke,width] of [[17,'#000913',8],[20,dark,5],[23,pale,2],[25,gloss,.85]]){
  c.beginPath();c.moveTo(0,-r);c.quadraticCurveTo(-inset,0,0,r)
  c.lineWidth=width;c.strokeStyle=stroke;c.stroke()
 }
 prop(types[0],-R-6,-4,21,-mouthAngle)
 c.restore()
}
function emerge(b){
 c.save();entranceSpace()
 // A rear hemisphere remains in the tunnel until it has cleared the lip.
 c.beginPath();c.moveTo(0,-R-2);c.quadraticCurveTo(-16,0,0,R+2)
 c.lineTo(3*D,R+6);c.lineTo(3*D,-R-6);c.closePath();c.clip()
 const p=point(b.s),a=path[0],dx=p.x-a.x,dy=p.y-a.y
 const x=b.s<0?b.s:dx*cos(mouthAngle)+dy*sin(mouthAngle)
 const y=b.s<0?0:dy*cos(mouthAngle)-dx*sin(mouthAngle)
 c.translate(x,y);c.rotate(-mouthAngle)
 c.drawImage(contactShadow,-R-6,-R-4,D+14,D+14)
 marble(b.c,0,0)
 circle(0,0,R,'rgba(0,12,25,'+(.68*clamp((R-b.s)/D))+')')
 if(b.ice){circle(0,0,R,'#a3ffff88');label('ac_unit',0,0,21,'white','#2466a1',2,'Material')}
 if(b.fly)label('star',7,-8,18,'#fff883','#99500d',2,'Material')
 c.restore()
}
// Spillways branch from the outside edge. Reject any footprint overlapping
// another lane, the frog, the HUD or the entrance. Keep the waterway continuous.
function findFall(){
 let best=null,score=-Infinity
 for(let s=62;s<lengthPx-62;s+=10)for(const side of [-1,1]){
  const p=edge(s,side*(R+8)),m=edges[round(s)]
  const nx=m.nx*side,ny=m.ny*side
  if(ny<.35)continue
  const dx=nx*.77,dy=ny*.77+.23
  const x=p.x+dx*39,y=p.y+dy*39
  if(x<(wide?105:23)||x>W-(wide?105:23)||y>H-(wide?24:154)||y<(wide?25:117))continue
  const clear=centerDistance(x,y)
  if(clear<45||centerDistance(p.x+dx*17,p.y+dy*17)<34||hypot(x-anchor.x,y-anchor.y)<89)continue
  const value=ny*29+min(clear,60)*.32-abs(s/lengthPx-.63)*62
  if(value>score){best={p,dx,dy,s,side};score=value}
 }
 return best
}
function drawFall(t,bed){
 const {p,dx,dy}=fall
 c.save();c.translate(p.x,p.y);c.rotate(atan2(-dx,dy))
 if(bed){
  prop(0,-17,1,24,-.6);prop(2,17,0,20,.2)
  const g=gradient(-6,47,['#017678','#58d6d8','#048491','#056d83','#75c9df','#dfffff'])
  c.beginPath();c.moveTo(-12,-6);c.bezierCurveTo(-9,6,-8,17,-12,39)
  c.quadraticCurveTo(0,44,12,39);c.bezierCurveTo(8,23,12,8,12,-6)
  c.closePath();c.fillStyle=g;c.fill()
  for(let i=-10;i<=10;i+=2){
   c.beginPath();c.moveTo(i,-5);c.bezierCurveTo(i*.96,7,i*.69,22,i*1.18,39)
   c.strokeStyle=i%4?'#eaffff77':'#00628260';c.lineWidth=1.15;c.stroke()
  }
  light(0,40,23,'#47caff',.36)
 }else{
  for(let i=0;i<11;i++){
   const f=(t*(1.1+i*.04)+i*.618)%1,y=36*f*f
   const x=(i-5)*1.85*(1-.17*sin(PI*f))
   c.globalAlpha=.69*sin(f*PI);line(x,y,x*1.05,y+6,1.25,'#dfffff')
   const q=(t*1.6+i*.382)%1
   c.globalAlpha=.85*(1-q);circle((i-5)*3,40-7*sin(PI*q),1.9,'#ecffff')
  }
 }
 c.globalAlpha=.85
 for(let j=0;j<36;j++)circle(17*sin(j*7.8),40+5*cos(j*4.5),.65+j%4*.48,'#d9ffffa0')
 if(!bed)ripple(0,41,12+(t*.8%1)*12,.56*(1-(t*.8%1)))
 c.restore()
}
function channelMotion(t){
 if(fall)drawFall(t,false)
}
