const {courseShape}=require('./channel.js')
const {min,max,hypot,abs,sqrt}=Math
const sizes=[[390,844,false],[390,632,false],[610,390,true]]
for(let [width,height,landscape] of sizes){
 let shortest=1e4,closest=1e4,edge=1e4,turn=0,branch=1e4,fail=0,example=[]
 let variations=new Set()
 for(let n=1;n<=10000;n++){
  const {points:p,anchor:a,length:L,diameter:d}=courseShape(n,width,height,landscape)
  variations.add([p[0].x,p[0].y,p[100].x,p[100].y,L].map(x=>x.toFixed(3)).join())
  let b=1e4,f=1e4,m=1e4,k=0
  for(let i=0;i<p.length;i+=8){
   const {x,y}=p[i]
   m=min(m,landscape?min(x-78,width-x-78,y,height-y):min(x,width-x,y-89,height-y-130))
   f=min(f,hypot(a.x-x,a.y-y))
   if(i&&i+8<p.length)k=max(k,hypot(p[i+8].x+p[i-8].x-2*x,p[i+8].y+p[i-8].y-2*y)/64)
   for(let j=i+88;j<p.length;j+=8){
    const h=p[j].x-x
    if(abs(h)<b)b=min(b,sqrt(h*h+(p[j].y-y)**2))
   }
  }
  if(!(L>550&&f>=68&&m>=d/2+1&&b>=d+6&&k<.08)){
   fail++;if(example.length<6)example.push([n,f,m,b,k])
  }
  shortest=min(shortest,L);closest=min(f,closest);turn=max(turn,k);edge=min(edge,m);branch=min(branch,b)
 }
 console.log({width,height,shortest,closest,edge,turn,branch,fail,example,unique:variations.size})
 if(fail||variations.size!==10000)process.exitCode=1
}

