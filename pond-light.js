// Optional water study. Blend two frames of the precomputed light field
// before repeating it, under the separate, opaque gameplay layers.
// The map and playfield keep distinct masks and clocks. Both use this shader.
function createPondLight(){
 const n=160,count=96,period=13.6
 let tile,mask,shore,width,height
 function build(w=W,h=H){
  width=w;height=h
  if(!tile){
   tile=document.createElement('canvas')
   tile.width=tile.height=n
  }
  if(mask&&mask.width===width&&mask.height===height)return
  mask=document.createElement('canvas');mask.width=width;mask.height=height
  const g=mask.getContext('2d')
  shore=g.createRadialGradient(0,0,0,0,0,1)
  shore.addColorStop(0,'#fffc');shore.addColorStop(.58,'#fff');shore.addColorStop(1,'#fff0')
 }
 // One water tint for Home, Map and each course, independent of motion.
 // Fade at the shore so crystals, blossom and stone retain their material.
 function depth(g,w,h,strength=1,area=0){
  const water=[
   ['#01b5f3','#00bdf8','#079ce5'],['#07c9de','#0bd3e1','#059cbf'],
   ['#178fec','#27acf8','#2464c9'],['#58b9fb','#59bdfa','#767be2'],
   ['#03badd','#00c6e6','#0397c0']
  ][area]
  g.save();g.translate(w/2,h/2);g.scale(w*.585,h*.515)
  const sky=g.createRadialGradient(0,0,0,0,0,1)
  sky.addColorStop(0,water[0]+'f6');sky.addColorStop(.49,water[1]+'f1')
  sky.addColorStop(.69,water[2]+'dd');sky.addColorStop(.87,water[2]+'52');sky.addColorStop(1,water[2]+'00')
  g.globalAlpha=strength;g.fillStyle=sky
  g.fillRect(-1,-1,2,2);g.restore()
 }
 function paint(t,dest=c,quiet=1-.45*clamp((animTime-meters.playSince)/.65)){
  const q=(t%period)/period*count,k=floor(q),u=q-k
  const b=tile.getContext('2d')
  b.clearRect(0,0,n,n);b.globalCompositeOperation='lighter'
  for(let j=0;j<2;j++){
   const index=(k+j)%count
   b.globalAlpha=j?u:1-u
   b.drawImage(art.caustics,index%12*n,floor(index/12)*n,n,n,0,0,n,n)
  }
  const g=mask.getContext('2d')
  g.clearRect(0,0,width,height)
  const pattern=g.createPattern(tile,'repeat')
  pattern.setTransform(new DOMMatrix([363/n,0,0,313/n,363*(t/64%1),-313*(t/88%1)]))
  g.fillStyle=pattern;g.fillRect(0,0,width,height)
  g.save();g.globalCompositeOperation='destination-in'
  g.translate(width/2,height/2);g.scale(width*.54,height*.49);g.fillStyle=shore
  g.fillRect(-1,-1,2,2);g.restore()
  dest.save()
  dest.globalCompositeOperation='lighter';dest.globalAlpha=.085*quiet
  dest.drawImage(mask,-2,-2,width+4,height+4)
  dest.globalCompositeOperation='source-over';dest.globalAlpha=.17*quiet
  dest.drawImage(mask,0,0,width,height);dest.restore()
 }
 return {build,paint,depth}
}
const pondLight=createPondLight()
