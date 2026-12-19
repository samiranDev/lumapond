// Pond light atlas source. Light landing on the pond bed is gathered from a
// periodic field of surface slopes. No board pixels or game RNG are sampled.
function lightAtlas(){
 const {floor,sin,min,max}=Math,tau=2*Math.PI
 const n=160,count=96

 // Integer wave vectors and harmonics close the loop in space and time.
 const waves=[[1,2,1,3.5],[2,-1,-1,2.8],[4,1,1,2.4],[-2,4,2,2.2],
  [3,4,-1,1.6],[5,-3,2,1.9],[-5,5,1,1.1],[7,2,-2,1.25],[2,7,2,1.5],
  [9,-4,2,.75],[3,10,-3,.58],[-8,-6,1,.85]]
 function frame(index){
  const tile=document.createElement('canvas');tile.width=tile.height=n
  const g=tile.getContext('2d'),data=g.createImageData(n,n)
  const grid=n*2,L=grid*grid,xs=new Float32Array(L),ys=new Float32Array(L)
  for(const [x,y,h,strength] of waves){
   const inv=strength/Math.hypot(x,y),wave=new Float32Array(grid)
   for(let j=0;j<grid;j++)wave[j]=inv*sin(tau*(j/grid+h*index/count)+x*9+y*3.61)
   for(let v=0,m=0;v<grid;v++)for(let u=0;u<grid;u++,m++){
    const s=wave[(v*y+u*x+grid*20)%grid]
    xs[m]+=s*x;ys[m]+=s*y
   }
  }
  const flux=new Float32Array(n*n)
  for(let j=0,k=0;j<grid;j++)for(let i=0;i<grid;i++,k++){
   const x=(n+i*.5+xs[k])%n,y=(n+j*.5+ys[k])%n
   const a=floor(x),b=floor(y),u=x-a,v=y-b,A=(a+1)%n,B=(b+1)%n
   flux[a+b*n]+=(1-u)*(1-v);flux[A+b*n]+=u*(1-v)
   flux[a+B*n]+=(1-u)*v;flux[A+B*n]+=u*v
  }
  for(let k=0;k<flux.length;k++){
   const f=flux[k],j=k*4
   data.data[j]=149+min(96,f*4);data.data[j+1]=255;data.data[j+2]=238
   data.data[j+3]=min(175,max(0,(f-2.3)*10))
  }
  g.putImageData(data,0,0)
  return tile
 }

 const atlas=document.createElement('canvas')
 atlas.width=n*12;atlas.height=n*8
 const g=atlas.getContext('2d')
 for(let i=0;i<count;i++)g.drawImage(frame(i),i%12*n,floor(i/12)*n)
 return atlas
}

// Run lightAtlas() in a canvas-capable authoring page and export the returned canvas as art/caustics.png.
