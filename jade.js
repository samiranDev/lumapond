// All styles share the same button and touch geometry. Static materials are
// cached at the board resolution. Nothing here changes the simulation.
const hudStyles=[
 {id:'jade',name:'Rainbow',accent:2},
 {id:'lotus',name:'Floating Lotus',accent:3},
 {id:'adventure',name:'Premium Adventure',accent:5}
]
let hudStyle=max(0,hudStyles.findIndex(s=>s.id===new URLSearchParams(location.search).get('hud')))
function jadeLayout(){
 const pads=[0,1,2].map(i=>wide?{x:W-41,y:81+i*112}:{x:119+i*76,y:H-49})
 return {pads,levelBtn:wide?{x:40,y:42}:{x:38,y:39},
  pause:wide?{x:40,y:351}:{x:43,y:H-49},feverButton:wide?{x:40,y:282}:{x:347,y:H-50}}
}
// Read the shared material stops once. No layout or style reads during play.
const pondColors=(()=>{
 const style=getComputedStyle(document.documentElement)
 const color=key=>style.getPropertyValue('--'+key).trim()
 return Object.freeze({ivory:color('ivory'),cream:color('pond-cream'),cherry:color('cherry'),
  wood:color('text-wood'),ink:color('jade-deep'),edge:color('jade-edge'),middle:color('jade-mid'),
  trim:['rim-light','rim-gold','rim-shade'].map(color)})
})()
const ivory=pondColors.ivory
const finishes=[
 {name:'Coral',ink:'#802246',rim:'#de4774',glow:'#ffbfcc'},
 {name:'Jade',ink:'#00434a',rim:'#079589',glow:'#97ffe5'},
 {name:'Orchid',ink:'#500987',rim:'#a334e5',glow:'#ffb3ff'},
 {name:'Leaf',ink:'#174b2d',rim:'#56a539',glow:'#d8ff95'},
 {name:'Crystal',ink:'#193779',rim:'#4784de',glow:'#a7f4ff'},
 {name:'Apricot',ink:'#682e15',rim:'#cc691c',glow:'#ffdb81'}
]
const worldBars=[1,3,4,0,5]
let barChoice=-2,barStyle=1,meters,panels,medal
const gild=['#fff9bf','#ffde57','#e68913','#ffd955','#fff4ac']
const champagne=[...pondColors.trim,'#f3be55','#fff3b6']
function resetHud(){
 meters={score:0,arm:-1,lifts:[0,0,0],time:0,stars:[-1,-1,-1],playSince:Infinity,face:-1,pearls:0,changed:0}
 drawPanels()
}
function trim(path,fill,width){
 c.lineWidth=width;c.strokeStyle=fill;c.stroke(path)
}
function lacquer(x,y,w,h,colors){
 const m=c.createLinearGradient(x,y,x+w,y+h)
 colors.forEach((v,i)=>m.addColorStop(i/(colors.length-1),v))
 return m
}
function hudText(text,x,y,size,fill=ivory,weight=570,maxWidth=350){
 c.font=weight+' '+size+'px Fredoka';c.textAlign='center';c.textBaseline='middle'
 c.save()
 c.lineJoin='round';c.lineWidth=Math.max(1.5,size*.105);c.strokeStyle='#350556e0'
 c.strokeText(text,x,y,maxWidth)
 c.restore()
 c.fillStyle=fill;c.fillText(text,x,y,maxWidth)
}
function cast(path,paint,blur=10){
 c.save()
 c.shadowColor='#2d14598c';c.shadowBlur=blur;c.shadowOffsetY=5
 c.fillStyle=paint;c.fill(path)
 c.restore()
}
function sideRail(right){
 const wood=hudStyle===2
 c.save()
 c.translate(right?W:0,0);c.rotate(PI/2);if(!right)c.scale(1,-1)
 const p=new Path2D('M-10 -10H400V65Q392 78 350 78H40Q-2 78 -10 65Z')
 const body=wood?['#5b291c','#994a24','#834121','#713119','#502014','#361415']:
  ['#c15fff','#9e32ed','#821fc7','#7210b7','#6310a7','#430980']
 cast(p,gradient(-6,88,body))
 c.lineJoin='round'
 trim(p,wood?'#401607':'#05292a',8)
 trim(p,lacquer(0,0,390,0,['#c58130','#fffacf','#efb44b','#fff7bb','#cd8534','#fffad3','#e9a945']),4.2)
 c.clip(p)
 trim(p,wood?'#8a401a':'#027468',9)
 trim(p,wood?'#ffca7194':'#69e7b483',6)
 trim(p,wood?'#491c0c':'#003b36',3)
 trim(p,'#fff5bf',1.65)
 // Curved specular window across the polished surface.
 const gloss=new Path2D('M-5 0H395V15C308 49 160 4 -5 35Z')
 c.fillStyle=gradient(0,35,[wood?'#ffc5724d':'#81ffe52e','#ffffff03']);c.fill(gloss)
 if(wood){
  for(let j=0;j<5;j++){
   const y=5+j*13
   trim(new Path2D('M-10 '+y+'q88 -10 190 0t220 -3'),'#ffce8213',1.4)
  }
  line(0,4,390,4,1.2,'#ffbf6aa6')
 }else{
  for(let side=0;side<2;side++){
   c.save()
   if(side){c.translate(390,0);c.scale(-1,1)}
   for(let j=0;j<4;j++){
    const curl=new Path2D('M-4 68Q'+(8+j*14)+' 5 '+(24+j*26)+' -4Q'+(12+j*14)+' 23 -4 68')
    c.fillStyle=gradient(0,68,['#6feec929','#5df0e204']);c.fill(curl)
   }
   c.restore()
  }
 }
 c.restore()
}
function pondTile(x,y,w,h,r){
 const tile=new Path2D()
 tile.roundRect(x-w/2,y-h/2,w,h,r)
 cast(tile,gradient(y-h/2,h,['#0c7162','#084e49','#02393c','#032e32']))
 trim(tile,'#103b36',4);trim(tile,gradient(y-h/2,h,['#dcffb0','#4db780','#83efb7']),1.5)
}
// Three overlapping leaf surfaces, with veins that follow their curvature.
function petal(x,y,a,l,w,colors){
 c.save();c.translate(x,y);c.rotate(a);c.scale(w/20,l/40)
 const p=new Path2D('M0 1Q-21 -7 -2 -41Q23 -14 0 1Z')
 c.fillStyle=lacquer(-11,-21,24,0,colors);c.fill(p)
 trim(p,colors[0]+'96',1.15)
 trim(new Path2D('M0 0Q1 -18 -2 -39'),colors[0]+'98',1.3)
 c.restore()

}
function lotus(x,y,s){
 const pink=['#fffde4','#ffd6ed','#fa79b7','#d52963'],leaf=['#eefe8f','#99da31','#21834c','#06463b']
 c.save();c.translate(x,y);c.scale(s,s)
 for(const d of [-1,1])petal(0,1,d*1.42,26,21,leaf)
 for(const d of [-1,1])petal(0,1,d*.93,22,18,pink)
 for(const d of [-1,1])petal(0,0,d*.49,24,19,pink)
 petal(0,1,0,27,21,pink)
 for(const d of [-1,1])petal(0,1,d*1.18,16,14,pink)
 circle(0,0,3.3,'#ffd328');circle(-.7,-1,1.9,'#ffffb0')
 c.restore()
}
function lily(x,y,s){
 c.save();c.translate(x,y);c.scale(s,s)
 const leaf=new Path2D('M0 15L-29 29C-53 18 -46 -14 -28 -23C-3 -42 37 -25 42 -4C50 24 24 43 -16 33Z')
 cast(leaf,'#045338')
 trim(leaf,'#125636',6);trim(leaf,'#b8ea49',3)
 c.fillStyle=gradient(-31,69,['#e8ff82','#76c72f','#258438','#2eaf47','#b2ec39']);c.fill(leaf)
 c.clip(leaf)
 for(let j=0;j<14;j++){
  const a=j*tau/14
  trim(new Path2D('M0 1Q'+(cos(a+.14)*20)+' '+(sin(a+.14)*19)+' '+cos(a)*48+' '+sin(a)*41),'#fbffd584',1)
 }
 c.restore()
}
// Floating progress and objective panels leave the pond visible above the lane.
function floatingBadges(pairs){
 const wood=hudStyle===2,leaf=hudStyle===1
 const edge=wood?['#fff1ae','#d58634','#873e1a','#f3b961']:leaf?
  ['#fbffc4','#8abe38','#3e7b39','#c8ed64']:champagne
 const body=wood?['#b96c34','#834322','#542816','#743615']:leaf?
  ['#3b984d','#0b6746','#035446','#034a38']:['#ce61ff','#9c28e5','#780fc2','#520a93','#8120c7']
 function badge(left,right){
  const w=right-left
  // Curved stems sit behind each panel, away from the score and targets.
  for(const [x,s] of [[left+23,-1],[right-23,1]]){
   const stem=new Path2D('M'+(x+4*s)+' -5q'+(-5*s)+' 11 '+(-4*s)+' 33')
   trim(stem,wood?'#55260f':'#104536',5)
   trim(stem,wood?'#db9043':'#72b737',2.7)
   trim(stem,wood?'#ffec9c':'#dfff86',.8)
   petal(x,19,s*.98,16,13,wood?champagne:['#e8ff81','#9cda2f','#209751','#025a38'])
  }
  const p=new Path2D()
  p.roundRect(left,18,w,43,21)
  cast(p,gradient(16,49,body),9)
  trim(p,wood?'#501d08':'#602197',6)
  trim(p,gradient(16,46,edge),3.5)
  c.save();c.clip(p)
  const sky=new Path2D()
  sky.ellipse(left+w*.48,17,w*.55,17,-.02,0,tau)
  c.fillStyle=gradient(17,18,['#ffffe640','#ffffff04']);c.fill(sky)
  c.restore()
 }
 for(const [left,right] of pairs)badge(left,right)
}
function floatingHead(){
 const leaf=hudStyle===1
 floatingBadges([[14,253],[268,378]])
 const {levelBtn:b}=layout
 c.save();c.translate(b.x,b.y);c.scale(.84,.84);levelJewel(0,0);c.restore()
 if(leaf)lotus(258,27,.48)
}
function dockShelf(map=false){
 const wood=hudStyle===2,leaf=hudStyle===1
 c.save();c.translate(0,map?110:H)
 const shelf=new Path2D(map?
  'M-5 8Q-3 -48 43 -52C106 -58 128 -80 195 -80S284 -58 347 -52Q393 -48 395 8Z':wood?
  'M7 6V-36Q7 -60 30 -60H360Q383 -60 383 -36V6Z':
  'M-4 8Q-3 -56 47 -57Q195 -68 343 -57Q393 -56 394 8Z')
 if(!leaf||map){
  for(const side of [-1,1]){
   c.save();c.translate(195+side*116,-42)
   for(let j=0;j<3;j++)petal(0,0,side*(.44*j-.23),42-j*5,22,['#ecff98','#9cce1a','#2c923d','#0a5338'])
   c.restore()
  }
  cast(shelf,gradient(map?-80:-62,map?86:68,wood?['#b9672b','#914621','#6b2e18','#552819']:['#bf57ff','#912ae2','#7316c3','#560c99']))
  trim(shelf,wood?'#4a190e':'#57257d',6)
  trim(shelf,goldEdge(195,195),2.6)
  c.save();c.clip(shelf)
  const gloss=new Path2D(map?'M0 -80H390V-26Q195 -82 0 -26Z':'M0 -62H390V-27Q205 -51 0 -27Z')
  c.fillStyle=gradient(map?-80:-63,map?54:34,['#feffc559','#fff6c007']);c.fill(gloss)
  if(wood)for(let j=1;j<4;j++)trim(new Path2D('M0 '+(-j*13)+'q88 -5 190 0t220 -3'),'#ffce821f',1.5)
  else{
   for(const side of [-1,1])for(let j=0;j<4;j++){
    c.save();c.translate(195+side*194,0);c.scale(-side,1)
    trim(new Path2D('M0 -41Q24 '+(-2-j*5)+' '+(64+j*14)+' 0'),'#65ffb324',2)
    c.restore()
   }
  }
  c.restore()
 }else{
  lily(43,-43,.69)
 }
 c.restore()
}
function dockSeat(x,y){
 if(hudStyle===1){
  lily(x,y+5,.85)
  lotus(x-18,y-16,.61)
  return
 }
 const wood=hudStyle===2
 const plate=new Path2D()
 plate.roundRect(x-32,y-31,64,62,22)
 cast(plate,gradient(y-32,65,wood?['#ffdb82','#db923f','#b35822','#7c3318']:['#deff77','#93df24','#47ac22','#14864d']),9)
 trim(plate,wood?'#582006':'#06382b',5)
 trim(plate,gradient(y-32,65,champagne),2.5)
 c.save();c.clip(plate)
 trim(plate,'#ffffab6b',6)
 c.restore()
}
function goldEdge(x,r){
 return lacquer(x-r,0,r*2,0,['#d58023','#ffec95','#fffde4','#ffbe42','#c87722'])
}
function levelJewel(x,y){
 const p=finishes[barStyle]
 c.save();c.translate(x,y)
 const seal=new Path2D('M0 -30C12 -26 22 -26 28 -20L27 3Q26 22 0 31Q-26 22 -27 3L-28 -20C-22 -26 -12 -26 0 -30Z')
 c.lineJoin='round'
 cast(seal,gradient(-30,62,[p.rim,p.ink]),8)
 trim(seal,'#351909',6)
 trim(seal,gradient(-30,61,champagne),4.3)
 c.clip(seal)
 trim(seal,'#fff6bc',2)
 for(const side of [-1,1]){
  c.save();c.scale(side,1)
  c.fillStyle=p.glow+'45';c.fill(new Path2D('M26 -20L21 6L1 29L25 15Z'))
  c.fillStyle=p.glow+'69';c.fill(new Path2D('M-1 -29L25 -21L13 -19L0 -23Z'))
  c.restore()
 }
 c.fillStyle=gradient(-25,22,['#ffffff5e','#ffffff08'])
 c.fill(new Path2D('M-26 -24H26V-9Q-11 1 -26 -3Z'))
 c.restore()
}
function polishedButton(x,y,r,blue=false){
 c.save();c.shadowColor='#001510aa';c.shadowBlur=6;c.shadowOffsetY=3
 circle(x,y,r+1,'#452009');c.restore()
 circle(x,y,r+.45,gradient(y-r,r*2,champagne))
 circle(x,y,r-1.8,blue?'#00425c':'#134e16')
 circle(x,y-.6,r-3,gradient(y-r,r*2,blue?['#c5fffb','#30d7f9','#0288db','#0058a0','#37d4ff']:['#f8ffb8','#a8ed26','#51ba0d','#138612','#7fdc1b']))
 c.beginPath();c.ellipse(x,y-r*.48,r*.62,r*.245,-.1,0,tau)
 c.fillStyle=gradient(y-r*.75,r*.6,['#ffffff9c','#ffffff00']);c.fill()
}
function drawPanels(){
 barStyle=barChoice===-2?hudStyles[hudStyle].accent:barChoice<0?worldBars[world]:barChoice
 const saved=c
 if(!medal)medal=makeMedal()
 if(!feverFaces.length)for(let i=0;i<4;i++)feverFaces.push(shooter3d.feverFace(i))
 panels=layer(W,H)
 const {levelBtn:b,pause}=layout
 if(wide){
  if(hudStyle===1){
   pondTile(40,119,70,76,23)
   pondTile(40,210,70,level===3||level===11?86:66,22)
  }else{sideRail(false);sideRail(true)}
  levelJewel(b.x,b.y)
 }else{
  floatingHead()
  dockShelf()
 }
 polishedButton(pause.x,pause.y,23)
 label('pause',pause.x,pause.y,27,ivory,'#004c1d',2.3,'Material')
 for(const {x,y} of layout.pads)dockSeat(x,y)
 c=saved
}
// Build one high-resolution jewel from the bundled rounded star glyph.
// Soft amber contact shadow and a narrow warm bevel at both display sizes.
function makeMedal(){
 const saved=c,stamp=layer(100,100)
 c.translate(50,50)
 const star=(y,size,face,rim,w)=>label('star',0,y,size,face,rim,w,'Material')
 c.save()
 c.shadowColor='#b65b003d';c.shadowBlur=7;c.shadowOffsetY=4
 star(1,89,'#ffbd19','#c5771180',10)
 c.restore()
 star(0,89,'#ffbc18',gradient(-37,75,['#ffe08c','#f3a522','#e68911','#d9770a']),8)
 star(0,89,'#ffbb23',gradient(-34,70,['#fff9ce','#fff36e','#ffbf31','#ff9f16']),5)
 star(-2,88,gradient(-36,68,['#fffdeb','#fff254','#ffb000','#ff7600','#ffbe18']),'#ffb417',3)
 star(-3,79,gradient(-33,59,['#ffb500','#ffe61f','#ffcc00','#ff9700','#fb6300']),
      gradient(-32,62,['#fffef3','#fff78b','#ffdf24','#ffed69']),3)
 c.globalCompositeOperation='source-atop'
 // An off-center key light and a curved reflection give the enamel depth.
 const shine=c.createRadialGradient(-8,-11,0,-8,-11,26)
 shine.addColorStop(0,'#ffffe3dc');shine.addColorStop(.42,'#fff96f77');shine.addColorStop(1,'#ffef5100')
 c.fillStyle=shine;c.fillRect(-34,-32,68,58)
 c.beginPath();c.moveTo(-26,-12);c.quadraticCurveTo(-11,-14,-6,-19)
 c.quadraticCurveTo(8,-25,18,-12);c.quadraticCurveTo(-2,1,-20,-3)
 c.fillStyle=gradient(-19,17,['#ffffff08','#fffef0c9']);c.fill()
 c.lineCap='round'
 line(-5,-18,-1,-26,4,'#fffff7')
 line(-22,-9,-16,-10,3,'#ffffea')
 line(13,20,15,22,2.5,'#fff17d')
 circle(-10,-6,2,'#ffffff')
 c=saved
 return stamp
}
// Use the actual ink bounds of the same Material glyph for both states.
// Baseline metrics include padding that otherwise shifts the star down.
const starFinishes=[
 {well:['#400a74','#520975'],face:['#bc71fa','#852dbb'],edge:'#ffeaff'},
 {well:['#0b3f2e','#155c3b'],face:['#86cc55','#33864a'],edge:'#e2ffa9'},
 {well:['#401c0e','#6a3214'],face:['#c78038','#88471e'],edge:'#ffda84'}
]
const hudStars=new Map()
function starSprite(earned){
 const key=earned?'gold':hudStyle
 if(hudStars.has(key))return hudStars.get(key)
 const saved=c,stamp=layer(100,100),p=starFinishes[hudStyle]
 const icon='\u{f01d4}'
 c.font='98px Material';c.textAlign='center';c.textBaseline='middle';c.lineJoin='round'
 const ink=c.measureText(icon)
 const x=50+(ink.actualBoundingBoxLeft-ink.actualBoundingBoxRight)/2
 const y=50+(ink.actualBoundingBoxAscent-ink.actualBoundingBoxDescent)/2
 c.lineWidth=12;c.strokeStyle=earned?'#99530c':p.well[0];c.strokeText(icon,x,y)
 c.lineWidth=7;c.strokeStyle=earned?'#fff8ad':p.edge;c.strokeText(icon,x,y)
 c.fillStyle=gradient(10,80,earned?['#fffca3','#ffdf2b','#ffae00','#ff8214']:p.face)
 c.fillText(icon,x,y)
 c.globalCompositeOperation='source-atop'
 c.fillStyle=earned?'#fffcd6a3':'#ffffda33'
 c.beginPath();c.ellipse(40,28,40,18,-.18,0,tau);c.fill()
 c=saved;hudStars.set(key,stamp)
 return stamp
}
function scoreStar(x,y,i,earned){
 const size=wide?20:24
 if(earned&&meters.stars[i]<0){
  const previous=i?meters.stars[i-1]:-1
  meters.stars[i]=reduced?clock:max(clock,previous+.16)
 }
 const age=reduced?1:clock-meters.stars[i]
 if(!earned||age<0){
  c.drawImage(starSprite(false),x-size/2,y-size/2,size,size)
  return
 }
 const pop=sin(PI*clamp(age/.24)),settle=sin(PI*clamp((age-.24)/.16))
 const zoom=1+pop*(wide ? .1 : .18)-settle*.04
 c.save();c.translate(x,y)
 const d=size*zoom
 c.drawImage(starSprite(true),-d/2,-d/2,d,d)
 if(age<.67){
  // A short, one-time spray stays local to this star.
  const u=clamp((age-.08)/.59)
  for(let j=0;j<6;j++){
   const a=j*tau/6+.19,distance=(wide?8:11)+(wide?5:9)*(1-(1-u)**3)
   const X=cos(a)*distance,Y=sin(a)*distance*.74+3*u*u
   const r=(j%2?2.6:3.6)*sin(PI*u)
   if(r>.1)glint(X,Y,r)
  }
  const sweep=clamp((age-.15)/.4)
  if(sweep>0&&sweep<1)glint((sweep-.5)*d*.62,-d*.14,5.5*sin(PI*sweep))
 }
 c.restore()
}
function scoreMeter(){
 const ratio=level===20?rescue.keys/3:clamp(meters.score/(total*50))
 const x=wide?40:187,ty=wide?133:39.5,w=wide?66:114,h=wide?18:23
 const left=x-w/2,top=ty-h/2,theme=starFinishes[hudStyle]
 const sx=round(meters.score).toLocaleString('en-US')
 hudText(sx,wide?40:96,wide?104:39,wide?21:22,ivory,640,wide?64:59)
 box(left-1.5,top-1.5,w+3,h+3,h/2+1.5,gradient(top,h,[theme.well[0],theme.edge]))
 box(left,top,w,h,h/2,gradient(top,h,theme.well))
 if(ratio>0){
  c.save();c.beginPath();c.roundRect(left,top,w,h,h/2);c.clip()
  c.fillStyle=gradient(top,h,['#d8ff83','#91e828','#42b623','#1a8c31'])
  c.fillRect(left,top,w*ratio,h)
  c.restore()
 }
 for(let i=0;i<3;i++){
  const cell=left+i*w/3
  if(i)line(cell,top+2,cell,top+h-2,1,'#001c2666')
  scoreStar(cell+w/6,ty,i,ratio>=(i+1)/3)
 }
}
function objective(){
 const special=level===3||level===11
 const x=wide?40:323,y=wide?189:30
 if(mode==='Rescue'){
  const s=rescue.seconds
  hudText(floor(s/60)+':'+String(s%60).padStart(2,'0'),x,y,19,s<=15?'#ff9586':'#ffface',650)
  hudText(level===20?'Keys '+rescue.keys+'/3':'Wave '+stage+'/2',x,y+(wide?25:18),14)
  return
 }
 hudText('Wave '+stage+'/2',x,y,14,'#fff3bd',540)
 const yy=y+(wide?25:18)
 const X=x-(special&&!wide?23:0)
 marble(1,X-12,yy,wide?9.5:8.8)
 if(!special||wide)marble(2,X-19,yy+2,7.1)
 hudText(total-cleared,X+11,yy,wide?19:special?16:18)
 if(special){
  const hx=wide?40:347,hy=wide?237:yy
  marble(3,hx-14,hy,8)
  hudText(min(3,hunt)+'/3',hx+9,hy,15)
 }
}
// The resting frog, two wake-up poses and the crowned face use the same
// original model as the shooter. Only the three pearls represent progress.
const feverFaces=[]
function feverGauge(){
 const {x,y}=layout.feverButton,hot=fever>0,count=hot?fever:charge
 const stage=hot?3:charge
 if(meters.face!==stage||meters.pearls!==count){
  meters.changed=clock
  meters.face=stage;meters.pearls=count
 }
 const button=meters.feverButton
 const key=stage*4+count
 if(meters.spoken!==key){
  meters.spoken=key
  const status=hot?count+' free '+(count===1?'shot':'shots'):count+' of 3 matches'
  button.setAttribute('aria-label','Frog Fever, '+status+'. How it works')
 }
 const age=reduced?1:clock-meters.changed
 const hop=stage?sin(PI*clamp(age/.32)):0
 c.save();c.translate(x,y)
 if(wide)c.scale(.88,.88)
 if(hot)light(0,-2,34,'#ffb112',.58)
 c.save()
 c.translate(0,-3*hop)
 c.shadowColor='#00221fba';c.shadowBlur=5;c.shadowOffsetY=3
 c.drawImage(feverFaces[stage],-34,-42,68,68)
 c.restore()
 // Each pearl lights up on a match and goes dark when its shot is spent.
 for(let i=0;i<3;i++){
  const X=(i-1)*14,Y=i===1?14:12,lit=i<count
  const r=5.7+(lit&&i===count-1?hop:0)
  circle(X,Y+1,r+.8,'#002825')
  circle(X,Y,r,gradient(Y-r,2*r,lit?champagne:['#93e3d6','#165956','#69b493']))
  circle(X,Y,r-1,gradient(Y-r,2*r,lit?['#ffffa1','#ffe01c','#ff9908']:['#00312d','#006258','#0d8873']))
  if(lit){
   circle(X-1.5,Y-2,1.45,'#fff')
   if(hop>0&&i===count-1)glint(X,Y,6*hop)
  }
 }
 c.restore()
 const Y=y+(wide?29:31)
 if(hudStyle===1)box(x-25,Y-9,50,18,9,'#06362cf0')
 hudText(hot?count+' free':'Fever',x,Y,14,hot?'#fff293':'#fff4bf',580)
}
function powerDock(){
 layout.pads.forEach(({x,y},i)=>{
  // Expand the glass and its lip around one center. The atlas includes a
  // transparent guard band, so extend the glass under the lip by one pixel.
  const on=i===arm,lift=meters.lifts[i],r=26+lift*1.5
  circle(x,y+.8,r+1.8,'#042e2cc9')
  circle(x,y,r+1.3,gradient(y-r,r*2,on?gild:champagne))
  c.save()
  if(!powerCount(i)&&!fever)c.globalAlpha=.52
  energy.draw(c,i,x,y,r+1,clock,reduced?Number(on):lift,on&&!reduced?clock-meters.liftStart:-1)
  c.restore()
  circle(x,y,r+.35,on?'#fff8af':gradient(y-r,r*2,champagne),on?2.3:1.45)
  if(on&&!reduced)glint(x-r*.64,y-r*.81,4.8)
  if(fever)return
  const X=x+r*.705,Y=y+r*.625
  circle(X,Y+1.3,11.7,'#021512a6')
  circle(X,Y,11,gradient(Y-11,22,champagne))
  circle(X,Y,9.35,gradient(Y-9,18,on?['#beff55','#60c919']:['#fffffe','#fff6c5']))
  c.font='650 15px Fredoka';c.textAlign='center';c.textBaseline='middle'
  c.fillStyle='#073b32';c.fillText(fever||powerCount(i),X,Y)
 })
 feverGauge()
}
function hudMessage(){
 if(firstSteps.visible&&!wait&&!entry)return ''
 if(ended)return ''
 if(plunge)return 'Into the whirlpool!'
 if(rescue.failing)return 'The brake slipped!'
 if(wait)return remaining?'Wave clear!':''
 if(entry)return stage===1?'Tap to skip':'Wave 2  ·  Get ready'
 if(mode==='Rescue'&&!rescue.running)return 'First shot starts the clock'
 if(level===10&&!aim)return rescue.danger>.76?'Hurry! Lift the crystal!':'Matches lift the crystal'
 if(mode==='Rescue'&&!aim)return 'Match the keys'
 if(danger()>.04&&!aim)return 'Watch the whirlpool!'
 if(arm>=0&&!shot&&!join)return powers[arm]+'  ·  '+intro[arm]
 if(!started&&stage===2)return 'Wave 2  ·  Finish the chain'
 if(!started&&level<=2)return loaded===2?'Aim at the red pair':'Tap the frog to swap'
 if(!started&&level===6&&!aim)return 'Aim at the red pair'
 return ''
}
function syncHud(){
 if(started&&meters.playSince===Infinity)meters.playSince=animTime
 if(meters.arm!==arm){
  meters.arm=arm
  meters.liftStart=clock
  meters.from=meters.lifts.slice()
 }
}
function hud(){
 const dt=clamp(clock-meters.time,0,.15)
 meters.time=clock
 const prev=meters.score
 meters.score=reduced?score:min(score,prev+max(550,(score-prev)*16)*dt)
 syncHud()
 for(let i=0;i<3;i++){
  const target=arm===i?1:0
  meters.lifts[i]=reduced?0:mix(meters.from?.[i]??0,target,1-(1-clamp((clock-(meters.liftStart??0))/.14))**3)
 }
 c.drawImage(panels,0,0,W,H)
 const {x,y}=layout.levelBtn
 hudText('Level',x,y-8,wide?13:12,'#fff2bf',560)
 hudText(level,x,y+8,wide?24:21,ivory,640)
 scoreMeter();objective();powerDock()
 const message=hudMessage()
 if(message){
  const X=W/2,Y=wide?H-15:H-110,size=wide?14:16
  c.font='570 '+size+'px Fredoka'
  const span=min(c.measureText(message).width+44,wide?W-164:W-12)
  box(X-span/2,Y-12,span,24,12,lacquer(X-span/2,Y,span,0,['#092a6f00','#103761a8','#1a3077cf','#103761a8','#092a6f00']))
  hudText(message,X,Y,size,ivory,570,span-20)
 }
}


