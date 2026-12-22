// Route geometry and simulation for the offline concept review.
const $=id=>document.getElementById(id), canvas=$('pond'), ctx=canvas.getContext('2d')
const {min,max,cos,sin,PI,hypot,atan2,floor,abs,round,sqrt}=Math, tau=2*PI
const clamp=(v,a=0,b=1)=>max(a,min(b,v)), mix=(x,y,t)=>x+(y-x)*t
const names=['Reed Cove','Willow Way','Lotus Wings','Lazy River','Pearl Pool',
 'Garden Channel','Firefly Bay','Frost Falls','Echo River','Crystal Drop',
 'Twin Falls','Crystal Crown','Still Water','Petal Spiral','Sakura Wings',
 'Silk River','Sun Terrace','River Run','Temple Curl','Floodgate Escape']
const worlds=['Jade Lagoon','Floating Garden','Crystal River','Sakura Garden','Golden Temple']

let world=0,feverSince=0
let chainPower=-1
function feverGlow(){
 if(!fever)return 0
 if(reduced)return 1
 const t=clamp((clock-feverSince)/.32)
 return t*t*(3-2*t)
}
const modeOf=n=>n%10===0?'Rescue':[8,18].includes(n)?'Challenge':n===5?'Frenzy':'Adventure'
const tips={Rescue:'Clear both waves before the crystal drops. Life rings add 5 seconds.',Adventure:'The marbles roll gently from the start. Aim to slow the current.',Challenge:'The current runs faster here. Aim to slow the current.',Frenzy:'A no-loss treasure round. Clear the marbles before they slip away.'}
const color=['#8cfa45','#ffce28','#ff4c38','#36c7ff','#ff57ed'],powers=['Surge','Echo','Storm']
const intro=['Blasts up to five neighbors','Copies the color it hits','Clears every ball of one color']
let D=30,R=D/2
let W,H,wide,scale,anchor,path=[],lengthPx,focus,base,layout,level=6,mode,clock=0
let hunt=0,balls,shot,fx,join,aim,angle,loaded,next,arm,stock,fever,charge,score,cleared,total,started,ended,combo,recoil,trick,swapAnim,entry,seed,drag,chosenHint,stage,wait,remaining,animTime
let reduced=matchMedia('(prefers-reduced-motion:reduce)').matches,sound=true,slot=0,slow=false,paused=false
const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
function point(s){
 const u=clamp(s,0,lengthPx),i=floor(u),p=path[i],q=path[i+1]||p
 return {x:mix(p.x,q.x,u-i),y:mix(p.y,q.y,u-i)}
}
const dir=p=>atan2(p.y-anchor.y,p.x-anchor.x)
const origin=(a,d=37)=>({x:anchor.x+cos(a)*d,y:anchor.y+sin(a)*d})
function pick(){
 const pool=balls.filter((b,i)=>balls[i+1]?.c===b.c)
 const from=pool.length&&rnd()<.75?pool:balls
 return from[floor(rnd()*from.length)]?.c??0
}
function setup(n){
 pondMap.pass.resetRound()
 level=(n+19)%20+1;mode=modeOf(level);geometry();seed=109+level
 clock=animTime=score=cleared=combo=recoil=charge=wait=0
 plunge=0;started=ended=false;chainPower=-1;shot=join=aim=drag=trick=swapAnim=null;fx=[]
 feverSince=-1;fever=level===10?3:0;arm=fever?0:-1;stock=[2,2,2];entry=0
 const k=level===1?1:level===2?2:level===6?8:min(8,floor((focus-44)/D))
 const pattern=[4,0,0,1,3,3,2,2,3,1,1,0,0,4,4,3,0,1,1,3,3,0,0,1,2,2,4]
 // Short joins early on. Only the showcase has the entire five-run sequence.
 if(level!==6){
  const depth=level===3||level===5?0:level%3+1
  for(let j=0;j<pattern.length;j++)if(j<6-depth*2||j>7+depth*2)pattern[j]=[0,3,1,4][(floor((j+level%2)/2)+level)%4]
  if(!depth){pattern[5]=3;pattern[8]=1}
  if(level===3){pattern[3]=pattern[4]=3;pattern[2]=0}
  if(level===1)pattern[5]=0
  if(depth===1)pattern[9]=0
  if(depth===2)pattern[11]=4
 }
 const nFront=level===1?2:level===2?4:level<5?6:8
 const count=k+1+nFront
 const start=max(R+6,focus-(k+.48)*D)
 balls=Array.from({length:count},(_,i)=>({s:start+i*D,c:pattern[(i-k+6+pattern.length)%pattern.length],ice:[8,14].includes(level)&&i===k+4,fly:[7,17].includes(level)&&i===k+4}))
 // Interrupt the opening cascade between key groups. Each key starts in
 // a visible pair and the red hint opens the middle lock only.
 if(level===20){
  const gateColors=[3,3,4,4,0,0,1,1,2,2,3,3,1,1,0,0,4]
  balls.forEach((b,i)=>b.c=gateColors[i])
 }
 chosenHint=balls[k];angle=dir(point(chosenHint.s))
 // For an oblique approach test both halves of the pair against the actual collision query.
 if(target(angle).b?.c!==2){
  for(let offset=0;offset<=D;offset+=2){
   const a=dir(point(chosenHint.s+offset))
   if(target(a).b?.c===2){angle=a;break}
  }
 }
 loaded=level===2?1:2;next=level===2?2:0
 hunt=0;stage=1;remaining=level===20?0:level===1?4:level<5?6:level>=10?10:8
 total=remaining+balls.length;rescue.reset();beginFeed();buildBase();controls();sync()
 firstSteps.reset()
}
function target(a){
 let best=Infinity,b=null,side=1
 const dx=cos(a),dy=sin(a)
 for(const v of balls){
  if(v.s<0)continue
  let p=point(v.s),x=p.x-anchor.x,y=p.y-anchor.y,l=x*dx+y*dy,cross=x*dy-y*dx
  if(l<=0||abs(cross)>D-1)continue
  let t=max(37,l-sqrt((D-1)**2-cross**2))
  if(t>=best)continue
  let u=point(v.s-1),w=point(v.s+1)
  side=(t*dx-x)*(w.x-u.x)+(t*dy-y)*(w.y-u.y)>0?1:-1
  best=t;b=v
 }
 return {b,side,t:best}
}
function affected(b,i){
 const k=balls.indexOf(b)
 if(!b)return []
 if(i===0)return balls.slice(max(0,k-2),k+3)
 if(i===2)return balls.filter(v=>v.c===b.c)
 if(i===1||b.c===loaded)return run(b)
 return [b]
}
function run(b){
 let i=balls.indexOf(b),j=i
 while(i>0&&balls[i-1].c===b.c&&balls[i].s-balls[i-1].s<=D+.01)i--
 while(j<balls.length-1&&balls[j+1].c===b.c&&balls[j+1].s-balls[j].s<=D+.01)j++
 return balls.slice(i,j+1)
}
function effect(kind,p,c=1,life=.52,text='',src=null){
 fx.push({kind,x:p.x,y:p.y,c,life,text,src,age:0})
 if(text)$('live').textContent=text
}
function powerCount(i){return stock[i]+pondMap.daily.reserve(i)}
function fire(a){
 if(ended||paused||plunge||rescue.failing||shot||join||wait>0||entry>0||swapAnim)return
 firstSteps.dismissTip()
 if(arm!==-1&&!fever&&!stock[arm]&&!pondMap.daily.spend(arm))return
 if(mode==='Rescue')rescue.launch()
 started=true;combo=0;angle=a;const hit=target(a)
 // Remember the launch even when Fever immediately arms a different power.
 chainPower=arm
 shot={a,spin:clock,i:arm,c:loaded,...hit,tHit:hit.t,t:37};recoil=.19;aim=null;trick=null
 if(arm!==-1){
  if(fever)fever--;else if(stock[arm])stock[arm]--
  arm=fever?[1,2,0][2-fever]:-1
 }else{loaded=next;next=pick()}
 audio('shot');sync()
}
function remove(list,p,power=-1){
 combo++
 const traced=chainPower===0||chainPower===1
 const removed=new Set()
 for(const b of list){
  if(b.ice&&power<0){b.ice=false;effect(traced?'spark':'crack',point(b.s),3);continue}
  removed.add(b)
  if(chainPower===2)effect('pop',point(b.s),b.c,.43)
  else if(!traced||combo>1)effect('splash',point(b.s),b.c,.4,'',{depth:combo,offset:removed.size-1})
  if(b.buoy||b.key)rescue.collect(b)
  if(b.fly)effect('rescue',point(b.s),1,1.15)
 }
 balls=balls.filter(b=>!removed.has(b))
 if(level===3||level===11){
  const old=hunt;hunt+=[...removed].filter(v=>v.c===3&&!v.added).length
  if(old<3&&hunt>=3){score+=500;effect('fever',anchor,1,1,'Hunt +500')}
 }
 cleared+=[...removed].filter(v=>!v.added).length
 const gain=removed.size*50*combo;score+=gain
 if(power===2)effect('magic',p,power,.58,'',list.map(b=>point(b.s)))
 effect('rail',p,combo,combo>=3?.82:.48,'',list[0]?.s??0)
 effect('score',p,1,combo>=4?1.2:combo>1?1.05:.95,(combo>1?'Combo ×'+combo+', ':'')+'+'+gain,{combo,gain})
 // The launch remembers its power even if Fever has armed the next shot.
 if(removed.size)marbleBlast.play(combo,chainPower)
 pondMusic.match(combo)
 if(!fever&&power===-1&&charge<3){
  charge=min(3,charge+1)
  if(charge===3){
   charge=0;fever=3;feverSince=clock;arm=0
   $('live').textContent='Frog Fever! Three free shots.'
   audio('win');sync()
  }
 }
 // The gate opens on the third key, even with marbles still on the lane.
 // Unmatched marbles disperse without contributing to the score.
 if(level===20&&rescue.keys===3){
  if(!reduced)for(const b of balls)effect('pop',point(b.s),b.c,.52)
  balls=[]
 }
 // Locate the original hit on the lane before a clear, including Storm.
 const finalBall=balls.length?null:list.reduce((best,b)=>{
  const q=point(b.s),d=hypot(q.x-p.x,q.y-p.y)
  return d<best.d?{d,s:b.s}:best
 },{d:Infinity,s:0})
 settle(finalBall?.s)
}
function settle(lastHit=0){
 join=null
 for(let i=1;i<balls.length;i++){
  const l=balls[i-1],r=balls[i],gap=r.s-l.s-D
  if(gap>.01&&l.c===r.c){
   join={l,r,delay:.4,speed:clamp(420+gap*2.6,420,900),gap}
   return
  }
 }
 if(!balls.length){
  if(remaining){wait=.95;return}
  if(mode==='Rescue')rescue.escape()
  if(!reduced)pondFinish.begin(lastHit)
  wait=reduced?.12:finishDuration;return
 }
 if(balls[balls.length-1].s>=lengthPx){finish(false);return}
 if(!balls.some(b=>b.c===loaded))loaded=pick()
 if(!balls.some(b=>b.c===next))next=pick()
 sync()
}
function traceImpact(i,p,a,t,group,pivot){
 // Capture only the affected marbles, before removal and any pullback.
 effect(i===0?'surge':'echo',p,pivot.c,.36,'',{
  from:origin(a,max(37,t-56)),pivot:group.indexOf(pivot),
  nodes:group.map(v=>({...point(v.s),c:v.c,pops:i===0||(group.length>=3&&!v.ice)}))
 })
}
function impact(){
 const {b,i,c,side,a,t}=shot;shot=null
 if(!b){effect(i===0||i===1?'fade':'miss',origin(a,t-24),c,.4);settle();return}
 let p=point(b.s)
 if(i===0||i===2){
  const group=affected(b,i)
  if(i===0)traceImpact(i,p,a,t,group,b)
  remove(group,p,i);return
 }
 let index=balls.indexOf(b)+(side>0?1:0)
 const add={c:i===1?b.c:c,s:b.s+(side>0?D:0),added:true}
 balls.splice(index,0,add)
 for(let j=index+1;j<balls.length;j++)balls[j].s=max(balls[j].s,balls[j-1].s+D)
 let group=run(add)
 // Inserting before the hit shifts the original marble one slot.
 if(i===1)traceImpact(i,p,a,t,group,side>0?b:add)
 if(group.length>=3)remove(group,p)
 else{
  if(i!==1)effect('insert',p,add.c,.28)
  audio('hit');settle()
 }
}
function finish(win){
 if(ended)return
 if(mode==='Frenzy'&&!win){score+=100;win=true}
 if(!win&&level===10&&!reduced){rescue.fail();return}
 if(!win&&!reduced&&level!==10){
  aim=drag=null;startDrain();audio('lose')
  return
 }
 ended=true
 firstSteps.done()
 if(win)pondMap.pass.clear(level,victory.stars())
 audio(win?'win':'lose');result(win)
}
function advance(dt){
 if(paused||ended)return
 clock+=dt
 if(mode==='Rescue')rescue.advance(dt)
 if(rescue.failing){
  if(rescue.caught){ended=true;audio('lose');result(false)}
  return
 }
 if(!reduced&&!aim)animTime+=dt
 if(plunge){
  plunge=reduced?0:max(0,plunge-dt)
  if(plunge)drainSound()
  if(!plunge){ended=true;result(false)}
  return
 }
 recoil=max(0,recoil-dt)
 for(const f of fx)f.age+=dt
 fx=fx.filter(f=>f.age<f.life)
 if(swapAnim&&(swapAnim.age+=dt)>.26)swapAnim=null
 if(entry>0){advanceFeed(dt);return}
 if(trick){
  trick-=dt
  if(trick<=0){trick=null;fire(angle)}
 }
 if(wait>0){
  if(!remaining&&!reduced)pondFinish.soundAt(wait)
  wait=max(0,wait-dt)
  if(wait<=0){
   if(!remaining)return finish(true)
   stage++;started=false
   const n=remaining;remaining=0
   balls=Array.from({length:n},(_,i)=>({s:R+6+i*D,c:[0,0,1,1,3,3,2,2,0,0][i]}))
   rescue.mark()
   loaded=balls[n-1].c;next=balls[0].c;chosenHint=balls[n-1];angle=dir(point(chosenHint.s));beginFeed();sync()
  }
  return
 }
 if(shot){
  shot.t+=dt*990
  if(shot.t>=shot.tHit||(!shot.b&&(origin(angle,shot.t).x<9||origin(angle,shot.t).x>W-9||origin(angle,shot.t).y<16||origin(angle,shot.t).y>H-16)))impact()
  return
 }
 if(join){
  if(join.delay>0){
   join.delay=max(0,join.delay-dt);if(join.delay<1e-8)join.delay=0
   if(join.delay===0)audio('rush')
   return
  }
  const {l,r,speed}=join
  let i=balls.indexOf(r),amount=min(speed*dt,r.s-l.s-D)
  for(let j=i;j<balls.length&& (j===i||balls[j].s-balls[j-1].s<=D+amount+.01);j++)balls[j].s-=amount
  if(r.s-l.s<=D+.001){
   r.s=l.s+D;const p=point(l.s+D*.5)
   effect(chainPower===2?'contact':'spark',p,1,.31)
   let group=run(l)
   if(group.length>=3)remove(group,p);else{audio('hit');settle()}
  }
  return
 }
 if(!balls.length)return
 // During the guided decisions only, give the player unlimited time.
 // Entry, flight, contact, cascades and both wave transitions run above.
 if(firstSteps.active)return
 if(mode==='Rescue'){
  // No deadline before the first shot, during a flight, a join or a wave change.
  if(!rescue.running)return
  if(rescue.tick(dt)){
   aim=drag=null
   if(level===10)finish(false)
   else{ended=true;audio('lose');result(false)}
   return
  }
 }
 let movement=dt*(!started?12:mode==='Challenge'?31:mode==='Frenzy'?35:14)*((aim||arm!==-1) ? .35 : 1)
 for(let i=0;i<balls.length;i++){
  if(i>0)movement=max(0,balls[i-1].s+D-balls[i].s)
  balls[i].s+=movement
 }
 if(!started&&!aim&&!drag&&chosenHint)angle=dir(point(chosenHint.s+(stage===1 ? .48 : 0)*D))
 if(balls.at(-1).s>=lengthPx)finish(false)
}
