// The three inventory sets, Lotus and Golden Luma use the pose of the
// starter marbles. Cache the optical layers, never a board or a player's pose.
const treasures=(()=>{
 const materials=[],tau=Math.PI*2,{cos,sin}=Math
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
 function bowl(g,set,[deep,body,bright,light]){
  const grad=g.createRadialGradient(6,40,3,0,0,100)
  for(const [k,s] of [[0,bright],[.47,body],[.84,deep],[.943,body],[1,light]])grad.addColorStop(k,s)
  oval(g,0,0,100,100,grad)
  glow(g,18,64,60,bright)
  glow(g,-41,-49,56,bright,.72)
  if(set===0){
   // A brilliant cut with alternating crown, girdle and pavilion facets.
   for(let j=0;j<16;j++){
    g.save();g.rotate(j*tau/16)
    const face=[bright,body,bright,deep,light,body,deep][j%7]
    shape(g,'M0 -96 L18 -74 L0 -48 L-18 -74Z',line(g,0,-96,10,-56,face,body,deep))
    shape(g,'M0 -96 L18 -74 L37 -89Z',line(g,0,-97,31,-76,deep,bright,face))
    shape(g,'M0 -48 L18 -74 L18 -45Z',line(g,0,-48,16,-69,bright,face))
    shape(g,'M0 -96 L-18 -74 L0 -48 L18 -74Z',null,'#fff9',.72)
    shape(g,'M0 -96 L-18 -74 L0 -48Z',j%3?'#ffffff3d':'#13004138')
    g.restore()
   }
   glow(g,0,0,90,deep,.94)
   edge(g,71,49,body+'48')
  }else if(set===1){
   // S-curves on different planes form the foaming lip of a wave.
   for(let j=0;j<2;j++){
    g.save();g.rotate(j*Math.PI+.3)
    shape(g,'M-91 -14 C-38 25 -36 98 53 57 Q-50 142 -91 -14',
     line(g,-72,9,0,94,body,light,bright,'#eaffff',body),light,1)
    shape(g,'M-90 -18 Q-45 53 -22 51 Q-68 36 -90 -18',gold(g))
    shape(g,'M-55 26 Q-14 96 67 44 Q-3 98 -55 26','#ffffffac')
    for(const [x,y,r] of [[-66,9,5],[-59,3,2.6],[-49,20,3.4],[40,46,3.6]])pearl(g,x,y,r)
    g.restore()
   }
   glow(g,-14,65,45,light,.74)
  }else if(set===2){
   // Nebula with a dark upper hemisphere and a bright ribbon of gas.
   glow(g,4,-20,95,deep,.97)
   for(let j=0;j<7;j++){
    glow(g,-70+j*22,41-j*11+sin(j*1.6)*13,32,bright,.53)
   }
   for(let j=1;j<=72;j++){
    const r=86*Math.sqrt(j/72),a=j*2.4
    oval(g,r*cos(a),r*sin(a),j%4?.76:1.4,j%4?.76:1.4,j%3?'#fff9':'#ffea93')
   }
   for(const [x,y,r] of [[-49,-41,6],[55,23,5],[18,60,7],[-65,12,3],[12,-64,5]])flare(g,x,y,r,light)
   g.save();g.rotate(-.61)
   g.beginPath();g.ellipse(0,0,91,43,0,0,tau);g.strokeStyle=gold(g);g.lineWidth=2.7;g.stroke()
   g.restore()
  }else if(set===3){
   for(let j=0;j<12;j++){
    g.save();g.rotate(j*tau/12)
    shape(g,'M0 -92 Q42 -71 0 -36 Q-42 -71 0 -92Z',
     line(g,-15,-87,13,-56,light,bright,body,deep),gold(g),2.7)
    pearl(g,0,-78,4.6);g.restore()
   }
   glow(g,0,0,68,deep)
  }else{
   for(let j=0;j<16;j++){
    g.rotate(tau/16)
    shape(g,'M0 -86 L15 -80 L0 -32Z',line(g,0,-82,0,-35,light+'a9',bright+'00'))
    shape(g,'M0 -86 L-15 -80 L0 -32Z',line(g,0,-82,0,-35,deep+'85',bright+'00'))
   }
   glow(g,0,0,81,deep,.87)
  }
 }
 function lens(g,set,[deep,body,bright,light]){
  g.lineCap='round'
  const royal=set>=2
  edge(g,97,6,deep)
  const metal=royal?gold(g):line(g,-30,-100,26,100,'#fff',light,body,deep,bright,light,'white')
  edge(g,96,royal?5.8:4,metal)
  edge(g,91,2,deep+'ab')
  edge(g,89,1.25,'#ffffff9c')
  if(set===3)edge(g,85,3,gold(g))
  if(set===4){
   edge(g,89,8,gold(g,80))
   edge(g,84,2,'#753508')
   for(let j=0;j<8;j++){
    const a=j*tau/8
    pearl(g,91*cos(a),91*sin(a),3.7)
   }
  }
  if(set===2){
   for(let j=0;j<8;j++){
    const a=j*tau/8
    oval(g,92*cos(a),92*sin(a),3.7,3.7,'#fffadc')
   }
  }
  const gloss=g.createRadialGradient(0,0,63,0,0,94)
  gloss.addColorStop(0,'#ffffff00');gloss.addColorStop(.6,deep+'22');gloss.addColorStop(1,'#ffffff36')
  oval(g,0,0,94,94,gloss)
  // White softbox, cold bounce from the pond and a colored pool of
  // transmitted light on the opposite side. These stay in screen space.
  glow(g,36,69,46,light,.89)
  edge(g,81,8,line(g,0,84,66,48,light+'00','#ffffffff',light+'00'),.42,1.61)
  edge(g,73,2.3,line(g,5,73,59,44,light+'00','#fff',light+'00'),.49,1.59)
  edge(g,86,4.4,line(g,79,-28,78,34,'#7bf4ff00','#d7feff','#a5e7ff00'),-.32,.44)
  edge(g,91,2.2,'#ffffffbf',3.35,4.89)
  shape(g,'M-87 -8 C-78 -91 29 -119 77 -42 Q24 -65 -16 -41 Q-66 -13 -87 -8',
   line(g,-30,-89,-9,-26,'#c1e8ffb3','#ffffff42','#ffffff00'))
  glow(g,-49,-57,33,'#ffffff',.62)
  oval(g,-48,-59,29,11,'#fff',-.64)
  oval(g,-75,-27,6.5,8.6,'white',.48)
  oval(g,-12,-77,5,3.6,'#ffffffe0')
  oval(g,68,-34,5,14,'#ffffff88',-.46)
  flare(g,47,60,10,light)
 }

 // The central jewel floats beneath the rolling outer layer. Reuse the
 // original Luma Pond cuts without baking a second set of reflections into it.
 const cuts=[
  'M60 147L107 106Q166 88 228 106L274 147L167 255Z',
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
  const s=[.55,.56,.625,.476][set]
  g.scale(s,s)
  g.translate(set===3?-189:-167,-[176,488,812,191][set])
  const mask=new Path2D(cuts[set])
  g.lineJoin='round'
  g.save();g.translate(0,7);g.shadowColor=deep;g.shadowBlur=18
  shape(g,mask,deep,deep,11);g.restore()
  const rim=line(g,0,[94,404,723,107][set],0,[255,571,903,280][set],
   '#fffed0','#ffc530','#b75805','#fffeda','#ffaf07')
  shape(g,mask,null,set===0?light:rim,set===0?6:10)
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
  }else if(set===0)flare(g,18,-35,9,light)
  else if(set===2)flare(g,30,-23,10,'#ffe078')
  else pearl(g,0,11,11)
 }
 // Each half of a great circle is projected from the local coordinate
 // frame of the ball. The moving highlights belong under the central cut.
 function ribbon(g,set,light){
  g.lineCap='round'
  if(set===0){
   for(let k=0;k<12;k++){
    g.rotate(tau/12)
    shape(g,'M-21 -78 L0 -60 L21 -78 L0 -86 Z',
     line(g,-16,-80,10,-64,'#ffffff00',light+'bb','#ffffff11'))
   }
  }else{
   const color=set===1?light:'#ffdd6a'
   for(let j=0;j<2;j++){
    g.rotate(Math.PI)
    edge(g,83,set===1?8:3,line(g,-80,0,80,0,color+'00',color,'#fff',color+'00'),0,Math.PI)
    edge(g,74,1.7,light,.35,1.9)
   }
  }
 }
 function build(set,i){
  const tone=tones[i]
  return {
   base:plate(g=>bowl(g,set,tone)),
   band:plate(g=>ribbon(g,set,tone[3])),
   core:plate(g=>jewel(g,set,i)),
   glass:plate(g=>lens(g,set,tone)),
   glint:plate(g=>flare(g,0,0,57,set===1?'#afffff':set===0?tone[3]:'#fff4a6')),
   sheen:plate(g=>{
    g.rotate(.45)
    oval(g,0,0,37,97,line(g,-37,0,37,0,'#ffffff00','#ffffff55','#ffffffdf','#ffffff39','#ffffff00'))
   }),
   fleck:plate(g=>{
    if(set===1){
     edge(g,76,10,'#f7ffffba')
     glow(g,20,40,42,tone[3])
     oval(g,-32,-44,26,13,'white',-.63)
    }else if(set===0){
     shape(g,'M0 -96 L61 0 L0 96 L-61 0Z',tone[3])
     shape(g,'M0 -96 L0 0 L-61 0Z','white')
     shape(g,'M0 0 L61 0 L0 96Z',tone[2])
    }else flare(g,0,0,65,'#ffe97b')
   })
  }
 }
 // At 26–30 px the full inventory cut hides the shape of the glass.
 // Use the starter's smooth lens and project a bold, moving jewel onto it.
 // Keep its silhouette readable even when viewed at a grazing angle.
 const playable=[]
 function smallPlate(fn){
  const el=document.createElement('canvas')
  el.width=el.height=72
  const g=el.getContext('2d')
  g.imageSmoothingQuality='high'
  g.drawImage(plate(fn),0,0,72,72)
  return el
 }
 function playingFinish(set,i){
  const [deep,body,bright,light]=tones[i]
  const mark=smallPlate(g=>{
   if(set!==0){
    g.scale(.81,.81)
    jewel(g,set,i)
    return
   }
   // Broad diamond faces replace the many tiny reflections of the large cut.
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
  const gloss=smallPlate(g=>{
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
 // A sparse shell of moving facets, bubbles or stars. Project each point
 // with the travel matrix. At the horizon it passes behind the colored glass.
 const points=Array.from({length:20},(_,k)=>{
  const z=(k+.5)/10-1,r=Math.sqrt(1-z*z)
  return [r*cos(k*2.4),r*sin(k*2.4),z]
 })
 function draw(g,set,i,x,y,r,pose){
  if(!(r>0))return
  const m=reduced||!rollingGlass?sphere.identity:pose
  if(r<=22){
   const finish=playable[set*5+i]??=playingFinish(set,i)
   return sphere.draw(i,x,y,r,m,g,finish)
  }
  const mat=materials[set*5+i]??=build(set,i)
  const u=m[6],v=m[7]
  g.save()
  g.translate(x,y);g.scale(r/100,r/100)
  g.save()
  g.rotate(.56*u-.34*v+.27*m[3])
  g.drawImage(mat.base,-100,-100,200,200)
  g.restore()
  const alpha=g.globalAlpha
  for(let k=0;k<2;k++){
   const a=k*3,b=a+3
   if(Math.abs(m[(b+3)%9+2])<.015)continue
   g.save()
   g.globalAlpha=alpha*.72
   g.transform(m[a],m[a+1],m[b],m[b+1],0,0)
   g.drawImage(mat.band,-100,-100,200,200)
   g.restore()
  }
  g.save()
  g.translate(u*25,v*25)
  g.rotate(.42*u+.26*m[1]-.23*v)
  g.transform(1-.32*u*u,-.32*u*v,-.32*u*v,1-.32*v*v,0,0)
  g.drawImage(mat.core,-100,-100,200,200)
  // Move a specular stripe across the cut, with a caustic on the most
  // reflective point of each motif. Neither uses a wall clock or random flash.
  const sweep=.8*u-.6*v
  g.globalAlpha=alpha*(.44-.36*sweep*sweep)
  g.drawImage(mat.sheen,59*sweep-28,-54,56,108)
  const gleam=(.5+.5*m[8])**3
  const radius=11+gleam*14
  const spot=highlights[set]
  g.globalAlpha=alpha*(.39+.61*gleam)
  g.drawImage(mat.glint,spot[0]+u*11-radius,spot[1]+v*9-radius,2*radius,2*radius)
  g.restore()
  for(let j=0;j<points.length;j++){
   const p=points[j],z=m[2]*p[0]+m[5]*p[1]+m[8]*p[2]
   if(z<=.06)continue
   const a=83*(m[0]*p[0]+m[3]*p[1]+u*p[2])
   const b=83*(m[1]*p[0]+m[4]*p[1]+v*p[2])
   const d=(j%3===0?11:j%3===1?7:5)*(.6+.4*z)
   g.globalAlpha=alpha*Math.min(1,(z-.06)*3.1)*(1-.78*z**6)
   g.drawImage(mat.fleck,a-d,b-d,d*2,d*2)
  }
  g.globalAlpha=alpha
  g.drawImage(mat.glass,-100,-100,200,200)
  g.restore()
 }
 const highlights=[[-22,-13],[-8,2],[-36,-14],[-25,-10],[20,-4]]
 return {draw}
})()
