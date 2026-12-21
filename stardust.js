// The same short ascending phrase is used in play and the review recording.
function awardNotes(n){
 const pitches=[392,493.88,587.33,659.26,783.99,987.77,1174.66,1318.51]
 const start=min(n-1,5)
 return (n<4?[.05]:[.046,.025,.014]).map((volume,i)=>({
  hz:pitches[start+i],delay:i*.078,volume
 }))
}

// Fixed-size ink samples for the eleven score characters. Sample once per
// character so even a long cascade never reads back the game canvas.
const goldInk=new Map()
function inkFor(ch){
 if(goldInk.has(ch))return goldInk.get(ch)
 const tile=document.createElement('canvas')
 tile.width=40;tile.height=48
 const g=tile.getContext('2d')
 g.font='400 40px Fredoka';g.textAlign='center';g.textBaseline='middle'
 g.fillText(ch,20,24)
 const pixels=g.getImageData(0,0,40,48).data,ink=[]
 for(let i=0;i<40*48;i++)if(pixels[i*4+3]>112)ink.push([i%40-20,floor(i/40)-24])
 goldInk.set(ch,ink)
 return ink
}

function awardText(text,x,y,size,fill){
 c.font='400 '+size+'px Fredoka';c.textAlign='center';c.textBaseline='middle'
 c.lineJoin='round';c.strokeStyle='#203023bf';c.lineWidth=1.65
 c.shadowColor='#002323';c.shadowOffsetY=2;c.shadowBlur=4
 c.strokeText(text,x,y+.55)
 c.shadowColor='transparent';c.shadowOffsetY=c.shadowBlur=0
 c.fillStyle=fill;c.fillText(text,x,y)
}

function prepareGold(spot,gain,n){
 const text='+'+gain.toLocaleString('en-US')
 c.font='400 32px Fredoka'
 const size=min(n===1?23:n<4?26:30,32*104/c.measureText(text).width)
 c.font='400 '+size+'px Fredoka'
 const width=c.measureText(text).width
 let prefix=''
 spot.digits=Array.from(text,(ch,i)=>{
  prefix+=ch
  const x=c.measureText(prefix).width-width/2-c.measureText(ch).width/2
  const start=.405+i*.014
  return {ch,x,start}
 })
 spot.size=size
 spot.width=width
}

function dustSeeds(spot,n){
 const seeds=[]
 for(const [j,digit] of spot.digits.entries()){
  const {ch,x,start}=digit,ink=inkFor(ch)
  const count=ch===','?2:ch==='+'?5:n<4?9:13
  if(!ink.length)continue
  for(let i=0;i<count;i++){
   const k=i+j*17
   const [u,v]=ink[floor((i+.5)*ink.length/count)]
   const a=tau*i/count+j*1.37,spread=.55+.45*sin(k*8.13)**2
   const big=n>=4&&ch!==','&&ch!=='+'
   seeds.push({x:x+u*spot.size/40,y:v*spot.size/40,
    start:start+.018+.066*(v+24)/48,
    dx:big?cos(a)*spread*32:sin(7*k)*spread*(n===1?9:16),
    dy:big?sin(a)*spread*38-14:-spread*(n===1?18:25),
    gravity:big?36:6,big,tint:k%4,phase:k*1.9})
  }
 }
 return seeds
}

function scatter(spot,n,age,life,opacity){
 if(!spot.seeds)spot.seeds=dustSeeds(spot,n)
 const gold=['#fffad3','#ffdd74','#fff4ad','#ffc258']
 const fireworks=['#ffce47','#fff3a8','#ff9263','#84fff2']
 for(const p of spot.seeds){
  const t=clamp((age-p.start)/(life-p.start))
  if(!t||t>=1)continue
  const distance=t*(2-t),x=p.x+p.dx*distance,y=p.y+p.dy*distance+p.gravity*t*t
  const twinkle=.74+.26*cos(t*15+p.phase)
  const alpha=opacity*clamp(t*10)*(1-t*t)*twinkle
  const color=(p.big?fireworks:gold)[p.tint]
  // The last positions of each ember make a tapered arc, not a straight ray.
  if(p.big){
   let X=x,Y=y
   for(let j=1;j<=4;j++){
    const q=max(0,t-j*.044),d=q*(2-q)
    const xx=p.x+p.dx*d,yy=p.y+p.dy*d+p.gravity*q*q
    c.globalAlpha=alpha*(1-j*.2)
    line(X,Y,xx,yy,(1.7-j*.32)*(1-t),color)
    X=xx;Y=yy
   }
  }
  c.globalAlpha=alpha
  const r=(p.big?1.55:1.16)*(1-t*.65)
  circle(x,y,r,color)
  if(p.tint===0)glint(x,y,r*2.8*twinkle)
  else if(p.big)circle(x,y,r*.56,'#fffde8')
 }
}

function drawAward(f,newerAge){
 const {combo:n,gain}=f.src,spot=awardPosition(f)
 const latest=newerAge===undefined
 // A faster follow-up can release the old digits early. Keep only their dust.
 const age=latest?f.age:max(f.age,.49+newerAge)
 if(age>=f.life)return
 c.save()
 if(!spot.digits)prepareGold(spot,gain,n)
 const {size,width,digits}=spot
 c.beginPath();c.rect(wide?82:0,wide?0:70,wide?W-164:W,wide?H-28:H-196);c.clip()
 const enter=reduced?1:1-(1-clamp(age/.17))**3
 const rise=reduced?0:1-(1-clamp(age/.77))**2
 const y=spot.y+(n>1?8:0)
 c.translate(mix(f.x,spot.x,.32+.68*enter),mix(f.y,y,.32+.68*enter)+8-26*rise)
 const zoom=reduced?1:.65+.35*enter
 c.scale(zoom,zoom)
 if(!reduced&&n>1&&latest&&age<.51){
  // Two small streams gather at the edges as the amount rises.
  for(const side of [-1,1])for(let i=0;i<6;i++){
   const q=clamp((age-i*.035)/.32)
   if(q<=0||q>=1)continue
   c.globalAlpha=.8*sin(PI*q)
   const x=side*(width/2+3+7*sin(PI*q)),Y=14-30*q
   if(i%3===0)glint(x,Y,3.3*sin(PI*q))
   else circle(x,Y,1.15,'#ffe99b')
  }
 }
 if(latest){
  const opacity=reduced?clamp((f.life-age)/.25):clamp(age/.06)
  const face=gradient(-size*.37,size*.76,n>=4?
   ['#fffce2','#fff8ae','#ffcc38','#ffaf18','#fff19b']:
   ['#fffff2','#fff5c3','#ffdc80','#ffca63','#fff5bf'])
  if(n>1){
   c.globalAlpha=opacity*(reduced?1:clamp((.49-age)/.10))
   awardText('×'+n,0,-size*.5-8,16,'#fff4bf')
  }
  for(const d of digits){
   const fade=reduced?0:clamp((age-d.start)/.12)
   if(fade===1)continue
   c.globalAlpha=opacity*(1-fade*fade)
   awardText(d.ch,d.x,-fade*2,size,face)
  }
 }
 if(!reduced&&age>.42)scatter(spot,n,age,f.life,latest?1:.33*clamp(1-newerAge/.34))
 c.restore()
}