// Visual-only Home previews. No timers, inventory, feature panels or grants.
// The whole dock shares one clock. Idle moments never redraw the five icons.
function createFeatureDock(target,seats,gemstone,side){
 const g=target.getContext('2d')
 const smooth=(a,b,t)=>{const f=clamp((t-a)/(b-a));return f*f*(3-2*f)}
 const bump=(a,b,t)=>sin(PI*clamp((t-a)/(b-a)))
 const gold=['#fffad5','#ffdf43','#ff9b00','#ce5704','#ffca2a']
 const brass='#76310d',berry='#760932'
 const rest=[]
 let elapsed=0,last=-1,manual=-1,start=0
 const step=2.1
 function shape(d,fill,edge,width=1){
  const p=new Path2D(d)
  if(edge)trim(p,edge,width*2)
  c.fillStyle=fill;c.fill(p)
 }
 function oval(x,y,w,h,fill){
  c.beginPath();c.ellipse(x,y,w,h,0,0,tau);c.fillStyle=fill;c.fill()
 }
 function shine(d,width=1.4){
  trim(new Path2D(d),'#fffde6d6',width)
 }
 function stud(x,y,r){
  circle(x,y+.5,r+.5,brass)
  circle(x,y,r,gradient(y-r,2*r,gold))
  circle(x-.23*r,y-.42*r,r*.35,'#fffff0')
 }

 function burst(t,scale,colors,fan=false){
  if(t<=0||t>=1)return
  c.save()
  for(let i=0;i<12;i++){
   const q=clamp((t-.028*(i%4))/.87),angle=(i*.618%1-.5)*(fan?1.8:4.2)
   const s=sin(PI*q)**.48
   const dist=scale*(.67+(i*7%11)*.035)
   const x=sin(angle)*dist*q,y=-cos(angle)*dist*q+scale*.31*q*q
   c.save()
   c.translate(x,y);c.rotate(q*(i%2?7:-8)+i);c.scale(s,s)
   if(i%3===0)glint(0,0,4.2)
   else if(i%3===1)box(-1.3,-3,2.6,6,1,colors[i%colors.length])
   else circle(0,0,1.55,colors[i%colors.length])
   c.restore()
  }
  c.restore()
 }
 function pass(t){
  const reveal=smooth(.14,.32,t)-smooth(.68,.9,t)
  const flip=tau*smooth(.1,.5,t)
  for(const side of [-1,1]){
   c.save();c.scale(side,1)
   // Long satin tails behind the shield and three overlapping flight feathers.
   shape('M3 7L16 3L21 20L13 17L8 23Z',lacquer(7,9,10,8,['#5b068a','#e560ff','#8d17eb']),'#490354')
   c.translate(11,-3);c.rotate(.18-.54*reveal);c.scale(.84+.16*reveal,1)
   for(let k=2;k>=0;k--){
    c.save();c.translate(0,k*4);c.rotate(.18*k);c.scale(1-k*.11,1)
    shape('M0 -4Q11 -4 22 -12Q23 1 5 4L0 4Z',gradient(-9,13,['#fff','#ffffce','#ffe25b','#e78c0e']),brass)
    shine('M5 -3Q16 -5 20 -9')
    c.restore()
   }
   c.restore()
  }
  c.save();c.rotate(-.08+.16*reveal*sin(t*PI*4));c.scale(.13+.87*abs(cos(flip)),1)
  const shield='M0 -23Q8 -18 17 -17Q20 -16 19 -11L17 3Q15 15 0 22Q-15 15 -17 3L-19 -11Q-20 -16 -17 -17Q-8 -18 0 -23Z'
  c.save();c.translate(0,1.4);shape(shield,'#c35901','#542109',1.35);c.restore()
  shape(shield,lacquer(-15,-20,27,36,['#fffdda','#ffdf27','#ff9900','#fff875','#ffb300']),brass,.5)
  shine('M-17 -7L-18 -14Q-17 -16 -13 -16L0 -21L9 -17')
  c.save();c.scale(.78,.78)
  shape(shield,gradient(-21,42,['#ea91ff','#ae3afa','#7124bd','#4a007e','#cf41fc']),'#9b440b',1.9)
  shape('M0 -20L16 -14Q17 6 0 19Z','#48009366')
  c.restore()
  c.drawImage(medal,-15,-17,30,30)
  c.restore()
  const flash=bump(.48,.83,t)
  if(flash>0)glint(-14+29*smooth(.48,.83,t),-11,flash*7)
 }
 function gift(t){
  const open=smooth(.17,.34,t)-smooth(.68,.86,t)
  const jump=bump(.18,.82,t)
  const satin=['#ffb14e','#fffb85','#ffcd0b','#e77400','#ffcc27']
  const red=['#ff8680','#ff253d','#f30935','#bf032e','#ff4251']
  c.save();c.translate(0,1);c.rotate(-.07)
  c.save();c.scale(1+open*.055,1-open*.06)
  shape('M-20 -3L21 -4V15Q21 18 18 18L11 21H-16Q-20 21 -20 17Z',gradient(-3,24,red),berry,1.45)
  shape('M12 -2L21 -4V15Q21 18 12 20Z',gradient(-3,24,['#670523','#d80727','#910029','#e41432']))
  box(-18,1,1.8,15,1,'#ffb3a369')
  box(-8,-2,10,23,1,lacquer(-8,0,10,0,satin))
  box(-20,-3,41,7,3,'#69012255')
  if(open>0){
   oval(.5,-2,20.5,4,'#ff9164')
   oval(.5,-1,18,3,'#9c0627')
   light(0,-4,25,'#ffb713',open*.86)
   c.save();c.translate(0,-12*jump);c.rotate(.28*sin(PI*t*4));c.scale(open,open)
   c.drawImage(medal,-13,-13,26,26);c.restore()
  }
  c.restore()
  c.save();c.translate(7*open,-23*open-3*jump);c.rotate(.29*open)
  for(const side of [-1,1]){
   c.save();c.translate(-2,-9);c.scale(side,1)
   shape('M1 0C4 -15 16 -21 19 -11C23 1 9 1 1 2Z',gradient(-16,18,gold),brass,1.1)
   shape('M5 -2Q15 -15 16 -8Q17 -4 5 -2Z',gradient(-10,8,['#9d3502','#ef6c00','#ffcb13']))
   shine('M6 -9Q11 -16 16 -13',1.8)
   c.restore()
  }
  box(-23,-10,46,12,3.8,berry)
  box(-22,-10,44,10.5,3.2,gradient(-10,11,red))
  box(13,-10,9,10.5,2.5,'#85002166')
  box(-9,-10,12,11,1.6,lacquer(-9,0,12,0,satin))
  shine('M-20 -6Q-20 -9 -16 -9H10')
  box(-9,-16,13,8,3.5,brass)
  box(-8,-16,11,7.3,3,gradient(-16,7.3,gold))
  c.restore();c.restore()
  burst((t-.21)/.57,49,['#fff6b5','#ffb400','#ff84b7','#fcffff'])
 }
 function wheel(t){
  const f=clamp((t-.04)/.72)
  const travel=f*f*(6-8*f+3*f*f)
  const settle=bump(.69,.89,t)*sin(tau*(t-.69)*6)
  const spin=tau*2*travel-.15*bump(0,.09,t)+.077*settle
  box(-17,20,34,8,3,brass)
  box(-16,19,32,7.5,3,lacquer(-16,0,32,0,gold))
  box(-12,21,24,4,2,gradient(21,4,['#ff6044','#a60a2c']))
  circle(0,-.5,28.5,'#5e2208')
  circle(0,-2,27.8,gradient(-30,56,gold))
  circle(0,-2,26.6,'#a94106')
  circle(0,-2,25.6,gradient(-28,52,['#ffe063','#ff9200','#e55a09','#fff85b']))
  c.save();c.translate(0,-2);c.rotate(spin)
  const colors=['#ff154a','#ff9e00','#8bec00','#0687ff','#aa38ff','#fa317e','#05c486','#18dbff']
  for(let k=0;k<8;k++){
   c.rotate(PI/4)
   c.beginPath();c.moveTo(0,0);c.arc(0,0,21.8,-PI/8,PI/8);c.closePath()
   c.fillStyle=colors[k];c.fill()
   c.strokeStyle='#fff7bd';c.lineWidth=.95;c.stroke()
   for(const a of [0,PI/8])stud(24*cos(a),24*sin(a),1.48)
  }
  c.restore()
  const depth=c.createRadialGradient(0,-2,6,0,-2,22)
  depth.addColorStop(0,'#69001c77');depth.addColorStop(.55,'#ffffff00');depth.addColorStop(1,'#60110466')
  circle(0,-2,22,depth)
  oval(-4,-14,14,6,gradient(-21,13,['#ffffff8a','#ffffff00']))
  circle(0,-1,10.2,brass)
  circle(0,-2,9.7,gradient(-12,20,gold))
  circle(0,-2,7.9,'#bd1336');c.drawImage(medal,-8,-10,16,16)
  c.save();c.translate(0,-29);c.rotate(-.36*abs(sin(spin*4))*bump(.04,.8,t))
  shape('M-6 0Q0 -9 6 0L0 13Z',gradient(-4,16,gold),brass,1.3)
  shape('M-4 0Q0 -5 4 0L0 9Z',gradient(-2,10,['#ffb289','#ff002a','#a10026']))
  circle(-1,0,1.2,'#fff9db');c.restore()
  const shine=bump(.65,.94,t)
  if(shine>0)for(let k=0;k<5;k++){
   const a=k*tau/5+shine*.33
   glint(25*cos(a),25*sin(a)-2,shine*(k%2?3.2:5.1))
  }
 }
 function party(t){
  const recoil=bump(.19,.34,t)
  c.save();c.translate(-6,6)
  c.rotate(.81+.19*bump(.02,.18,t)-.25*recoil)
  c.translate(0,5*recoil)
  const purple=['#56168c','#c95cff','#9721ff','#5706b9','#240271']
  const metal=lacquer(-14,0,28,0,gold)
  shape('M-10 9Q-15 6 -12 -2L-15 -22H15L12 -2Q15 6 10 9Q0 15 -10 9Z',lacquer(-14,0,28,0,purple),'#380558',1.4)
  shape('M-12 -1L-13 -9L13 -18L12 -10Z',lacquer(-14,0,28,0,['#0085d4','#9effff','#17e3ff','#0c55ec','#1522ac']),'#fff094',.55)
  box(-13,1,26,5,2,brass);box(-13,1,26,4,2,metal)
  box(-17,-25,34,9,3,brass);box(-16,-25,32,8,3,metal)
  oval(0,-24,16,5,'#ffec60');oval(0,-24,12.5,3.7,'#782b0a');oval(0,-24.5,11.5,2.9,'#301052')
  shine('M-13 -25Q-9 -29 3 -28',1.6)
  c.restore()
  shape('M-20 17L-8 3L6 7L15 20H-20Z',gradient(4,17,['#ff8d54','#f12236','#a20825']),brass,1.2)
  for(const [x,y,r] of [[9,15,7],[-10,13,10]]){
   circle(x,y,r+1.3,brass);circle(x,y,r,gradient(y-r,r*2,gold))
   circle(x,y,r*.71,gradient(y-r,r*2,['#ff9b43','#f40b40','#860133']))
   stud(x,y,r*.35)
  }
  // A few curls at the mouth keep the cannon festive between bursts.
  c.save();c.translate(11-4*recoil,-11+4*recoil)
  c.rotate(.16*sin(PI*t*4)*bump(0,1,t))
  for(const [d,color] of [['M-2 -1Q-14 -4 -10 -11Q-7 -15 -5 -10Q-4 -6 -9 -7','#ff3c71'],['M3 1Q10 -5 15 -1Q18 4 13 4Q10 4 11 1','#ffe232']]){
   const p=new Path2D(d)
   trim(p,'#752442',4.3);trim(p,color,2.9)
  }
  c.drawImage(medal,2,-17,14,14);glint(2,-6,3.5)
  c.restore()
  if(t>.18&&t<.94){
   const f=(t-.18)/.76
   c.save();c.translate(11,-11);c.rotate(.47)
   burst(f,58,['#ff467a','#6ffcff','#fff079','#cf89ff','#fffefa'],true)
   for(let j=0;j<3;j++){
    const angle=(j-1)*.63
    const ribbon=new Path2D()
    for(let k=0;k<18;k++){
     const q=mix(max(0,f-.34),f,k/17)
     ribbon.lineTo(38*q*sin(angle)+2*sin(q*20),-52*q*cos(angle)+22*q*q)
    }
    c.globalAlpha=sin(PI*f)
    trim(ribbon,['#ff68b2','#fff8b9','#00ffff'][j],1.9)
   }
   c.restore()
  }
 }
 function storeFront(t){
  const up=smooth(.12,.35,t)-smooth(.69,.9,t)
  box(-21,-11,42,32,4,brass)
  box(-20,-11,40,31,4,lacquer(-20,0,40,0,['#ff9a18','#fff083','#ffbd36','#d35b01']))
  box(-16,-10,32,26,3,'#783019')
  box(-14,-9,28,23,2,gradient(-10,25,['#160841','#400c67','#065a83']))
  if(up>0){
   light(0,4,19,'#ffac29',up*.64)
   c.save();c.translate(0,7-4*up);c.scale(up*.7,up*.7);c.rotate(.13*sin(t*11))
   gemstone(0,0);c.restore()
  }
  c.save();c.translate(0,-19*up)
  box(-14,-6,28,20,2,gradient(-6,20,['#0d497f','#1fb9ed','#9df8ff','#32a5ed']))
  shape('M-5 0L1 0L-8 13H-14ZM5 0L8 0L-1 13H-4Z','#e1ffffa1')
  box(-1.7,-4,3.4,18,.4,'#ffbb34');c.restore()
  box(-23,14,46,9,3,brass);box(-22,14,44,8,2.5,gradient(14,8,gold))
  box(-18,17,36,3,1.5,'#b04c13')
  c.save();c.translate(0,-6.5*up)
  box(-20,-23,40,7,3,brass);box(-19,-22,38,6,2,gradient(-22,6,gold))
  const awning='M-19 -18Q-18 -20 -15 -20H15Q18 -20 19 -18L25 -5H-25Z'
  shape(awning,'#ff3540',berry,1.5)
  for(let i=0;i<5;i++){
   const x=i*10-25,l=x*.76,r=(x+10)*.76
   const red=i%2===0
   const fabric=red?['#ffaca0','#ff3444','#e40d2c','#ff4951']:['#fffecd','#fff','#fff8c9','#ffcf74']
   shape('M'+l+' -19H'+r+'L'+(x+10)+' -5H'+x+'Z',gradient(-19,14,fabric))
   c.save();c.translate(x,-5)
   shape('M0 0H10V2C10 10 0 10 0 2Z',gradient(0,8,red?['#ff7980','#ff1b2f','#b80429']:['#fff','#fff2ca','#ffb548']),red?berry:'#b76c29',.7)
   shine('M2 1H7',1.2)
   c.restore()
  }
  c.restore()
  const f=bump(.33,.72,t)
  if(f>0){glint(-13,-13,f*4.1);glint(10,1,f*5)}
 }
 function cottage(t){
  const a=art['garden-props'],w=a.width/2,h=a.height/2
  c.save();c.rotate(.09*sin(t*4*PI)*bump(0,1,t))
  c.drawImage(a,w+2,h+2,w-4,h-4,-35,-36,70,70*h/w)
  c.restore()
  const glow=bump(.2,.85,t)
  if(glow)glint(14,-22,glow*7)
 }
 function chart(t){
  const goldPaper=['#fffdeb','#ffe692','#ffbe45','#f18d21']
  c.save();c.rotate(-.1)
  shape('M-29 19L-22 -17L-7 -22L9 -15L24 -19L29 17L11 23L-8 16Z',gradient(-22,43,goldPaper),'#84370f',2)
  shape('M-25 15L-20 -14L-7 -18L9 -11L21 -15L25 14L11 19L-8 12Z',gradient(-17,35,['#a2fff2','#49ceed','#028cc0']))
  shape('M-24 12L-20 -14L-7 -18L2 -14Q-8 -6 -7 0T-24 12M5 16Q9 5 16 6L24 2L25 14L11 19Z',gradient(-12,30,['#dbff54','#52c324']),'#fffac4',.9)
  for(let j=0;j<5;j++)circle(-17+j*5,9-4*sin(j*1.5),1.65,'#fff')
  c.translate(6,-12-8*bump(.12,.8,t))
  shape('M0 19Q-15 4 -14 -4A14 14 0 1 1 14 -4Q14 4 0 19Z',gradient(-18,34,['#ffa99b','#ff3751','#b40139']),'#80221b',1.5)
  circle(0,-4,7,'#990426');circle(0,-3,5.6,'#fff4b3')
  shine('M-10 -7Q-8 -13 -2 -14',2)
  c.restore()
 }
 const acts=[pass,gift,wheel,party,storeFront,cottage,chart]
 // Cache the resting poses at display density. Only the featured toy moves.
 function still(index){
  if(!rest[index]){
   const stamp=document.createElement('canvas')
   stamp.width=stamp.height=216
   const saved=c
   try{
    c=stamp.getContext('2d');c.setTransform(3,0,0,3,108,108)
    c.lineJoin=c.lineCap='round'
    acts[index](0)
    rest[index]=stamp
   }finally{c=saved}
  }
  c.drawImage(rest[index],-36,-36,72,72)
 }
 function icon(index,t){
  const [x,y]=side[index]?[55,34]:seats[index]
  const rise=smooth(.065,.23,t)-smooth(.77,.955,t)
  const lift=rise*[10,5,8,10,10,6,6][index]-1.5*bump(0,.095,t)+1.2*bump(.91,1,t)
  const size=1+rise*(index===1?.055:.115)+.03*bump(.13,.29,t)-.055*bump(0,.095,t)
  c.save();c.translate(x,y+40)
  c.save();c.translate(0,index===2?27:22);c.scale(1-.2*rise,.2)
  const shadow=c.createRadialGradient(0,0,0,0,0,29)
  shadow.addColorStop(0,'#001310c9');shadow.addColorStop(.55,'#0013107a');shadow.addColorStop(1,'#00131000')
  c.globalAlpha=1-.5*rise;circle(0,0,29,shadow);c.restore()
  if(t>0){
   c.translate(0,-lift);c.scale(size,size)
   c.lineJoin=c.lineCap='round'
   if(rise>0)light(0,0,35,'#ffed80',rise*.44)
   acts[index](t)
  }else still(index)
  c.restore()
 }
 function paint(which,t){
  const saved=c
  try{
   c=g;c.setTransform(3,0,0,3,0,0);c.clearRect(0,0,390,150)
   for(const i of [4,1,5,6,2])icon(i,i===which?t:0)
   for(const i of [0,3]){
    c=side[i].getContext('2d');c.setTransform(3,0,0,3,0,0)
    c.clearRect(0,0,110,120);icon(i,i===which?t:0)
   }
  }finally{c=saved}
 }
 function replay(index){
  if(reduced)return
  manual=index;start=elapsed;last=-1
  paint(index,0)
 }
 function update(dt,force,quiet=false,onMap=false){
  // Hold between animations rather than freezing a lid or wheel mid-move.
  if(quiet&&manual<0&&last<0){
   if(force||last!==-2)paint(-1,0)
   last=-2;return
  }
  if(!reduced)elapsed+=dt
  const age=elapsed-start
  if(manual>=0&&age>step+.35){
   elapsed=(manual+1)*step-.02;manual=-1
  }
  const cursor=manual>=0?age:(elapsed+.02)%(5*step+1)
  const index=manual>=0?manual:floor(cursor/step)
  const t=manual>=0?cursor:cursor%step
  const which=reduced||t>=1.8||(manual<0&&(index>=5||onMap&&side[index]))?-1:index
  const frame=which<0?-2:which*200+floor(t*60)
  if(!force&&last===frame)return
  last=frame
  paint(which,t/1.8)
 }
 return {replay,update}
}

