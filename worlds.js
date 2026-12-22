// All water and route art is decorative. The shot and its guide use course.js.
// The floor, lip and reflected sky are lit as one continuous concave cross section.
const materials=[
 // floor, reflected light, edge, entrance accent
 [[112,70,200],[210,173,255],[252,239,255],'#f5dbff'],
 [[18,117,157],[85,248,212],[209,255,239],'#ffde62'],
 [[65,78,193],[98,203,255],[225,255,255],'#9eeaff'],
 [[177,61,140],[255,155,211],[255,232,250],'#ffcede'],
 [[184,85,42],[255,189,64],[255,250,170],'#ffef8c']
]
const finishNames=['Carved','Water glass','Satin']
let routeFinish=0
let sunlitRipples=true,pondBed
let seam=17.6
let edges=[],edgePath=[],stream=[],springs=[]
// The two surfaces share the exact artwork, uniform crop, tint and light field.
function waterLayer(){
 const locations=paintWaterBed(c,W,H,wide,world)
 if(locations)springs=locations
}
function paintWaterBed(c,W,H,wide,world){
 let locations
 c.save()
 if(wide){c.translate(0,H);c.rotate(-PI/2)}
 const a=wide?H:W,b=wide?W:H
 c.filter='brightness(1.24) saturate(1.27)'
 if(!world){
  for(const [im,alpha] of [[art.water,1],[art['sunlit-water'],.44]]){
   let k=max(a/im.width,b/im.height)
   c.globalAlpha=alpha;c.drawImage(im,(a-im.width*k)/2,(b-im.height*k)/2,k*im.width,k*im.height)
  }
 }else{
  const img=art.environments,sw=img.width/4-4,sh=img.height
  const k=max(a/sw,b/sh),w=sw*k,h=sh*k,x=(a-w)/2,y=(b-h)/2
  c.drawImage(img,img.width*(world-1)/4+2,0,sw,sh,x,y,w,h)
  const loc=(u,v)=>wide?{x:y+v*h,y:H-x-u*w}:{x:x+u*w,y:y+v*h}
  locations=[[],[[.215,.235],[.455,.17],[.321,.939]],[[.304,.10],[.15,.83],[.88,.79]],[[.88,.103],[.187,.892]],[[.15,.133],[.85,.13]]][world].map(([u,v])=>loc(u,v))
 }
 c.restore()
 const tint=c.createLinearGradient(0,0,0,H)
 ;['#448eff14','#90f8ff05','#62baff0c','#228bff12','#6950ea2c'].forEach((col,i)=>tint.addColorStop(i/4,col))
 c.fillStyle=tint
 c.fillRect(0,0,W,H)
 pondLight.depth(c,W,H,1,world)
 return locations
}
function makeEdges(){
 const smooth=path.map((p,i)=>{
  const k=min(i,6,path.length-1-i),a=path[i-k],b=path[i+k]
  return {x:(a.x+4*p.x+b.x)/6,y:(a.y+4*p.y+b.y)/6}
 })
 edges=smooth.map((p,i)=>{
  const a=smooth[max(0,i-6)],b=smooth[min(path.length-1,i+6)],d=hypot(b.x-a.x,b.y-a.y)||1
  return {x:p.x,y:p.y,nx:(a.y-b.y)/d,ny:(b.x-a.x)/d}
 })
 seam=R+1.4
 edgePath=[-seam,seam].map(z=>section(2,lengthPx-12,z))
 stream=path.filter((_,i)=>i%12===0)
}
function edge(s,z=0){
 const u=clamp(s,0,edges.length-1),i=floor(u),a=edges[i],b=edges[i+1]||a
 return {x:mix(a.x+a.nx*z,b.x+b.nx*z,u-i),y:mix(a.y+a.ny*z,b.y+b.ny*z,u-i)}
}
function section(a,b,z){
 const r=new Path2D()
 let prev=edge(a,z)
 r.moveTo(prev.x,prev.y)
 for(let v=a+3;v<b;v+=3){
  const p=edge(v,z)
  r.quadraticCurveTo(prev.x,prev.y,(prev.x+p.x)/2,(prev.y+p.y)/2)
  prev=p
 }
 let p=edge(b,z);r.lineTo(p.x,p.y)
 return r
}
function pathStroke(r,col,w,dy=0){
 c.save();c.translate(0,dy);c.strokeStyle=col;c.lineWidth=w;c.stroke(r);c.restore()
}
// Bake at display resolution once when a course or material is selected.
// No background readback is needed, so the review works from a local file too.
function road(){
 const {min,max,sin,cos,sqrt,floor}=Math
 const unit=v=>max(0,min(1,v)),lerp=(a,b,t)=>a+(b-a)*t
 const [floorColor,reflection,lip]=materials[world]
 const glassy=routeFinish===1,satin=routeFinish===2,bamboo=world===1,crystal=world===2
 const opacity=glassy ? .42 : satin ? .99 : .94
 const w=2*W,h=2*H,field=new Float32Array(w*h).fill(24*24)
 const raster=c.createImageData(w,h),pixels=raster.data
 // Distance to a smoothed center line, in board coordinates. Overlapping
 // footprints on the insides of bends share a single surface and normal.
 let previous
 for(let i=0;i<edges.length+5;i+=6){
  const {x,y}=edges[min(i,edges.length-1)]
  if(previous){
   const {x:ox,y:oy}=previous
   const dx=x-ox,dy=y-oy,f=1/(dx*dx+dy*dy||1)
   const left=max(0,floor(2*(min(ox,x)-24))),right=min(w,Math.ceil(2*(max(ox,x)+24)))
   const top=max(0,floor(2*(min(oy,y)-24))),bottom=min(h,Math.ceil(2*(max(oy,y)+24)))
   for(let j=top;j<bottom;j++){
    const v=(j+.5)*.5-oy
    for(let k=left;k<right;k++){
     const u=(k+.5)*.5-ox,t=unit((u*dx+v*dy)*f)
     const a=u-dx*t,b=v-dy*t,d2=a*a+b*b,pos=j*w+k
     if(d2<field[pos])field[pos]=d2
    }
   }
  }
  previous={x,y}
 }
 // Across the groove the near wall is in shade, the far wall catches
 // skylight, and the narrow wet bevel has the opposite light direction.
 const bell=(v,r)=>{let a=max(0,1-v*v/(r*r));return a*a}
 for(let i=2*w;i<field.length-2*w;i++){
  if(field[i]>=23*23)continue
  const d=sqrt(field[i])*17.6/seam,j=i*4,x=(i%w)*.5,y=floor(i/w)*.5
  const dx=(field[i+2]-field[i-2]),dy=(field[i+2*w]-field[i-2*w])
  const lightDir=max(-1,min(1,(.49*dx+.87*dy)/(4*max(2,d))))
  const sun=max(0,lightDir),shade=max(0,-lightDir)
  const wave=sin(x*.028+y*.019)+.64*sin(y*.057-x*.038)+.37*cos(x*.094+y*.07)
  const curve=d/seam,wall=curve*curve
  let surface=.30+.026*wave+.36*lightDir*curve-.09*wall
  if(bamboo&&!glassy)surface+=.052*sin(x*.04+y*.09+wave)
  if(crystal)surface+=.14*max(0,sin(x*.048+y*.06+wave*.8))
  const occlusion=.12*wall+.34*shade*wall+.19*bell(d-16.9,2.1)
  const sheen=bell(d-13.9-.36*wave,2.65)*(.12+.74*sun*sun)
  const reflected=bell(d-14.8-.3*wave,.72)*sun*sun*(.48+.13*wave)
  const glint=bell(d-17.25,.85)*(.32+shade*.42)
  const rim=bell(d-17.4,.85)
  const shine=(satin ? .32 : 1)*(sheen+reflected+.12*bell(d-7.3-wave,5)*sun)
  const a=unit(1-occlusion*.84)
  const mixLight=unit(surface+shine)
  const alpha=lerp(opacity,1,unit(wall*.9+shine))*(1-unit((d-17.2)/1.15))
  const spec=unit(shine*(glassy ? .62 : .46))
  const gleam=unit((satin ? .48 : 1)*glint*(.38+.55*sun+.1*wave))
  for(let k=0;k<3;k++){
   const bed=lerp(floorColor[k],reflection[k],mixLight)*a
   const channel=lerp(bed,lip[k],spec)
   const edge=lerp(floorColor[k]*.65,lip[k],.32+.54*sun)
   pixels[j+k]=lerp(lerp(channel,edge,rim),255,gleam) + 46*reflected
  }
  pixels[j+3]=255*alpha
 }
 const surface=document.createElement('canvas')
 surface.width=w;surface.height=h
 surface.getContext('2d').putImageData(raster,0,0)
 c.drawImage(surface,0,0,W,H)
 surface.width=surface.height=0
}
function buildBase(){
 base=layer(W,H);makeEdges();routeWater.build();waterLayer()
 pondBed=null
 if(sunlitRipples){
  pondBed=base;pondLight.build();base=layer(W,H)
 }
 sculptBanks();road();dressBanks();drawEntrance();if(level!==10)outlet()
 c=ctx
}
function koi(x,y,a,s,t){
 c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);c.globalAlpha*=.35
 c.fillStyle='#baf3d5'
 for(const side of [-1,1]){
  c.beginPath();c.moveTo(-10,0);c.quadraticCurveTo(-17,side*7,-24,side*6+4*sin(t));c.quadraticCurveTo(-18,0,-10,0);c.fill()
  c.beginPath();c.ellipse(5,5*side,5,2.4,-side*.8,0,tau);c.fill()
 }
 c.beginPath();c.moveTo(-15,0);c.bezierCurveTo(-4,-3,12,-13,14,0);c.bezierCurveTo(12,13,-4,3,-15,0);c.fill()
 circle(8,-1,3.6,'#f18a30');circle(-1,1,2.7,'#f18a30')
 c.restore()
}
function scenery(t){
 routeWater.paint(t)
 if(!reduced){
  // Drawing under the path is clipped to a small clear patch inside the loop.
  if(world===0||world===1){
   const dir=wide?0:PI/2
   c.save();c.translate(anchor.x,anchor.y);c.rotate(dir-PI/2)
   for(let i=0;i<2;i++){
    const u=t*.36+i*.55
    let x=56*cos(u)+i*13,y=H*.125+24*sin(u)+i*23
    if(wide)y=101+24*sin(u)+i*19
    const X=wide?anchor.x+y:anchor.x+x,Y=wide?anchor.y-x:anchor.y+y
    let d=58;for(const p of stream)d=min(d,hypot(p.x-X,p.y-Y))
    c.save();c.globalAlpha=clamp((d-32)/25)*clamp((hypot(x,y)-63)/18)
    if(c.globalAlpha>0)koi(x,y,atan2(24*cos(u),-56*sin(u)),1-i*.18,t*4+i)
    c.restore()
   }
   c.restore()
  }
  if(!aim)channelMotion(t)
  if(world===1)for(const p of springs){
   const f=t*.85%1;ripple(p.x,p.y,6+14*f,.52*(1-f))
  }
  if(world===2)for(let i=0;i<3;i++){
   let p=springs[i];glint(p.x,p.y,8*max(0,sin(t*1.8+i*2.2))**6)
  }
  if(world===3)for(let i=0;i<8;i++){
   const u=(t*.025+.137*i)%1,x=W*(.45+.32*sin(i*48+u*5)),y=H*u
   c.save();c.translate(x,y);c.rotate(u*7+i);c.globalAlpha=.45*sin(u*PI);c.fillStyle='#ffc9dd'
   c.beginPath();c.ellipse(0,0,5,2.7,0,0,tau);c.fill();c.restore()
  }
  if(world>=3)for(const p of springs)light(p.x,p.y,27,'#ff8814',.35+.09*sin(t*3))
 }
 if(fever){
  c.save();c.globalAlpha=feverGlow();c.lineJoin='round';c.lineCap='round'
  for(const rail of edgePath){
   pathStroke(rail,'#ff9d1e42',6);pathStroke(rail,'#ffbd4599',2.8);pathStroke(rail,'#fff4b4',1.05)
  }
  c.restore()
 }
 for(const f of fx)if(f.kind==='rail'){
  let u=f.age/f.life
  if(reduced)continue
  const dist=u*(f.c>=3?lengthPx:135)
  c.save();c.globalAlpha=sin(PI*u)
  for(const sign of [-1,1]){
   let s=f.src+dist*sign
   if(s<0||s>lengthPx)continue
   for(const z of [-seam,seam]){
    let trail=section(clamp(s-(sign>0?38:0),0,lengthPx),min(lengthPx,s+(sign<0?38:0)),z)
    pathStroke(trail,'#ffac2a99',6);pathStroke(trail,'#fff8b8',2.4)
    const p=edge(s,z);glint(p.x,p.y,5)
   }
  }
  c.restore()
 }
 leaf(anchor.x,anchor.y+3,56,-.1)
}
