'use strict';
// A single user-controlled bus.
const firwickSound=(()=>{
 const buttons=[...document.querySelectorAll('button.sound')];
 const config={
  // sample, start delay, gain, speed, offset in the sample, length played, fade-out
  singleStep:[['left',0,.95]],
  step:[['left',0,1],['right',.25,1]],
  paper:[['letter',0,1]],
  page:[['letter',0,.7,1.30,.16,.41,.035]],
  lift:[['letter',0,.88,1.03,.185,.465,.035]],
  brush:[['letter',0,.69,1.15,.151,.239,.045]],
  lamp:[['bell',0,.58,.91,0,.26,.115]],
  bell:[['bell',0,.94,1]],
  door:[['bell',0,.88,1],['bell',.22,.7,.964],['bell',.48,.61,1.03]]
 };
 let ctx,bank={},on=false,ticket=0;
 const playing=new Set();
 function decode(name){
  if(bank[name])return bank[name];
  const bytes=atob(firwickPCM[name]);
  const buffer=ctx.createBuffer(1,bytes.length/2,24000);
  const channel=buffer.getChannelData(0);
  for(let i=0;i<channel.length;i++){
    const v=bytes.charCodeAt(2*i)|(bytes.charCodeAt(2*i+1)<<8);
    channel[i]=(v>32767?v-65536:v)/32768;
  }
  bank[name]=buffer;return buffer
 }
 function paint(){
  for(const btn of buttons){
    const label=on?'Выключить звуки':'Включить звуки';
    btn.setAttribute('aria-pressed',String(on));btn.setAttribute('aria-label',label);btn.title=label;
    btn.innerHTML='<svg fill="none" stroke="currentColor" stroke-width="1.6" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3z"/>'+(on?'<path d="M16 8q4 4 0 8m3-11q7 7 0 14"/>':'<path d="m16 9 6 6m0-6-6 6"/>')+'</svg>'+(btn.closest('.mast')?'<span>Звук</span>':'');
  }
 }
 function fade(){
  if(!ctx)return;
  const now=ctx.currentTime;
  for(const v of playing){
   const g=v.gain.gain;
   // Kill queued hits; fade any currently audible tail before the next gesture.
   g.cancelScheduledValues(now);
   if(v.start>now)g.setValueAtTime(0,now);
   else{g.setValueAtTime(g.value,now);g.linearRampToValueAtTime(0,now+.017)}
   try{v.src.stop(now+.018)}catch{}
  }
  playing.clear();
 }
 function stop(){ticket++;fade()}
 function startTrack(name,base,wait=0,level=1,speed=1,offset=0,length,tail=.021){
  const src=ctx.createBufferSource(), gain=ctx.createGain();
  src.buffer=decode(name);src.playbackRate.value=speed;
  const duration=Math.min(length||src.buffer.duration,src.buffer.duration-offset)/speed;
  const start=base+wait,end=start+duration;
  gain.gain.setValueAtTime(0,start);
  gain.gain.linearRampToValueAtTime(level,start+.003);
  gain.gain.setValueAtTime(level,end-Math.min(tail,duration*.55));
  gain.gain.linearRampToValueAtTime(0,end);
  src.connect(gain);gain.connect(ctx.destination);
  const v={src,gain,start};playing.add(v);
  src.onended=()=>{playing.delete(v);src.disconnect();gain.disconnect()};
  src.start(start,offset);src.stop(end);return end
 }
 async function play(name){
  if(!on||!config[name])return;
  stop();const current=ticket;

  try{
   if(!ctx||ctx.state==='closed'){
    ctx=new (window.AudioContext||window.webkitAudioContext)();
    bank={};
   }
   if(ctx.state!=='running')await ctx.resume();
   if(current!==ticket||document.hidden)return;
   const base=ctx.currentTime+.006;
   for(const [clip,...args] of config[name])startTrack(clip,base,...args);
  }catch{
   if(current!==ticket)return;
   stop();
   on=false;paint();buttons.forEach(b=>b.title='Повторить попытку включить звук');
  }
 }
 buttons.forEach(b=>b.onclick=()=>{
  on=!on;paint();
  if(on)play('page');else stop()
 });
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
 // A phone can suspend the audio context during a call or while the screen is locked.
 function resumeOnGesture(){
  if(on&&ctx&&(ctx.state==='suspended'||ctx.state==='interrupted')){
    try{ctx.resume().catch(()=>{})}catch{}
  }
 }
 document.addEventListener('pointerdown',resumeOnGesture,{passive:true});
 document.addEventListener('keydown',resumeOnGesture);
 paint();
 return{play};
})();
function noise(mode){return firwickSound.play(mode)}
