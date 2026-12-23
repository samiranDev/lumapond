// A lit glass shell with markings projected from a rotating 3D coordinate
// system. The outer lens, refracted light and reflections stay in pond space.
const sphere=(()=>{
 const bodies=[],windows=[],marks=[]
 let bases,track,frames=new WeakMap()
 const tone=[
  ['#003b16','#008727','#46e416','#d2ff46','#ebffaf'],
  ['#9e3601','#e27800','#ffc30a','#fff345','#fffaa6'],
  ['#860218','#d30b17','#ff3437','#ff9570','#ffd3a1'],
  ['#03178a','#0053d7','#009df7','#33f4ff','#b2ffff'],
  ['#590470','#ac04bb','#ff32e1','#ff91ef','#ffd9ff']
 ]
 const engravings=[
  'M-30 26 C-57 -7 -27 -34 36 -39 C31 19 8 48 -24 32 L-6 12 L14 10 L1 5 L20 -19 L-13 7 L-14 -6 L-19 14Z',
  'M0 -42 L10 -21 L32 -30 L23 -8 L44 0 L23 10 L31 32 L9 22 L0 44 L-10 22 L-32 32 L-23 10 L-44 0 L-23 -10 L-31 -32 L-10 -22Z M15 0 A15 15 0 1 1 -15 0 A15 15 0 1 1 15 0',
  'M0 41 C-39 36 -44 0 -19 -20 Q-18 -6 -9 0 Q5 -14 0 -45 Q23 -33 23 -7 L31 -16 Q50 25 8 41 Q23 20 4 6 Q6 20 -5 24 L-11 15 Q-16 29 0 41Z',
  'M-42 12 Q-13 -40 12 -32 Q43 -27 34 0 Q27 12 17 6 Q32 -12 12 -14 Q-3 -17 -9 -4 Q-17 15 9 18 Q30 21 42 7 Q19 50 -21 25 Q-34 12 -24 1Z',
  'M0 -45 Q31 -14 0 15 Q-31 -14 0 -45 M-44 -19 Q-13 -15 -3 30 Q-37 25 -44 -19 M44 -19 Q13 -15 3 30 Q37 25 44 -19 M-41 16 Q0 50 41 16 Q0 66 -41 16'
 ]
 function sprite(draw){
  const el=document.createElement('canvas')
  el.width=el.height=160
  const g=el.getContext('2d')
  g.translate(80,80);g.scale(.8,.8)
  draw(g);return el
 }
 function stops(grad,...colors){
  colors.forEach((s,i)=>grad.addColorStop(i/(colors.length-1),s))
  return grad
 }
 function oval(g,x,y,w,h,a,fill){
  g.fillStyle=fill;g.beginPath();g.ellipse(x,y,w,h,a,0,tau);g.fill()
 }
 function prepare(){
  for(const [i,[deep,shade,base,bright,glow]] of tone.entries()){
   bodies.push(sprite(g=>{
    // One clear polished volume. Deep chroma at the upper rim and a
    // concentrated pool of refracted color near the lower right.
    const lens=g.createRadialGradient(14,44,2,0,0,102)
    for(const [p,col] of [[0,bright],[.37,base],[.72,shade],[.92,deep],[.974,base],[1,shade]])
     lens.addColorStop(p,col)
    oval(g,0,0,100,100,0,lens)
    g.globalCompositeOperation='source-atop'
    const glowBand=g.createRadialGradient(19,77,0,19,77,67)
    glowBand.addColorStop(0,glow+'e2');glowBand.addColorStop(.43,bright+'b0')
    glowBand.addColorStop(1,base+'00')
    g.fillStyle=glowBand;g.fillRect(-100,-100,200,200)
   }))
   marks.push(sprite(g=>{
    const path=new Path2D(engravings[i])
    g.lineJoin='round';g.lineWidth=3.2
    g.translate(0,3.8);g.strokeStyle=glow+'ad';g.stroke(path);g.translate(0,-3.8)
    g.strokeStyle=deep+'91';g.stroke(path)
    g.fillStyle=stops(g.createLinearGradient(0,-40,0,38),deep,shade,deep)
    g.fill(path,'evenodd')
   }))
   windows.push(sprite(g=>{
    g.beginPath();g.arc(0,0,99.5,0,tau);g.clip()
    const reflection=new Path2D('M-79 -28 Q-63 -81 -11 -84 Q-30 -43 -79 -28')
    g.fillStyle=stops(g.createLinearGradient(-66,-72,-38,-38),'#ffffff','#ffffffd8','#ffffff31')
    g.fill(reflection)
    oval(g,-68,-13,5.4,5.4,0,'#fffffff2')
    g.lineCap='round'
    for(const [r,a,b,w,paint] of [[93,3.35,4.95,2.7,'#ffffffba'],[85,.33,1.37,4,glow],[78,.52,1.01,2.6,'#ffffffc7'],[95,1.42,2.35,2,bright]]){
     g.beginPath();g.arc(0,0,r,a,b);g.lineWidth=w;g.strokeStyle=paint;g.stroke()
    }
    oval(g,53,57,8,4,-.8,'#ffffffda')
   }))
  }
 }
 // Apply one incremental rolling rotation to the three column vectors.
 // Axis (-dy,dx,0) is perpendicular to travel. Reverse travel traverses
 // the exact same saved poses in reverse, including on tight switchbacks.
 const identity=[1,0,0,0,1,0,0,0,1]
 function turn(m,x,y,a,out){
  const s=sin(a),z=cos(a),f=1-z
  for(let k=0;k<9;k+=3){
   const A=m[k],B=m[k+1],C=m[k+2],d=(A*x+B*y)*f
   out[k]=z*A+x*d+y*C*s;out[k+1]=z*B+y*d-x*C*s;out[k+2]=z*C+(x*B-y*A)*s
  }
  return out
 }
 function build(){
  track=path;frames=new WeakMap()
  bases=[identity]
  for(let j=1;j<path.length;j++){
   const x=path[j].x-path[j-1].x,y=path[j].y-path[j-1].y,d=hypot(x,y)||1
   bases.push(turn(bases[j-1],-y/d,x/d,d/R,new Float64Array(9)))
  }
 }
 const pose=new Float64Array(9)
 function lane(ball,s){
  if(track!==path)build()
  let phase=frames.get(ball)
  if(!phase){
   const seed=(ball.stop??ball.s)/D+ball.c*1.73
   phase=[cos(seed*1.39),sin(seed*1.39)];frames.set(ball,phase)
  }
  const u=clamp(s,0,lengthPx),j=floor(u),a=bases[j],b=bases[j+1]||a
  for(let k=0;k<3;k++){
   const X=mix(a[k],b[k],u-j),Z=mix(a[k+6],b[k+6],u-j)
   pose[k]=X*phase[0]-Z*phase[1];pose[k+6]=Z*phase[0]+X*phase[1]
   pose[k+3]=mix(a[k+3],b[k+3],u-j)
  }
  return pose
 }
 function draw(i,x,y,r,m,g=c,finish=null){
  if(r<=.1)return
  const size=2*r
  g.drawImage(bodies[i],x-r,y-r,size,size)
  g.save();g.beginPath();g.arc(x,y,r*.972,0,tau);g.clip()
  if(finish?.interior){
   g.translate(x,y);g.scale(r/100,r/100)
   finish.interior(g,m)
  }else for(let k=0;k<9;k+=3){
   const f=m[k+2]<0?-1:1,z=abs(m[k+2])
   if(z<.49)continue
   const a=(k+3)%9,b=(k+6)%9
   g.save();g.globalAlpha*=min(1,(z-.49)*3.5)*(finish?1:.78)
   g.translate(x+r*.82*m[k]*f,y+r*.82*m[k+1]*f)
   g.transform(m[a],m[a+1],f*m[b],f*m[b+1],0,0)
   g.drawImage(finish?finish.mark:marks[i],-r,-r,size,size)
   g.restore()
  }
  g.restore()
  g.drawImage(windows[i],x-r,y-r,size,size)
  if(finish)g.drawImage(finish.gloss,x-r,y-r,size,size)
 }
 function free(a,t){return turn(identity,-sin(a),cos(a),t,pose)}
 function shotPose(a,t,travel){return turn(free(-PI/2,t*2.35),-sin(a),cos(a),travel/R,pose)}
 return {prepare,draw,lane,free,shotPose,identity}
})()
