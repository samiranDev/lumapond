// The two stems share one transport. Music never drives board timing.
const pondMusic=(()=>{
 const duration=32*4*60/105
 let enabled=true,volume=52,tracks,decoding=false,failed=false
 let sources=[],main,accent,tone,offset=0,origin=0,latest='',sparkUntil=0
 // Keep the prototype's preferences separate from native saves and review notes.
 const key='lumapond.sunlit.mix.v1'
 try{
  const p=JSON.parse(localStorage.getItem(key))
  if(typeof p?.enabled==='boolean')enabled=p.enabled
  if(Number.isFinite(p?.volume))volume=clamp(round(p.volume),0,100)
  if(typeof p?.effects==='boolean')sound=p.effects
 }catch{}
 function save(){
  try{localStorage.setItem(key,JSON.stringify({enabled,volume,effects:sound}))}catch{}
 }
 function load(){
  if(!ac||audioAway||document.hidden||!enabled||!volume||tracks||decoding||failed||film)return
  decoding=true
  Promise.all(driftTracks.map(b64=>{
   const raw=atob(b64),data=new Uint8Array(raw.length)
   for(let i=0;i<raw.length;i++)data[i]=raw.charCodeAt(i)
   return ac.decodeAudioData(data.buffer)
  })).then(decoded=>{
   tracks=decoded
   tone=ac.createBiquadFilter();tone.type='lowpass';tone.Q.value=-.33
   main=ac.createGain();main.gain.value=0
   accent=ac.createGain();accent.gain.value=0
   accent.connect(tone);tone.connect(main);main.connect(ac.destination)
  }).catch(()=>{
   failed=true
   $('live').textContent='Music could not load. Sound effects are still available.'
  }).finally(()=>{decoding=false})
 }
 function stop(){
  if(!sources.length)return
  offset=max(0,ac.currentTime-origin)%duration
  for(const s of sources){s.stop();s.disconnect()}
  sources=[];latest=''
  main.gain.cancelScheduledValues(ac.currentTime);main.gain.value=0
  sparkUntil=0
 }
 function play(){
  const when=ac.currentTime+.025
  origin=when-offset
  sources=tracks.map((track,index)=>{
   const player=ac.createBufferSource()
   player.buffer=track;player.loop=true
   player.loopEnd=min(track.duration,index?duration/4:duration)
   player.connect(index?accent:tone)
   player.start(when,offset%player.loopEnd)
   return player
  })
 }
 function update(){
  if(!ac||!tracks)return
  if(!enabled||!volume||audioAway||document.hidden||film||ac.state!=='running'){stop();return}
  if(!sources.length)play()
  const now=ac.currentTime
  // Keep the same loop in menus and results. Only the mix follows the screen.
  const resting=paused||ended||!!plunge
  const lift=resting?0:fever?1:now<sparkUntil?.87:stage===2?.49:0
  const focus=!resting&&!!aim,calm=resting||wait>0||(!started&&stage===2)
  const state=[lift,focus,calm,volume].join('/')
  if(state===latest)return
  latest=state
  main.gain.setTargetAtTime(.57*volume/100*(focus?.56:calm?.77:1),now,focus?.065:.15)
  tone.frequency.setTargetAtTime(focus?1760:calm?3300:12300,now,.095)
  accent.gain.setTargetAtTime(focus||calm?0:lift,now,.17)
 }
 function match(n){
  if(n>=2&&ac)sparkUntil=ac.currentTime+2.2
 }
 function toggle(){
  enabled=!enabled
  if(enabled&&!volume)volume=52
  if(!enabled)stop()
  save()
 }
 function volumeTo(v){
  volume=clamp(round(v),0,100)
  enabled=volume>0
  if(!enabled)stop()
  save()
 }
 return {load,update,stop,toggle,volumeTo,match,save,
  get enabled(){return enabled},get volume(){return volume},
  get status(){return {loaded:!!tracks,active:sources.length,offset,vol:main?.gain.value,high:accent?.gain.value,cutoff:tone?.frequency.value,seconds:tracks?.map(t=>t.duration)}}}
})()

// A soft wooden strike with a hollow, water-like tail. One cached D4 voice.
// Retune only the playback rate, without using the board's random sequence.
function pondTong(rate){
 const data=new Float32Array(Math.round(rate*.46))
 for(let i=0;i<data.length;i++){
  const t=i/rate
  const attack=Math.sin(Math.min(1,t/.011)*Math.PI/2)**2
  const phi=2*Math.PI*293.6648*(t+.0024*(1-Math.exp(-t/.022)))
  const body=Math.sin(phi)*Math.exp(-t/.091)
  const shell=.33*Math.sin(2.006*phi)*Math.exp(-t/.052)+.14*Math.sin(2.82*phi)*Math.exp(-t/.032)
  const water=.22*Math.sin(.5*phi)*Math.exp(-t/.055)+.10*Math.sin(1.009*phi)*Math.exp(-t/.146)
  data[i]=.128*attack*(body+shell+water)*Math.min(1,(data.length-1-i)/(rate*.035))
 }
 return data
}
const tongPhrase=[0,2,0,-3,0,2,5,2]
let tongBuffer,tongIndex=0
function playTong(){
 const rate=2**(tongPhrase[tongIndex]/12)
 tongIndex=(tongIndex+1)%tongPhrase.length
 if(!ac)return rate
 if(!tongBuffer){
  const samples=pondTong(ac.sampleRate)
  tongBuffer=ac.createBuffer(1,samples.length,ac.sampleRate)
  tongBuffer.copyToChannel(samples,0)
 }
 const node=ac.createBufferSource()
 node.buffer=tongBuffer;node.playbackRate.value=rate
 node.connect(ac.destination)
 notes.add(node);node.onended=()=>notes.delete(node)
 node.start()
}
