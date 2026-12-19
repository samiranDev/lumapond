// Optional water study. Blend two frames of the precomputed light field
// before repeating it, under the separate, opaque gameplay layers.
const pondLight=(()=>{
 const n=160,count=96,period=13.6
 let tile,mask,shore
 function build(){
  if(!tile){
   tile=document.createElement('canvas')
   tile.width=tile.height=n
  }
  if(mask&&mask.width===W&&mask.height===H)return
  mask=document.createElement('canvas');mask.width=W;mask.height=H
  const g=mask.getContext('2d')
  shore=g.createRadialGradient(0,0,0,0,0,1)
  shore.addColorStop(0,'#fffc');shore.addColorStop(.58,'#fff');shore.addColorStop(1,'#fff0')
 }
 function depth(g,world){
  // A shallow blue scattering layer falls off towards the banks.
  g.save();g.translate(W/2,H/2);g.scale(W*.62,H*.59)
  const sky=g.createRadialGradient(0,0,0,0,0,1)
  sky.addColorStop(0,world<2?'#00a5bb8c':'#219fe893');sky.addColorStop(.53,world<2?'#16e2d68c':'#149ef59c');sky.addColorStop(1,'#0b7cfa00')
  g.globalAlpha=[.63,.64,.68,.29,.5][world];g.fillStyle=sky
  g.fillRect(-1,-1,2,2);g.restore()
 }
 function paint(t){
  const q=(t%period)/period*count,k=floor(q),u=q-k
  const b=tile.getContext('2d')
  b.clearRect(0,0,n,n);b.globalCompositeOperation='lighter'
  for(let j=0;j<2;j++){
   const index=(k+j)%count
   b.globalAlpha=j?u:1-u
   b.drawImage(art.caustics,index%12*n,floor(index/12)*n,n,n,0,0,n,n)
  }
  const g=mask.getContext('2d')
  g.clearRect(0,0,W,H)
  const pattern=g.createPattern(tile,'repeat')
  pattern.setTransform(new DOMMatrix([363/n,0,0,313/n,363*(t/64%1),-313*(t/88%1)]))
  g.fillStyle=pattern;g.fillRect(0,0,W,H)
  g.save();g.globalCompositeOperation='destination-in'
  g.translate(W/2,H/2);g.scale(W*.54,H*.49);g.fillStyle=shore
  g.fillRect(-1,-1,2,2);g.restore()
  c.save()
  const quiet=1-.45*clamp((animTime-meters.playSince)/.65)
  c.globalCompositeOperation='lighter';c.globalAlpha=.085*quiet
  c.drawImage(mask,-2,-2,W+4,H+4)
  c.globalCompositeOperation='source-over';c.globalAlpha=.17*quiet
  c.drawImage(mask,0,0,W,H);c.restore()
 }
 return {build,paint,depth}
})()
