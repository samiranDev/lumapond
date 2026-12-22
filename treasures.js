// The three inventory sets, Lotus and Golden Luma use the pose of the
// starter marbles. Cache the optical layers, never a board or a player's pose.
const treasures=(()=>{
 const tau=Math.PI*2
 // Shadow, body, caustic, luminous edge. Keep the five match colors dominant.
 const tones=[
  ['#002d32','#008b49','#45f80e','#e4ff67'],
  ['#831700','#e66b00','#ffcb05','#ffff89'],
  ['#5f0134','#d40225','#ff3433','#ffbc56'],
  ['#090958','#0846cc','#00adff','#7effff'],
  ['#430459','#9d00b8','#fc29dd','#ffb3f4']
 ]
 function plate(fn){
  const tile=document.createElement('canvas')
  tile.width=tile.height=256
  const g=tile.getContext('2d')
  g.translate(128,128);g.scale(1.28,1.28)
  g.beginPath();g.arc(0,0,99.6,0,tau);g.clip()
  fn(g)
  return tile
 }
 function paint(grad,colors){
  colors.forEach((s,i)=>grad.addColorStop(i/(colors.length-1),s))
  return grad
 }
 function line(g,x,y,u,v,...colors){
  return paint(g.createLinearGradient(x,y,u,v),colors)
 }
 function oval(g,x,y,w,h,fill,a=0){
  g.beginPath();g.ellipse(x,y,w,h,a,0,tau);g.fillStyle=fill;g.fill()
 }
 function glow(g,x,y,r,color,alpha=1){
  const grad=g.createRadialGradient(x,y,0,x,y,r)
  grad.addColorStop(0,color);grad.addColorStop(.45,color+'67');grad.addColorStop(1,color+'00')
  g.save();g.globalAlpha*=alpha;oval(g,x,y,r,r,grad);g.restore()
 }
 function shape(g,path,fill,stroke,width){
  if(typeof path==='string')path=new Path2D(path)
  if(fill){g.fillStyle=fill;g.fill(path)}
  if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke(path)}
 }
 function gold(g,r=95){
  return line(g,-r*.45,-r,r*.45,r,'#fffacd','#ffb925','#a33e05','#ffdb48','#ffffcd','#fc9e18','#a44709','#ffdf46','#fff6af')
 }
 function edge(g,r,width,fill,start=0,end=tau){
  g.beginPath();g.arc(0,0,r,start,end)
  g.lineWidth=width;g.strokeStyle=fill;g.stroke()
 }
 function flare(g,x,y,r,light){
  g.save();g.translate(x,y);g.scale(r/10,r/10)
  glow(g,0,0,16,light,.8)
  shape(g,'M0 -13 Q1 -1 10 0 Q1 1 0 13 Q-1 1 -10 0 Q-1 -1 0 -13','#fff')
  g.restore()
 }
 function pearl(g,x,y,r){
  g.save();g.translate(x,y)
  const body=paint(g.createRadialGradient(-r*.26,-r*.38,0,0,0,r),
   ['#ffffff','#fffde8','#ffdfee','#bab3f8','#7b6acf','#ffe29e'])
  oval(g,0,r*.15,r*1.07,r,'#4a0e5877')
  oval(g,0,0,r,r,body)
  edge(g,r,r*.082,gold(g,r))
  oval(g,-.33*r,-.43*r,.29*r,.2*r,'white',-.6)
  g.restore()
 }
 const cuts=[
  null, // Crystal uses the same broad hand-drawn facets at every size.
  'M167 570Q158 570 151 566L130 566Q120 566 120 542C98 526 63 524 69 496Q63 477 78 461Q82 438 106 433Q120 411 144 415Q166 401 190 415Q215 411 230 434Q252 439 256 462Q271 478 264 495C271 525 235 526 214 542Q214 566 204 566L182 566Q174 570 167 570Z',
  'M181 726C109 712 57 777 86 848C119 922 221 913 254 838C181 895 91 778 181 726Z M215 735L226 764L252 775L226 786L215 813L205 786L179 775L205 764Z',
  'M65 184Q84 171 110 178Q104 157 116 137Q134 139 148 151Q159 118 190 104Q218 117 232 151Q248 139 263 137Q273 156 268 177Q293 169 312 182Q293 247 240 252Q253 261 255 275Q216 281 190 256Q158 285 121 278Q124 262 140 254Q86 251 65 184Z'
 ]
 function jewel(g,set,i){
  const [deep,,bright,light]=tones[i]
  if(set===4){
   g.lineJoin='round'
   const crown='M-55 -27 Q-20 12 0 -44 Q20 12 55 -27 L39 38 Q0 28 -39 38Z'
   shape(g,crown,gold(g,46),'#7a2900',8)
   shape(g,crown,line(g,-48,-11,40,29,'#ff9103','#fff97b','#ffb400','#ffed50','#fa8700'),'#fff99f',3)
   shape(g,'M-55 -26 L-30 16 L-37 30Z M0 -43 L10 8 L-11 8Z M55 -26 L30 16 L37 30Z','#fffac1')
   shape(g,'M-42 19 Q0 10 42 19 L39 38 Q0 28 -39 38Z',gold(g,32),'#ab4905',2)
   shape(g,'M-39 23 Q0 14 39 23',null,'#fff5aa',3)
   shape(g,'M0 -12 L15 6 L0 24 L-15 6Z',deep,'#fff3ae',3)
   shape(g,'M0 -10 L12 7 L0 19 L-11 7Z',line(g,0,-10,0,18,light,deep,bright))
   shape(g,'M-11 7 L0 -10 L0 6Z','#ffffffaa')
   for(const a of [-1,0,1])pearl(g,54*a,a?-26:-43,a?7:9)
   flare(g,-27,21,7,'#ffef86')
   return
  }
  g.save()
  const s=[0,.56,.625,.476][set]
  g.scale(s,s)
  g.translate(set===3?-189:-167,-[176,488,812,191][set])
  const mask=new Path2D(cuts[set])
  g.lineJoin='round'
  g.save();g.translate(0,7);g.shadowColor=deep;g.shadowBlur=18
  shape(g,mask,deep,deep,11);g.restore()
  const rim=line(g,0,[94,404,723,107][set],0,[255,571,903,280][set],
   '#fffed0','#ffc530','#b75805','#fffeda','#ffaf07')
  shape(g,mask,null,rim,10)
  g.clip(mask)
  if(set===3)g.drawImage(art['lotus-pass'],697,892,372,360,0,0,372,360)
  else g.drawImage(art['inventory-sets'],-322*i,0)
  if(set===1){
   g.globalCompositeOperation='multiply'
   g.fillStyle=line(g,165,410,165,564,'#fff',light,bright,'#fff')
   g.fillRect(55,398,227,188)
  }
  g.restore()
  if(set===1){
   oval(g,0,15,29,26,deep)
   oval(g,0,13,28,25,gold(g,28))
   pearl(g,0,10,23)
   flare(g,8,24,6,light)
  }else if(set===2)flare(g,30,-23,10,'#ffe078')
  else pearl(g,0,11,11)
 }
 // Inventory, Home, pass, try-on and gameplay share one cached design per
 // finish and color. Only the display radius and current rolling pose vary.
 const finishes=[]
 function makeFinish(set,i){
  const [deep,body,bright,light]=tones[i]
  const mark=plate(g=>{
   if(set!==0){
    g.scale(.81,.81)
    jewel(g,set,i)
    return
   }
   // Broad diamond faces stay legible at the 26-30 px gameplay diameter.
   g.scale(1.08,1.08)
   g.lineJoin='round'
   const outline='M-48 -12 L-27 -35 H27 L48 -12 L0 39Z'
   shape(g,outline,deep,deep,9)
   shape(g,'M-44 -12 L-26 -31 H26 L44 -12Z',line(g,-35,0,36,0,light,bright,'#fff',body))
   shape(g,'M-45 -11 L-16 -11 L0 35Z',bright)
   shape(g,'M45 -11 L16 -11 L0 35Z',light)
   shape(g,'M-16 -11 L0 -31 L16 -11Z',body)
   shape(g,'M-13 -8 H13 L0 29Z',line(g,0,-9,0,28,body,deep))
   shape(g,'M-45 -11 H45',null,'#fff',5)
   shape(g,outline,null,light,3.5)
  })
  const gloss=plate(g=>{
   g.lineCap='round'
   oval(g,-46,-61,26,10,'#fffffff0',-.66)
   oval(g,-71,-28,6,7,'#ffffffed',.5)
   glow(g,32,70,31,light,.77)
   edge(g,80,7,line(g,0,80,62,49,light+'00','#fff',light+'00'),.5,1.55)
   oval(g,55,56,9,5,'#fff',-.79)
   if(set===4)edge(g,95,7,gold(g))
  })
  return {mark,gloss}
 }
 function draw(g,set,i,x,y,r,pose){
  if(!(r>0))return
  const finish=finishes[set*5+i]??=makeFinish(set,i)
  const m=reduced||!rollingGlass?sphere.identity:pose
  sphere.draw(i,x,y,r,m,g,finish)
 }
 return {draw}
})()
