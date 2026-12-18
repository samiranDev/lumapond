// Reusable sprites for ordinary matches. No simulation randomness is consumed.
const splashes=[]
function prepareSplash(){
 const saved=c
 for(const [shadow,bright,tip] of [
  ['#079429','#69ff26','#faffad'],['#ff7500','#ffca05','#fffbb6'],
  ['#e60a2d','#ff4821','#ffdd7b'],['#154aff','#00cfff','#acffff'],
  ['#9c12e6','#ff26ad','#ffc9fe']]){
  const fire=layer(80,80)
  const core=c.createRadialGradient(40,40,0,40,40,40)
  for(const [k,v] of [[0,'#fffef7'],[.09,tip],[.25,bright],[.43,shadow+'bc'],[.69,shadow+'42'],[1,shadow+'00']])core.addColorStop(k,v)
  c.fillStyle=core;c.fillRect(0,0,80,80)
  const flame=layer(52,22)
  const paint=c.createLinearGradient(0,0,51,0)
  for(const [k,v] of [[0,shadow+'00'],[.26,bright],[.52,tip],[.83,bright],[1,shadow]])paint.addColorStop(k,v)
  c.beginPath();c.moveTo(0,11);c.bezierCurveTo(21,9,30,-1,51,10)
  c.bezierCurveTo(39,8,38,20,0,11);c.fillStyle=paint;c.fill()
  c.beginPath();c.moveTo(6,11);c.quadraticCurveTo(34,3,45,9)
  c.quadraticCurveTo(29,7,19,13);c.fillStyle='#fffce7';c.fill()
  const bead=layer(18,18)
  const g=c.createRadialGradient(6,5,1,9,9,8)
  for(const [k,v] of [[0,'#ffffff'],[.26,tip],[.56,bright],[.82,shadow],[1,tip]])g.addColorStop(k,v)
  circle(9,9,8,g);circle(6,5,2.2,'#ffffff')
  splashes.push({fire,flame,bead})
 }
 c=saved
}
function matchSplash(f,t){
 const contact=f.kind==='spark'
 const {fire,flame,bead}=splashes[f.c]
 c.translate(f.x,f.y)
 if(reduced){
  c.globalAlpha=.68*(1-t);c.drawImage(fire,-19,-19,38,38)
  return
 }
 const seed=contact ? .3 : f.src.offset*2.37+f.c
 const depth=contact?0:min(3,f.src.depth-1)
 const radius=contact?24:36+depth*2
 const burst=clamp((t-.04)/.64),ease=1-(1-burst)**3
 const gain=contact ? .72 : 1
 // A final glimpse of the original glass contracts toward the hot center.
 if(!contact&&t<.18){
  const r=R*(1-(t/.18)**2)
  c.drawImage(glass[f.c],-r,-r,2*r,2*r)
 }
 const peak=clamp(t/.12)*(1-clamp((t-.12)/.5))**2
 c.globalAlpha=gain*peak
 if(peak>0)c.drawImage(fire,-radius,-radius,radius*2,radius*2)
 // Asymmetric tapered jets fan out. Their tips detach as small droplets.
 const count=contact?5:7
 for(let i=0;i<count;i++){
  const phase=i*2.4+seed
  const direction=phase+.18*sin(seed+3*i)*ease
  const reach=(radius-10+sin(i*3.75+seed)*10)*ease
  const x=cos(direction),y=sin(direction)
  if(burst>0&&burst<.89){
   const width=reach*(1-burst*.8)
   const height=(i%2?12:17)*sin(PI*burst)**.7
   c.save();c.rotate(direction);c.globalAlpha=gain*min(1,(.89-burst)*2.3)
   c.drawImage(flame,reach-width,-height/2,width,height)
   c.restore()
  }
  const b=clamp((t-.1-(i%3)*.037)/(.7+(i%2)*.13))
  if(b<=0||b>=1)continue
  const d=(radius+11*sin(2*i+seed))*(1-(1-b)**2)
  const X=d*x,Y=d*y+21*b*b-7*b
  c.globalAlpha=gain*(1-b*b)
  if(i%3===0)glint(X,Y,(4.5+depth*.6)*sin(PI*b))
  else{
   const r=(i%2?3.3:4.7)*sin(PI*sqrt(b))
   c.drawImage(bead,X-r,Y-r,r*2,r*2)
  }
 }
 if(peak>0){
  c.globalAlpha=gain*peak;c.rotate(.18*sin(seed));c.scale(1.28,.8)
  glint(0,0,(contact?15:19)*peak)
 }
}
