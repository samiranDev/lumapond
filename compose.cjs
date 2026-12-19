// Dewdrop Drift | original offline synthesizer and score for Luma Pond.
// Run node compose.cjs <ffmpeg.exe> <scratch-dir> from this folder.
// Every part is synthesized here. No samples, network or npm dependencies.
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process')
const [ff,tmp]=process.argv.slice(2)
const {sin,cos,exp,PI,round,min,max,sqrt,tanh}=Math,twopi=2*PI
const sr=33600,bpm=105,beat=60/bpm,B=round(sr*beat)
let seed=23334
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
const noise=()=>rand()*2-1
function mix(bars,extra){
 const N=bars*4*B,L=new Float32Array(N),R=new Float32Array(N),send=new Float32Array(N)
 function note(type,b,n,v,len,p=0,fx=.1){
  const st=round((b+((round(b*4)&1)?.027:0))*B),f=440*2**((n-69)/12)
  const dur=len*beat,pl=v*sqrt(1-p),pr=v*sqrt(1+p)
  let old=0,low=0,phase=0
  const wobble=rand()*twopi
  for(let j=0;j<dur*sr;j++){
   const t=j/sr,z=t/dur,k=(st+j+N)%N,q=f*twopi*t
   let a=0
   switch(type){
    case 'keys':{
     const u=q+1.03*exp(-t*7)*sin(2*q+.16*sin(4*t))
     a=(.73*sin(u)+.25*sin(q*1.003+.25)+.19*sin(q*2.004)*exp(-6*t)+.08*sin(q*4.01)*exp(-16*t))*(1-exp(-215*t))*exp(-1.62*t)
     break
    }
    case 'pad':
     a=(.48*sin(q*1.004+wobble)+.47*sin(.997*q)+.14*sin(2*q+.3*sin(4*t)))*min(1,3.5*z,3.4-3.4*z)
     break
    case 'bass':
     a=(sin(q+.21*(1-exp(-140*t))+.32*sin(q)*exp(-4*t))+.29*sin(2*q)+.115*sin(3*q)*exp(-5*t))*(1-exp(-174*t))*exp(-1.28*t)*min(1,7*(1-z))
     break
    case 'kalimba':{
     const d=exp(-4.25*t)
     a=(sin(q+.20*exp(-29*t)*sin(3*q)+.08*sin(18*t))+.4*sin(q*2.003)*exp(-4*t)+.23*sin(q*3.987+.3)*exp(-16*t)+.15*sin(5.98*q)*exp(-34*t)+.13*noise()*exp(-90*t))*d*(1-exp(-550*t))
     break
    }
    case 'glass':
     a=(sin(q+.12*sin(16*t))+.35*sin(2.009*q)*exp(-3*t)+.1*sin(3.98*q)*exp(-5*t))*exp(-3*t)*min(1,t*92)
     break
    case 'flute':
     low=.65*low+.35*noise()
     a=(sin(q+.57*exp(-31*t)+.085*sin(30*t))+.19*sin(2*q+.11*sin(30*t))+.085*sin(3*q)+.062*low)*min(1,t*28,(dur-t)*12)*(.84+.16*sin(7*t))
     break
    case 'drop':
     a=sin(q*(1+.42*z)+.43*sin(2*q)*exp(-42*t))*exp(-18*t)*min(1,360*t)
     break
    case 'kick':
     a=(sin(twopi*(49*t+1.47*(1-exp(-74*t))))+.16*sin(twopi*98*t)*exp(-26*t)+.12*noise()*exp(-285*t))*exp(-10.9*t)*min(1,t*750)
     break
    case 'wood':
     low=.62*low+.38*noise()
     a=(.65*sin(q)+.42*sin(1.48*q)+low*1.57)*exp(-28*t)*min(1,t*620)
     break
    case 'hat':{
     const r=noise()
     const hp=r-old;old=r;low+=.59*(hp-low)
     a=(hp*.35+low*.65)*exp(-29*t)*min(1,240*t)
     break
    }
    case 'surf':{
     const x=noise();low+=.11*(x-low);old+=.017*(x-old)
     a=(low-old)*sin(PI*z)**2
     break
    }
   }
   a*=min(1,(dur-t)*58)
   L[k]+=a*pl;R[k]+=a*pr;send[k]+=a*v*fx
  }
 }
 // A two-bar question and answer returns in four arrangements.
 const chords=[
  [36,43,47,52,55,62],[38,45,48,54,57,64],[35,42,45,50,54,59],[40,47,50,55,59,66],
  [33,40,43,48,52,59],[38,45,48,54,57,64],[31,38,42,47,50,57],[35,42,45,50,54,59]]
 const tune=[
  [[0,76],[.75,79],[1.5,74],[2.75,71],[3.5,72]],
  [[.25,74],[1,69],[2.5,69],[3,71],[3.5,74]],
  [[0,78],[1,74],[1.75,71],[3,69]],
  [[0,67],[.5,71],[1.5,76],[3.25,74]],
  [[0,72],[.75,76],[1.5,79],[2.75,76],[3.5,71]],
  [[0,69],[1.5,74],[2.25,76],[2.75,78]],
  [[0,79],[.75,74],[1.5,71],[2.75,69],[3.5,67]],
  [[.5,66],[1.25,69],[2,71],[3.5,74]]]
 const answer=[
  [[.5,67],[1.25,71],[2,74],[3.5,76]],[[.5,78],[2,76],[2.75,74]],
  [[.5,71],[1,74],[2,78],[3,81]],[[0,79],[1.5,76],[3,71]],
  [[0,69],[.5,71],[1.5,72],[3,76]],[[.25,74],[1.5,69],[3,66]],
  [[.5,67],[1.5,71],[2.25,74]],[[0,78],[1.75,74],[2.5,71]]]
 for(let b=0;b<bars;b++){
  const a=b*4,m=b%8,part=b>>3,ch=chords[m],base=ch[0]
  if(extra){
   for(const [i,x] of [0,.75,1.5,2.5,3.25].entries())note('glass',a+x,ch[[3,4,5,4,3][i]]+12,.064,1.5,i%2?.54:-.48,.46)
   for(const i of [.25,1.25,2.25,3.25])note('hat',a+i,0,.049,.21,.38,0)
   for(const i of [1.75,3.5])note('wood',a+i,79,.039,.21,-.43,.15)
   continue
  }
  const chill=part===2,full=part===1||part===3
  for(let i=2;i<6;i++){
   note('pad',a-.18,ch[i],.032+(chill?.012:0),4.95,i%2?.55:-.59,.38)
   for(const [off,vel,len] of [[0,1,2.3],[1.53,.46,.61],[2.71,.65,1.3]]){
    if(chill&&off===1.53)continue
    note('keys',a+off+(i-2)*.022,ch[i],.073*vel*(i===5?.72:1),len,(i-3.5)*.31,.33)
   }
  }
  const low=base<34?base+12:base
  note('bass',a+.015,low,.212,1.35)
  note('bass',a+1.54,low+12,.111,.38)
  note('bass',a+2.25,low,.174,.91)
  if(!chill)note('bass',a+3.47,m%2?chords[(m+1)%8][0]+7:low+7,.122,.45)
  if(!chill||m>=4){
   note('kick',a,0,.27,.8,0,0)
   if(m!==7)note('kick',a+(m%2?2.5:2.25),0,.223,.76,0,0)
   if(full&&m%2===1)note('kick',a+1.75,0,.105,.48,0,0)
   for(const x of [1.025,3.022])note('wood',a+x,61,.118,.4,-.1,.25)
   if(m%2)note('wood',a+3.73,68,.052,.29,-.29,.22)
  }
  for(let i=0;i<8;i++){
   if((chill&&i%2===0)||(m===7&&i>=6))continue
   note('hat',a+i/2+.012*rand(),0,(i%2?.047:.022)*(.8+.38*rand()),.29,.4*sin(i*1.4),.05)
  }
  if(m===7||m===3){
   note('surf',a+2,0,.096,3.1,-.37,.52)
   note('surf',a+2.2,0,.084,3.1,.43,.58)
  }
  const melody=(part===1||chill)?answer[m]:tune[m]
  for(const [i,[off,pitch]] of melody.entries()){
   const next=melody[i+1]?.[0]??4.35
   const flute=(part===1&&m%4>=2)||(chill&&m<4)
   if(chill&&m>=4&&i%2===1)continue
   const hit=(i===0?1:.78+.18*rand())
   note(flute?'flute':'kalimba',a+off,pitch,(flute?.113:.173)*hit,flute?min(1.34,next-off-.055):1.64,.15*sin(.7*b),.39)
   if(part===3&&i===0)note('glass',a+off+.03,pitch+12,.041,2,-.28,.57)
   if(full&&i===1)note('kalimba',a+off+.035,pitch-12,.068,1.1,.28,.26)
  }
  if(m%2===1)for(const [x,n] of [[3.22,ch[3]+12],[3.68,ch[4]+12]])note('drop',a+x,n,.048,.37,m===1?.52:-.5,.27)
 }
 // Circular delay taps and a stereo room. Carry every tail across the join.
 for(let j=0;j<2;j++){
  const output=j?R:L
  for(const [beats,amount] of [[j?.75:1.5,j?.39:.255],[j?2.25:3,.16]]){
   const delay=round(B*beats)
   for(let i=0;i<N;i++)output[(i+delay)%N]+=send[i]*amount
  }
  for(let m=0;m<6;m++){
   const delay=round(sr*(.033+(m*11+(j?5:1))*.001))
   const ring=new Float32Array(delay)
   let lp=0
   for(let i=-sr*2,k=0;i<N;i++,k=(k+1)%delay){
    const sample=ring[k]
    lp+=.41*(sample-lp)
    ring[k]=send[i<0?i+N:i]+lp*.727
    if(i>=0)output[i]+=.125*sample
   }
  }
 }
 const data=new Float32Array(N*2)
 for(let i=0;i<N;i++){
  const pump=extra?1:1-.075*exp(-12*((i%B)/B))
  data[2*i]=tanh(1.37*L[i]*pump)*.91;data[2*i+1]=tanh(1.37*R[i]*pump)*.91
 }
 return data
}
const main=mix(32,false),layer=mix(8,true)
const render=(name,samples,outfile)=>{
 const input=path.join(tmp,name+'.f32')
 fs.writeFileSync(input,Buffer.from(samples.buffer))
 execFileSync(ff,['-v','error','-y','-f','f32le','-ac','2','-ar',''+sr,'-i',input,'-ar','32000','-codec:a','libmp3lame','-b:a','128k','-metadata','title=Dewdrop Drift','-metadata','artist=Luma Pond',outfile],{windowsHide:true})
 return fs.readFileSync(outfile).toString('base64')
}
const data=[render('drift',main,path.join(tmp,'pond-bed.mp3')),render('high',layer,path.join(tmp,'pond-spark.mp3'))]
fs.writeFileSync('art/drift.js','// Offline MP3 stems. Generated by compose.cjs.\nconst driftTracks='+JSON.stringify(data)+'\n')
for(let i=0;i<main.length;i++){
 const bar=i/(B*8)
 const high=min(1,max(0,bar-7.5),max(0,16-bar))+min(1,max(0,bar-23.5),max(0,31.8-bar))
 main[i]=.89*(main[i]+high*layer[i%layer.length])
}
render('drift-listen',main,'Dewdrop-Drift.mp3')

