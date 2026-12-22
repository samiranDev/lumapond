// Orthographic software 3D renderer for Luma. Y points down, camera looks down -Z.
// Each ellipsoid intersects parallel view rays in object space. Depth, surface
// normals, spot patterns and reflections follow the head and joint transforms.
function createPondModel(D,royal=false){
 const w=224*D,h=224*D,N=w*h
 const tile=document.createElement('canvas');tile.width=w;tile.height=h
 const g=tile.getContext('2d'),frame=g.createImageData(w,h),rgba=frame.data
 const depth=new Float32Array(N),mat=new Uint8Array(N),alb=new Int32Array(N)
 const lime=royal?0xffc11c:0x9eeb0c,cream=0xffe9ad,spot=royal?0xd16b04:0x4eac05,dark=0x3f1508
 function model(yaw,pitch,roll,x,y,z){
  const a=cos(yaw),b=sin(yaw),c=cos(pitch),d=sin(pitch),e=cos(roll),f=sin(roll)
  return [a*e,b*d*e-c*f,b*c*e+d*f,x, a*f,b*d*f+c*e,b*c*f-d*e,y, -b,a*d,a*c,z]
 }
 const world=model(0,0,0,0,0,0)
 function point(m,x,y,z){return [m[0]*x+m[1]*y+m[2]*z+m[3],m[4]*x+m[5]*y+m[6]*z+m[7],m[8]*x+m[9]*y+m[10]*z+m[11]]}
 let gaze=0,down=0,blink=0,grin=0,pout=0
 let reflectedDisc=null,mirrorCos=1,mirrorSin=0
 // A compressed, mirrored view of the actual wheel across the lower cornea.
 // Work in iris coordinates so the lids and existing catchlights cover it.
 function wheelGlint(u,v,base){
  const x=-u/12.3,y=(v-7.1)/7.5,r=x*x+y*y
  if(r>1)return base
  if(r>.77)return y<-.12?0xf7c45c:0xa26422
  if(r<.066)return 0xbb962c
  const a=54*(mirrorCos*x+mirrorSin*y),b=54*(mirrorCos*y-mirrorSin*x)
  const k=4*((48+floor(b))*96+48+floor(a))
  const light=.57-.21*y
  return (min(255,21+reflectedDisc[k]*light)<<16)|
         (min(255,10+reflectedDisc[k+1]*light)<<8)|floor(reflectedDisc[k+2]*light)
 }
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
     if(style===3){
      // The iris follows the local forward direction. The light is fixed
      // in pond space, including while the frog turns underneath it.
      const u=px+Math.sign(x)*2.8,v=py+3.6,rr=u*u+v*v
      rgb=rr<188?(v>7?0x6d300b:0x301309):rr<215?0x9c4c09:rr<245?0xffbd2c:0xfff8db
      if(rr<190)d+=1.15*(1-rr/190)
      if((u+4.9)**2+(v+5.4)**2<13||(u-6)**2+(v-4)**2<3)rgb=0xfffbec
      if(py<-23+blink*26||py>23-blink*21){
       rgb=color;kind=1;d+=1
       if(blink>.82&&abs(py-2-px*px*.012)<1.6)rgb=0x344805
      }
     }else if(style===4){
      const a=abs(px)
      if((a-12)**2+(py-17)**2<14||px*px+(py-25)**2<10||
         (a-54)**2+(py-6)**2<19||(a-49)**2+(py-14)**2<8)rgb=0x4e9f12
      if((a-10)**2+(py+20)**2<7)rgb=0x354501
      if((a-47)**2+(py-3)**2<41)rgb=0xff8584
     }else if(style===1){
      // Stretch a mouth cavity along the curved muzzle. Keep the tongue inside.
      const xx=px/(39-29*pout),q=xx*xx
      const upper=7-4*q,lower=upper+grin*max(0,1-q)**.84
      if(py>upper-1||py>6&&q>=1)rgb=cream
      if(q<1&&py>=upper&&py<=lower){
       const h=(py-upper)/(lower-upper+.01)
       d-=min(5,(lower-py)*.67,(py-upper)*1.25)
       rgb=h<.26?0x481004:0x921333;kind=3
       const tongue=(xx*1.41)**2+((h-1.08)*1.96)**2
       if(tongue<1){rgb=0xff5575;kind=1;d+=3*(1-tongue)}
      }
      const ax=abs(px)
      if(ax>43&&ax<63&&py>2&&py<20){
       const blush=(ax-53)**2+(py-11)**2
       if(blush<50)rgb=blush<30?0xff9390:0xffb099
      }
      if((ax-62)**2+(py+6)**2<13||(ax-66)**2+(py-1)**2<7||(ax-57)**2+(py+10)**2<4||
         (ax-12)**2+(py+23)**2<8||px*px+(py+30)**2<11||px*px+(py+18)**2<6)rgb=spot
      if((ax-9)**2+((py+6)*.79)**2<4){rgb=0x2d4c00;d-=.9}
     }else if(style===2){
      const off=px-gaze*5+Math.sign(x)*3.3,vv=py-down*4
      const rr=off*off+vv*vv
      rgb=rr<251?(vv>10?0x91471a:0x301008):rr<274?0x6a2910:0xffe7aa
      if(reflectedDisc&&rr<242)rgb=wheelGlint(off,vv,rgb)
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
 function arm(a,b,r1,r2,shade=lime,material=1){
  const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],n=Math.ceil(hypot(x,y,z)/3)
  for(let i=0;i<=n;i++){
   const u=i/n,r=mix(r1,r2,u)
   ball(world,a[0]+x*u,a[1]+y*u,a[2]+z*u,r,r,r,shade,material,1)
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
   if(royal)ball(world,...point(m,51*X,-35,36*Z+2),3.2,4.6,3.2,j?0xff2054:0x04d9fc,2)
  }
  for(let j=-1;j<=1;j++){
   const r=j?4.4:8.3
   const p=point(m,j*28,j?-4:-12,j?25:34)
   gold(...p,r+2)
   ball(world,p[0],p[1],p[2]+3,r,r,r,j?0x00d5fb:0xf50d49,2)
  }
 }
 // The inventory icon shows the empty loop. On Luma, wrap the striped
 // fabric around the shoulders so it shares the skin and coat depth test.
 function skyScarf(body,overhead=false,push=0){
  const stripe=i=>i%2===0?0x00bcd8:0xf2f5ff
  const height=overhead?23+push*.62:46
  for(let i=-36;i<=36;i++){
   const a=i*PI/72
   ball(body,39*sin(a),height-9*(1-cos(a)),(overhead?31:18)+(overhead?17:30)*cos(a),
    8,overhead?8:9,8,stripe(round(a/.37)),7)
  }
  // Short rear fold and longer front end share a knot on Luma's right.
  for(const front of [false,true]){
   const length=front?30:24
   for(let i=0;i<=length;i++){
    const u=i/length
    const x=(overhead?31:14)+(front?-5:8)*u+2*sin(PI*u)
    const z=(overhead?49:54)+(front?6:0)-u*u*13
    ball(body,x,height-1+i,z,8+u*2,6,5,stripe(floor((i+4)/9)),7)
   }
  }
 }
 function geometry(t,n,coat,headwear){
  const cut=u=>{u=clamp(u);return u*u*(3-2*u)}
  const rise=(a,b)=>cut((t-a)/(b-a)),pulse=(a,len)=>sin(PI*clamp((t-a)/len))
  const hit=1.04+.32*max(0,n-1),u=clamp((t-hit-.08)/.55),leap=4*u*(1-u)*(n>=2?1:0)
  const lift=rise(2.93,3.22),reach=n===3?rise(2.59,2.88)-rise(3.3,3.57):0
  const clap=n===1||n===2?pulse(hit+.61,.31)+pulse(hit+.94,.31):0
  const resting=n===-1, breath=cos(t*PI/2), doze=rise(.65,1.62)-rise(2.92,3.73)
  let y=resting?2*breath+6*doze:-leap*(n===3?45:22)+5*pulse(hit-.03,.14)+6*pulse(hit+.60,.15)+1.8*sin(t*PI)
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
  // The example sits below Luma in portrait and to his right in landscape.
  const teaching=n===-2||n===-3,side=n===-3
  let indicate,cheer,tap
  if(teaching){
   const look=rise(.05,.35)-rise(1.61,2.08)
   indicate=rise(.17,.64)-rise(1.47,1.83)
   tap=pulse(.57,.33)+.7*pulse(1.07,.28)
   cheer=pulse(1.54,.65)
   gaze=look*(side?1.16:.25)
   down=look*(side?.38:1.44)
   yaw=(side?.34:.05)*look
   pitch=-(side?.04:.2)*look+.065*cheer
   roll=-.055+(side?.10:.16)*look-.06*cheer
   y=2*sin(t*tau/3.4)+3*look+2*tap-9*cheer+4*pulse(2.16,.22)
   grin=16-6*look+11*cheer+3*pulse(2.22,.9)
   blink=pulse(1.59,.16)+pulse(2.82,.16)
  }
  // Home uses the same face and rig. The eyes follow the high throws.
  const juggling=n===-4||n===-5||n===-6||n===-7
  if(juggling){
   const beat=t/.5
   gaze=.68*sin(beat*PI/2)
   down=-.88+.14*cos(beat*PI)
   blink=pulse(1.38,.135)
   grin=19+2*sin(t*PI);pout=0
   yaw=.14*gaze;pitch=.115;roll=.076*sin(t*PI+.34)
   y=1.8*cos(t*tau*2)
   if(n===-7){gaze=.78;down=-1;pitch=.18;yaw=.2;roll=.1;grin=19;pout=.3}
   if(n===-5){
    gaze=1.12;down=-1.2;pitch=.24;yaw=.31;roll=.14
    grin=20;pout=.65;blink=0
   }
   if(n===-6){
    const bonk=pulse(.85,.28)
    blink=bonk;grin-=11*bonk;pout=pulse(.55,.9)
    y+=9*bonk;roll+=.13*bonk
   }
  }
  // The fitting room and royal podium share Home's seated silhouette.
  // Turn to the viewer, glance at the prizes and give a little wave.
  const presenting=n===-8,cycle=t%5.6
  const wave=presenting?sin(PI*clamp((cycle-.42)/1.58))**2:0
  if(presenting){
   const glance=cut((cycle-2.52)/.42)-cut((cycle-3.61)/.49)
   gaze=.16*sin(t*2.1)-.43*glance
   down=-.22+.98*glance
   pitch=.105-.15*glance+.022*cos(t*3)
   yaw=.16*gaze;roll=.061*sin(t*2.3)-.11*wave
   grin=19+1.8*sin(t*2.8)+4*wave
   blink=sin(PI*clamp((cycle-2.3)/.17))+sin(PI*clamp((cycle-4.7)/.16))
   y=0
  }
  const head=model(yaw,pitch,roll,3*gaze,y+(presenting?1.8*cos(t*3):0),10)
  const body=model(yaw*.4,0,roll*.33,0,y,0)
  if(juggling||presenting)fitting={head,body}
  ball(body,0,46,0,48,48,42,lime)
  ball(body,0,53,10,33,37,36,cream,1,7)
  // Material 6 is the garment. The chin, legs and hands win the same
  // depth test as the rest of the frog, including during a wave.
  if(coat)ball(body,0,54,9,49,40,39,coat,6)
  for(const s of [-1,1]){
   const x=(47+13*leap)*s
   ball(body,x,62,-6,24,25,23,lime)
   ball(body,x,79,7,25,10,20,lime)
   for(let i=-1;i<=1;i++)ball(body,x+i*11,83,23-4*abs(i),7,6,12,lime,1,4)
  }
  ball(head,0,4,0,74,46,54,lime,1,0,1)
  if(headwear)ball(head,0,-39,14,34,15,21,lime,1,8)
  for(const s of [-1,1]){
   ball(head,38*s,-24,18,32,33,34,lime,1,11)
   ball(head,38*s,-24,35,25,25,25,0xffbf17,2,0,2)
  }
  if(royal){
   tiara(model(yaw,.11,roll,...point(head,0,-52,29)))
   for(const side of [-1,1]){
    const cloak=model(0,0,side*.51,...point(body,side*51,53,-8))
    ball(cloak,0,0,0,29,53,18,0xffae0a,4)
    ball(cloak,0,-1,3,26,50,19,0x8f0326)
    for(let i=-1;i<=1;i++){
     ball(cloak,i*12,0,10,12,48,14,i?0xbd0c38:0xee1842)
     ball(cloak,i*12,41,15,12,7,12,0xffbc16,4)
    }
    for(let j=0;j<6;j++){
     const u=j/5
     ball(body,side*(9+u*36),45-10*u,49-8*u,6,7,6,0xfff2d9)
     gold(...point(body,side*(9+u*36),50-9*u,52-8*u),2.5)
    }
   }
   gold(0,y+48,54,13)
   ball(world,0,y+48,63,8,10,7,0x00d3fa,2)
   gold(0,y+63,54,3.4)
  }
  if(n===3&&t>2.07){
   const slip=rise(2.4,2.67)-lift
   const p=point(head,-6+slip*5,-47+38*slip-31*(1-rise(2.07,2.35))-6*pulse(2.35,.13)-7*pulse(3.15,.19),32+slip*12)
   tiara(model(yaw,.11,roll-.14*slip+.43*(1-rise(2.07,2.35)),...p))
  }
  for(const s of [-1,1]){
   const shoulder=point(body,35*s,40,16)
   if(juggling||presenting){
    const raised=presenting&&s===1?wave:0
    const wrist=presenting?[s*(52+21*raised+3*raised*sin(14*t)),65-72*raised+2*sin(t*3),60]:juggleWrist(t/.5,s)
    const elbow=[s*58,61+.42*(wrist[1]-37),37]
    arm(shoulder,elbow,13,11.5);arm(elbow,wrist,11.7,9.5)
    if(coat){
     const seam=u=>shoulder.map((v,i)=>mix(v,elbow[i],u))
     arm(shoulder,seam(.62),16,15,coat)
     arm(seam(.61),seam(.71),15.4,14,0xffbf22,4)
    }
    ball(world,...wrist,15,10,12,lime,1,5)
    for(let i=-1;i<=1;i++){
     const tip=[wrist[0]+s*(3+i*10),wrist[1]-5-4*abs(i),wrist[2]+10-2*abs(i)]
     arm([wrist[0]+s*i*6,wrist[1]+2,wrist[2]],tip,4.8,5.6)
     ball(world,...tip,6,6,6,lime,1,3)
    }
    continue
   }
   if(teaching){
    const reach=s===1?indicate:0
    const elbow=[s*(56+8*cheer+8*reach),y+54-25*cheer-16*reach,37+12*reach]
    const wrist=[s*mix(30+52*cheer,side?76+4*tap:36,reach),
     y+mix(60-65*cheer,side?33:49+5*tap,reach),61+18*reach]
    arm(shoulder,elbow,13,11.5);arm(elbow,wrist,12,10)
    ball(world,...wrist,16,13,12,lime,1,5)
    for(let i=-1;i<=1;i++){
     const pointer=i===-1
     const dx=side?(pointer?23:6):(pointer?-12:6+i*9)
     const dy=side?(pointer?2:11+i*8):(pointer?31:11-i*5)
     const tip=[wrist[0]+s*mix(i*(11+4*cheer),dx,reach),
      wrist[1]+mix(10+3*(1-abs(i))-31*cheer,dy,reach),wrist[2]+10]
     arm([wrist[0]+s*i*7,wrist[1],wrist[2]+4],tip,5.4,5.9)
     ball(world,...tip,pointer?7.9:6.6,pointer?7.9:6.6,7.5,lime,1,3)
    }
    continue
   }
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
   const ax=abs(dx)*D>12?0:dx*D*.5,ay=abs(dy)*D>12?0:dy*D*.5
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
   const shade=1-occlusion*.037
   const diffuse=(.53+.68*ndl+.31*fill+.32*rim)*shade
   // Woven scarf fabric (7) catches softer highlights than the skin.
   const spec=(glint*shade+border*shade+(eye?0:12*rim))*(id===7?.3:1)
   const k=i*4
   rgba[k]=((col>>16)*diffuse+spec+fill*30)
   rgba[k+1]=((col>>8&255)*diffuse+spec*.99+fill*10)
   rgba[k+2]=((col&255)*diffuse+spec*.97+rim*29+(eye?0:(1-ndl)*13))
   rgba[k+3]=255
  }
  g.putImageData(frame,0,0)
 }
 const offsets=[-w*10,-w*8-6,-w*8+6,-w*4-9,-w*4+9,8,-8,w*6-6,w*6+6,w*9]
 let fitting,garment,coverage
 const cloth={wizard:0x6812b9,captain:0x11309b,hero:0xe21638,mantle:0xb20824}
 function jacket(id,body){
  if(!garment){
   const layer=document.createElement('canvas')
   layer.width=w;layer.height=h
   garment=layer.getContext('2d')
   coverage=garment.createImageData(w,h)
  }
  // Use only the visible torso pixels. The open neck on the collectible
  // sits under the jaw, while the insignia stays on the rounded chest.
  for(let i=0;i<N;i++)coverage.data[i*4+3]=mat[i]===6&&depth[i]>-500?255:0
  garment.putImageData(coverage,0,0)
  const [x,y]=point(body,0,id==='mantle'?65:58,38)
  garment.save()
  garment.globalCompositeOperation='source-in'
  garment.scale(D,D);garment.translate(112+x,119+y)
  garment.rotate(Math.atan2(body[4],body[0]))
  drawInventoryArt(garment,id,0,0,id==='mantle'?112:106)
  garment.restore()
  g.drawImage(garment.canvas,0,0)
 }
 function draw(t,n,outfit){
  fitting=null
  const coat=!royal&&outfit&&cloth[outfit.costume]
  depth.fill(-1000);rgba.fill(0);geometry(t,n,coat,!royal&&outfit?.headwear)
  if(fitting&&!royal&&outfit?.neck==='scarf')skyScarf(fitting.body)
  shade()
  if(outfit?.wings&&fitting){
   // Anchor both wing roots at the shoulders, behind the moving arms.
   g.save();g.scale(D,D);g.globalCompositeOperation='destination-over'
   for(const side of [-1,1]){
    const [x,y]=point(fitting.body,side*39,42,-12)
    g.save();g.translate(112+x,119+y);g.scale(side,1)
    g.rotate(.105*sin(t*PI))
    g.drawImage(art['lotus-pass'],872,37,377,365,-6,-58,72,70)
    g.restore()
   }
   g.restore()
  }
  if(outfit&&fitting&&!royal){
   function wear(id,part,y,z,size,tilt=0){
    if(!id)return
    const [x,v]=point(part,0,y,z)
    g.save();g.scale(D,D);g.translate(112+x,119+v)
    g.rotate(Math.atan2(part[4],part[0])+tilt)
    drawInventoryArt(g,id,0,0,size)
    g.restore()
   }
   if(coat)jacket(outfit.costume,fitting.body)
   const {head,body}=fitting
   // Follow the underside of the moving jaw, including the sideways
   // glance on Home. Keep the clasp on the chest during each head tilt.
   const throat=point(head,0,49,0)[1]-body[7]
   if(outfit.neck==='bow')wear('bow',body,throat+7,48,37)
   if(outfit.neck==='pendant')wear('pendant',body,throat+12,48,46)
   wear(outfit.eyewear,head,-24,35,outfit.eyewear==='hearts'?141:148)
   if(outfit.headwear==='royal')wear('diadem',head,-65,28,60)
   if(outfit.headwear==='crown')wear('crown',head,-66,28,82)
   if(outfit.headwear==='hat')wear('hat',head,-71,28,96,.17)
  }
  return tile
 }
 let lastPose=''
 function shooter(a,t,kick,hot,aiming,still,cape=false,outfit){
  const b=still?0:round(3*sin(t*2.9)),cycle=still?0:t%3.7
  blink=round(6*clamp(1-abs(cycle-3.44)/.105))/6
  const key=[a,b,kick,blink,hot,aiming,cape,outfit?.costume,outfit?.eyewear,outfit?.neck,outfit?.headwear,outfit?.wings].join('/')
  if(key===lastPose)return tile
  lastPose=key
  depth.fill(-1000);rgba.fill(0)
  const turn=a+PI/2,coat=hot?0xffbf19:0x9bec17,foot=hot?0xff9822:0x74ce0d
  const chest=model(0,0,turn,0,0,0)
  const fabric=cloth[outfit?.costume]
  const push=kick/.55
  const head=model(0,0,turn,-sin(turn)*push,cos(turn)*push,6+b)
  // Crouched haunches, three toe pads per foot and short forearms.
  for(const s of [-1,1]){
   const leg=model(0,0,turn+s*.46,...point(chest,s*47,36,0))
   ball(leg,0,0,0,24+b*.4,39,22,foot)
   ball(leg,4*s,19,5,16,25,15,coat,1,4)
   for(let j=-1;j<=1;j++)ball(chest,(48+j*11)*s,66-abs(j)*4,14,7,10,8,coat,1,4)
   ball(chest,s*64,-4,4,16,30,16,foot)
   ball(head,s*70,-22,5,12,16,13,coat,1,7)
   for(let j=-1;j<=1;j++)ball(head,(73+j*6)*s,-27+j*10,11,6,7,7,coat,1,3)
  }
  if(cape||fabric){
   for(const s of [-1,1]){
    const silk=model(0,0,turn-s*.21,...point(chest,s*26,48,38))
    ball(silk,0,0,0,20,37,7,fabric||0xcd1230)
    ball(silk,0,28,4,17,8,6,0xffcc32,4)
   }
  }
  ball(chest,0,25,10,49+b,52,33,fabric||foot,1,5)
  ball(chest,0,19,19,46,42,29,fabric||coat,1,6)
  if(fabric)for(const side of [-1,1]){
   const trim=model(0,0,turn+side*.25,...point(chest,side*38,42,44))
   ball(trim,0,0,0,3,22,3,0xffbc22,4)
   ball(trim,0,-16,2,6,6,5,0xffc327,4)
  }
  ball(head,0,-16,9,63,43,37,cream)
  ball(head,0,-12,17,62,43,41,coat,1,3,4)
  if(kick>.05){
   const lift=min(1,kick/2.5)
   ball(head,0,-57,38,24*lift,14*lift,15,0x571611,3)
   ball(head,0,-62-kick*2,48,15*lift,(10+kick*2)*lift,9,0xff7474,1)
  }
  for(const s of [-1,1]){
   ball(head,s*35,-27,32,28,29,30,coat,1,9)
   ball(head,s*35,-28-(aiming?2:0),47,21,21,20,coat,2,0,3)
  }
  if(outfit?.neck==='scarf')skyScarf(chest,true,push)
  shade()
  if(outfit){
   // Top view. Keep the front and rear ammo sockets clear and rotate
   // everything in the same coordinate space as the head and shoulders.
   g.save();g.scale(D,D);g.translate(112,119);g.rotate(turn)
   if(outfit.wings)for(const side of [-1,1]){
    g.save();g.globalCompositeOperation='destination-over';g.scale(side,1)
    g.drawImage(art['lotus-pass'],872,37,377,365,51,-7,48,47);g.restore()
   }
   // From above, the collar fastens to one side of the spare marble.
   // The crown points back, towards the shoulders, opposite the muzzle.
   g.save();g.translate(30,20);g.rotate(PI-.38)
   if(outfit.neck&&outfit.neck!=='scarf')drawInventoryArt(g,outfit.neck,0,0,outfit.neck==='bow'?33:38)
   g.restore()
   if(outfit.headwear){
    const id=outfit.headwear==='royal'?'diadem':outfit.headwear
    g.save();g.translate(0,5+push*.45);g.rotate(PI)
    drawInventoryArt(g,id,0,0,id==='hat'?46:40)
    g.restore()
   }
   g.translate(0,push)
   if(outfit.eyewear)drawInventoryArt(g,outfit.eyewear,0,aiming?-30:-28,131)
   g.restore()
  }
  return tile
 }
 // A small Luma peers over the three Fever pearls. Render once per
 // expression and copy the shared scratch tile before normal play starts.
 function feverFace(stage){
  lastPose=''
  depth.fill(-1000);rgba.fill(0)
  const awake=stage===3,skin=awake?0xffbd17:lime
  blink=[1.04,.46,0,0][stage]
  gaze=[0,-.6,.42,0][stage];down=stage===2?1:.3
  grin=[4,8,14,27][stage];pout=0
  const head=model(gaze*.11,0,[.07,-.14,.08,0][stage],0,[6,1,-6,-9][stage],0)
  ball(head,0,5,0,83,49,55,skin,1,0,1)
  for(const s of [-1,1]){
   ball(head,s*42,-23,20,36,36,37,skin,1,10)
   ball(head,s*42,-23,38,26,26,26,0xffba19,2,0,2)
   ball(head,s*59,4,37,10,6,4,awake?0xff6945:0xff9261)
   for(let digit=-1;digit<=1;digit++){
    ball(world,s*(65+digit*11),47+digit*3,53,7.5,10,9,skin,1,3)
   }
  }
  if(awake)tiara(model(.08,0,-.12,0,-64,5))
  shade()
  const copy=document.createElement('canvas')
  copy.width=w;copy.height=h;copy.getContext('2d').drawImage(tile,0,0)
  return copy
 }
 // Wheel host. Solve each elbow between the shoulder and a rim contact
 // supplied in the wheel's coordinates so the palms stay on the moving grip.
 let gripLayer,gripPixels
 function wheelPose({sway,bob,turn,watch,eyes,smile,wrists,reflection,phase,lookDown=.79}){
  depth.fill(-1000);rgba.fill(0)
  reflectedDisc=reflection;mirrorCos=cos(phase);mirrorSin=sin(phase)
  gaze=watch;down=lookDown;blink=eyes;grin=smile;pout=0
  const head=model(.17*watch,.02-.14*lookDown,turn,sway,bob,10)
  const body=model(.06*watch,0,turn*.4,sway*.8,bob,0)
  ball(body,0,46,0,48,48,42,lime)
  ball(body,0,53,10,33,37,36,cream,1,7)
  ball(head,0,4,0,74,46,54,lime,1,0,1)
  for(const s of [-1,1]){
   ball(head,38*s,-24,18,32,33,34,lime,1,11)
   ball(head,38*s,-24,35,25,25,25,0xffbf17,2,0,2)
   const [x,y,angle]=wrists[s===1?1:0]
   const shoulder=point(body,34*s,39,14)
   const elbow=[mix(shoulder[0],x,.63)+15*s,mix(shoulder[1],y,.52)-7,36]
   const palm=[x,y,64]
   const hand=0x63d82a,ca=cos(angle),sa=sin(angle)
   arm(shoulder,elbow,13,11.8);arm(elbow,palm,11.8,11,0x74d81c,5)
   ball(world,...palm,16,13,12,hand,5,5)
   for(let i=-1;i<=1;i++){
    const reach=15-abs(i)*3
    const tip=[x+11*i*ca-reach*sa,y+11*i*sa+reach*ca,76]
    arm([x+9*i*ca,y+9*i*sa,68],tip,5.2,5.5,hand,5)
    ball(world,...tip,6.1,7,6.8,0x8ee837,5,2)
   }
  }
  reflectedDisc=null
  shade()
  // Separate only visible forearms and fingers. Never cut through a wrist
  // or copy a piece of the belly into the foreground above the gold rim.
  if(!gripLayer){
   const layer=document.createElement('canvas');layer.width=w;layer.height=h
   gripLayer=layer.getContext('2d');gripPixels=g.createImageData(w,h)
  }
  const front=gripPixels.data
  front.set(rgba)
  for(let k=0;k<N;k++)if(mat[k]!==5)front[k*4+3]=0
  gripLayer.putImageData(gripPixels,0,0)
  return {img:tile,hands:gripLayer.canvas}
 }
 const primitives={model,point,world,ball,arm}
 function companion(drawPose,kind,t){
  depth.fill(-1000);rgba.fill(0)
  drawPose(primitives,kind,t);shade()
  return tile
 }
 return {draw,shooter,feverFace,wheelPose,companion}
}
const luma3d=createPondModel(2),shooter3d=createPondModel(1)

// Each hand cups the marble, absorbs its fall, then flicks up for release.
// Shared by the model's joints and the ballistics on the home screen.
function juggleWrist(beat,side){
 const t=(beat+(side<0?.28:.18))%1
 const dwell=side<0?.28:.32
 const q=min(1,t/dwell),s=clamp((t-dwell)/(1-dwell))
 const lift=side<0?.5-.5*cos(PI*q)+(.5*cos(PI*s)-.5):.5+.5*cos(PI*q)+(.5-.5*cos(PI*s))
 // The return pass crosses the belly while the high throw clears the eyes.
 const x=63+28*lift
 return [side*x,76-45*lift+8*sin(PI*q)-3*sin(PI*s),59]
}
