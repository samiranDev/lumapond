// The final match drives one clock for the two running lights, their
// return to the shooter and the lotus. Nothing in this file awards points.
const finishDuration=2.48
const pondFinish=(()=>{
 const start=.12,runTime=1.32,flight=.43,meet=start+runTime+flight
 const smooth=t=>(t=clamp(t),t*t*(3-2*t))
 const ease=t=>(t=clamp(t),t-.76*sin(t*tau)/tau)
 const fade=(t,a,b)=>smooth((t-a)/(b-a))
 const palette=[
  ['#0078db','#02e5ff','#b1ffff','#ffffff'],
  ['#ff6d02','#ffae06','#fff495','#fffdea']
 ]
 let from=0,branches=[],petals=[],halos=[],chord,playingNode=null
 function stamp(draw){
  const el=document.createElement('canvas')
  el.width=el.height=256
  const g=el.getContext('2d')
  g.translate(128,128);g.scale(1.25,1.25)
  draw(g)
  return el
 }
 function prepare(){
  halos=['#00cfff','#ffad0c','#ff559e'].map(color=>stamp(g=>{
   const grad=g.createRadialGradient(0,0,0,0,0,100)
   ;['#ffffe9',color+'e0',color+'66',color+'18',color+'00'].forEach((s,i)=>grad.addColorStop(i/4,s))
   g.fillStyle=grad;g.fillRect(-101,-101,202,202)
  }))
  // Symmetric lens, a shaded fold on the far side and thin sunlit edges.
  petals=[['#ffdcec','#ff70ad','#e52367','#982156'],['#fffce8','#ffb687','#ff5292','#c63767'],
          ['#fffbc2','#ffdf4f','#ff972f','#da4560']].map(colors=>stamp(g=>{
   function fill(d,paint,line,w=1){
    const p=new Path2D(d);g.fillStyle=paint;g.fill(p)
    if(line){g.strokeStyle=line;g.lineWidth=w;g.stroke(p)}
   }
   const grad=g.createLinearGradient(0,-93,0,85)
   colors.forEach((col,i)=>grad.addColorStop(i/3,col))
   g.lineJoin='round'
   fill('M0 95 C-96 27 -48 -53 0 -96 C48 -53 96 27 0 95',grad,'#fff0c4',3)
   fill('M0 -92 Q-26 1 0 91 C-72 43 -48 -42 0 -92','#79144e40')
   fill('M0 -91 Q60 -5 2 85 Q98 4 0 -91','#ffedbd96')
   fill('M-4 -83 Q-35 -8 -6 67 Q-24 -1 -4 -83','#fffced89')
   fill('M4 -84 Q33 -45 32 -15 Q24 -47 4 -84','#ffffffd6')
   fill('M-3 -80 Q-41 -38 -37 -7 Q-29 -45 -3 -80','#fffbe3bc')
  }))
  chord=music()
 }
 function glow(x,y,r,i,alpha=1){
  if(r<=0||alpha<=0)return
  c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=alpha
  c.drawImage(halos[i],x-r,y-r,2*r,2*r);c.restore()
 }
 function begin(distance){
  from=clamp(distance,0,lengthPx)
  branches=[0,lengthPx].map((end,i)=>{
   const p=point(end),dx=anchor.x-p.x,dy=anchor.y-p.y
   const side=i?1:-1,arc=min(105,hypot(dx,dy)*.35)
   // A bowed path into the center, with a shared arrival time on any route.
   const mid={x:clamp((p.x+anchor.x)/2+side*arc,32,W-32),
              y:clamp((p.y+anchor.y)/2-arc,42,H-42)}
   const count=max(1,round(abs(end-from)/82)),beads=[]
   for(let j=0;j<count;j++){
    const s=(j+.5)/count
    let a=0,b=1
    for(let k=0;k<15;k++){const m=(a+b)/2;if(ease(m)<s)a=m;else b=m}
    beads.push({...point(mix(from,end,s)),at:start+runTime*(a+b)/2,seed:i*21+j})
   }
   return {end,i,beads,p,mid}
  })
  victory.warm()
 }
 function head(b,t){
  const u=(t-start)/runTime
  if(u<1)return point(mix(from,b.end,ease(u)))
  const f=smooth((t-start-runTime)/flight),v=1-f
  return {x:v*v*b.p.x+2*v*f*b.mid.x+f*f*anchor.x,
          y:v*v*b.p.y+2*v*f*b.mid.y+f*f*anchor.y}
 }
 function wake(b,t){
  const {i,end}=b,col=palette[i],age=t-start
  if(age<=0)return
  const q=mix(from,end,ease(age/runTime))
  c.save();c.lineCap='round';c.lineJoin='round'
  const lightness=fade(t,start,start+.18)*(1-fade(t,meet-.16,meet+.36))
  if(lightness>0&&abs(q-from)>2){
   c.globalAlpha=lightness
   const path=section(min(q,from),max(q,from),0)
   pathStroke(path,col[0]+'38',seam*1.75);pathStroke(path,col[1]+'1c',seam*1.15)
   for(const sign of [-1,1]){
    const lip=section(min(q,from),max(q,from),sign*(seam-.5))
    pathStroke(lip,col[1]+'90',4);pathStroke(lip,col[2],1.25)
   }
  }
  for(const {x,y,at,seed} of b.beads){
   const k=clamp((t-at)/.65)
   if(k<=0||k>=1)continue
   glow(x+sin(seed)*7,y-28*k,7,b.i,sin(PI*k)*.66)
  }
  c.restore()
  // Tapered continuous curves keep even a very fast sweep connected
  // on a long board. Sample in seconds instead of persisting old frames.
  if(t>meet+.20)return
  const opacity=fade(t,start,start+.09)*(1-fade(t,meet,meet+.19))
  c.save();c.globalAlpha=opacity;c.lineCap='round';c.lineJoin='round'
  const strip=[]
  for(let j=0;j<=52;j++)strip.push(head(b,t-j*.004))
  for(let layer=0;layer<4;layer++){
   const radius=[13,8,5,2.3][layer]
   c.beginPath()
   for(const side of [1,-1])for(let j=0;j<=52;j++){
    const k=side===1?j:52-j,p=strip[k],a=strip[max(0,k-1)],d=strip[min(52,k+1)]
    const dx=a.x-d.x,dy=a.y-d.y,inv=1/(hypot(dx,dy)||1)
    const w=(1-k/52)*(radius*side+sin(k*.16+t*14)*(layer===3?3:0))
    c.lineTo(p.x+dy*inv*w,p.y-dx*inv*w)
   }
   c.fillStyle=col[layer]+['84','bd','e8','ff'][layer];c.closePath();c.fill()
  }
  const p=strip[0]
  glow(p.x,p.y,38,i,.87)
  circle(p.x,p.y,8,col[2]);circle(p.x,p.y,5.4,'#ffffff')
  glint(p.x,p.y,14+2*sin(19*t))
  c.restore()
 }
 function pearl(b,t){
  const col=palette[b.i]
  for(const jewel of b.beads){
   const {x,y,at,seed}=jewel,u=t-at
   if(u<-.18||u>.52)continue
   const lift=fade(u,-.18,-.025),pop=fade(u,.015,.18)
   const radius=9*lift*(1-pop)
   c.save();c.translate(x,y)
   if(radius>.2){
    glow(0,0,22,b.i,.56*lift)
    circle(0,1,radius,'#a75108')
    circle(0,0,radius,gradient(-radius,radius*2,['#fffff3','#ffef55','#ff920a','#ffe94e']))
    c.drawImage(medal,-radius*.92,-radius*.92,radius*1.84,radius*1.84)
   }
   if(u>0){
    const s=u/.52
    for(let j=0;j<5;j++){
     const a=seed*5+j*tau/5,r=9+(24+14*sin(seed+j))*(1-(1-s)**3)
     const X=cos(a)*r,Y=sin(a)*r+34*s*s-16*s
     c.globalAlpha=(1-s*s)*fade(u,0,.045)
     line(X-cos(a)*7*(1-s),Y-sin(a)*7*(1-s),X,Y,2.2*(1-s)+.15,col[2])
     circle(X,Y,(1-s)*2.1,'#ffffdd')
    }
    c.globalAlpha=1
    const burst=sin(PI*clamp(u/.29))
    glow(0,0,27,b.i,burst*.55)
    if(burst>.01)glint(0,0,burst*12)
   }
   c.restore()
  }
 }
 function blossom(t){
  const age=t-meet
  if(age<-.11)return
  c.save();c.translate(anchor.x,anchor.y)
  const base=fade(age,-.11,.22)
  glow(0,0,155,1,base*.53)
  for(let row=0;row<3;row++){
   const n=[12,10,8][row],v=clamp((age+.10-row*.067)/.43)
   if(!v)continue
   const a=smooth(v),spread=1-(1-v)**3+.085*sin(PI*v)**2
   c.save();c.globalAlpha=a
   c.rotate(.28*(1-a)*(row%2?-1:1)+row*.32)
   for(let j=0;j<n;j++){
    c.rotate(tau/n)
    const len=(95-row*16)*spread,w=(55-row*5)*a
    c.drawImage(petals[row],-w/2,-len-27,w,len+9)
   }
   c.restore()
  }
  for(let i=0;i<34;i++){
   const a=i*2.4,d=clamp((age-i%4*.029)/.72),r=49+(78+(i*17)%58)*(1-(1-d)**2)
   if(!d)continue
   const x=r*cos(a),y=r*sin(a)-24*d+48*d*d
   const size=sin(PI*d)
   if(i%3===0)glint(x,y,size*8)
   else{
    c.save();c.translate(x,y);c.rotate(a+1.7*d)
    const w=size*(4+5*abs(cos(d*7+i)))
    c.drawImage(petals[i%2+1],-w/2,-9*size,w,18*size)
    c.restore()
   }
  }
  c.restore()
 }
 function draw(){
  const t=finishDuration-wait
  if(!branches.length||reduced||(!wait&&!ended)||remaining)return
  c.save()
  c.fillStyle='rgba(0,21,45,'+(.34*fade(t,.15,.58))+')'
  c.fillRect(0,0,W,H)
  for(const b of branches){wake(b,t);pearl(b,t)}
  blossom(t)
  c.restore()
 }
 // The music and the visuals share the same travel curve. Render once,
 // then start the buffer at the right sample after a pause or speed change.
 function music(){
  const sr=44100,out=new Float32Array(Math.ceil(finishDuration*sr))
  function tone(at,hz,vol,life,bend=0){
   const k=round(at*sr)
   for(let j=0;j<life*sr&&j+k<out.length;j++){
    const t=j/sr,f=t/life
    const phase=tau*(t*hz+bend*(1-Math.exp(-t*80)))
    out[k+j]+=vol*(1-Math.exp(-t*320))*(1-f)**3*(sin(phase)+.14*sin(phase*2.002))
   }
  }
  const scale=[330,392,440,494,587,659,784,880]
  for(let i=0;i<16;i++){
   const u=i/15,t=start+.08+(runTime-.17)*(.67*u+.33*smooth(u))
   tone(t,scale[floor(i/2)]*(i%2?1.12:1),.064,.25,.88)
  }
  for(let i=0;i<5;i++)tone(start+runTime+i*.06,[392,494,587,784,988][i],.057,.34)
  for(const hz of [261.63,392,523.25,659.25,1046.5])tone(meet,hz,.052,.60)
  tone(meet,105,.14,.28,2)
  return out
 }
 function soundAt(left){
  if(!ac||film||!sound||document.hidden||reduced)return
  const rate=slow ? .5 : 1
  if(playingNode&&notes.has(playingNode)&&playingNode.playbackRate.value===rate)return
  if(playingNode&&notes.has(playingNode))playingNode.stop()
  const buffer=ac.createBuffer(1,chord.length,44100)
  buffer.copyToChannel(chord,0)
  const node=ac.createBufferSource()
  playingNode=node;node.buffer=buffer;node.playbackRate.value=rate
  node.connect(ac.destination);notes.add(node);node.onended=()=>notes.delete(node)
  node.start(0,max(0,finishDuration-left))
 }
 return {prepare,begin,draw,soundAt,music}
})()
function riverShow(){
 if(reduced)return
 if((wait||ended)&&!remaining&&!balls.length){pondFinish.draw();return}
 if(!entry||stage!==1)return
 const elapsed=traceTime+feedDuration-entry
 const u=elapsed/traceTime
 if(u>1.4)return
 const s=lengthPx*u
 c.save()
 // Tapered comet wake, with two reflected highlights on the banks.
 for(let k=23;k>=0;k--){
  const d=s-k*9
  if(d<0||d>lengthPx)continue
  const p=point(d),a=(1-k/24)**1.4
  light(p.x,p.y,16,'#ff9b12',a*.78)
  circle(p.x,p.y,4*a,'#fff7ad')
  if(k%3===0)for(const sign of [-1,1]){
   const q=edge(d,sign*seam)
   circle(q.x,q.y,2*a,'#fff9b8')
  }
 }
 {
  const p=point(s),q=point(s-6)
  c.globalAlpha=clamp((1.14-u)*7)
  c.translate(p.x,p.y);c.rotate(atan2(p.y-q.y,p.x-q.x))
  light(0,0,35,'#ffbd17')
  for(const sign of [-1,1]){
   c.beginPath();c.ellipse(0,sign*8,10,3.5+sin(elapsed*79)*1.4,sign*.82,0,tau)
   c.fillStyle='#fffde6df';c.fill()
  }
  circle(4,0,4.7,'#954211');circle(-2,0,6.7,'#ffb600');circle(-2,-1,5,'#fffcd7')
  glint(-6,-2,6)

 }
 c.restore()
}
