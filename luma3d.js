// Orthographic software 3D renderer for Luma. Y points down, camera looks down -Z.
// Each ellipsoid intersects parallel view rays in object space. Depth, surface
// normals, spot patterns and reflections follow the head and joint transforms.
const luma3d=(()=>{
 const D=2,w=224*D,h=224*D,N=w*h
 const tile=document.createElement('canvas');tile.width=w;tile.height=h
 const g=tile.getContext('2d'),frame=g.createImageData(w,h),rgba=frame.data
 const depth=new Float32Array(N),mat=new Uint8Array(N),alb=new Int32Array(N)
 const lime=0x91d907,cream=0xffdd86,spot=0x4eac05,dark=0x3f1508
 function model(yaw,pitch,roll,x,y,z){
  const a=cos(yaw),b=sin(yaw),c=cos(pitch),d=sin(pitch),e=cos(roll),f=sin(roll)
  return [a*e,b*d*e-c*f,b*c*e+d*f,x, a*f,b*d*f+c*e,b*c*f-d*e,y, -b,a*d,a*c,z]
 }
 const world=model(0,0,0,0,0,0)
 function point(m,x,y,z){return [m[0]*x+m[1]*y+m[2]*z+m[3],m[4]*x+m[5]*y+m[6]*z+m[7],m[8]*x+m[9]*y+m[10]*z+m[11]]}
 let gaze=0,down=0,blink=0,grin=0,pout=0
 function ball(m,x,y,z,rx,ry,rz,color,id=1,join=0,style=0){
  const [X,Y,Z]=point(m,x,y,z)
  const lx=112+X,ly=119+Y
  const A=m[0]/rx,B=m[4]/rx,C=m[8]/rx,E=m[1]/ry,F=m[5]/ry,G=m[9]/ry,I=m[2]/rz,J=m[6]/rz,K=m[10]/rz
  const a=C*C+G*G+K*K,inv=1/a
  const dx=sqrt((m[0]*rx)**2+(m[1]*ry)**2+(m[2]*rz)**2)
  const dy=sqrt((m[4]*rx)**2+(m[5]*ry)**2+(m[6]*rz)**2)
  const x0=max(1,floor((lx-dx)*D)),x1=min(w-2,Math.ceil((lx+dx)*D))
  const y0=max(1,floor((ly-dy)*D)),y1=min(h-2,Math.ceil((ly+dy)*D))
  for(let j=y0;j<=y1;j++){
   const v=j/D-ly
   for(let i=x0;i<=x1;i++){
    const u=i/D-lx,L=A*u+B*v,M=E*u+F*v,O=I*u+J*v
    const b=C*L+G*M+K*O,dis=b*b-a*(L*L+M*M+O*O-1)
    if(dis<0)continue
    const t=(sqrt(dis)-b)*inv,k=j*w+i,old=depth[k]
    let d=t+Z,rgb=color,kind=id
    if(d+join<old)continue
    if(style){
     const px=(L+C*t)*rx,py=(M+G*t)*ry
     if(style===1){
      // Stretch a mouth cavity along the curved muzzle. Keep the tongue inside.
      const xx=px/(39-29*pout),q=xx*xx
      const upper=7-4*q,lower=upper+grin*max(0,1-q)**.84
      if(py>upper-1||py>6&&q>=1)rgb=cream
      if(q<1&&py>=upper&&py<=lower){
       const h=(py-upper)/(lower-upper+.01)
       d-=min(5,(lower-py)*.67,(py-upper)*1.25)
       rgb=h<.26?0x481004:0x781506;kind=3
       const tongue=(xx*1.41)**2+((h-1.08)*1.96)**2
       if(tongue<1){rgb=0xff6154;kind=1;d+=3*(1-tongue)}
      }
      const ax=abs(px)
      if((ax-62)**2+(py+6)**2<13||(ax-66)**2+(py-1)**2<7||(ax-57)**2+(py+10)**2<4||
         (ax-12)**2+(py+23)**2<8||px*px+(py+30)**2<11||px*px+(py+18)**2<6)rgb=spot
      if((ax-9)**2+((py+6)*.79)**2<4){rgb=0x2d4c00;d-=.9}
     }else if(style===2){
      const off=px-gaze*5+Math.sign(x)*3.3,vv=py-down*4
      const rr=off*off+vv*vv
      rgb=rr<251?(vv>10?0x5d330e:0x291408):rr<274?0x6a3306:0xffbf19
      if(rr<253)d+=1.25*(1-rr/253)
      if((off+6)**2+(vv+8)**2<12||(off-8)**2+(vv-6)**2<3.5)rgb=0xffffff
      if(py<-25+blink*29||py>25-blink*23){
       rgb=lime;kind=1;d+=1
       if(blink>.8&&abs(py+2-px*px*.018)<1.6)rgb=0x264704
      }
     }
    }
    if(join&&abs(d-old)<join){
     const r=join-abs(d-old)
     if(d<old){rgb=alb[k];kind=mat[k]}
     d=max(old,d)+r*r/(4*join)
    }
    if(d>=old){depth[k]=d;mat[k]=kind;alb[k]=rgb}
   }
  }
 }
 function arm(a,b,r1,r2,shade=lime){
  const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],n=Math.ceil(hypot(x,y,z)/3)
  for(let i=0;i<=n;i++){
   const u=i/n,r=mix(r1,r2,u)
   ball(world,a[0]+x*u,a[1]+y*u,a[2]+z*u,r,r,r,shade,1,1)
  }
 }
 function gold(x,y,z,r){
  ball(world,x,y,z,r,r,r,0xffb300,4)
 }
 function tiara(m){
  // Five curved peaks on a circular coronet and a raised gold band.
  for(let j=0;j<192;j++){
   const a=tau*j/192,X=43*sin(a),Z=30*cos(a)
   const height=13+19*((cos(5*a)+1)*.5)**3
   for(let v=0;v<height;v+=.72){
    const f=1+.006*v
    const p=point(m,X*f,-v,Z*f)
    gold(...p,2.28)
   }
   gold(...point(m,X,0,Z),3.85)
  }
  for(let j=0;j<5;j++){
   const a=j*tau/5,X=sin(a),Z=cos(a)
   gold(...point(m,51*X,-32,36*Z),5.1)
  }
  for(let j=-1;j<=1;j++){
   const r=j?4.4:8.3
   const p=point(m,j*28,j?-4:-12,j?25:34)
   gold(...p,r+2)
   ball(world,p[0],p[1],p[2]+3,r,r,r,j?0x00d5fb:0xf50d49,2)
  }
 }
 function geometry(t,n){
  const cut=u=>{u=clamp(u);return u*u*(3-2*u)}
  const rise=(a,b)=>cut((t-a)/(b-a)),pulse=(a,len)=>sin(PI*clamp((t-a)/len))
  const hit=1.04+.32*max(0,n-1),u=clamp((t-hit-.08)/.55),leap=4*u*(1-u)*(n>=2?1:0)
  const lift=rise(2.93,3.22),reach=n===3?rise(2.59,2.88)-rise(3.3,3.57):0
  const clap=n===1||n===2?pulse(hit+.61,.31)+pulse(hit+.94,.31):0
  const resting=n===-1, breath=cos(t*PI/2), doze=rise(.65,1.62)-rise(2.92,3.73)
  const y=resting?2*breath+6*doze:-leap*(n===3?45:22)+5*pulse(hit-.03,.14)+6*pulse(hit+.60,.15)+1.8*sin(t*PI)
  gaze=(-.81+(n>=2?.81*rise(1.08,1.26):0)+(n>=3?.81*rise(1.4,1.58):0))*(1-rise(hit,hit+.2))+.13*sin(t*PI)
  down=.82*(1-rise(hit,hit+.18))-(n===3?rise(1.92,2.1)-rise(2.53,2.72):0)
  blink=max(pulse(.57,.143),pulse(hit+.56,.155),pulse(3.22,.18),pulse(4.82,.16))
  pout=n===3?rise(2.41,2.66)-rise(3,3.2):0
  grin=21+2.7*sin(t*PI)+4*leap-7*pout
  let yaw=.16*gaze+.085*sin(t*PI),pitch=-.08*down+.053*cos(t*PI),roll=-.09+.062*sin(t*PI)+.21*leap-.12*reach
  if(resting){
   gaze=.12*sin(t*PI/2);down=.22
   blink=1.14*(rise(.78,1.21)-rise(3.02,3.4))
   const yawn=pulse(.63,1.35)**2
   grin=12+14*yawn+2*breath;pout=.91*yawn
   yaw=.06*sin(t*PI/2);pitch=.05+.18*yawn-.14*doze
   roll=-.08-.18*doze+.035*breath
  }
  const head=model(yaw,pitch,roll,3*gaze,y,10)
  const body=model(yaw*.4,0,roll*.33,0,y,0)
  ball(body,0,46,0,48,48,42,lime)
  ball(body,0,53,10,33,37,36,cream,1,7)
  for(const s of [-1,1]){
   const x=(47+13*leap)*s
   ball(body,x,62,-6,24,25,23,lime)
   ball(body,x,79,7,25,10,20,lime)
   for(let i=-1;i<=1;i++)ball(body,x+i*11,83,23-4*abs(i),7,6,12,lime,1,4)
  }
  ball(head,0,4,0,74,46,54,lime,1,0,1)
  for(const s of [-1,1]){
   ball(head,38*s,-24,18,32,33,34,lime,1,11)
   ball(head,38*s,-24,35,25,25,25,0xffbf17,2,0,2)
  }
  if(n===3&&t>2.07){
   const slip=rise(2.4,2.67)-lift
   const p=point(head,-6+slip*5,-47+38*slip-31*(1-rise(2.07,2.35))-6*pulse(2.35,.13)-7*pulse(3.15,.19),32+slip*12)
   tiara(model(yaw,.11,roll-.14*slip+.43*(1-rise(2.07,2.35)),...p))
  }
  for(const s of [-1,1]){
   const shoulder=point(body,35*s,40,16)
   const elbow=[s*(62+4*leap+10*reach-18*clap),y+55-leap*23-reach*19,36+reach*18]
   const wrist=[s*(74+16*leap-61*clap-34*reach),y+47-58*leap-26*clap-reach*(54+34*lift),57+31*reach+18*clap]
   if(resting){
    elbow[0]=s*46;elbow[1]=y+61
    wrist[0]=s*21;wrist[1]=y+68-4*doze
   }
   arm(shoulder,elbow,13,11.8);arm(elbow,wrist,11.9,10.2)
   ball(world,...wrist,14,11,11,lime,1,5)
   for(let i=-1;i<=1;i++){
    const tip=[wrist[0]+i*10-s*5*clap,wrist[1]+(i?6:11)*(1-2*max(reach,clap)),wrist[2]+11-2*abs(i)]
    arm([wrist[0]+i*6,wrist[1],wrist[2]],tip,4.7,5.7)
   }
  }
 }

 function shade(){
  for(let i=w+1;i<N-w-1;i++){
   const z=depth[i]
   if(z< -500)continue
   const col=alb[i],id=mat[i]
   const dx=depth[i-1]-depth[i+1],dy=depth[i-w]-depth[i+w]
   const ax=abs(dx)>6?0:dx,ay=abs(dy)>6?0:dy
   const nz=1/sqrt(1+ax*ax+ay*ay),nx=ax*nz,ny=ay*nz
   const ndl=clamp(.53*nz-.51*nx-.68*ny)
   const rim=clamp(nx*.75-ny*.58-.29*nz)
   const fill=clamp(.7*nx+.67*ny+.28*nz)
   const glossy=clamp(.918*nz-.25*nx-.308*ny)
   const shine=clamp(.55*nz-.41*nx-.72*ny)
   const eye=id===2
   const glint=eye?clamp((glossy-.975)*85)*240+clamp((fill-.962)*76)*175:
     (glossy**53)*73+(shine**36)*115
   const border=85*(1-nz)**2+138*rim**4
   let occlusion=0
   for(const off of offsets){
    const d=depth[i+off]-z
    if(d>1.3&&d<62)occlusion+=min(1,(d-1.3)*.16)
   }
   const shade=1-occlusion*.052
   const diffuse=(.39+.78*ndl+.28*fill+.28*rim)*shade
   const spec=glint*shade+border*shade
   const k=i*4
   rgba[k]=((col>>16)*diffuse+spec+fill*30)
   rgba[k+1]=((col>>8&255)*diffuse+spec*.99+fill*10)
   rgba[k+2]=((col&255)*diffuse+spec*.82+rim*22)
   rgba[k+3]=255
  }
  g.putImageData(frame,0,0)
 }
 const offsets=[-w*10,-w*8-6,-w*8+6,-w*4-9,-w*4+9,8,-8,w*6-6,w*6+6,w*9]
 function draw(t,n){
  depth.fill(-1000);rgba.fill(0);geometry(t,n);shade()
  return tile
 }
 return {draw}
})()

