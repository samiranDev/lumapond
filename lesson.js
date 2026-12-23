// Render the example on its own clock. No shots, score or inventory changes.
const lesson=(()=>{
 let active=null
 const poses=[]
 function illustrate(g,t){
  const u=t%3.4
  const flight=clamp((u-.85)/.36),insert=clamp((u-1.10)/.2)
  const burst=clamp((u-1.54)/.38),reset=clamp((u-2.52)/.48)
  const shift=17*(insert-reset)
  const r=17*(1-burst+reset)+1.8*sin(PI*burst)
  g.clearRect(0,0,300,116)
  // A cross-section of the same golden channel as the garden course.
  for(const [y,h,palette] of [[9,51,champagne],[12,45,['#7820ae','#ffdbff','#8437b0']],
   [14,41,[pondColors.ink,pondColors.middle,pondColors.edge,'#521282']]]){
   g.fillStyle=gradient(y,h,palette);g.fillRect(0,y,300,h)
  }
  for(const sign of [-1,1]){
   marble(sign<0?3:0,150+sign*(85+shift),34,17)
   marble(sign<0?1:3,150+sign*(51+shift),34,17)
   if(r>.1)marble(2,150+sign*(17+shift),34,r)
  }
  if(flight<1)for(let i=0;i<4;i++){
   const y=58+i*10
   if(y<95-61*flight)circle(150,y,2,'#fffad0')
  }
  if(reset>0)marble(2,150,96,14*reset)
  else if(r>.1)marble(2,150,96-62*flight,r-3*(1-flight))
  if(burst>0&&burst<1){
   for(const x of [116,150,184]){
    light(x,34,30,'#ffbc49',.6*sin(PI*burst))
    for(let i=0;i<7;i++){
     const a=i*tau/7+x,d=8+burst*28
     const X=x+d*cos(a),Y=34+d*sin(a)
     if(i%2)glint(X,Y,7*sin(PI*burst))
     else circle(X,Y,3.6*sin(PI*burst),'#ff7359')
    }
   }
  }
 }
 function draw(now){
  if(!active)return
  const tick=floor((now-active.start)*.03)
  if(active.tick===tick||document.hidden){if(!reduced)active.raf=requestAnimationFrame(draw);return}
  active.tick=tick
  const hero=active.hero
  hero.clearRect(0,0,320,164)
  if(mode==='Rescue'){
   rescue.illustration(hero,active.g,reduced?0:tick/30)
   if(!reduced)active.raf=requestAnimationFrame(draw)
   return
  }
  const orientation=Number(active.wrap.classList.contains('flat'))
  const frame=reduced?21:tick%102
  const sheet=poses[orientation]
  if(sheet?.complete&&sheet.naturalWidth){
   active.pose.clearRect(0,0,256,256)
   active.pose.drawImage(sheet,frame%12*256,floor(frame/12)*256,256,256,0,0,256,256)
   restPanel.lily(hero,reduced?0:tick/30,active.pose.canvas)
  }else{
   restPanel.lily(hero,reduced?0:tick/30,luma3d.draw(frame/30,-2-orientation))
  }
  const prev=c
  try{
   c=active.g
   illustrate(c,frame/30)
  }finally{c=prev}
  if(!reduced)active.raf=requestAnimationFrame(draw)
 }
 function close(){
  if(!active)return
  cancelAnimationFrame(active.raf);active=null
  modal.removeAttribute('aria-labelledby')
  modal.removeAttribute('aria-describedby')
  modal.classList.remove('lesson','celebrate','resting')
  modal.style.removeProperty('width')
  modal.style.removeProperty('height')
 }
 function open(){
  const free=mode==='Frenzy'
  const saving=mode==='Rescue'
  const title=names[level-1]
  const info='Level '+level
  const replay=level===1&&!firstSteps.active
  const goal=saving?(level===10?'Clear both waves before the crystal falls.':'Match all 3 keys before the flood.') :
   free?'Clear as many as you can. You can’t lose!':
   stage===2?'Clear the last wave before it reaches the whirlpool.':'Clear both waves before they reach the whirlpool.'
  const tip=saving?(level===10?'Matches lift it. Rings add 5s.':'The last key opens the gate.'):
   level===2?'Tap Luma to swap colors.':
   level===3||level===11?'Bonus · Pop 3 blue for +500.':
   level===7||level===17?'Pop the star to free a firefly.':
   level===8||level===14?'Match frozen marbles twice.':
   level===18?'Aim to slow the faster chain.':
   level===6?'Match the red pair to start.':'Drag to aim. Release to fire.'
  const instructions=saving?'<b>'+rescue.seconds+'s left · '+(level===10?'Wave '+stage+' of 2':rescue.keys+' of 3 keys')+'</b>':'<b>Match 3 of the same color.</b>'
  const objective=replay?'<b>Match 3 in '+(stage===2?'wave 2':'both waves')+'.</b>':instructions+'<div>'+goal+'</div>'
  show('<div class="stage nap"><canvas width="640" height="328" aria-hidden="true"></canvas>'+
   '<section class="pauseFrame">'+frameTitle(info)+
   '<div class="task-name" id="goal-title">'+title+'</div>'+
   '<canvas class="example" width="600" height="232" aria-hidden="true"></canvas>'+
   '<div class="goal-text" id="goal-text">'+objective+
   (replay?btn('replayGuide','Restart with guide','guideReplay'):tip?'<strong>'+tip+'</strong>':'')+'</div>'+
   '<div class="wins">'+btn('back','<span class="icon" aria-hidden="true">&#xf00a0;</span>Resume','advance')+'</div></section></div>',false)
  if(saving)modal.querySelector('.nap').classList.add('saving')
  modal.classList.add('celebrate','resting','lesson')
  modal.setAttribute('aria-labelledby','restTitle goal-title')
  modal.setAttribute('aria-describedby','goal-text')
  const g=modal.querySelector('.example').getContext('2d')
  const hero=modal.querySelector('canvas').getContext('2d')
  g.scale(2,2);hero.scale(2,2)
  const frog=document.createElement('canvas')
  frog.width=frog.height=256
  active={g,hero,pose:frog.getContext('2d'),start:performance.now(),wrap:modal.querySelector('.stage')}
  resize()
  modal.focus({preventScroll:true})
  modal.scrollTop=0
 }
 function resize(){
  if(!active)return
  fitFrame(active.wrap)
  const i=Number(active.wrap.classList.contains('flat'))
  if(mode!=='Rescue'&&!reduced&&!poses[i]){
   poses[i]=new Image()
   poses[i].src='art/teach-'+i+'.webp'
  }
  cancelAnimationFrame(active.raf)
  active.tick=-1
  draw(performance.now())
 }
 return {open,close,resize,illustrate}
})()
