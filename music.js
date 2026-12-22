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

// A shot, its impact and the next shot share one voice. Fade only a
// still-audible tail and start its replacement at the end of the fade.
const marbleVoice=(()=>{
 let current=null
 function stop(){
  const old=current
  current=null
  if(old?.media){old.media.pause();playing.delete(old.media)}
  else if(old)old.node.stop()
 }
 function play(buffer,pitch){
  const now=ac.currentTime,old=current
  let start=now
  if(old?.media)stop()
  else if(old&&old.end>now){
   if(old.start>=now){
    // Several simulation events can land inside a single audio quantum.
    // Supersede a queued cue without extending the original fade.
    old.node.stop(now)
    start=old.start
   }else{
    start=Math.min(now+.005,old.end)
    old.gain.setValueAtTime(1,now)
    old.gain.linearRampToValueAtTime(0,start)
    old.node.stop(start)
   }
  }
  const node=ac.createBufferSource(),volume=ac.createGain()
  node.buffer=buffer;node.playbackRate.value=pitch
  node.connect(volume);volume.connect(ac.destination)
  current={node,gain:volume.gain,start,end:start+buffer.duration/node.playbackRate.value}
  notes.add(node)
  node.onended=()=>{
   if(current?.node===node)current=null
   notes.delete(node);node.disconnect();volume.disconnect()
  }
  node.start(start)
 }
 function fallback(media){
  stop();current={media}
 }
 function ended(media){if(current?.media===media)current=null}
 return {play,stop,fallback,ended}
})()

// A single launch has two soft mallet contacts. Render both into one buffer
// so their spacing stays precise, even on a slow frame or when effects stop.
function pondTong(rate){
 const data=new Float32Array(Math.round(rate*.46))
 function strike(delay,hz,gain,decay){
  const start=Math.round(rate*delay)
  for(let i=start;i<data.length;i++){
   const t=(i-start)/rate
   const rise=Math.sin(Math.min(1,t/.005)*Math.PI/2)**2
   const phase=2*Math.PI*hz*(t+.00048*(1-Math.exp(-t/.012)))
   // The octave carries the hollow body on small phone speakers.
   const body=(Math.sin(phase)+.19*Math.sin(phase*1.006))*Math.exp(-t/decay)
   const rim=.66*Math.sin(phase*2.002)*Math.exp(-t/.048)
            +.24*Math.sin(phase*3.008)*Math.exp(-t/.027)
   const mallet=(.27*Math.sin(phase*4.16)+.11*Math.sin(phase*5.43))*Math.exp(-t/.011)
   data[i]+=gain*rise*(body+rim+mallet)*Math.min(1,(data.length-1-i)/(rate*.032))
  }
 }
 strike(0,246.942,.143,.054)
 strike(.132,220,.110,.072)
 return data
}
// Small differences in touch, with the same two notes on every launch.
const tongPhrase=[1,.993,1.007,.997]
let tongBuffer,tongIndex=0
function playTong(){
 const rate=tongPhrase[tongIndex]
 tongIndex=(tongIndex+1)%tongPhrase.length
 if(!ac)return rate
 if(!tongBuffer){
  const samples=pondTong(ac.sampleRate)
  tongBuffer=ac.createBuffer(1,samples.length,ac.sampleRate)
  tongBuffer.copyToChannel(samples,0)
 }
 marbleVoice.play(tongBuffer,rate)
}
