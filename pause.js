// Coordinates in the 400-unit victory frame. The usable ribbon lies between
// y=38 and y=82 at the middle, falling about 11 units at either shoulder.
const ribbonCache=new Map()
function ribbonTitle(title){
 if(ribbonCache.has(title))return ribbonCache.get(title)
 const tile=document.createElement('canvas')
 tile.width=1200;tile.height=336
 const g=tile.getContext('2d')
 g.scale(3,3);g.lineJoin='round';g.textBaseline='alphabetic'
 g.font='650 46px Fredoka'
 const m=g.measureText(title)
 const descender=m.actualBoundingBoxDescent>4
 const scale=min(1,220/(m.actualBoundingBoxLeft+m.actualBoundingBoxRight),
  (descender?39:35)/(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent))
 const center=(m.actualBoundingBoxRight-m.actualBoundingBoxLeft)/2
 const baseline=(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2+(descender?3:0)
 let prefix=''
 for(const char of title){
  prefix+=char
  const width=g.measureText(char).width
  const x=(g.measureText(prefix).width-width/2-center)*scale
  g.save()
  g.translate(200+x,58.7+.00108*x*x);g.rotate(Math.atan(.00216*x))
  g.scale(scale,scale);g.translate(-width/2,baseline)
  g.lineWidth=1.9;g.strokeStyle='#67107d';g.fillStyle='#951169'
  g.strokeText(char,0,2.8);g.fillText(char,0,2.8)
  g.strokeText(char,0,0)
  const face=g.createLinearGradient(0,-m.actualBoundingBoxAscent,0,m.actualBoundingBoxDescent)
  face.addColorStop(0,'#ffffff');face.addColorStop(.62,'#fffef1');face.addColorStop(1,'#ffebd7')
  g.fillStyle=face;g.fillText(char,0,0);g.restore()
 }
 if(ribbonCache.size>=6)ribbonCache.delete(ribbonCache.keys().next().value)
 ribbonCache.set(title,tile)
 return tile
}
function frameTitle(title){
 return '<h2 id="restTitle" aria-label="'+title+'"></h2>'
}
function fitFrame(wrap){
  const heading=wrap.querySelector('#restTitle')
  if(!heading.firstChild)heading.appendChild(ribbonTitle(heading.getAttribute('aria-label')))
  const screen=placeDialog()
  const wide=screen.width>screen.height*1.25&&screen.height<600
  const w=wide?730:416,h=wide?510:650
  const k=min((screen.width-6)/w,(screen.height-8)/h,1.28)
  wrap.classList.toggle('flat',wide)
  Object.assign(wrap.style,{width:w+'px',height:h+'px',transform:'scale('+k+')'})
  wrap.style.setProperty('--tap',max(64,48.2/k)+'px')
  modal.style.width=w*k+'px';modal.style.height=h*k+'px'
}
// Luma's independent nap clock never advances the game or plays audio.
const restPanel=(()=>{
 let current=null
 const poses=[]
 function lily(g,t,portrait){
  g.save()
  g.translate(160,124+3*sin(t*PI/2));g.rotate(.018*sin(t*PI/2))
  function ellipse(x,y,w,h,fill){
   g.fillStyle=fill;g.beginPath();g.ellipse(x,y,w,h,0,0,tau);g.fill()
  }
  function ramp(y,h,colors){
   const grad=g.createLinearGradient(0,y,0,y+h)
   colors.forEach((v,i)=>grad.addColorStop(i/(colors.length-1),v));return grad
  }
  ellipse(0,6,114,24,'#134d20')
  ellipse(0,4,114,23,ramp(-12,40,['#286900','#4c9200','#98cb04','#327507']))
  ellipse(0,0,114,23,ramp(-23,46,['#cdff43','#66bb00','#88ca04','#c8f640']))
  g.lineWidth=1.6
  for(let i=0;i<22;i++){
   const u=i*tau/22+.12
   g.beginPath();g.moveTo(0,0);g.lineTo(112*cos(u),22*sin(u));g.strokeStyle='#faff863d';g.stroke()
  }
  ellipse(0,1,71,13,'#143d037d')
  for(const [x,y,r] of [[-83,4,5],[79,5,7],[92,1,3]]){
   ellipse(x,y+1,r+1,r,'#357100');ellipse(x,y,r,r,ramp(y-r,r*2,['#f8fffe','#49ddd4','#028baa','#97ffff']))
   ellipse(x-r*.3,y-r*.48,r*.35,r*.21,'#fff')
  }
  const tick=floor(t*30)%120,frame=tick%60,img=poses[floor(tick/60)]
  if(portrait)g.drawImage(portrait,-88,-161,176,176)
  else if(img?.complete&&img.naturalWidth)g.drawImage(img,frame%10*320,floor(frame/10)*320,320,320,-88,-161,176,176)
  else g.drawImage(luma3d.draw(t,-1),-88,-161,176,176)
  g.restore()
  if(portrait)return
  for(let i=0;i<6;i++){
   const x=[54,248,82,273,28,229][i]+4*sin(t*PI/2+i),y=[55,28,22,75,90,63][i]+6*cos(t*PI/2+i)
   const r=1.65+.9*sin(t*PI+2.24*i)
   const light=g.createRadialGradient(x,y,0,x,y,6*r)
   light.addColorStop(0,'#ffff81ce');light.addColorStop(1,'#ffd61900')
   ellipse(x,y,6*r,6*r,light);ellipse(x,y,r,r,'#ffffb8')
  }
 }
 function portrait(canvas,t){
  const g=canvas.getContext('2d')
  g.setTransform(2,0,0,2,0,0);g.clearRect(0,0,320,164)
  lily(g,0,luma3d.draw(t,-8,pondMap.vault.outfit))
 }
 function draw(t){
  if(!current)return
  const g=current.art.getContext('2d')
  g.setTransform(2,0,0,2,0,0);g.clearRect(0,0,320,164)
  if(current.wrap.classList.contains('loss'))portrait(current.art,3.15)
  else lily(g,t%4)
  current.paint?.(t)
 }
 function animate(now){
  if(!current)return
  const t=(now-current.start)/1000
  if(!document.hidden&&floor(t*30)!==current.tick){current.tick=floor(t*30);draw(t)}
  current.raf=requestAnimationFrame(animate)
 }
 function resize(){
  if(!current)return false
  fitFrame(current.wrap)
  return true
 }
 function close(){
  if(!current)return
  cancelAnimationFrame(current.raf);current=null
  modal.classList.remove('celebrate','resting','support')
  modal.style.removeProperty('width');modal.style.removeProperty('height')
  modal.removeAttribute('aria-labelledby')
 }
 function open(){
  const item=(action,icon,word)=>btn(action,'<span class="icon" aria-hidden="true">'+icon+'</span>'+word,'pondChoice')
  show('<div class="stage nap"><canvas width="640" height="328" aria-hidden="true"></canvas>'+
   '<section class="pauseFrame">'+frameTitle('Paused')+''+
   '<div class="restBadge">Level '+level+'</div><div class="restName">'+names[level-1]+'</div>'+
   '<div class="restStats">'+(level===20?'Keys '+rescue.keys+' / 3':'Wave '+stage+' / 2')+' <span>•</span> '+score.toLocaleString('en-US')+' points</div>'+
   '<div class="wins">'+btn('back','<span class="icon" aria-hidden="true">&#xf00a0;</span>Resume','advance')+'</div>'+
   '<div class="restOptions">'+item('reset','&#xf00e9;','Restart')+item('levels','&#xf56d;','Levels')+item('settings','&#xf0164;','Settings')+'</div>'+
   btn('help','How to play','restHelp')+
   '<button class="icon restClose" data-action="back" aria-label="Close and resume">&#xf647;</button></section></div>',false)
  mount()
 }
 function mount(support=false,paint=null){
  modal.classList.add('celebrate','resting')
  modal.classList.toggle('support',support)
  modal.setAttribute('aria-labelledby','restTitle')
  if(!poses.length)for(const i of [0,1]){
   const img=new Image();img.src='art/rest-'+i+'.webp';poses.push(img)
  }
  current={support,paint,wrap:modal.querySelector('.nap'),art:modal.querySelector('canvas'),start:performance.now(),tick:-1}
  resize()
  motion()
  modal.focus({preventScroll:true})
 }
 function motion(){
  if(!current)return
  cancelAnimationFrame(current.raf)
  draw(0)
  if(!reduced&&!film&&!current.wrap.classList.contains('loss'))current.raf=requestAnimationFrame(animate)
 }
 return {open,mount,motion,close,draw,resize,lily,portrait,get visible(){return !!current&&!current.support}}
})()

