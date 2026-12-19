// Luma's independent nap clock never advances the game or plays audio.
const restPanel=(()=>{
 let current=null
 const poses=[]
 function lily(g,t){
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
  if(img?.complete&&img.naturalWidth)g.drawImage(img,frame%10*320,floor(frame/10)*320,320,320,-88,-161,176,176)
  else g.drawImage(luma3d.draw(t,-1),-88,-161,176,176)
  g.restore()
  for(let i=0;i<6;i++){
   const x=[54,248,82,273,28,229][i]+4*sin(t*PI/2+i),y=[55,28,22,75,90,63][i]+6*cos(t*PI/2+i)
   const r=1.65+.9*sin(t*PI+2.24*i)
   const light=g.createRadialGradient(x,y,0,x,y,6*r)
   light.addColorStop(0,'#ffff81ce');light.addColorStop(1,'#ffd61900')
   ellipse(x,y,6*r,6*r,light);ellipse(x,y,r,r,'#ffffb8')
  }
 }
 function draw(t){
  if(!current)return
  const g=current.art.getContext('2d')
  g.setTransform(2,0,0,2,0,0);g.clearRect(0,0,320,164)
  lily(g,t%4)
 }
 function animate(now){
  if(!current)return
  const t=(now-current.start)/1000
  if(!document.hidden&&floor(t*30)!==current.tick){current.tick=floor(t*30);draw(t)}
  current.raf=requestAnimationFrame(animate)
 }
 function resize(){
  if(!current)return false
  const screen=placeDialog()
  const wide=screen.width>screen.height*1.25&&screen.height<600
  const w=wide?730:416,h=wide?510:650
  const k=min((screen.width-6)/w,(screen.height-8)/h,1.28)
  const wrap=current.wrap
  wrap.classList.toggle('flat',wide)
  Object.assign(wrap.style,{width:w+'px',height:h+'px',transform:'scale('+k+')'})
  wrap.style.setProperty('--tap',max(64,48.2/k)+'px')
  modal.style.width=w*k+'px';modal.style.height=h*k+'px'
  return true
 }
 function close(){
  if(!current)return
  cancelAnimationFrame(current.raf);current=null
  modal.classList.remove('celebrate','resting')
  modal.style.removeProperty('width');modal.style.removeProperty('height')
  modal.removeAttribute('aria-labelledby')
 }
 function open(){
  const item=(action,icon,word)=>btn(action,'<span class="icon" aria-hidden="true">'+icon+'</span>'+word,'pondChoice')
  show('<div class="stage nap"><canvas width="640" height="328" aria-hidden="true"></canvas>'+
   '<section class="pauseFrame"><h2 id="restTitle" aria-label="Paused"><svg viewBox="0 0 400 90" aria-hidden="true"><defs><path id="restTitleCurve" d="M70 79 Q200 49 330 79"/></defs><text><textPath href="#restTitleCurve" startOffset="50%" text-anchor="middle">Paused</textPath></text></svg></h2>'+
   '<div class="restBadge">Level '+level+'</div><div class="restName">'+names[level-1]+'</div>'+
   '<div class="restStats">Wave '+stage+' / 2 <span>•</span> '+score.toLocaleString('en-US')+' points</div>'+
   '<div class="wins">'+btn('back','<span class="icon" aria-hidden="true">&#xf00a0;</span>Resume','advance')+'</div>'+
   '<div class="restOptions">'+item('reset','&#xf00e9;','Restart')+item('levels','&#xf56d;','Levels')+item('settings','&#xf0164;','Settings')+'</div>'+
   btn('help','How to play','restHelp')+
   '<button class="icon restClose" data-action="back" aria-label="Close and resume">&#xf647;</button></section></div>',false)
  modal.classList.add('celebrate','resting')
  modal.setAttribute('aria-labelledby','restTitle')
  if(!poses.length)for(const i of [0,1]){
   const img=new Image();img.src='art/rest-'+i+'.webp';poses.push(img)
  }
  current={wrap:modal.querySelector('.nap'),art:modal.querySelector('canvas'),start:performance.now(),tick:-1}
  resize()
  draw(0)
  if(!reduced&&!film)current.raf=requestAnimationFrame(animate)
  modal.focus({preventScroll:true})
 }
 return {open,close,draw,resize,get visible(){return !!current}}
})()

