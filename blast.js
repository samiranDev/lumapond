// Original Luma Pond impact sounds. Render short mono voices before play.
// No simulation randomness, downloads, or per-marble audio sources.
const marbleBlast=(()=>{
 const rate=32000
 const {exp,sin,PI,min,max,round,tanh}=Math
 const tau=2*PI
 const bank=new Map()
 const rises=[1,1,2**(3/12),2**(5/12),2**(7/12),2**(10/12),2]
 const variations=[1,.974,1.024,.99]
 let cursor=0
 function render(kind){
  const surge=kind==='surge',storm=kind==='storm',echo=kind==='echo'
  const cascade=kind==='cascade',regular=kind==='pop'
  const samples=new Float32Array(round(rate*(regular?.32:cascade?.39:.48)))
  let seed=52751
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
  // A rounded impact with a quick pitch bend. A second partial keeps the
  // lower thump audible through phone speakers.
  function drop(at,from,to,slide,decay,gain,body=.26){
   const n=round(rate*at),end=min(samples.length,n+round(rate*decay*7))
   for(let i=n;i<end;i++){
    const t=(i-n)/rate
    const phase=tau*(to*t+(from-to)*slide*(1-exp(-t/slide)))
    const env=min(1,t/.002)*exp(-t/decay)
    samples[i]+=gain*env*(sin(phase)+body*sin(2.008*phase)*exp(-50*t))
   }
  }
  // Band-limited spray. Separate tiny air pockets break up the hiss.
  function spray(at,decay,gain,bw){
   const n=round(at*rate),end=min(samples.length,n+round(rate*decay*6))
   let lo=0,mid=0,hi=0
   for(let i=n;i<end;i++){
    const t=(i-n)/rate
    hi+=bw*(rand()*2-1-hi);mid+=bw*(hi-mid);lo+=.12*(mid-lo)
    samples[i]+=gain*(mid-lo)*min(1,t/.0015)*exp(-t/decay)
   }
  }
  function glass(at,hz,gain,decay){
   drop(at,hz*1.018,hz,.003,decay,gain,.12)
   drop(at,hz*2.72,hz*2.69,.004,.014,gain*.28,0)
  }
  drop(0,840,172,.009,.036,.188,.41)
  drop(.004,382,surge?82:118,.014,surge?.083:.049,surge?.20:.115,.48)
  spray(0,.021,.24,.59)
  glass(.003,1174.66,.052,.028)
  drop(.022,323,650,.017,.023,.103)
  drop(.049,470,970,.019,.021,.069)
  // Staggered, rising water beads with a faint glass rim.
  for(let i=0;i<(regular?7:12);i++){
   const at=.008+i*.011+rand()*.009,f=580+rand()*950
   drop(at,f*.71,f*1.16,.009,.008+rand()*.008,.031*(1-i/15))
   spray(at,.006,.057,.47)
  }
  if(regular){
   glass(.068,783.99,.043,.049)
   glass(.102,1174.66,.022,.038)
  }else if(cascade){
   glass(.045,783.99,.061,.072)
   glass(.102,1174.66,.039,.055)
   drop(.085,420,900,.019,.031,.047)
  }else if(surge){
   // Solar blast: a deep rolling boom and a bloom of displaced water.
   spray(.024,.084,.23,.32)
   drop(.045,442,116,.038,.073,.136,.6)
   drop(.071,143,294,.039,.064,.071)
   glass(.115,587.33,.046,.082)
  }else if(echo){
   // A softer answer one sixteenth-note later at the score's 105 BPM.
   glass(.033,659.25,.055,.064)
   glass(.091,987.77,.045,.059)
   drop(60/420,910,310,.017,.047,.122)
   glass(.173,1318.51,.039,.073)
   glass(.233,1567.98,.025,.061)
  }else if(storm){
   // The first crack and two smaller branches share one tail.
   for(const at of [.006,.041,.109]){
    spray(at,.013,.24,.63)
    drop(at,1980,254,.009,.016,.067)
   }
   drop(.035,284,97,.023,.082,.14,.6)
   spray(.045,.083,.16,.34)
   glass(.112,880,.044,.057)
  }
  for(let i=0;i<samples.length;i++){
   const fade=min(1,(samples.length-1-i)/(.024*rate))
   samples[i]=.31*tanh(samples[i]*3.75)*fade
  }
  return samples
 }
 async function prepare(){
  if(typeof AudioBuffer==='undefined'||bank.size)return
  for(const name of ['pop','cascade','surge','echo','storm']){
   await new Promise(resolve=>requestAnimationFrame(resolve))
   const data=render(name)
   const buffer=new AudioBuffer({numberOfChannels:1,length:data.length,sampleRate:rate})
   buffer.copyToChannel(data,0)
   bank.set(name,buffer)
  }
 }
 function play(depth,power){
  if(!effectsAllowed())return
  const name=depth>1?'cascade':['surge','echo','storm'][power]||'pop'
  const pitch=depth>1?rises[min(depth,rises.length-1)]:
   name==='pop'?variations[cursor++%variations.length]:1
  const buffer=bank.get(name)
  if(!ac||!buffer){audio('crush',pitch);return}
  const node=ac.createBufferSource()
  node.buffer=buffer;node.playbackRate.value=pitch
  node.connect(ac.destination)
  notes.add(node);node.onended=()=>notes.delete(node)
  node.start()
 }
 return {prepare,play,render,rate}
})()
if(typeof module!=='undefined')module.exports=marbleBlast
