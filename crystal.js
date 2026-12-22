// Crystal Drop. The chain drives the outer drum, while the clock lets the
// brake slip. The smaller hoist drum winds back on a match. Only the level
// rules decide success or failure. All mechanical motion uses the game clock.
function createCrystalRig(site,kit,cord,winch){
 const {x,y,size:s}=site,top=point(lengthPx).y
 const wheel=21,exit=top+wheel+5,mass=s*.92,foot=y-.08*s
 // Pivot is the centre of the crystal's gold eye. Leave room for the tip
 // above a standing hat and stop the failed load above a ducking explorer.
 const high=exit+.14*mass,travel=foot-s-12-.85*mass-high
 const catchY=high+travel+s*.205
 const gravity=1460,drumRadius=15
 let shaft=high,body=high,vy=0,theta=0,omega=0
 let lost=null,arrest=null,lastClick=-1,impact=-10,scare=-10
 let lastHead=0,reel=0,first=0,previous=0,tooth=0
 const head=()=>balls.length?clamp(balls.at(-1).s+R,0,lengthPx):0
 function wave(){
  first=cleared;previous=cleared
 }
 wave()
 function cue(hz,tail,volume){
  if(!ac||!effectsAllowed()||reduced)return
  const at=ac.currentTime,g=ac.createGain(),o=ac.createOscillator()
  o.type='triangle';o.frequency.setValueAtTime(hz,at)
  o.frequency.exponentialRampToValueAtTime(hz*.48,at+tail)
  g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(volume,at+.005)
  g.gain.exponentialRampToValueAtTime(.0001,at+tail)
  o.connect(g).connect(ac.destination);notes.add(o);o.onended=()=>notes.delete(o)
  o.start(at);o.stop(at+tail)
 }
 function fail(){
  if(lost!==null)return
  lost=clock;aim=drag=null
  vy=max(0,vy);scare=clock
  cue(294,.12,.055)
 }
 function step(dt,left,saved){
  const lead=head()
  // At a wave clear the empty return line rewinds before the next feed.
  reel=balls.length?lead:max(0,reel-lengthPx*dt/.65)
  const advance=clamp(lead/lengthPx)
  // The escapement releases one tooth every five seconds. A life ring
  // returns one tooth. Keep the last stop for the actual timeout.
  const ticks=floor(max(0,75-left)/5)
  const slip=(ticks*.82+.18*max(0,75-left)/5)/15
  if(ticks>tooth&&!saved&&lost===null){
   scare=clock;cue(232,.11,.049)
  }
  tooth=ticks
  const pressure=1-(1-advance)*(1-slip)
  const fraction=(cleared-first)/max(1,total-remaining-first)
  // Monotone in both hazards. The ratchet buys headroom after a middle
  // match even when a separated front group is still waiting for contact.
  const payout=balls.length&&!saved?pressure/(1+4.5*fraction*(1-pressure)):0
  const target=high+travel*payout
  if(cleared>previous||lead<lastHead-D*.6){
   impact=clock
   if(cleared>previous)cue(440,.072,.036)
  }
  if(lead>lastHead+D*.52&&lastHead>0&&previous===cleared)scare=clock
  previous=cleared;lastHead=lead
  if(reduced){
   body=shaft=lost===null?target:catchY
   theta=omega=vy=0
   if(lost!==null)arrest=clock
   return
  }
  const before=shaft
  if(lost!==null){
   // Brake release, free fall and one damped catch on the safety stop.
   if(arrest===null){
    vy+=gravity*dt;body+=vy*dt
    if(body>=catchY){
     body=catchY;arrest=clock;vy=-min(88,vy*.21)
     cue(153,.24,.11)
    }
   }else{
    vy+=((catchY-body)*360-vy*25)*dt;body=min(catchY,body+vy*dt)
   }
   shaft=body
  }else{
   // A rope can pull up but never push down. Spring extension carries
   // the weight at rest. A sudden payout lets gravity take over.
   const rate=target<shaft?max(155,travel*1.8):max(116,travel*1.32)
   shaft+=clamp(target-shaft,-rate*dt,rate*dt)
   const stretch=body-shaft+gravity/580
   const tension=stretch>0?max(0,580*stretch+29*(vy-(shaft-before)/dt)):0
   vy+=(gravity-tension)*dt
   body+=vy*dt
   if(body<high-4){body=high-4;vy=max(0,vy)}
   if(body>high+travel+3){body=high+travel+3;vy=min(0,vy)}
  }
  // Offset feed into the fairlead gives a short lateral impulse. Gravity
  // restores the pendulum. A stationary load settles instead of looping.
  const arm=max(26,body-exit+mass*.42)
  const speed=(shaft-before)/dt
  omega+=((speed*.032)-gravity/arm*sin(theta)-3.9*omega)*dt
  theta=clamp(theta+omega*dt,-.115,.115)
  if(abs(theta)>=.115)omega=0
  if(abs(speed)>32&&clock-lastClick>.115&&floor(shaft/13)!==floor(before/13)){
   cue(speed<0?635:348,.059,.032);lastClick=clock
  }
  if(vy>54&&clock-scare>.85)scare=clock
 }
 function cable(){
  // Fix the braid pattern to the moving stopper. With no leading marble
  // the line is rewinding, never a diagonal across the empty game board.
  const u=balls.length?head():reel
  const p=point(u),linePath=new Path2D()
  linePath.moveTo(p.x,p.y)
  for(let d=u+5;d<lengthPx;d+=5){const q=point(d);linePath.lineTo(q.x,q.y)}
  linePath.lineTo(x,top)
  cord(linePath,0)
  if(u>0&&u<lengthPx-wheel){
   circle(p.x,p.y,8,'#602338')
   circle(p.x,p.y,6,gradient(p.y-6,12,['#fffee9','#ffc02c','#c95809']))
   circle(p.x,p.y,2.6,'#934718')
  }
  const len=body-exit
  const px=x+sin(theta)*len,py=exit+cos(theta)*len
  const cable=new Path2D()
  cable.moveTo(x,top)
  const slack=max(0,shaft-body)
  cable.lineTo(x,exit)
  cable.quadraticCurveTo((px+x)/2+min(9,Math.sqrt(slack*len)),(py+exit)/2,px,py)
  cord(cable,-(shaft-high))
  // Fixed bearing, turning brass drum, and lower guide keep both cables
  // seated. Light on the stationary casing stays fixed as the gears turn.
  box(x-10,top+10,20,17,5,'#5b2242')
  box(x-8,top+11,16,13,4,gradient(top+11,13,['#fff9ae','#e4880c','#ffec69']))
  box(x-4,top+19,8,7,2,'#753325')
  winch(x,top,wheel,(shaft-high)/drumRadius)
  const winding=clock-impact
  if(!reduced&&winding<.48){
   light(x,top,36,'#7effc4',.64*(1-winding/.48))
   circle(x,top,wheel+10*winding,'#fffbd8',2*(1-winding/.48))
  }
  const alert=body>high+travel*.77
  if(alert)light(px,py+mass*.48,mass*.7,'#ff3c25',.42)
  c.save();c.translate(px,py);c.rotate(-theta)
  kit(2,0,mass*.38,mass)
  if(!reduced&&winding<.47)glint(-mass*.26,mass*.26,9*sin(PI*winding/.47))
  c.restore()
 }
 function actor(since,saved){
  const t=reduced?0:clock
  const depth=clamp((body-high)/travel)
  const falling=lost!==null,hit=arrest===null?0:clock-arrest
  const sudden=!reduced&&clock-scare<.54
  const duck=falling||(!saved&&depth>.87)
  const panic=depth>.61||sudden&&depth>.27
  const happy=saved&&(reduced||since>.65)
  const jumping=happy&&!reduced&&since>1.12&&since<1.94
  const jump=jumping?clamp((since-1.12)/.82):0
  const bob=reduced?0:1.1*sin(t*2.5)+.65*sin(t*4.1)
  const jolt=reduced?0:5*sin(23*hit)*Math.exp(-8*hit)
  const landing=reduced?0:4*sin(24*max(0,since-1.94))*Math.exp(-8*max(0,since-1.94))
  const raft=bob+jolt+landing
  c.save();c.translate(x,y+12);c.scale(1,.26)
  circle(0,0,s*.62,'#04467087');circle(0,0,s*.69,'#bcffffaf',2);c.restore()
  kit(3,x,y+raft,s*1.36)
  c.save();c.translate(x,foot+raft)
  c.save();c.scale(1,.14);circle(0,0,s*.3,'#67201485');c.restore()
  if(happy)light(0,-s*.52,s,'#ffda43',.48)
  const wobble=panic?.04*sin(t*28):.023*sin(t*3.4)
  const flinch=sudden?sin(PI*clamp((clock-scare)/.54)):0
  c.rotate(duck?.014*sin(t*35):happy?.045*sin(t*6):wobble-.085*flinch)
  if(jumping){
   c.translate(0,-4*jump*(1-jump)*min(34,.33*s))
   kit(1,0,-s*.5,s)
  }else if(happy||duck||panic||sudden||depth>.33||clock-impact<.55&&!reduced){
   const pose=happy?3:duck?2:panic?1:0
   const dx=pose%2?628:0,dy=pose<2?0:633
   const sh=pose<2?631:621
   const k=s/631
   c.drawImage(art['explorer-acting'],dx,dy,626,sh,-313*k,-(sh-5)*k,626*k,sh*k)
  }else kit(0,0,-.51*s,s)
  if(!reduced&&!happy&&!duck&&(panic||sudden)){
   // Sweat beads leave the helmet on a flinch and fall under gravity.
   for(const sign of [-1,1]){
    const u=(t*1.85+(sign+1)*.22)%1
    const dx=sign*s*(.29+u*.16),dy=s*(-.72-.32*u+.55*u*u)
    c.save();c.globalAlpha=sin(PI*u);c.translate(dx,dy);c.rotate(sign*.43)
    c.scale(.75,1);circle(0,0,5,'#006fa7');circle(0,0,4,'#66faff');circle(-1,-1,1.8,'white');c.restore()
   }
  }
  c.restore()
  if(!reduced&&(hit>0&&hit<.48||since>1.94&&since<2.4)){
   const u=clamp((hit||since-1.94)/.48)
   for(const sign of [-1,1])for(let i=0;i<4;i++){
    const px=x+sign*(s*.46+u*(8+i*4)),py=y+9-(21+i*7)*4*u*(1-u)
    circle(px,py,(3+i*.6)*(1-u),'#d0ffff')
   }
  }
 }
 return {wave,step,fail,
  paint(since,saved){cable();actor(since,saved)},
  get failing(){return lost!==null},
  get done(){return arrest!==null&&(reduced||clock-arrest>.63)},
  get danger(){return (body-high)/travel}
 }
}
