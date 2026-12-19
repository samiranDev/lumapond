// Luma Pond • procedural plasma. The silhouette stays fixed while two currents
// travel across the front and back hemispheres. All clocks are in seconds.
const energy=(()=>{
 const tau=2*Math.PI, {cos,sin,sqrt,exp,abs,max,min}=Math
 let seed=4713
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
 // Seamless turbulence field. Build once, then use bilinear texture lookups.
 const field=new Float32Array(512*512)
 for(let cells=4,amp=1;cells<=256;cells*=2,amp*=.58){
  const values=Float32Array.from({length:cells*cells},()=>random()*2-1)
  for(let y=0;y<512;y++){
   let v=y*cells/512,j=v|0,k=(j+1)%cells;v-=j;v*=v*(3-2*v)
   for(let x=0;x<512;x++){
    let u=x*cells/512,i=u|0,h=(i+1)%cells;u-=i;u*=u*(3-2*u)
    field[y*512+x]+=amp*((1-v)*((1-u)*values[j*cells+i]+u*values[j*cells+h])+v*((1-u)*values[k*cells+i]+u*values[k*cells+h]))
   }
  }
 }
 function noise(x,y){
  const a=Math.floor(x),b=Math.floor(y),f=x-a,g=y-b
  const l=a&511,r=(a+1)&511,t=(b&511)*512,u=((b+1)&511)*512
  return (1-g)*(field[t+l]*(1-f)+field[t+r]*f)+g*(field[u+l]*(1-f)+field[u+r]*f)
 }
 const palettes=[
  [[23,3,19],[96,9,9],[214,36,3],[255,104,7],[255,170,29],[255,214,92],[255,249,198],[255,255,255]],
  [[2,9,53],[3,32,130],[0,86,216],[0,166,255],[7,229,255],[105,255,255],[206,255,255],[255,255,255]],
  [[21,3,54],[64,7,126],[117,15,215],[164,36,255],[212,86,255],[244,154,255],[255,221,255],[255,255,255]]
 ]
 const lut=palettes.map(p=>Uint32Array.from({length:1024},(_,n)=>{
  const f=n*6.999/1023,h=f|0
  const col=k=>Math.round(p[h][k]+(p[h+1][k]-p[h][k])*(f-h))
  return col(0)|(col(1)<<8)|(col(2)<<16)|0xff000000
 }))
 const maps=new Map()
 function geometry(size){
  if(maps.has(size))return maps.get(size)
  let a=new Float32Array(size*size*9),m=0
  for(let j=0;j<size;j++)for(let i=0;i<size;i++){
   const x=(i+.5)*2/size-1,y=(j+.5)*2/size-1,r=sqrt(x*x+y*y),z=sqrt(max(0,1-r*r))
   if(r>1)continue
   const d=1-r, lens=185/(.69+.31*z)
   a[m++]=j*size+i;a[m++]=x*lens;a[m++]=y*lens;a[m++]=z
   a[m++]=.20*exp(-d*7)+.3*exp(-d*36)+.59*exp(-d*117)
   a[m++]=.29*exp(-r*r*5)+.39*exp(-r*r*38)+.97*exp(-r*r*202)
   a[m++]=(.30*exp(-abs(y)*69)+.18*exp(-abs(y)*180))*(1-r)*(1-r)
   a[m++]=min(255,d*size*128)
   a[m++]=.16*exp(-((x+.34)**2+(y+.69)**2)*15)
  }
  a=a.subarray(0,m);maps.set(size,a);return a
 }
 const stores=new Map()
 function render(i,time,size=128){
  const key=size*3+i
  if(!stores.has(key)){
   const el=document.createElement('canvas');el.width=el.height=size
   const ctx=el.getContext('2d'),im=ctx.createImageData(size,size)
   stores.set(key,{el,ctx,im,pix:new Uint32Array(im.data.buffer)})
  }
  const dest=stores.get(key)
  if(dest.time===time)return dest.el
  const a=geometry(size),pix=dest.pix,pal=lut[i]
  const t=time*tau/6, phase=t+i*2.1
  const w=31*cos(phase),v=31*sin(phase),pulse=1+.093*sin(phase*2)+.034*cos(phase*3)
  const ca=cos(phase),sa=sin(phase),cb=cos(phase*2),sb=sin(phase*2)
  const speed=512*time/6
  for(let p=0;p<a.length;p+=9){
   const x=a[p+1],y=a[p+2],z=a[p+3]
   const j=noise(x*.74+w+122,y*.82+v+313),k=noise(y*.76-v,x*.68+w)
   const u=x+33*j+12*k,vv=y+38*k-16*j
   const f=noise(u*1.21+speed,vv*.96+z*65-w)
   const g=noise(vv*.96-speed,u*1.16+v+z*121)
   const q=noise(u*2.37+g*32+v,vv*2.3+f*23+w)
   const h=abs(f+.21*q), b=abs(g-.14*q)
   const fil=1/(1+155*h*h),web=1/(1+320*b*b)
   const rim=a[p+4],core=a[p+5],axis=a[p+6]
   const caustic=(x*ca+y*sa)/190,other=(x*cb-y*sb)/190
   const knot=caustic*caustic+other*.2
   let light=.043+.078*(f+g)+.11*abs(q)+.045*j+.075*knot
   light+=(.19*fil+.12*web+.22*fil*web)*(.80+.34*q+.2*knot)
   light+=rim*(.93+.32*q+.26*f+.17*knot)+core*(pulse+.24*g+.21*q)+axis*pulse+a[p+8]
   if(i===2)light+=.20/(1+610*(g+f*.48)**2)*(.85+.45*k)
   if(i===1)light+=.055+.065*web
   pix[a[p]]=(pal[min(1023,max(0,light*1023|0))]&0xffffff)|(a[p+7]<<24)
  }
  dest.ctx.putImageData(dest.im,0,0);dest.time=time
  return dest.el
 }
 const tints=['#ff620a','#00cfff','#c143ff']
 function draw(c,i,x,y,r,t,size=128,charge=0,elapsed=-1){
  if(r<.2)return
  const s=render(i,t,size),tint=tints[i]
  c.save();c.translate(x,y);c.scale(r,r)
  const glow=c.createRadialGradient(0,0,.94,0,0,1.62)
  glow.addColorStop(0,tint+'ed');glow.addColorStop(.13,tint+'70');glow.addColorStop(.45,tint+'22');glow.addColorStop(1,tint+'00')
  c.fillStyle=glow;c.fillRect(-1.62,-1.62,3.24,3.24)
  c.drawImage(s,-1,-1,2,2)
  inclusions.draw(c,i,charge,elapsed)
  c.globalCompositeOperation='lighter'
  for(let j=0;j<6;j++){
   const a=j*2.4+t*tau/6*(j%2?1:-1)+i,dx=.977*cos(a),dy=.977*sin(a)
   const rad=.11+.045*cos(t*tau/3+j)
   const g=c.createRadialGradient(dx,dy,0,dx,dy,rad)
   g.addColorStop(0,'#ffffffbb');g.addColorStop(.22,tint+'9a');g.addColorStop(1,tint+'00')
   c.fillStyle=g;c.fillRect(dx-rad,dy-rad,rad*2,rad*2)
  }
  c.restore()
 }
 return {render,draw,tints}
})()
