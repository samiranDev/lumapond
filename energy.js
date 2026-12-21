// The shell and suspended objects are shaded together by build-powers.cjs.
// The simulation clock keeps dock, loaded shot and projectile in phase.
const energy=(()=>{
 const tints=['#ff680b','#04eaff','#ae43ff']
 const sheets=['surge-loop','echo-loop','storm-loop']
 const side=128,columns=10,count=120
 const glow=[]
 function prepare(){
  for(const tint of tints){
   const el=document.createElement('canvas')
   el.width=el.height=192
   const g=el.getContext('2d'),halo=g.createRadialGradient(96,96,60,96,96,96)
   halo.addColorStop(0,tint+'cd');halo.addColorStop(.19,tint+'7a')
   halo.addColorStop(.54,tint+'21');halo.addColorStop(1,tint+'00')
   g.fillStyle=halo;g.fillRect(0,0,192,192);glow.push(el)
  }
 }
 // A six-second revolution keeps movement readable in the 34px muzzle.
 // Only the contents change. The shell stays fixed to the firing axis.
 function glass(g,i,r,t){
  const img=art[sheets[i]],phase=reduced?0:(t*count/6)%count
  const n=Math.floor(phase),blend=phase-n
  const a=g.globalAlpha
  if(g.globalCompositeOperation==='lighter')g.globalAlpha=a*(1-blend)
  stamp(n)
  if(blend>.001){
   g.globalAlpha=a*blend
   stamp((n+1)%count)
  }
  g.globalAlpha=a
  function stamp(frame){
   g.drawImage(img,frame%columns*side,Math.floor(frame/columns)*side,side,side,-r,-r,2*r,2*r)
  }
 }
 function held(g,i,x,y,r,t,angle){
  if(r<.2)return
  g.save()
  g.translate(x,y)
  // Shade the contact on the snout, with no light or particles over the eyes.
  g.fillStyle='rgba(29,18,10,.38)'
  g.beginPath()
  g.arc(-.11*r*Math.cos(angle),-.11*r*Math.sin(angle),r*.99,0,Math.PI*2)
  g.fill()
  glass(g,i,r,t)
  g.restore()
 }
 function draw(g,i,x,y,r,t,charge=0,elapsed=-1){
  if(r<.2)return
  const lift=!reduced&&elapsed>=0&&elapsed<.48?Math.sin(Math.PI*elapsed/.48):0
  g.save()
  g.translate(x,y)
  const a=g.globalAlpha,spread=r*(1.36+.24*charge+.18*lift)
  g.globalAlpha=a*(.29+.45*charge+.22*lift)
  g.drawImage(glow[i],-spread,-spread,spread*2,spread*2)
  g.globalAlpha=a
  glass(g,i,r,t)
  if(charge>0||lift>0){
   // Charge belongs to the dock and flight only.
   g.globalCompositeOperation='lighter'
   g.globalAlpha=a*(charge*.115+lift*.16)
   glass(g,i,r,t)
   if(lift>0){
    const radius=r*(.86-.68*elapsed/.48)
    const pulse=g.createRadialGradient(0,0,0,0,0,radius*1.24)
    pulse.addColorStop(0,tints[i]+'00');pulse.addColorStop(.75,tints[i]+'68')
    pulse.addColorStop(1,tints[i]+'00')
    g.globalAlpha=a*lift;g.fillStyle=pulse;g.fillRect(-r,-r,2*r,2*r)
   }
  }
  g.restore()
 }
 return {draw,held,prepare,sheets,tints}
})()
