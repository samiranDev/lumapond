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
 // Rotate the six petals in depth around a luminous, suspended pearl.
 function lotusGlass(){
  const gloss=plate(g=>{
   glow(g,26,67,29,'#ffa9ff',.5)
   edge(g,89,3,line(g,-62,-56,60,56,'#ffddffbb','#d6bcff11','#ffc9eff2'))
   oval(g,-53,-55,8,4,'#ffffffc9',-.72)
  })
  const petals=[]
  for(let i=0;i<6;i++){
   const a=i*tau/6-.36,dx=cos(a),dy=sin(a)
   // Two edges curve away from the central vein in opposite directions.
   const v=(r,w,z)=>[r*dx-w*dy,r*dy+w*dx,z]
   const pts=[v(5,-3,-45),v(28,-37,-55),v(63,-28,-15),v(69,7,13),
    v(50,37,18),v(21,32,-30),v(39,-4,12)]
   petals.push({index:i,pts,p:pts.map(()=>[0,0,0]),z:0})
  }
  function interior(g,m){
   const tint=g.createRadialGradient(18,36,2,0,0,99)
   tint.addColorStop(0,'#ffa5fb61');tint.addColorStop(.67,'#6226ff99');tint.addColorStop(1,'#271269bd')
   oval(g,0,0,98,98,tint)
   for(const leaf of petals){
    for(let i=0;i<leaf.pts.length;i++){
     const v=leaf.pts[i],p=leaf.p[i]
     for(let k=0;k<3;k++)p[k]=v[0]*m[k]+v[1]*m[k+3]+v[2]*m[k+6]
    }
    leaf.z=(leaf.p[3][2]+leaf.p[6][2])*.5
   }
   petals.sort((a,b)=>a.z-b.z||a.index-b.index)
   const opacity=g.globalAlpha
   for(const leaf of petals){
    const [a,b,d,e,f,h,j]=leaf.p
    g.globalAlpha=opacity*(.68+leaf.z*.003)
    g.beginPath();g.moveTo(a[0],a[1])
    g.bezierCurveTo(b[0],b[1],d[0],d[1],e[0],e[1])
    g.bezierCurveTo(f[0],f[1],h[0],h[1],a[0],a[1])
    g.fillStyle=line(g,a[0],a[1],e[0],e[1],'#680ba9','#ff3aa7','#ff94cf','#fff4fa')
    g.fill();g.strokeStyle='#ffd3ef';g.lineWidth=2.3;g.stroke()
    g.beginPath();g.moveTo(a[0],a[1]);g.quadraticCurveTo(j[0],j[1],e[0],e[1])
    g.bezierCurveTo(f[0],f[1],h[0],h[1],a[0],a[1])
    g.fillStyle=line(g,a[0],a[1],e[0],e[1],'#a3067c','#e70f9296','#fffaffba')
    g.fill()
   }
   // Transmitted light keeps the pearl visible even behind a fold.
   const x=m[6]*17,y=m[7]*17
   g.globalAlpha=opacity*(.9+.1*m[8])
   glow(g,x,y,42,'#fff1ff',.91)
   pearl(g,x,y,24+m[8]*2)
   g.globalAlpha=opacity
  }
  return {gloss,interior}
 }
 function crown(g,i){
  const [deep,,bright,light]=tones[i]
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
 }
 // Original glass inclusions. Coordinates are in hundredths of a radius.
 // Each point has depth. The chain's rotation matrix carries the entire
 // inclusion through the lens, including the far side of a fold.
 const forms=[
  // Prism tips, ridge, far spine and two wings.
  [[-64,42,-23],[54,-56,11],[-26,19,45],[29,-27,53],
   [-62,-10,4],[6,-59,-22],[-9,65,8],[61,14,-18],[4,4,-60]],
  // The shell winds from a pointed tail into a tight turn around a pearl.
  [[-75,16,-24],[-48,-82,-32],[58,-87,-22],[64,-3,4],
   [74,78,41],[-51,87,50],[-41,13,33],
   [-36,-30,23],[17,-27,9],[19,5,1],
   [10,-9,7],[-17,4,20],[0,21,42],
   [30,43,52],[56,-27,31],[13,-35,11],
   [-18,-46,-3],[-54,-9,-8],
   [-32,-72,-64],[63,-40,-51],[43,21,-36],
   [30,59,-15],[-17,54,8],[-20,17,26],
   [7,7,51]],
  // Two arcs of a crescent, a refracted back edge, three stars.
  [[21,-70,-10],[-82,-77,-29],[-104,61,-7],[-7,69,17],
   [27,72,26],[60,44,10],[70,12,-16],
   [40,47,35],[1,40,51],[-10,5,36],
   [-21,-24,16],[-3,-52,8],
   [-30,-45,-61],[-15,63,-55],[44,46,-35],
   [25,-20,35],[47,-43,12],[53,0,-10]]
 ]
 function glassFinish(set,i){
  const [deep,body,bright,light]=tones[i]
  const silk=['#afff98','#fff6a9','#ffbb91','#85fff9','#ffacf5'][i]
  const model=forms[set],p=model.map(()=>[0,0,0])
  // A stationary caustic and edge reflection let the inside turn independently.
  const gloss=plate(g=>{
   edge(g,89,3,line(g,-64,-45,66,60,light+'80',body+'00',light+'9c'))
   glow(g,17,73,34,silk,.42)
   oval(g,-42,-69,10,3,'#ffffffcb',-.53)
   oval(g,66,31,4,2.5,'#ffffffe0',-1.05)
  })
  function interior(g,m){
   for(let j=0;j<model.length;j++){
    const v=model[j],a=p[j]
    for(let k=0;k<3;k++)a[k]=v[0]*m[k]+v[1]*m[k+3]+v[2]*m[k+6]
   }
   g.lineJoin=g.lineCap='round'
   const tint=(a,b,...colors)=>line(g,p[a][0],p[a][1],p[b][0],p[b][1],...colors)
   const start=j=>{g.beginPath();g.moveTo(p[j][0],p[j][1])}
   const to=j=>g.lineTo(p[j][0],p[j][1])
   const arc=(j,k,l)=>g.bezierCurveTo(p[j][0],p[j][1],p[k][0],p[k][1],p[l][0],p[l][1])
   function stroke(color,width){g.strokeStyle=color;g.lineWidth=width;g.stroke()}
   function fill(color){g.fillStyle=color;g.fill()}
   if(set===0){
    const wing=(a,b,j,k,paint)=>{
     start(0);to(a);to(b);to(1);to(k);to(j);g.closePath()
     fill(paint);stroke(silk+'85',1.5)
    }
    start(0);to(8);to(1);to(6);g.closePath()
    fill(tint(8,6,deep+'cf',bright+'93',silk+'cc'))
    wing(4,5,2,3,tint(4,3,deep+'db',body+'bc',bright+'ee',silk))
    wing(2,3,6,7,tint(2,7,silk,bright+'c9',deep+'dd',body+'88'))
    start(0);to(2);to(3);to(1)
    stroke(tint(0,1,'#9bfaffcc',silk,'#fff9d4','#ffb4f4',light),8)
    stroke('#ffffffec',2.8)
    start(4);to(5);to(1);to(7)
    stroke(tint(4,7,light+'26',silk,'#ffffffcc',light+'22'),3)
    start(0);to(6);to(7)
    stroke(tint(0,7,light+'44','#ffffffdd',silk+'10'),3.5)
   }else if(set===1){
    start(0);arc(18,19,20);arc(21,22,23);arc(8,7,6);arc(5,4,3);arc(2,1,0)
    fill(tint(18,23,bright+'8c',deep,body+'aa',light+'de'))
    start(0);arc(1,2,3);arc(4,5,6);arc(7,8,9)
    arc(10,11,12);arc(13,14,15);arc(16,17,0)
    fill(tint(2,5,light,bright,body,deep+'de',bright,silk))
    stroke(tint(0,4,silk+'55',silk,'#fffbea',silk+'77'),3.4)
    start(0);arc(17,16,15);arc(14,13,12);arc(11,10,9)
    stroke(tint(0,12,light+'77','#fff',silk,'#fff9ec'),7)
    start(0);arc(18,19,20);arc(21,22,23)
    stroke(tint(0,20,silk+'44',silk+'c7',light+'5c'),3)
    const [x,y,z]=p[24]
    g.globalAlpha*=.84+z*.0026
    pearl(g,x,y,15+z*.034)
   }else{
    start(0);arc(12,13,14);to(6);arc(5,4,3);arc(2,1,0)
    fill(tint(12,3,light+'60',deep+'eb',bright+'ab',silk+'be'))
    start(0);arc(1,2,3);arc(4,5,6);arc(7,8,9);arc(10,11,0)
    fill(tint(0,3,silk,bright+'cd',body+'b8',silk,light))
    stroke(tint(0,6,light,'#fff8bf',silk,'#fffff4'),4)
    start(0);arc(11,10,9);arc(8,7,6)
    stroke(tint(0,6,silk+'99','#fffef2',light),7)
    for(let j=15;j<18;j++)flare(g,p[j][0],p[j][1],[11,5,3.6][j-15],light)
   }
  }
  return {gloss,interior}
 }
 // Inventory, Home, pass, try-on and gameplay share one cached design per
 // finish and color. Only the display radius and current rolling pose vary.
 const finishes=[]
 function makeFinish(set,i){
  const light=tones[i][3]
  if(set===3)return lotusGlass()
  if(set<3)return glassFinish(set,i)
  const mark=plate(g=>{g.scale(.81,.81);crown(g,i)})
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
