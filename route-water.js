// A continuous current in course-distance coordinates. The material drifts
// downstream through fixed bends; it never moves banks, marbles or collision.
const routeWater=(()=>{
 const period=240,resolution=2,strip=5
 let texture,surface,g,segments=[]
 function build(){
  if(!texture){
   const width=period*resolution,height=96
   const tile=document.createElement('canvas');tile.width=width;tile.height=height
   const ctx=tile.getContext('2d'),im=ctx.createImageData(width,height)
   for(let y=0;y<height;y++)for(let x=0;x<width;x++){
    const a=tau*x/width,z=y/(height-1)*2-1
    const broad=sin(a*3+z*1.7+sin(z*4.1))
    const detail=sin(a*7-z*2.2+sin(z*2.3)*.45)
    const fine=sin(a*11+z*8)
    const h=.60*broad+.26*detail+.13*fine
    const ridge=sin(a*5+z*2.6+1.4*sin(z*3+a*2))
    const crest=max(0,(ridge-.76)/.24)**2
    const value=clamp(124+40*h+66*crest,38,240),p=(y*width+x)*4
    im.data[p]=im.data[p+1]=im.data[p+2]=value
    im.data[p+3]=255*clamp((1-abs(z))*14)
   }
   ctx.putImageData(im,0,0)
   texture=document.createElement('canvas');texture.width=width*2;texture.height=height
   const t=texture.getContext('2d');t.drawImage(tile,0,0);t.drawImage(tile,width,0)
  }
  surface??=document.createElement('canvas')
  surface.width=W*2;surface.height=H*2;g=surface.getContext('2d');g.scale(2,2)
  segments=[]
  for(let s=3;s<lengthPx-14;s+=strip){
   const size=min(strip,lengthPx-14-s),p=point(s+size*.5),a=point(s),b=point(s+size)
   segments.push({s,size,x:p.x,y:p.y,a:atan2(b.y-a.y,b.x-a.x)})
  }
 }
 function paint(t){
  if(!surface)return
  g.clearRect(0,0,W,H)
  const phase=t*24
  for(const p of segments){
   const u=((p.s-phase)%period+period)%period
   g.save();g.translate(p.x,p.y);g.rotate(p.a)
   g.drawImage(texture,u*resolution,0,(p.size+1)*resolution,texture.height,
    -p.size*.5-.5,-R+2.1,p.size+1,D-4.2)
   g.restore()
  }
  c.save();c.globalCompositeOperation='soft-light';c.globalAlpha=.62
  c.drawImage(surface,0,0,W,H);c.restore()
 }
 return {build,paint,get count(){return segments.length}}
})()
