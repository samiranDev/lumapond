// Tropical Jade. The portrait panels and landscape rails share the same
// controls. Only these coordinates define the interactive button centers.
function jadeLayout(){
 const poses=hudPoses(),sockets=[[556,544],[948,544],[1338,544]]
 const levelBtn=hudAnchor(0,948,208,poses[0])
 const pads=sockets.map(([x,y])=>hudAnchor(1,x,y,poses[1]))
 return {levelBtn,pads,pause:wide?{x:39,y:H-39}:{x:357,y:37},
  ...(!wide?{watch:{x:356,y:H-48}}:{})}
}
function showComboButton(){
 return !wide&&!entry&&level===6&&!started&&stage===1&&!trick&&!fever&&arm<0
}
const ivory='#fffef0'
const finishes=[
 {name:'Coral',ink:'#96234c',rim:'#d83e69',glow:'#ffb9bf',face:[255,111,142],
  well:['#98254e','#d53665','#f45483','#f9799b'],badge:['#fffcf1','#ffe3df','#ffc0bb']},
 {name:'Jade',ink:'#005654',rim:'#039b8d',glow:'#b5fff1',face:[38,214,174],
  well:['#00544c','#00977d','#14bc9c','#61e6c8'],badge:['#fffef2','#dffff4','#89ecd7']},
 {name:'Orchid',ink:'#6d318b',rim:'#a457c5',glow:'#f7caff',face:[200,129,244],
  well:['#65328e','#974bc1','#bf65ea','#d998f7'],badge:['#fffdfd','#f9defc','#f2b9f8']},
 {name:'Leaf',ink:'#275a19',rim:'#5bab31',glow:'#efffc6',face:[150,220,74],
  well:['#1f591c','#45951b','#76c92d','#aeea48'],badge:['#fffff3','#f2ffdb','#ceef96']},
 {name:'Crystal',ink:'#234781',rim:'#438bde',glow:'#c4f6ff',face:[101,183,254],
  well:['#194e95','#3973de','#3f9ef9','#68d9ff'],badge:['#ffffff','#e2f4ff','#bfcaff']},
 {name:'Apricot',ink:'#893710',rim:'#e96e37',glow:'#ffe3bd',face:[255,157,85],
  well:['#922d13','#cf541a','#eb7532','#ffa762'],badge:['#fffff4','#fff0d0','#ffd7ac']}
]
const worldBars=[1,3,4,0,5]
let barChoice=-1,barStyle=0,jadeInk=finishes[barStyle].ink
let meters,panels,medal
function resetHud(){
 meters={score:0,arm:-1,lifts:[0,0,0],time:0,stars:[-1,-1,-1],playSince:Infinity}
 drawPanels()
}
// Original sculpted bar artwork shares the popup's materials. Each component
// has one uniform scale; the text, jewels and controls remain independent.
const hudFrames=[[43,4,1810,386],[91,417,1714,403]]
function hudPoses(){
 return wide?[[43,H/2,H+16,PI/2],[W-51,H/2,H+16,PI/2]]
  :[[W/2,37,W+16,0],[W/2,H-41,W+16,0]]
}
function hudAnchor(row,u,v,[x,y,width,turn]){
 const [a,b,w,h]=hudFrames[row],k=width/w,dx=(u-a-w/2)*k,dy=(v-b-h/2)*k
 return {x:x+dx*cos(turn)-dy*sin(turn),y:y+dx*sin(turn)+dy*cos(turn)}
}
function hudFrame(row,x,y,width,turn=0){
 const [u,v,w,h]=hudFrames[row],height=width*h/w
 c.save();c.translate(x,y);c.rotate(turn)
 c.shadowColor='#00233766';c.shadowBlur=8;c.shadowOffsetY=4
 c.drawImage(art['hud-arched-v2'],u,v,w,h,-width/2,-height/2,width,height)
 c.restore()
}
function woodButton(x,y,r){
 circle(x,y+2,r+3,'#763310')
 circle(x,y,r+2,gradient(y-r,r*2,['#ffbd61','#d16920','#ffcc81']))
 circle(x,y,r,gradient(y-r,r*2,['#783216','#a44215','#c25e21']))
}
function drawPanels(){
 barStyle=barChoice<0?worldBars[world]:barChoice
 jadeInk=finishes[barStyle].ink
 const saved=c
 if(!medal)medal=makeMedal()
 panels=layer(W,H)
 hudPoses().forEach((pose,row)=>hudFrame(row,...pose))
 const {pause}=layout
 woodButton(pause.x,pause.y,23)
 jewel(pause.x,pause.y,22,['#eeff82','#aff22e','#55c707','#289900','#73d409'])
 label('pause',pause.x,pause.y,26,ivory,'#277500',2,'Material')
 c=saved
}
function jewel(x,y,r,colors){
 const p=finishes[barStyle]
 circle(x,y+3,r+2,p.ink+'a0')
 circle(x,y+1,r+1.5,gradient(y-r,2*r,[p.ink,p.rim,p.glow,'#fffafa']))
 circle(x,y,r,gradient(y-r,2*r,['#fffefe',p.glow,p.rim,p.ink]))
 circle(x,y+.6,r-2.6,p.ink)
 circle(x,y,r-3.5,gradient(y-r+3,2*r-6,colors))
 c.beginPath();c.arc(x,y,r-5.2,3.66,5.01)
 c.lineWidth=1.5;c.strokeStyle='#ffffffaa';c.stroke()
}
function well(x,y,w,h){
 const p=finishes[barStyle]
 box(x-1.3,y-1,w+2.6,h+3,h/2+1,gradient(y,h,[p.ink,p.rim,p.glow,'#fff9fd']))
 box(x,y,w,h,h/2,gradient(y,h,p.well))
 if(h>10)box(x+6,y+1,w-12,2,1,p.ink+'85')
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
function scoreStar(x,y,i,earned){
 const size=wide?21:24
 if(earned&&meters.stars[i]<0){
  const previous=i?meters.stars[i-1]:-1
  meters.stars[i]=reduced?clock:max(clock,previous+.16)
 }
 const age=reduced?1:clock-meters.stars[i]
 if(!earned||age<0){
  const p=finishes[barStyle]
  label('star',x,y+1,size,p.rim,p.glow,wide?3:4,'Material')
  label('star',x,y,size,gradient(y-9,18,[p.rim,p.well[3],p.glow]),p.ink+'b3',wide?1.5:2,'Material')
  return
 }
 const pop=sin(PI*clamp(age/.24)),settle=sin(PI*clamp((age-.24)/.16))
 const zoom=1+pop*(wide ? .16 : .26)-settle*.07
 c.save();c.translate(x,y+pop*1.5)
 c.rotate(-.18*pop+.045*settle)
 const d=(wide?23.5:28)*zoom
 c.drawImage(medal,-d/2,-d/2,d,d)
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
function scoreMeter(x,y,width){
 const ratio=clamp(meters.score/(total*50))
 const h=wide?22:23
 well(x-width/2,y-h/2,width,h)
 const fill=(width-4)*ratio
 if(fill>0){
  box(x-width/2+2,y-h/2+2,fill,h-4,10,gradient(y-10,20,['#baffff','#36efff','#00bce4','#0098c5','#4feaff']))
  if(fill>9)box(x-width/2+6,y-7,fill-8,2,1,'#ecffffaa')
 }
 label(round(meters.score).toLocaleString('en-US'),x,y-.3,wide?16:19,ivory,ratio>.3?'#004759':jadeInk,3)
 for(let i=0;i<3;i++){
  const X=x+(i-1)*(wide?22:28),Y=y-(wide?24:24)+(i===1?-1:0)
  scoreStar(X,Y,i,ratio>=(i+1)/3)
 }
}
function objective(){
 const x=wide?39:285,y=wide?262:47
 label('Wave '+stage+'/2',x,y-24,wide?14:15,'#70310d',ivory,2)
 const w=wide?63:86
 well(x-w/2,y-13,w,26)
 if(!wide){
  marble(3,x-18,y-4,8.3);marble(2,x-30,y+2,8.4);marble(1,x-16,y+3,8.3)
 }else marble(1,x-17,y,10)
 label(total-cleared,x+(wide?10:15),y,21,ivory,jadeInk,2)
 if(level===3||level===11){
  const X=wide?39:x,Y=wide?213:79
  well(X-31,Y-11,62,22)
  marble(3,X-18,Y,9);label(min(3,hunt)+'/3',X+10,Y,15,ivory,jadeInk,2)
 }
}
function feverGauge(){
 const x=wide?39:195,y=wide?309:H-12
 const hot=fever>0
 const text=hot?(wide?'':'Fever  ·  ')+fever+' free':'Fever'
 label(text,wide?x:x-(hot?51:48),wide?y-16:y,wide?15:14,ivory,jadeInk,2.5)
 const w=wide?16:27
 for(let i=0;i<3;i++){
  const X=x+(wide?0:hot?47:23)+(i-1)*(w+3)-w/2
  well(X,y-4,w,8)
  if(hot||i<charge)box(X+1,y-3,w-2,6,3,gradient(y-3,6,['#ffffff','#afffff','#41e8ee']))
 }
}
function powerDock(){
 layout.pads.forEach(({x,y},i)=>{
  const on=i===arm,lift=meters.lifts[i],r=(wide?30:32)+lift*1.4
  if(wide)x-=lift*5
  else y-=lift*6
  if(lift)light(x,y,r+16,energy.tints[i],lift*.95)
  if(on){
   circle(x,y,r-1,'#ffffff',2)
   glint(x-r*.59,y-r*.76,6)
  }
  c.save()
  if(!stock[i]&&!fever)c.globalAlpha=.45
  energy.draw(c,i,x,y,r-5,reduced?0:floor(animTime*24)/24,72,
   reduced?Number(on):lift,on&&!reduced?clock-meters.liftStart:-1)
  c.restore()
  const X=x+(wide?-1:1)*r*.69,Y=y+r*.54
  circle(X,Y+1.8,12,jadeInk)
  circle(X,Y,11.5,gradient(Y-11,22,['#ffffff','#fff5fa',finishes[barStyle].glow]))
  circle(X,Y,9.5,gradient(Y-9,18,on?['#9feb16','#128332']:[finishes[barStyle].rim,jadeInk]))
  label(fever||stock[i],X,Y,15,ivory,jadeInk,2)
 })
 if(showComboButton()){
  const {x,y}=layout.watch
  jewel(x,y,21,green);label('play_arrow',x,y,24,ivory,'#166609',1,'Material')
 }
 feverGauge()
}
function hudMessage(){
 if(plunge)return 'Into the whirlpool!'
 if(wait)return remaining?'Wave clear!':'Beautiful!'
 if(entry)return 'Wave '+stage+'  ·  Get ready'
 if(danger()>.04&&!aim)return 'Watch the whirlpool!'
 if(arm>=0&&!shot&&!join)return powers[arm]+'  ·  '+intro[arm]
 if(!started&&stage===2)return 'Wave 2  ·  Shoot when ready'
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
 label('Level',x,y-14,15,'#86401e','#fffdfa',2)
 label(level,x,y+8,wide?29:31,jadeInk,'#fffdfa',3.2)
 scoreMeter(wide?39:99,wide?110:47,wide?64:98)
 objective();powerDock()
 const message=hudMessage()
 if(message)label(message,W/2,wide?H-15:H-111,wide?14:16,ivory,'#003a39',4)
}


