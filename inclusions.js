// Glass inclusions. Bake the three reliefs once above the original moving
// material. All dimensions are in a sphere with radius 100.
const inclusions=(()=>{
 const tau=2*Math.PI
 function stamp(paint){
  const el=document.createElement('canvas')
  el.width=el.height=320
  const g=el.getContext('2d')
  g.translate(160,160);g.scale(1.6,1.6);g.lineJoin='round';g.lineCap='round'
  paint(g)
  return el
 }
 function colors(gradient,...stops){
  stops.forEach((color,i)=>gradient.addColorStop(i/(stops.length-1),color))
  return gradient
 }
 function gem(g,path,face,edge,width){
  if(width){g.lineWidth=width;g.strokeStyle=edge;g.stroke(path)}
  g.fillStyle=face;g.fill(path)
 }
 function sun(g){
  const flame=new Path2D('M-11 -22 C-9 -35 1 -40 6 -57 Q14 -44 9 -33 L10 -23Z')
  const facet=new Path2D('M-8 -27 Q2 -42 6 -54 Q7 -43 1 -25Z')
  for(let j=0;j<8;j++){
   g.save();g.rotate(j*tau/8)
   gem(g,flame,colors(g.createLinearGradient(-9,-38,12,-34),'#fffdaa','#ffcf05','#ff6700'),'#872107',5)
   gem(g,facet,'#fffec3')
   g.restore()
  }
  const orb=new Path2D();orb.arc(0,0,28,0,tau)
  gem(g,orb,colors(g.createRadialGradient(-9,-12,2,0,0,31),'#ffffff','#fffbb0','#ffe016','#ffa500','#ff6b00'),'#832001',6)
  g.lineWidth=3;g.strokeStyle='#fff88c';g.stroke(orb)
  gem(g,new Path2D('M-22 -7 Q-12 -30 9 -20 Q8 -14 -22 -7'),'#ffffff')
 }
 function infinity(g){
  // Sweep a round, lit tube through a figure eight. The Z buffer gives
  // the crossing a real overpass and a short shadow on the lower strand.
  const n=240,im=g.createImageData(n,n),z=new Float32Array(n*n).fill(-Infinity)
  for(let j=0;j<560;j++){
   const a=j*tau/560,x=120+82*Math.sin(a),y=120+39*Math.sin(2*a),h=28*Math.cos(a)
   const hue=6*(j/560+.92)%6,band=Math.floor(hue),v=hue-band
   const rgb=[[1,v,0],[1-v,1,0],[0,1,v],[0,1-v,1],[v,0,1],[1,0,1-v]][band]
   for(let Y=Math.floor(y)-18;Y<=y+18;Y++)for(let X=Math.floor(x)-18;X<=x+18;X++){
    const u=(X-x)/18,w=(Y-y)/18,m=1-u*u-w*w
    if(m<0)continue
    const l=Math.sqrt(m),index=X+Y*n,front=h+18*l
    if(front<=z[index])continue
    z[index]=front
    const diffuse=Math.max(0,.79*l-.5*w-.32*u)
    const gloss=Math.pow(Math.max(0,.913*l-.33*w-.24*u),22)
    const shadow=h<0?.68+.32*Math.min(1,Math.abs(x-120)/45):1
    for(let k=0;k<3;k++)im.data[index*4+k]=(255*rgb[k]*(.58+.54*diffuse)+27*l+184*gloss)*shadow
    im.data[index*4+3]=255
   }
  }
  const tube=document.createElement('canvas');tube.width=tube.height=n
  tube.getContext('2d').putImageData(im,0,0)
  g.shadowColor='#080737';g.shadowBlur=5;g.shadowOffsetY=5
  g.drawImage(tube,-75,-75,150,150)
 }
 function bolt(g){
  const shape=new Path2D('M-3 -55 H36 L10 -12 H38 L-28 58 L-9 12 H-37Z')
  g.save();g.translate(0,5);gem(g,shape,'#a64100','#34094b',9);g.restore()
  gem(g,shape,colors(g.createLinearGradient(-9,-55,10,54),'#fff9a3','#ffc400','#ff9b04','#ffee6b'),'#772605',4)
  gem(g,new Path2D('M0 -51 H28 L2 -8 H29 L-19 43 L-3 8 H-30Z'),'#ffffef')
  gem(g,new Path2D('M28 -51 L-8 1 L2 -8 H29 L38 -12 H10 L36 -55Z'),'#ffda23')
  gem(g,new Path2D('M-30 8 L-8 1 L-3 8 L-19 43 L-28 58 L-9 12Z'),'#ffda4b')
  gem(g,new Path2D('M-3 -55 H36 L28 -51 H0 L-30 8 L-37 12Z'),'#ffffbd')
 }
 const icons=[sun,infinity,bolt].map(stamp)
 const depths=['#661000','#010941','#280448'].map(col=>stamp(g=>{
  const s=colors(g.createRadialGradient(0,2,5,0,2,79),col+'fa',col+'cf',col+'79',col+'00')
  g.fillStyle=s;g.fillRect(-85,-85,170,170)
 }))
 // Deep curved crystal shell, stable highlights above the moving plasma.
 const glass=stamp(g=>{
  const lens=g.createRadialGradient(0,0,57,0,0,100)
  gem(g,new Path2D('M-100 0 A100 100 0 1 1 100 0 A100 100 0 1 1 -100 0'),
      colors(lens,'#14042200','#2104312a','#11022488','#fff4fc50'))
  g.lineCap='round'
  for(const [radius,start,end,width,tint] of [[93,3.19,5.91,4,'#ffffeed4'],[91,.11,1.53,4,'#fff8fd99'],[78,.48,1.28,4,'#fff9dba3'],[84,2.02,2.75,2,'#fffcef88']]){
   g.beginPath();g.arc(0,0,radius,start,end);g.lineWidth=width;g.strokeStyle=tint;g.stroke()
  }
  const cap=new Path2D('M-81 -28 Q-48 -106 39 -77 Q67 -65 26 -60 Q-35 -61 -81 -28')
  gem(g,cap,colors(g.createLinearGradient(0,-88,0,-36),'#ffffffff','#fff5fc70','#ffffff03'))
  g.beginPath();g.ellipse(60,53,11,5,-.88,0,tau);g.fillStyle='#ffffffbd';g.fill()
  g.beginPath();g.ellipse(-34,-66,31,8,-.47,0,tau)
  g.fillStyle=colors(g.createLinearGradient(-40,-80,-28,-56),'#ffffffc4','#ffffff31','#ffffff00');g.fill()
  g.beginPath();g.ellipse(-61,-48,6,4,-.72,0,tau);g.fillStyle='#ffffffd9';g.fill()
  g.beginPath();g.arc(0,0,83,.46,1.06);g.lineWidth=2.5;g.strokeStyle='#ffffff62';g.stroke()
 })
 function draw(g,i,charge,elapsed){
  g.save()
  g.drawImage(depths[i],-1,-1,2,2)
  const r=1.12+.045*charge
  g.drawImage(icons[i],-r,-r,2*r,2*r)
  if(charge>0){
   g.save();g.globalCompositeOperation='lighter';g.globalAlpha*=.26*charge
   g.drawImage(icons[i],-r,-r,2*r,2*r);g.restore()
  }
  if(elapsed>=0&&elapsed<.44){
   const u=elapsed/.44
   g.save();g.globalCompositeOperation='lighter';g.globalAlpha*=Math.sin(Math.PI*u)
   for(let j=0;j<6;j++){
    g.rotate(tau/6)
    const d=.92-.75*u
    g.beginPath();g.moveTo(d,0);g.quadraticCurveTo(d+.05,.01,d+.13,.09)
    g.lineWidth=.045;g.strokeStyle='#ffffe8';g.stroke()
   }
   g.restore()
  }
  g.drawImage(glass,-1,-1,2,2)
  g.restore()
 }
 return {draw}
})()