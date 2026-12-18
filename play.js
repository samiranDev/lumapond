const modal=$('modal'),playing=new Set(),notes=new Set()
let ac,last=0,ready=false,film=false
function unlock(){if(sound&&window.AudioContext){ac??=new AudioContext();if(ac.state==='suspended')ac.resume()}}
function audio(name,rate=1){
 if(!sound||film||document.hidden)return
 let s=new Audio('art/'+name+'.wav');s.volume=name==='shot'?.62:.32;s.playbackRate=rate
 playing.add(s);s.onended=()=>playing.delete(s);s.play().catch(()=>playing.delete(s))
}
function bell(n){
 if(!ac||!sound||film)return
 let o=ac.createOscillator(),g=ac.createGain(),now=ac.currentTime
 notes.add(o);o.onended=()=>notes.delete(o)
 o.frequency.value=[392,493.88,587.33,783.99,987.77][min(n-1,4)]
 g.gain.setValueAtTime(0,now);g.gain.linearRampToValueAtTime(.05,now+.02);g.gain.exponentialRampToValueAtTime(.0001,now+.42)
 o.connect(g).connect(ac.destination);o.start();o.stop(now+.44)
}
function silence(){for(let s of playing)s.pause();playing.clear();for(let o of notes)o.stop();notes.clear()}
function fit(){
 const st=getComputedStyle(document.querySelector('main'))
 const w=innerWidth-parseFloat(st.paddingLeft)-parseFloat(st.paddingRight)
 const h=innerHeight-parseFloat(st.paddingTop)-parseFloat(st.paddingBottom)-slot
 const desk=getComputedStyle(document.querySelector('aside')).display!=='none'
 wide=!desk&&w>h*1.17
 if(wide){H=390;scale=min(h/H,w/610);W=clamp(round(w/scale),610,950)}
 else{W=390;scale=min((desk?w*.44:w)/W,(h-(desk?38:0))/(desk?812:632));H=clamp(round((h-(desk?38:0))/scale),632,885)}
 canvas.width=W*2;canvas.height=H*2;ctx.setTransform(2,0,0,2,0,0)
 $('frame').style.width=W*scale+'px'
 $('slot').hidden=!slot;$('slot').style.height=slot+'px'
 layout=wide?{levelBtn:{x:42,y:52},pause:{x:42,y:H-53},pads:[0,1,2].map(i=>({x:W-42,y:87+i*102}))}
 :{levelBtn:{x:43,y:42},pause:{x:347,y:42},pads:[0,1,2].map(i=>({x:106+i*89,y:H-66})),watch:{x:328,y:H-124}}
 setup(level)
}
function controls(){
 const inputs=$('inputs');inputs.replaceChildren()
 function hit(p,id,text,d=56){
  let b=document.createElement('button')
  b.dataset.action=id;b.setAttribute('aria-label',text)
  Object.assign(b.style,{left:(p.x-d/2)*scale+'px',top:(p.y-d/2)*scale+'px',width:d*scale+'px',height:d*scale+'px'})
  inputs.append(b);return b
 }
 hit(layout.pause,'pause','Pause')
 hit(layout.levelBtn,'levels','Choose level')
 layout.pads.forEach((p,i)=>hit(p,'power'+i,powers[i]+' · '+intro[i],62))
 hit(anchor,'swap','Swap loaded marble with the smaller marble on Luma’s back',78).style.pointerEvents='none'
 if(!wide)hit(layout.watch,'demo','Watch combo on level 6',49)
}
function sync(){
 document.querySelector('.chapter').textContent=worlds[world]
 document.body.dataset.world=world
 $('kind').textContent='Level '+level+'  ·  '+mode;$('title').textContent=names[level-1]
 $('detail').textContent=tips[mode]
 const demo=$('inputs').querySelector('[data-action="demo"]')
 if(demo)demo.hidden=entry>0||level!==6||started||stage!==1||!!trick||!!fever||arm>=0
 layout.pads.forEach((p,i)=>{
  let b=$('inputs').querySelector('[data-action="power'+i+'"]')
  b.setAttribute('aria-pressed',arm===i);b.setAttribute('aria-label',powers[i]+', '+intro[i]+', '+(fever?fever+' free':stock[i]+' left'))
 })
}
const available=()=>!paused&&!ended&&!plunge&&!join&&!shot&&!swapAnim&&turn<=0&&!wait&&!trick&&entry<=0
function swap(){
 if(!available()||arm>=0)return
 ;[loaded,next]=[next,loaded];if(!reduced)swapAnim={age:0};audio('swap')
}
function power(i){
 if(!available())return
 if(!stock[i]&&!fever){panel('empty',i);return}
 arm=arm===i&&!fever?-1:i;audio('swap');sync()
}
function dismiss(){
 modal.close();paused=false;last=performance.now();aim=drag=null
}
function show(html,canClose=true){
 paused=true;aim=drag=null;silence()
 modal.innerHTML=(canClose?'<button class="icon close" aria-label="Close" data-action="back">&#xf647;</button>':'')+html
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
const btn=(a,t,cl='')=>'<button class="'+cl+'" data-action="'+a+'">'+t+'</button>'
function panel(name,i){
 if(name==='pause')show('<h2>Taking a break</h2><p>Level '+level+'  ·  '+names[level-1]+'</p><p>Drag to aim and release to shoot. Tap Luma to swap. Match three to clear them. The small marble on Luma’s back is next. Three matches light up Frog Fever.</p>'+btn('back','Resume','leaf')+'<div class="menu">'+btn('reset','Restart')+btn('levels','Levels')+btn('demo','Watch combo')+btn('settings','Settings')+'</div>')
 if(name==='levels')show('<h2>Explore the ponds</h2><div class="worlds">'+worlds.map((name,j)=>'<section class="world"><b>'+name+'</b><div class="grid">'+names.slice(j*4,j*4+4).map((n,k)=>btn('go'+(j*4+k+1),j*4+k+1,j*4+k+1===level?'chosen':'')).join('')+'</div></section>').join('')+'</div>'+btn('demo','Watch combo','leaf'))
 if(name==='empty')show('<h2>'+powers[i]+'</h2><p>'+intro[i]+'. No uses left this round. Charge Frog Fever to earn three free shots.</p>'+btn('back','Got it','leaf'))
 if(name==='settings'){
  const toggle=(id,label,val)=>'<button class="setting" aria-pressed="'+val+'" data-action="'+id+'">'+label+'<span>'+(val?'On':'Off')+'</span></button>'
  const styles='<label class="setting">Route finish<select id="finish">'+finishNames.map((s,j)=>'<option value="'+j+'" '+(routeFinish===j?'selected':'')+'>'+s+'</option>').join('')+'</select></label>'
  show('<h2>Settings</h2>'+styles+toggle('sound','Sound',sound)+toggle('motion','Reduced motion',reduced)+toggle('slow','Half speed',slow)+'<label class="setting">Banner space<select id="space">'+[0,50,90,100,150].map(n=>'<option value="'+n+'" '+(slot===n?'selected':'')+'>'+(n?n+' px':'Off')+'</option>').join('')+'</select></label><p>Changing the layout restarts this preview level.</p>'+btn('back','Resume','leaf'))
 }
}
function result(win){
 const gift=win&&level%5===0
 const title=win?(mode==='Frenzy'?'Treasure collected!':'Pond cleared!'):'Whirlpool!'
 const nextAction=win?btn(gift?'delivery':'next',gift?'Open Pond Delivery':level===20?'Back to level 1':'Next level','leaf'):btn('reset','Try again','leaf')
 const scene='<div class="result-scene"><img class="mascot" alt="" src="art/sunlit-'+(win?'hero':'worry')+'.png"></div>'
 show(scene+'<div class="summary"><b>Level '+level+' · '+names[level-1]+'</b><h2>'+title+'</h2>'+
  '<p>'+score.toLocaleString('en-US')+' points · '+cleared+' of '+total+' cleared</p>'+
  nextAction+'<div class="menu">'+btn('levels','Levels')+(win?btn('reset','Play again'):'')+'</div></div>',false)
}
function action(a){
 unlock()
 if(a==='delivery'){show('<img class="mascot" src="art/reward.png" alt=""><h2>Pond Delivery</h2><p>A firefly brought you an extra Storm for the next level.</p>'+btn('gift','Collect & continue','leaf'),false);audio('bloom');return}
 if(['pause','levels','settings'].includes(a)){panel(a);return}
 if(['motion','sound','slow'].includes(a)){
  if(a==='motion'){reduced=!reduced;document.body.classList.toggle('still',reduced);if(reduced){animTime=0;swapAnim=null;finishFeed()}}
  if(a==='sound')sound=!sound
  if(a==='slow')slow=!slow
  panel('settings');board();return
 }
 if(a==='back'){dismiss();if(ended)result(!balls.length||mode==='Frenzy');return}
 if(a==='swap'){swap();return}
 if(a.startsWith('power')){power(+a.slice(5));return}
 dismiss();silence()
 if(a==='demo'){setup(6);trick=.72;sync()}
 else if(a.startsWith('go'))setup(+a.slice(2))
 else {setup(level+(a==='prev'?-1:a==='reset'?0:1));if(a==='gift'){stock[2]++;sync()}}
}
document.addEventListener('click',e=>{let b=e.target.closest('[data-action]');if(b&&ready)action(b.dataset.action)})
document.addEventListener('change',e=>{
 if(e.target.id==='space'){slot=+e.target.value;fit();board()}
 if(e.target.id==='finish'){routeFinish=+e.target.value;buildBase();board()}
})
modal.addEventListener('cancel',e=>{e.preventDefault();if(!ended)dismiss()})
function pointer(e){
 const r=canvas.getBoundingClientRect()
 return {x:(e.clientX-r.x)*W/r.width,y:(e.clientY-r.y)*H/r.height}
}
canvas.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0||!available())return
 unlock()
 const p=pointer(e)
 if(!wide&&(p.y<83||p.y>H-104))return
 if(wide&&(p.x<80||p.x>W-80))return
 canvas.setPointerCapture(e.pointerId)
 drag={...p,id:e.pointerId,onFrog:hypot(p.x-anchor.x,p.y-anchor.y)<50,old:angle}
 if(!drag.onFrog){aim=p;angle=dir(p)}
}
function move(e){
 if(drag?.id!==e.pointerId)return
 const p=pointer(e)
 if(aim||hypot(drag.x-p.x,drag.y-p.y)*scale>12){aim=p;angle=dir(p)}
}
canvas.onpointermove=move
canvas.onpointerup=e=>{
 if(e.pointerId!==drag?.id)return
 move(e);drag=null
 if(aim){aim=null;fire(angle)}else swap()
}
canvas.onpointercancel=()=>{if(drag)angle=drag.old;drag=null;aim=null}
window.onkeydown=e=>{
 if(!ready||paused||e.target.tagName==='BUTTON'&&e.code==='Space')return
 if(e.key==='Escape'){panel('pause');return}
 if(!available())return
 unlock()
 if(e.code==='Space'){e.preventDefault();fire(angle)}
 if(e.key==='s')swap()
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();angle+=e.key==='ArrowLeft'?-.035:.035;aim=true}
}
function quiet(){silence();if(ready&&!paused&&!ended&&!film)panel('pause')}
document.addEventListener('visibilitychange',()=>{if(document.hidden)quiet()})
window.addEventListener('blur',quiet)
window.onresize=()=>{if(ready){fit();board()}}
function step(dt){while(dt>1e-8){let h=min(1/120,dt);advance(h);dt-=h}}
function loop(t){
 let dt=clamp((t-last)/1000,0,.075);last=t
 if(!paused&&!film&&!document.hidden){step(dt*(slow?.5:1));board()}
 requestAnimationFrame(loop)
}
async function start(){
 document.body.classList.toggle('still',reduced)
 await Promise.all(['water','environments','bank-props','sunlit-water','sunlit-marbles','frog-shooter-top','reward','sunlit-worry','sunlit-hero'].map(async n=>{
  let img=art[n]=new Image();img.src='art/'+n+'.png';await img.decode()
 }))
 await Promise.all([document.fonts.load('625 20px Fredoka'),document.fonts.load('20px Material')])
 prepare();fit();ready=true;board();requestAnimationFrame(loop)
}
start()
