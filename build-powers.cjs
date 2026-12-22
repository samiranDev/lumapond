// Original Luma Pond power animations. Offline software renderer, Node + ffmpeg.
// FFMPEG=/path/to/ffmpeg node build-powers.cjs [sample]
// Each atlas has 120 poses at 128px. No image inputs or runtime dependencies.
const {spawnSync}=require('node:child_process'),path=require('node:path')
const {PI,sin,cos,sqrt,exp,max,min,abs,atan2,floor,pow}=Math,TAU=2*PI
const clamp=x=>max(0,min(1,x)),sq=x=>x*x,G=x=>exp(-x*x)
const smooth=x=>(x=clamp(x),x*x*(3-2*x))
const sample=process.argv[2]==='sample'
const N=128,AA=2,S=N*AA,R=S/2,P=S*S
const zbuf=new Float32Array(P),light=new Float32Array(P*3),blur=new Float32Array(P*3),tmp=new Float32Array(P*3)
const tones=[
 [[64,0,16],[240,5,34],[255,110,39],[255,216,104]],
 [[0,14,84],[0,115,228],[0,235,255],[160,255,255]],
 [[32,1,83],[107,8,212],[229,58,255],[182,172,255]]
]
function put(n,z,r,g,b){
 if(z<zbuf[n])return
 zbuf[n]=z;let p=n*3
 light[p]=r;light[p+1]=g;light[p+2]=b
}
// A swept round filament. Nearer curved surfaces occlude far ones.
function bead(x,y,z,radius,r,g,b,shine=0){
 x=(x+1)*R-.5;y=(y+1)*R-.5
 const d=radius*R,inv=1/d
 for(let j=max(0,Math.ceil(y-d));j<=min(S-1,y+d);j++)
 for(let i=max(0,Math.ceil(x-d));i<=min(S-1,x+d);i++){
  const dx=(i-x)*inv,dy=(j-y)*inv,h=1-dx*dx-dy*dy
  if(h<0)continue
  const dz=sqrt(h),v=.72+.28*dz,glint=shine*pow(max(0,dz*.895-dy*.39-dx*.21),14)
  put(i+j*S,z+radius*dz,r*v+glint,g*v+glint,b*v+glint)
 }
}
function solar(t){
 // Hot loops of different heights arch out of a molten sphere and fall back.
 for(let k=0;k<8;k++){
  const a=k*TAU/8+t+sin(t*2+k)*.07
  const h=.245+.073*sin(3*t+2.4*k),dz=.28*sin(k*3.1+t)
  for(let j=0;j<=155;j++){
   const u=j/155,q=sin(PI*u),angle=a+u*.76-.21*q
   const f=.295+(h+.031)*q+.027*sin(4*PI*u+3*t+k)*q
   const x=f*cos(angle),y=f*sin(angle),z=dz*q+.1*cos(angle)
   const width=.011+.088*(1-u)**1.5+.009*q
   bead(x,y,z,width,355,80+90*q,2)
   bead(x-.012*cos(angle),y-.012*sin(angle),z+width*.9,width*.4,465,223+80*q,36+45*q)
  }
 }
 const r=.343+.015*sin(3*t)
 for(let i=0;i<P;i++){
  const x=((i%S+.5)/R-1)/r,y=((floor(i/S)+.5)/R-1)/r
  if(x*x+y*y>1)continue
  const z=sqrt(max(0,1-x*x-y*y)),X=x*cos(t)+z*sin(t),Z=z*cos(t)-x*sin(t)
  const f=sin(7*X+4*y+2*sin(4*Z+2*y))+sin(9*y-5*Z+2*cos(4*X+t))+sin(15*Z+3*y+5*X)*.45
  const pool=.5+.5*sin(8*X-5*Z+3*f+2*y)
  const v=.55*z+.14*f+.15*pool+.46*G(z/.27)
  put(i,z*r,360,74+v*174,1+v*v*79)
 }
}
const bands=[[255,37,102],[255,104,12],[255,242,26],[27,255,111],[0,232,255],[68,81,255],[255,39,240]]
function ribbon(t){
 // A continuous twisted sheet of spectrum glass coiled around a tilted axis.
 // Project and depth-test both turns, including the rolling specular edge.
 const tilt=-.81+.20*sin(t),ca=cos(tilt),sa=sin(tilt)
 for(let j=0;j<=760;j++){
  const u=j/760,a=u*TAU*1.33+t-.18+.21*sin(t*2+u*TAU)
  const envelope=pow(max(0,sin(u*PI)),.46)
  const radius=.433*envelope,center=(u-.5)*1.48
  const twist=.25+.32*sin(a*1.4-u*.4*TAU+t*.6)+.14*sin(t+6*u)
  const shade=.96+.14*sin(a),gloss=G((cos(a)-.32)/.17)*.31
  for(let m=0;m<=88;m++){
   const w=m/88,off=(w-.5)*.51*envelope
   const y=center+off*cos(twist),r=radius+off*sin(twist)+.022*sin(PI*w)
   const x=r*cos(a),z=r*sin(a)
   const A=x*ca-y*sa,B=x*sa+y*ca
   const q=w*5.999,k=floor(q),v=q-k,f=shade*(.92+.12*sin(w*PI))
   const L=11+gloss*(.8+.2*sin(w*PI))*150+129*(G(w/.023)+G((w-1)/.023))
   const h=bands[k],l=bands[k+1]
   bead(A,B,z,.009,(h[0]*(1-v)+l[0]*v)*f+L,(h[1]*(1-v)+l[1]*v)*f+L,(h[2]*(1-v)+l[2]*v)*f+L)
  }
 }
}
function storm(t){
 // Continuous changes of phase bend the branches without strobing.
 function branch(x,y,z,a,length,k,width,split){
  let lastX=x,lastY=y,lastZ=z
  const along=cos(a),down=sin(a)
  const count=split?8:5
  for(let j=1;j<=count;j++){
   const u=j/count,f=sin(PI*u)**.55
   const jitter=(.092*sin(2.51*j+k+t*4)+.043*sin(8*t+3.79*j+k*4)+.18*sin(t*2+k))*length*f
   const X=x+u*length*along-jitter*down,Y=y+u*length*down+jitter*along,Z=z+.135*sin(4*u+k+t)*f
   const steps=Math.ceil(340*sqrt(sq(X-lastX)+sq(Y-lastY)))
   for(let l=0;l<steps;l++){
    const v=l/steps,d=(j-1+v)/count
    const r=width*(1-.7*d)+.003
    const pulse=G((d-((3*t/TAU+k*.17)%1))/.19)
    bead(lastX+(X-lastX)*v,lastY+(Y-lastY)*v,lastZ+(Z-lastZ)*v,r,156+146*pulse,173+155*pulse,524)
   }
   if(split&&(j===4||j===6))branch(X,Y,Z,a+(j===4?.87:-.75),length*(j===4?.42:.26),k+j,width*.44,false)
   lastX=X;lastY=Y;lastZ=Z
  }
 }
 for(let k=0;k<5;k++){
  const a=t+TAU*k/5+.18*sin(t*3+3*k)+.16
  const b=sin(k*2.3+t*2)
  branch(.08*cos(a),.08*sin(a),.11*b,a,.626+.07*b,k*3.17,.026+.009*b,true)
 }
 const r=.199+.014*sin(t*4)
 for(let i=0;i<P;i++){
  const x=((i%S+.5)/R-1)/r,y=((floor(i/S)+.5)/R-1)/r,d=x*x+y*y
  if(d>1)continue
  const z=sqrt(1-d),a=atan2(y,x)
  const h=.4+.6*z+.25*sin(3*a+t*3+z*6)*(1-z)
  put(i,.2+r*z,5+148*h*h,27+158*h*h,415)
 }
}
// Two separable passes for local diffusion in the surrounding glass.
function scatter(src,dst,w){
 for(let p=0;p<2;p++){
  const a=p?tmp:src,b=p?dst:tmp,step=p?S*3:3,base=p?3:S*3
  for(let y=0;y<S;y++)for(let k=0;k<3;k++){
   const o=y*base+k
   let m=0
   for(let j=0;j<w;j++)m+=a[o+j*step]
   for(let j=0;j<S;j++){
    if(j+w<S)m+=a[o+(j+w)*step]
    if(j>w)m-=a[o+(j-w-1)*step]
    b[o+j*step]=m/(2*w+1)
   }
  }
 }
}
function render(id,t){
 light.fill(0);zbuf.fill(-2)
 ;[solar,ribbon,storm][id](t)
 scatter(light,blur,8);scatter(blur,blur,10)
 const [dark,mid,bright,shine]=tones[id]
 const out=new Uint8ClampedArray(N*N*4)
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){
  let a=0,rgb=[0,0,0]
  for(let dy=0;dy<AA;dy++)for(let dx=0;dx<AA;dx++){
   const x=(i*AA+dx+.5)/R-1,y=(j*AA+dy+.5)/R-1,d=sqrt(x*x+y*y)
   if(d>=.99)continue
   a++
   const z=sqrt(1-d*d),angle=atan2(y,x)
   const u=x*.72+y*.694,v=x*.694-y*.72
   const lens=.825+.32*d*d
   // Refraction can project past the texture. Outside the luminous core
   // only the continuous glass shell and its reflections are visible.
   const sx=floor((x*lens+1)*R),sy=floor((y*lens+1)*R)
   const sampleCore=sx>=0&&sx<S&&sy>=0&&sy<S
   const p=(sx+S*sy)*3
   const core=exp(-d*d*(id===2?5:2.8))
   const band=.15+.33*core+.22*y+.23*G((d-.91)/.07)
   const focus=G((d-.796-.056*cos(3*angle))/.12)*G((angle-1.13)/.94)
   const reflection=G((d-.94)/.033)*(.42+.38*sin(3*angle+.8))
   const well=G((d-.85)/.084)*(.49+.28*cos(2*angle-.3))
   // Studio sky, softbox, point light, reflected water and razor-thin rim.
   const sky=.19*G((u+.72)/.32)*smooth((.96-d)*9)
   const box=.14*G((u+.65)/.24)*G((v-.07)/.48)+smooth((1-sq((u+.707-.38*v*v)/.119)-sq((v-.107)/.372))*4)
   const dot=.7*G((x+.3)/.038)*G((y+.69)/.038)+smooth((.057-sqrt(sq(x+.718)+sq(y+.189)))*122)
   const edge=G((d-.957)/.012)*(.54+.36*cos(3*angle-.3))+.48*G((d-.902)/.012)*G((angle+1.6)/.7)+.28*G((d-.865)/.02)*G((angle+.1)/.44)
   const arc=G((d-.838)/.022)*G((angle-.96)/.55)
   const glint=G((x-.48)/.059)*G((y-.642)/.052)
   const white=min(1,box*(.9-.22*v)+dot+edge*.9+arc*.76+glint*.92+sky)
   for(let k=0;k<3;k++){
    const transmitted=(dark[k]+(mid[k]-dark[k])*band)*(1-well)
    const water=shine[k]*.55*G((d-.767)/.026)*G((angle-1.66)/.57)+bright[k]*(focus*.99+reflection*.89)+shine[k]*G((d-.915)/.017)*.31
    const energy=sampleCore?light[p+k]+blur[p+k]*(id===1?.09:id===2?.65:.29):0
    const opacity=sampleCore&&zbuf[p/3]>-2?1:0
    const color=(transmitted+water+(id===2?[44,3,94][k]:id===0?[98,7,0][k]:[0,29,60][k])*core)*(1-.93*opacity)+energy*(1-smooth((d-.78)/.09))
    rgb[k]+=min(255,color)*(1-white)+255*white
   }
  }
  const pos=(i+j*N)*4
  if(a){
   if(!rgb.every(Number.isFinite))throw Error('Invalid glass sample '+[id,t,i,j])
   for(let k=0;k<3;k++)out[pos+k]=rgb[k]/a
   out[pos+3]=255*a/(AA*AA)
  }
 }
 return Buffer.from(out.buffer)
}
const cols=sample?6:10,rows=sample?3:12
function sheet(name,draw){
 const w=N*cols,h=N*rows,b=Buffer.alloc(w*h*4)
 for(let n=0;n<rows*cols;n++){
  const tile=draw(n)
  for(let y=0;y<N;y++)tile.copy(b,((floor(n/cols)*N+y)*w+n%cols*N)*4,y*N*4,(y+1)*N*4)
 }
 const output=spawnSync(process.env.FFMPEG||'ffmpeg',['-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s',w+'x'+h,'-i','pipe:0','-frames:v','1',name],{input:b,windowsHide:true})
 if(output.status!==0)throw Error(output.error||output.stderr)
 console.log(name)
}
if(sample)sheet(path.join(process.env.TEMP,'powers-sample.png'),n=>render(floor(n/cols),TAU*(n%cols)/cols))
else for(const [i,name] of ['surge','echo','storm'].entries())sheet(path.join(__dirname,'art',name+'-loop.png'),n=>render(i,TAU*n/120))


